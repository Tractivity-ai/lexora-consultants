"""Rebuild the frames that follow each clip join of the /cinematic walkthrough.

The film is several generated clips laid end to end. At a join the next clip restarts from a slightly different
camera position and a slightly different exposure, which shows as a jump. No new footage is generated here: the
frames after the join are moved onto the last frame before it, and the correction is released gradually.

  a      last frame before the join (zero-based source index, untouched)
  b      first frame shown after it. b > a + 1 drops frames where the new clip repeats movement already seen.
  hold   number of frames over which the correction is released
  colour True also matches local colour, separately for the statue, floor and walls

Needs Python 3 with numpy and opencv-python-headless. Run from the repository root:
  python3 scripts/repair-film-joins.py [--out DIR]
"""
import os
import sys
from multiprocessing import Pool

import cv2
import numpy as np

ROOT = 'public/cinematic/'
OUT = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else ROOT + 'join-repair'
JOINS = [
    dict(a=287, b=288, hold=30, colour=True),
    dict(a=508, b=509, hold=30, colour=True),
    dict(a=1026, b=1041, hold=16, colour=True),
    # statue: where she stands in frame b, as fractions (left, top, right, bottom). The two clips light the floor differently
    # but not her, so she is corrected apart from the room. steady: also hold her bronze steady, see steady_bronze.
    dict(a=1195, b=1196, hold=60, colour=True, steady=8,
         statue={'desktop': (.225, .15, .415, .91), 'mobile': (.225, .15, .415, .91), 'portrait': (.19, .13, .78, .91)}),
]
SETS = {'desktop': 82, 'mobile': 80, 'portrait': 82}
WORK = 480  # width used to measure movement
BLEND = [.7, .45, .2]  # share of the last frame kept in the first repaired frames, once both are aligned


def source(kind, index):
    name = f'{index + 1:04d}.webp'
    if kind == 'portrait':
        return ROOT + 'motion-portrait/' + name
    patched = 548 <= index <= 580 or 1188 <= index <= 1203
    return ROOT + ('motion-polish/' if patched else 'film20/') + kind + '/' + name


def small(image):
    return cv2.resize(image, (WORK, round(WORK * image.shape[0] / image.shape[1])), interpolation=cv2.INTER_AREA)


def structure(image):
    """Edges and texture without exposure, so the two clips can be compared."""
    grey = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY).astype(np.float32)
    mean = cv2.GaussianBlur(grey, (0, 0), 14)
    deviation = np.sqrt(cv2.GaussianBlur((grey - mean) ** 2, (0, 0), 14)) + 6
    return np.clip(128 + 45 * (grey - mean) / deviation, 0, 255).astype(np.uint8)


def grid(shape):
    y, x = np.mgrid[0:shape[0], 0:shape[1]].astype(np.float32)
    return x, y


