type ImageMetadata = {
  width: number | null;
  height: number | null;
  mimeType?: string | null;
};

let sharpLoader: Promise<any> | null = null;

async function getSharp(): Promise<any | null> {
  if (!sharpLoader) sharpLoader = import("sharp");
  try {
    const mod = await sharpLoader;
    return mod?.default ?? mod;
  } catch {
    return null;
  }
}

export async function getImageMetadata(buffer: Buffer): Promise<ImageMetadata> {
  const sharp = await getSharp();
  if (!sharp) return { width: null, height: null };
  const meta = await sharp(buffer).metadata();
  return { width: meta.width ?? null, height: meta.height ?? null, mimeType: meta.format ? `image/${meta.format}` : null };
}

export async function optimizeImage(buffer: Buffer, options: { maxWidth?: number; quality?: number } = {}) {
  const sharp = await getSharp();
  if (!sharp) return buffer;
  return sharp(buffer)
    .rotate()
    .resize({ width: options.maxWidth ?? 1800, withoutEnlargement: true })
    .webp({ quality: options.quality ?? 82 })
    .toBuffer();
}

export async function generateThumbnail(buffer: Buffer) {
  const sharp = await getSharp();
  if (!sharp) return null;
  return sharp(buffer).rotate().resize({ width: 320, height: 180, fit: "cover" }).webp({ quality: 72 }).toBuffer();
}

export async function convertToWebp(buffer: Buffer) {
  const sharp = await getSharp();
  if (!sharp) return buffer;
  return sharp(buffer).rotate().webp({ quality: 82 }).toBuffer();
}
