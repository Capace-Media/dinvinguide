// The hosts and path that `images.remotePatterns` in next.config.js lets the
// Next.js image optimizer fetch. Keep the two in step: a test checks this list
// against the config.
export const OPTIMIZABLE_IMAGE_HOSTS: readonly string[] = [
  "media.dinvinguide.se",
  "cloud.dinvinguide.se",
];
const OPTIMIZABLE_IMAGE_PATH = "/wp-content/";

// Whether `next/image` can optimize this URL. WordPress content can link
// images on any host, and the optimizer rejects hosts outside
// `remotePatterns`, so those are served as they are.
export function isOptimizableImageSrc(src: string): boolean {
  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return false;
  }
  return (
    url.protocol === "https:" &&
    OPTIMIZABLE_IMAGE_HOSTS.includes(url.hostname) &&
    url.pathname.startsWith(OPTIMIZABLE_IMAGE_PATH)
  );
}
