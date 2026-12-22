"""Rebuild the frames on both sides of the handoff between the two /cinematic films.

The final scene's own first frames have a nearly black floor. Lifting that floor to match the Walkthrough brought up purple,
blocky compression noise and a pale hem. The Walkthrough's last clean frame shows the same room from almost the same
position, so its floor and figure are laid over those frames and released as the lady starts to dissolve.
The colour grades that used to run in the browser for these frames are part of the result.

Run from the repository root: python3 scripts/repair-mission-handoff.py [--out DIR]
"""
import importlib.util
import os
import sys

import cv2
import numpy as np

spec = importlib.util.spec_from_file_location('joins', os.path.join(os.path.dirname(__file__), 'repair-film-joins.py'))
joins = importlib.util.module_from_spec(spec)
spec.loader.exec_module(joins)
ROOT = joins.ROOT
OUT = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else ROOT + 'join-repair'
COUNT = 40  # final-scene frames rewritten. Must match HANDOFF_BAKED in components/missionTransition.js

# The same stops as components/missionTransition.js.
MAIN = dict(
    multiply=[[0, 1, 1, 1], [.55, 1, 1, 1], [.72, 1, 1, 1], [.82, .94, .93, .93], [.93, .82, .80, .81], [1, .78, .76, .77]],
    lift=[[0, .006, .008, .004], [.18, .018, .018, .014], [.4, .012, .012, .009], [.72, 0, 0, 0], [1, 0, 0, 0]])
NEXT = dict(
    multiply=[[0, 1, 1, 1], [.16, .96, .95, .96], [.4, .97, .96, .97], [.7, 1, 1, 1], [1, 1, 1, 1]],
    lift=[[0, .006, .008, .004], [.18, 0, 0, 0], [.72, 0, 0, 0], [.9, .018, .016, .013], [1, .025, .022, .018]],
    tone=[[0, .5, .5, .5], [.62, .5, .5, .5], [.75, .52, .52, .51], [.85, .68, .68, .65], [.95, .94, .93, .9], [1, 1, .98, .94]])


def ease(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def grade(image, values, amount):
    """Canvas multiply, screen and soft-light with vertical gradients, on a 0-1 BGR image."""
    y = np.linspace(0, 1, image.shape[0])

    def stops(name, neutral):
        table = np.array(values[name])
        rgb = np.stack([np.interp(y, table[:, 0], neutral + (table[:, c] - neutral) * amount) for c in (3, 2, 1)], 1)
        return rgb[:, None, :].astype(np.float32)

    image = image * stops('multiply', 1)
    s = stops('lift', 0)
    image = image + s - image * s
    if 'tone' in values:
        s, b = stops('tone', .5), image
        d = np.where(b <= .25, ((16 * b - 12) * b + 4) * b, np.sqrt(np.maximum(b, 0)))
        image = np.where(s <= .5, b - (1 - 2 * s) * b * (1 - b), b + (2 * s - 1) * (d - b))
    return image


def final(index):
    return cv2.imread(f'{ROOT}mission-handoff/final/{index + 1:04d}.webp')


def outgoing():
    """Source frame 1386 as the browser shows it: pushed in to the next camera, and graded."""
    image = cv2.imread(f'{ROOT}mission-handoff/desktop/1387.webp').astype(np.float32) / 255
    h, w = image.shape[:2]
    cw, ch = w * (1 - .102346), h * (1 - .084134)
    x, y = (w - cw) * .54446, (h - ch) * .2648
    matrix = np.float32([[cw / w, 0, x], [0, ch / h, y]])
    image = cv2.warpAffine(image, matrix, (w, h), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)
    return grade(np.clip(image, 0, 1), MAIN, 1)


def write(path, image, quality=84):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    cv2.imwrite(path, np.clip(image * 255 + .5, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, quality])


if __name__ == '__main__':
    clean = outgoing()
    h, w = clean.shape[:2]
    first = grade(final(0).astype(np.float32) / 255, NEXT, 1)
    byte = lambda image: np.clip(image * 255, 0, 255).astype(np.uint8)
    # Lay the clean frame exactly over the final scene's first frame.
    camera, rest, _, _, scale, inliers = joins.align(byte(first), byte(clean))
    plate = joins.pull(clean, joins.up(camera + rest, (h, w), True))
    print(f'scale {scale:.4f}, {inliers} matched points, mean move {np.linalg.norm(camera, axis=2).mean() * w / joins.WORK:.1f}px of {w}')
    down = np.linspace(0, 1, h, dtype=np.float32)[:, None, None]
    low = ease(.50, .66, down)  # the floor and the lower half of the figure
    previous = joins.structure(joins.small(byte(first)))
    for k in range(COUNT):
        frame = grade(final(k).astype(np.float32) / 255, NEXT, 1 - ease(12, 64, k))
        current = joins.structure(joins.small(byte(frame)))
        if k and k < 20:
            step = cv2.GaussianBlur(joins.dense(current, previous), (0, 0), 5)
            plate = joins.pull(plate, joins.up(step, (h, w), True))
        previous = current
        weight = low * (1 - ease(10, 34, k)) + (1 - low) * (1 - ease(0, 12, k))
        out = plate * weight + frame * (1 - weight)
        write(f'{OUT}/final/{k + 1:04d}.webp', out)
        if k == 0:
            # The Walkthrough ends on this very picture, in the crop each screen shape uses.
            write(f'{OUT}/desktop/1388.webp', out)
            write(f'{OUT}/mobile/1388.webp', cv2.resize(out, (1600, 900), interpolation=cv2.INTER_AREA))
            cw = h * 896 / 1512
            x = round(w * .42 - cw / 2)
            write(f'{OUT}/portrait/1388.webp', cv2.resize(out[:, x:x + round(cw)], (896, 1512), interpolation=cv2.INTER_CUBIC))
