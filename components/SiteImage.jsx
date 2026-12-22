import Image from 'next/image';

// Room pictures and uploads, served as WebP at the size the screen needs. The pictures are shown cropped by CSS
// (object-fit: cover), so width and height only describe the shape of the source plates.
export default function SiteImage({ src, alt = '', sizes, position, eager = false }) {
  const style = position ? { objectPosition: position } : undefined;
  const loading = eager ? 'eager' : 'lazy', fetchPriority = eager ? 'high' : undefined;
  // Only plain site paths can be resized. Anything else an editor pastes in is shown as it is.
  if (!/^\/(?!\/)[^?]+\.(?:jpe?g|png|webp|avif)$/i.test(src || '')) return <img src={src} alt={alt} style={style} loading={loading} fetchPriority={fetchPriority} decoding="async" />;
  return <Image src={src} alt={alt} width={1344} height={752} sizes={sizes} style={style} loading={loading} fetchPriority={fetchPriority} decoding="async" />;
}
