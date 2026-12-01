/**
 * Client-side image downscaling used before uploading thesis pictures.
 * Cards show images at most ~420 CSS px wide, so 1200 px covers 2.5x screens.
 */
export const MAX_IMAGE_WIDTH = 1200;
export const IMAGE_QUALITY = 0.8;

function loadImage(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Unable to decode image'));
    };
    img.src = url;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise(resolve => canvas.toBlob(resolve, type, quality));
}

/**
 * Returns a WebP (or JPEG where WebP encoding is unsupported) version of the image,
 * resized to MAX_IMAGE_WIDTH. If the result is not smaller, the original is returned.
 */
export async function compressImage(blob: Blob, maxWidth = MAX_IMAGE_WIDTH, quality = IMAGE_QUALITY): Promise<{ blob: Blob; ext: string }> {
  const img = await loadImage(blob);
  const scale = Math.min(1, maxWidth / img.naturalWidth);
  const w = Math.round(img.naturalWidth * scale);
  const h = Math.round(img.naturalHeight * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { blob, ext: extFromType(blob.type) };
  }
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, w, h);

  let out = await canvasToBlob(canvas, 'image/webp', quality);
  if (!out || out.type !== 'image/webp') {
    // Safari < 16 cannot encode WebP: fall back to JPEG on a white background
    ctx.globalCompositeOperation = 'destination-over';
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    out = await canvasToBlob(canvas, 'image/jpeg', quality);
  }
  if (!out || out.size >= blob.size) {
    return { blob, ext: extFromType(blob.type) };
  }
  return { blob: out, ext: extFromType(out.type) };
}

export function extFromType(type: string): string {
  switch (type) {
    case 'image/webp': return 'webp';
    case 'image/png': return 'png';
    case 'image/jpeg':
    case 'image/jpg': return 'jpg';
    case 'application/pdf': return 'pdf';
    default: return 'bin';
  }
}

/** Safe, unique storage key: avoids overwriting another thesis's file with the same name. */
export function storageName(originalName: string, ext: string): string {
  const base = originalName
    .replace(/\.[^.]+$/, '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'file';
  const stamp = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  return `${base}-${stamp}.${ext}`;
}