def pull(image, flow):
    """Sample image at p + flow(p)."""
    x, y = grid(flow.shape[:2])
    return cv2.remap(image, x + flow[..., 0], y + flow[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)


def dense(first, second, start=None):
    """Flow f with second(p + f) = first(p)."""
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    dis.setUseSpatialPropagation(True)
    return dis.calc(first, second, start)


def align(last, first):
    """Movement from the last frame to the first one: camera change, then what is left."""
    a, b = small(last), small(first)
    sift = cv2.SIFT_create(2500)
    clahe = cv2.createCLAHE(3, (8, 8))
    (ka, da), (kb, db) = (sift.detectAndCompute(clahe.apply(cv2.cvtColor(i, cv2.COLOR_BGR2GRAY)), None) for i in (a, b))
    pairs = [m for m, n in cv2.BFMatcher().knnMatch(da, db, k=2) if m.distance < .75 * n.distance]
    p = np.float32([ka[m.queryIdx].pt for m in pairs])
    q = np.float32([kb[m.trainIdx].pt for m in pairs])
    matrix, inliers = cv2.estimateAffinePartial2D(p, q, ransacReprojThreshold=2.5)
    x, y = grid(a.shape[:2])
    camera = np.dstack([matrix[0, 0] * x + matrix[0, 1] * y + matrix[0, 2] - x,
                        matrix[1, 0] * x + matrix[1, 1] * y + matrix[1, 2] - y]).astype(np.float32)
    moved = pull(b, camera)
    rest = dense(structure(a), structure(moved))
    rest = cv2.GaussianBlur(cv2.medianBlur(rest, 5), (0, 0), 3)
    return camera, rest, a, b, float(np.hypot(matrix[0, 0], matrix[1, 0])), int(inliers.sum())


def colour_model(reference, image, radius=15, eps=60.):
    """Local gain and offset that turn image into reference. Follows edges, so the statue is not tinted with the floor."""
    reference, image = reference.astype(np.float32), image.astype(np.float32)
    box = lambda v: cv2.blur(v, (radius, radius), borderType=cv2.BORDER_REFLECT)
    mean_i, mean_r = box(image), box(reference)
    gain = (box(image * reference) - mean_i * mean_r + eps) / (box(image * image) - mean_i ** 2 + eps)
    gain = np.clip(gain, .6, 1.5)
    offset = mean_r - gain * mean_i
    return cv2.GaussianBlur(gain, (0, 0), 3), cv2.GaussianBlur(offset, (0, 0), 3)


def cut_out(image, mask):
    """Refine a rough statue mask on this frame."""
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))
    label = np.full(mask.shape, cv2.GC_BGD, np.uint8)
    label[cv2.dilate(mask, kernel) > 0] = cv2.GC_PR_BGD
    label[mask > 0] = cv2.GC_PR_FGD
    label[cv2.erode(mask, kernel) > 0] = cv2.GC_FGD
    cv2.grabCut(image, label, None, np.zeros((1, 65)), np.zeros((1, 65)), 2, cv2.GC_INIT_WITH_MASK)
    found = ((label == cv2.GC_FGD) | (label == cv2.GC_PR_FGD)).astype(np.uint8)
    found = cv2.morphologyEx(found, cv2.MORPH_CLOSE, kernel)
    # A cut-out that suddenly grows or collapses is a miss: keep the carried one.
    return found if .75 < found.sum() / max(1, mask.sum()) < 1.3 else mask


def fill(field, valid):
    """Replace field where valid is 0 with a smooth continuation of its surroundings."""
    weight = valid.astype(np.float32)
    top, bottom = np.zeros_like(field), np.zeros(field.shape[:2], np.float32)
    for sigma in (6, 18, 50):
        w = cv2.GaussianBlur(weight, (0, 0), sigma)
        share = 1 if sigma == 6 else .02
        top += share * cv2.GaussianBlur(field * weight[..., None], (0, 0), sigma)
        bottom += share * w
    smooth = top / (bottom[..., None] + 1e-6)
    return np.where(valid[..., None] > 0, field, smooth)


def steady_bronze(frames, reach):
    """In this clip her hair, and in one frame all of her, flips from bronze to grey and back. Take the warmest colour the same
    point has within a few frames, where brightness agrees. Returns the change in Lab a and b for every frame."""
    labs = [cv2.cvtColor(f, cv2.COLOR_BGR2LAB).astype(np.float32) for f in frames]
    grey = [structure(f) for f in frames]
    forward = [dense(grey[i], grey[i + 1]) for i in range(len(frames) - 1)]
    back = [dense(grey[i + 1], grey[i]) for i in range(len(frames) - 1)]
    out = []
    for i, lab in enumerate(labs):
        best = cv2.GaussianBlur(lab, (0, 0), 1.5)
        start = best.copy()
        for way in (1, -1):
            flow = None
            for n in range(1, reach + 1):
                j = i + way * n
                if not 0 <= j < len(frames):
                    break
                step = forward[j - 1] if way > 0 else back[j]
                flow = step.copy() if flow is None else flow + pull(step, flow)
                seen = cv2.GaussianBlur(pull(labs[j], flow), (0, 0), 1.5)
                same = np.abs(seen[..., 0] - start[..., 0]) < 14
                warmer = same & (seen[..., 2] > best[..., 2]) & (seen[..., 2] - start[..., 2] < 22)
                best[warmer] = seen[warmer]
        out.append(cv2.GaussianBlur(best[..., 1:] - start[..., 1:], (0, 0), 1.5))
    return out


def up(field, shape, vector=False):
    out = cv2.resize(field, (shape[1], shape[0]), interpolation=cv2.INTER_LINEAR)
    return out * (shape[1] / field.shape[1]) if vector else out


