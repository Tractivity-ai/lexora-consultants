"""Pack the existing /cinematic pictures into short H.264 pieces for the video film test.

Each piece holds 8 frames in timeline order and starts with a key frame, so any frame is at most 8 decodes away in either direction.
File layout: one little-endian uint32 count, that many uint32 frame sizes, then the frames themselves (H.264 Annex B).
Usage: python3 scripts/encode-film-video.py [crf]
"""
import os, re, struct, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'cinematic')
OUT = os.path.join(ROOT, 'film-video')
CRF = sys.argv[1] if len(sys.argv) > 1 else '25'
GOP = 8

# Copied from Walkthrough.jsx and missionTransition.js. Encode again if any of these, or the pictures, change.
REPEAT_FROM, REPEAT_COUNT, SOURCE_LAST = 1027, 14, 1387
JOIN_REPAIRS = [(288, 317), (509, 538), (1041, 1056), (1196, 1255), (SOURCE_LAST, SOURCE_LAST)]
BAKED = 40
FILMS = {'portrait': SOURCE_LAST - REPEAT_COUNT + 1, 'final': 601}

# The same choices as sourceUrl/sourceFrame in Walkthrough.jsx (portrait set) and frameUrl in FinalScene.jsx.
def source_frame(index):
    return index if index < REPEAT_FROM else index + REPEAT_COUNT

def portrait(index):
    k = source_frame(index); name = f'{k + 1:04d}.webp'
    if any(a <= k <= b for a, b in JOIN_REPAIRS): return f'join-repair/portrait/{name}'
    if k >= 1374: return f'mission-handoff/portrait/{name}'
    if 858 <= k <= 945: return f'bank-continuity-v3/portrait/{name}'
    return f'motion-portrait/{name}'

def final(index):
    n = index + 1; name = f'{n:04d}.webp'
    if index < BAKED: return f'join-repair/final/{name}'
    if n <= 80: return f'mission-handoff/final/{name}'
    return f'final-polish/{name}' if 441 <= n <= 489 else f'final3/{name}'

def encode(name, first, count):
    """Encode one run of frames (first is a multiple of GOP) and write its pieces."""
    pick = portrait if name == 'portrait' else final
    feed = subprocess.Popen(
        ['ffmpeg', '-v', 'error', '-f', 'image2pipe', '-c:v', 'webp', '-framerate', '30', '-i', '-',
         # WebP stores BT.601 colour, video players expect BT.709.
         '-vf', 'scale=in_range=tv:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv420p',
         '-c:v', 'libx264', '-preset', 'slow', '-crf', CRF, '-profile:v', 'high', '-bf', '0', '-g', str(GOP), '-keyint_min', str(GOP), '-sc_threshold', '0', '-threads', '1',
         '-x264-params', 'aud=1:repeat-headers=1:colorprim=bt709:transfer=iec61966-2-1:colormatrix=bt709:fullrange=off', '-f', 'h264', '-'],
        stdin=subprocess.PIPE, stdout=subprocess.PIPE)
    from threading import Thread
    def push():
        for i in range(first, first + count):
            with open(os.path.join(ROOT, pick(i)), 'rb') as f: feed.stdin.write(f.read())
        feed.stdin.close()
    Thread(target=push).start()
    stream = feed.stdout.read()
    if feed.wait(): raise SystemExit('ffmpeg failed')
    # Every picture begins with an access unit delimiter.
    cuts = [m.start() for m in re.finditer(b'\x00\x00\x00\x01\x09', stream)] + [len(stream)]
    units = [stream[a:b] for a, b in zip(cuts, cuts[1:])]
    if len(units) != count: raise SystemExit(f'{name} {first}: {len(units)} frames instead of {count}')
    for g in range(0, count, GOP):
        piece = units[g:g + GOP]
        with open(os.path.join(OUT, name, f'{(first + g) // GOP:04d}.bin'), 'wb') as f:
            f.write(struct.pack(f'<I{len(piece)}I', len(piece), *map(len, piece)) + b''.join(piece))
    return len(stream)

if __name__ == '__main__':
    jobs = []
    for name, total in FILMS.items():
        os.makedirs(os.path.join(OUT, name), exist_ok=True)
        jobs += [(name, a, min(120, total - a)) for a in range(0, total, 120)]
    sizes = {name: 0 for name in FILMS}
    with ThreadPoolExecutor(os.cpu_count()) as pool:
        for (name, _, _), size in zip(jobs, pool.map(lambda job: encode(*job), jobs)): sizes[name] += size
    for name, size in sizes.items(): print(name, round(size / 1e6, 1), 'MB', round(size / FILMS[name] / 1e3, 1), 'KB a frame')
