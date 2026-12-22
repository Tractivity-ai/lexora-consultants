// Decodes pieces of the film away from the page, so scrolling never waits for it. See filmVideo.js.
let decoder = null, busy = false, current = null;
const queue = [];

// Cut and scale one decoded video frame. Browsers that cannot do it in one call go through a canvas.
async function toBitmap(frame, { area, width, height }) {
  const { x, y, w, h } = area || { x: 0, y: 0, w: frame.displayWidth, h: frame.displayHeight };
  try {
    return await createImageBitmap(frame, x, y, w, h, width ? { resizeWidth: width, resizeHeight: height, resizeQuality: 'medium' } : {});
  } catch {
    const canvas = new OffscreenCanvas(width || w, height || h);
    const context = canvas.getContext('2d', { alpha: false });
    context.imageSmoothingQuality = 'high';
    context.drawImage(frame, x, y, w, h, 0, 0, canvas.width, canvas.height);
    return canvas.transferToImageBitmap();
  }
}
const refuse = (error) => postMessage({ error: String(error?.message || error) });

function output(frame) {
  const wants = current ? current.wants.filter((want) => want.at === frame.timestamp) : [];
  current?.jobs.push(Promise.all(wants.map(async (want) => {
    const bitmap = await toBitmap(frame, want);
    postMessage({ id: want.id, bitmap }, [bitmap]);
  })).finally(() => frame.close()));
}
async function run() {
  if (busy) return;
  busy = true;
  try {
    while (queue.length) {
      current = { ...queue.shift(), jobs: [] };
      if (!decoder) {
        decoder = new VideoDecoder({ output, error: refuse });
        decoder.configure({ codec: current.codec });
      }
      const last = Math.max(...current.wants.map((want) => want.at));
      for (let i = 0; i <= last; i++) decoder.decode(new EncodedVideoChunk({ type: i ? 'delta' : 'key', timestamp: i, data: current.units[i] }));
      await decoder.flush();
      if (current.jobs.length <= last) throw new Error('frames missing from piece');
      await Promise.all(current.jobs);
    }
  } catch (error) { refuse(error); }
  busy = false;
}
onmessage = ({ data }) => {
  const calm = data.urgent ? queue.findIndex((job) => !job.urgent) : -1;
  queue.splice(calm < 0 ? queue.length : calm, 0, data);
  run();
};
