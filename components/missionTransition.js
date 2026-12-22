// Match the camera and light on the final Mission frame to the following shot.
const clamp = x => Math.min(1, Math.max(0, x));
const ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export const MISSION_JOIN = 1387;
// The first frames of the final scene, and the Walkthrough's last frame, carry their grade in the file.
// scripts/repair-mission-handoff.py writes them.
export const HANDOFF_BAKED = 40;
const CAMERA_START = 1349;
const MAIN_GRADE = {
  multiply: [[0, 1, 1, 1], [.55, 1, 1, 1], [.72, 1, 1, 1], [.82, .94, .93, .93], [.93, .82, .80, .81], [1, .78, .76, .77]],
  lift: [[0, .006, .008, .004], [.18, .018, .018, .014], [.4, .012, .012, .009], [.72, 0, 0, 0], [1, 0, 0, 0]],
};
const NEXT_GRADE = {
  multiply: [[0, 1, 1, 1], [.16, .96, .95, .96], [.4, .97, .96, .97], [.7, 1, 1, 1], [1, 1, 1, 1]],
  lift: [[0, .006, .008, .004], [.18, 0, 0, 0], [.72, 0, 0, 0], [.9, .018, .016, .013], [1, .025, .022, .018]],
  tone: [[0, .5, .5, .5], [.62, .5, .5, .5], [.75, .52, .52, .51], [.85, .68, .68, .65], [.95, .94, .93, .9], [1, 1, .98, .94]],
};

export function missionCameraAmount(index) {
  return index >= CAMERA_START && index < MISSION_JOIN ? ease(CAMERA_START, MISSION_JOIN - 1, index) : 0;
}

// The measured difference between the two source cameras is roughly an 11% horizontal
// push and 9% vertical push. Apply this gradually to the outgoing footage.
export function missionCrop(index, set, crop, source) {
  const amount = missionCameraAmount(index);
  if (!amount) return null;
  const w = crop.w * (1 - .102346 * amount);
  const h = crop.h * (1 - .084134 * amount);
  let focusX = .5 + (.54446 - .5) / (crop.w / source[0]);
  if (set === 'portrait') {
    // The portrait files already follow the statue with an off-centre crop.
    const center = index >= 1374
      ? .46 - .04 * ease(1374, MISSION_JOIN, index)
      : .43 + .03 * ease(CAMERA_START, 1374, index);
    focusX = .5 + (.54446 - center) / (crop.w / source[0] / 3);
  }
  const x = crop.x + (crop.w - w) * clamp(focusX);
  const y = crop.y + (crop.h - h) * .2648;
  return { x, y, w, h };
}

function grade(context, values, amount, top, bottom, dest) {
  if (amount <= 0) return;
  const [dx, dy, dw, dh] = dest;
  const pass = (operation, stops, neutral) => {
    const gradient = context.createLinearGradient(0, top, 0, bottom);
    for (const [position, ...channels] of stops) {
      const color = channels.map(value => Math.round(255 * (neutral + (value - neutral) * amount)));
      gradient.addColorStop(position, `rgb(${color.join(' ')})`);
    }
    context.globalCompositeOperation = operation;
    context.fillStyle = gradient;
    context.fillRect(dx, dy, dw, dh);
  };
  pass('multiply', values.multiply, 1);
  pass('screen', values.lift, 0);
  if (values.tone) pass('soft-light', values.tone, .5);
  context.globalCompositeOperation = 'source-over';
}

export function gradeMissionOutgoing(context, index, dest) {
  if (index < CAMERA_START) return;
  if (index === MISSION_JOIN) return; // Graded in the file.
  const [, dy, , dh] = dest;
  // Match the incoming frame in output space as the camera comes into alignment.
  grade(context, MAIN_GRADE, missionCameraAmount(index), dy, dy + dh, dest);
}

export function gradeMissionIncoming(context, index, dest) {
  if (index < HANDOFF_BAKED) return;
  const amount = 1 - ease(12, 64, index);
  grade(context, NEXT_GRADE, amount, dest[1], dest[1] + dest[3], dest);
}
