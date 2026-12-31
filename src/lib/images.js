const ALLOWED_IMAGE_HOSTS = new Set([
  "i.ibb.co",
  "img.freepik.com",
  "i.pravatar.cc",
  "i.pinimg.com",
]);

export const DEFAULT_DOCTOR_IMAGE = "/homepage/Robert James.jpg";

export function getSafeImageSrc(src, fallback = DEFAULT_DOCTOR_IMAGE) {
  if (!src || typeof src !== "string") {
    return fallback;
  }

  if (src.startsWith("/")) {
    return src;
  }

  try {
    const url = new URL(src);
    if (url.protocol === "https:" && ALLOWED_IMAGE_HOSTS.has(url.hostname)) {
      return src;
    }
  } catch {
    return fallback;
  }

  return fallback;
}
