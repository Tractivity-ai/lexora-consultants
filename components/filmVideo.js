// The film as short pieces of H.264 instead of one picture per frame (see scripts/encode-film-video.py). Used by the /film-test page.
//
// A piece is 8 frames beginning with a key frame. The browser's video decoder turns it back into single frames, so the players keep
// choosing exactly which frame to show in either direction, as they do with pictures. Any failure here is final for the visit: the
// player then goes back to the pictures.

const GOP = 8;
export const canPlayFilm = () => typeof VideoDecoder === 'function' && typeof Worker === 'function' && typeof OffscreenCanvas === 'function';

// "avc1.PPCCLL" from the stream's own header, so it always matches how the film was encoded.
function codecOf(bytes) {
  for (let i = 0; i + 6 < bytes.length; i++) {
    if (bytes[i] === 0 && bytes[i + 1] === 0 && bytes[i + 2] === 1 && (bytes[i + 3] & 31) === 7) {
      return 'avc1.' + [...bytes.subarray(i + 4, i + 7)].map((b) => b.toString(16).padStart(2, '0')).join('');
    }
  }
  throw new Error('unreadable piece');
}
function unpack(buffer) {
  const view = new DataView(buffer), count = view.getUint32(0, true);
  if (!count || count > GOP) throw new Error('unreadable piece');
  const units = [];
  let at = 4 + count * 4;
  for (let i = 0; i < count; i++) { const size = view.getUint32(4 + i * 4, true); units.push(new Uint8Array(buffer, at, size)); at += size; }
  return units;
}

export function openFilm(name, total) {
  let worker = null, codec = '', closed = false, nextId = 0;
  const wanted = new Map(); // request id -> { resolve, reject }
  const batch = new Map(); // piece number -> requests made in this moment

  function fail(error) {
    const lost = [...wanted.values()];
    wanted.clear(); batch.clear();
    worker?.terminate();
    worker = null;
    for (const want of lost) want.reject(error);
  }
  function send() {
    if (closed) return;
    if (!worker) {
      worker = new Worker(new URL('./filmVideo.worker.js', import.meta.url), { type: 'module' });
      worker.onerror = () => fail(new Error('video worker failed'));
      worker.onmessage = ({ data }) => {
        if (data.error) { fail(new Error(data.error)); return; }
        const want = wanted.get(data.id);
        wanted.delete(data.id);
        if (want) want.resolve(data.bitmap); else data.bitmap.close();
      };
    }
    // Requests made in the same moment for the same piece are answered by one pass through it.
    for (const job of batch.values()) worker.postMessage(job);
    batch.clear();
  }

  return {
    // The frames that arrive together with this one.
    piece(index) {
      const first = Math.floor(index / GOP) * GOP;
      return Array.from({ length: Math.min(GOP, total - first) }, (_, i) => first + i);
    },
    // Download the piece holding this frame. Gives one token per frame, in the order of piece().
    async load(index, options) {
      const number = Math.floor(index / GOP);
      const response = await fetch('/cinematic/film-video/' + name + '/' + String(number).padStart(4, '0') + '.bin?v=1', options);
      if (!response.ok) throw new Error(response.status);
      const units = unpack(await response.arrayBuffer());
      if (!codec) {
        const found = codecOf(units[0]);
        if (!(await VideoDecoder.isConfigSupported({ codec: found })).supported) throw new Error('unsupported');
        codec = found;
      }
      return units.map((_, at) => ({ units, number, at }));
    },
    // area: the part of the frame to keep (all of it when null), scaled to width x height when given.
    // urgent: ahead of everything already waiting, for when the film starts to race.
    bitmap(token, area, width, height, urgent = false) {
      return new Promise((resolve, reject) => {
        if (closed) { reject(new Error('closed')); return; }
        const id = nextId++;
        wanted.set(id, { resolve, reject });
        if (!batch.size) queueMicrotask(send);
        if (!batch.has(token.number)) batch.set(token.number, { codec, units: token.units, wants: [], urgent: false });
        const job = batch.get(token.number);
        job.urgent ||= urgent;
        job.wants.push({ id, at: token.at, area, width, height });
      });
    },
    close() { closed = true; fail(new Error('closed')); },
  };
}