def repair(task):
    cv2.setNumThreads(1)
    kind, join = task
    a, b, hold = join['a'], join['b'], join['hold']
    last, first = cv2.imread(source(kind, a)), cv2.imread(source(kind, b))
    shape = last.shape[:2]
    # flow: for a point in the last frame, where it sits in the new clip.
    camera, rest, last_small, first_small, scale, inliers = align(last, first)
    flow = camera + rest
    gain, offset = colour_model(last_small, pull(first_small, flow))
    statue = None
    if 'statue' in join:
        h, w = first_small.shape[:2]
        l, t, r, d = join['statue'][kind]
        label = np.zeros((h, w), np.uint8)
        cv2.grabCut(first_small, label, (int(l * w), int(t * h), int((r - l) * w), int((d - t) * h)), np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_RECT)
        statue = np.isin(label, (cv2.GC_FGD, cv2.GC_PR_FGD)).astype(np.uint8)
        # From here the correction lives on the new clip: frame b, not frame a.
        clear = (cv2.dilate(statue, np.ones((17, 17), np.uint8)) == 0).astype(np.uint8)
        gain, offset = fill(gain, pull(clear, flow)), fill(offset, pull(clear, flow))
        inside = pull(statue, flow) > 0
        lift = last_small[inside].mean(0) / np.maximum(1, pull(first_small, flow)[inside].mean(0))
        if '--debug' in sys.argv:
            print(kind, 'statue share', statue.mean().round(3), 'lift', lift.round(3))
    if join.get('steady'):
        images = [small(cv2.imread(source(kind, b + k))) for k in range(hold + join['steady'])]
        bronze = steady_bronze(images, join['steady'])
    os.makedirs(f'{OUT}/{kind}', exist_ok=True)
    previous = structure(first_small)
    carried = last.astype(np.float32)
    for k in range(hold):
        frame = cv2.imread(source(kind, b + k))
        frame_small = small(frame)
        current = structure(frame_small)
        if k:
            # Carry the correction, and the last frame, along with the movement inside the new clip.
            step = cv2.GaussianBlur(dense(current, previous), (0, 0), 2)
            rest, gain, offset = pull(rest, step), pull(gain, step), pull(offset, step)
            if statue is not None:
                statue = cut_out(frame_small, pull(statue, step))
            if k < len(BLEND):
                carried = pull(carried, up(step, shape, True))
        previous = current
        t = k / hold
        weight = 1 - t * t * (3 - 2 * t)
        if statue is not None and join.get('steady'):
            mask = cv2.GaussianBlur(cv2.dilate(statue, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 1.5)
            # Released over the last frames so the next, untouched, frame follows on.
            change = bronze[k] * mask[..., None] * min(1, (hold - k) / 12)
            lab = cv2.cvtColor(frame, cv2.COLOR_BGR2LAB).astype(np.float32)
            lab[..., 1:] += up(change, shape)
            frame = cv2.cvtColor(np.clip(lab + .5, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
        # The camera change is a plain shift and zoom, so it can be released slowly without bending straight lines.
        # What is left (her pose, small lens differences) is uneven and goes quickly.
        t = min(1, k / 12)
        flow = camera * weight + rest * (1 - t * t * (3 - 2 * t))
        out = pull(frame, up(flow, shape, True)).astype(np.float32)
        if join['colour']:
            matched = out * (1 + (up(gain, shape) - 1) * weight) + up(offset, shape) * weight
            if statue is not None:
                edge = up(cv2.GaussianBlur(pull(statue, flow).astype(np.float32), (0, 0), 1.2), shape)[..., None]
                matched = matched * (1 - edge) + out * (1 + (lift - 1) * weight) * edge
            out = matched
        if k < len(BLEND):
            out = out * (1 - BLEND[k]) + carried * BLEND[k]
        cv2.imwrite(f'{OUT}/{kind}/{b + k + 1:04d}.webp', np.clip(out + .5, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, SETS[kind]])
    move = np.linalg.norm(camera, axis=2).mean() * shape[1] / WORK
    return f'{kind:9s}{a} > {b}: scale {scale:.4f}, {inliers} matched points, camera moved {move:.1f}px of {shape[1]}'


if __name__ == '__main__':
    with Pool(min(4, os.cpu_count() or 1)) as pool:
        for line in pool.imap_unordered(repair, [(kind, join) for join in reversed(JOINS) if '--only' not in sys.argv or str(join['a']) in sys.argv for kind in SETS]):
            print(line, flush=True)
