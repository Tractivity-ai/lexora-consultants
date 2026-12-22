// Playback rules shared by the two scroll films on /cinematic (Walkthrough and FinalScene).

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// The film may run fast to catch up with a flick, but it always runs: these cap how far one screen refresh can move it.
const MAX_RATE = 360; // film frames per second
const MAX_STEP = 7;   // film frames per screen refresh
const LEAD = 8;       // how far the playhead may run ahead of the picture while frames are still arriving

// Move the playhead towards the goal. It eases out, never overshoots and waits for the picture instead of running
// off and pulling the picture after it in one jump. Frames that can never load are stepped over.
export function advance({ head, goal, displayed, dt, isFailed, settle = 13 }) {
  const gap = goal - head;
  if (Math.abs(gap) < .02) return goal;
  const cap = Math.min(MAX_RATE * dt, MAX_STEP);
  let next = head + clamp(gap * (1 - Math.exp(-dt * settle)), -cap, cap);
  if (displayed >= 0) {
    const way = Math.sign(gap);
    let limit = displayed, room = LEAD;
    while (room > 0 && Math.abs(limit - displayed) < 400) { limit += way; if (!isFailed(limit)) room--; }
    if ((next - limit) * way > 0) next = (head - limit) * way > 0 ? head : limit;
  }
  return next;
}

// The frame to show: the one asked for, or the closest decoded frame on the way to it. Never one past it and never one
// behind the picture on screen, because stepping ahead and back again reads as flicker.
export function pickFrame(decoded, displayed, wanted) {
  if (decoded.has(wanted)) return wanted;
  let best = displayed, gap = displayed < 0 ? Infinity : Math.abs(displayed - wanted);
  const low = Math.min(displayed, wanted), high = Math.max(displayed, wanted);
  for (const k of decoded.keys()) {
    if (displayed >= 0 && (k < low || k > high)) continue;
    if (Math.abs(k - wanted) < gap) { gap = Math.abs(k - wanted); best = k; }
  }
  return best;
}

// How many frames behind the scroll the picture may fall before it stops playing through them. At full speed this is well over
// a second, more than a run of flicks builds up, so in practice it means a leap.
export const LEAP = 600;

// A deliberate leap (Home, End, the scrollbar, a restored position) or a network too slow to follow the scroll cannot be
// played through. The picture is held until the destination is decoded, dips to dark, changes there and comes back.
const DIP_MS = 170;
export function createDip() {
  let state = 'idle', shade = 0;
  return {
    get shade() { return shade; },
    get state() { return state; },
    get busy() { return state !== 'idle'; },
    request() { if (state === 'idle' || state === 'up') state = 'wait'; },
    cancel() { if (state === 'wait') state = shade > 0 ? 'up' : 'idle'; },
    // Start already dark: the other film has just gone dark for the same leap.
    arrive() { state = 'wait'; shade = 1; },
    // The other film takes over at full dark and brings the light back up itself.
    settle() { state = 'idle'; shade = 0; },
    // ready: the destination can be drawn. Returns true once, at full dark, when the caller should move the playhead there.
    update(dt, ready) {
      if (state === 'wait' && ready) state = 'down';
      if (state === 'down') {
        shade = Math.min(1, shade + dt * 1000 / DIP_MS);
        if (shade === 1) { state = 'up'; return true; }
      } else if (state === 'up') {
        shade = Math.max(0, shade - dt * 1000 / DIP_MS);
        if (shade === 0) state = 'idle';
      }
      return false;
    },
  };
}

// The decoded frame closest to a leap's destination. Normally it must be within a few frames; after a long wait anything in the room will do.
export function nearestTo(decoded, end, waited) {
  let best = -1, gap = waited > 2500 ? 60 : 4.5;
  for (const k of decoded.keys()) if (Math.abs(k - end) <= gap) { gap = Math.abs(k - end); best = k; }
  return best;
}

// A screen that cannot keep up draws the moving film with fewer pixels and returns to full sharpness when it rests.
// The threshold sits below 30 pictures a second, so a phone that caps itself there to save power stays sharp.
const SLOW_MS = 36, MOVING_DETAIL = .6;
let pace = 16, paced = 0, slow = false;
export const detail = {
  sample(ms) {
    if (slow || !(ms > 0 && ms < 250)) return;
    pace += (ms - pace) * .1;
    if (++paced >= 24 && pace > SLOW_MS) slow = true;
  },
  scale: (moving) => slow && moving ? MOVING_DETAIL : 1,
};

// One block of copy at a time: the old one leaves, then the new one arrives. It is timed rather than tied to scroll,
// so wherever the scroll rests the copy ends up complete, and nothing pops or overlaps.
const COPY_OUT = .14, COPY_IN = .26;
export function createCopyFade(count) {
  const values = new Array(count).fill(0);
  return {
    values,
    set(active) { values.fill(0); if (active >= 0) values[active] = 1; },
    // Returns true while something is still moving. enter: false holds new copy back while the film is racing past rooms.
    update(active, dt, enter = true) {
      let moving = false;
      const leaving = values.some((v, i) => i !== active && v > 0);
      for (let i = 0; i < count; i++) {
        if (i !== active) { if (values[i] > 0) { values[i] = Math.max(0, values[i] - dt / COPY_OUT); moving = true; } }
        else if (values[i] < 1 && !leaving && (enter || values[i] > 0)) { values[i] = Math.min(1, values[i] + dt / COPY_IN); moving = true; }
      }
      return moving || (active >= 0 && values[active] < 1);
    },
  };
}

// Which film owns the screen. Scroll position alone does not decide it: the Walkthrough gives way only once its last frame is
// on screen and the final scene has the matching first frame drawn, and the same applies on the way back.
export const handoff = {
  // remaining() is how many frames of that film lie between its end of the handoff and the scroll position.
  owner: 'walk',
  walkthrough: null, // { atEnd(), remaining(), take(dark), wake() } while the Walkthrough film is mounted
  final: null,       // { atStart(), remaining(), take(dark), wake() } while the final scene is mounted
  give(owner, dark = false) {
    if (this.owner === owner) return;
    this.owner = owner;
    const [next, last] = owner === 'final' ? [this.final, this.walkthrough] : [this.walkthrough, this.final];
    next?.take(dark);
    last?.wake();
  },
};
