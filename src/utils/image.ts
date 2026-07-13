/**
 * Client-side image helpers for the Owner Panel's photo-upload fields.
 *
 * Photos are stored as base64 data URLs directly inside ShopData (which
 * lives in localStorage), so every upload is downscaled + re-compressed
 * to JPEG first. This keeps a typical photo well under ~150KB instead of
 * multi-MB camera originals, which would otherwise blow past the
 * ~5-10MB localStorage quota after a handful of uploads.
 */

const MAX_DIMENSION = 1280;
const JPEG_QUALITY = 0.78;

export function isImageFile(file: File): boolean {
  return file.type.startsWith("image/");
}

/** Reads a File and resolves to a resized/compressed base64 JPEG data URL. */
export function fileToCompressedDataUrl(file: File, maxDimension = MAX_DIMENSION, quality = JPEG_QUALITY): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!isImageFile(file)) {
      reject(new Error("Selected file is not an image."));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the selected file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Could not decode the selected image."));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas not supported on this device."));
          return;
        }
        // Flatten transparency onto white so PNG/webp uploads still compress well as JPEG.
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/** Reads any small file (e.g. audio) straight to a base64 data URL, no resizing. */
export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the selected file."));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}

/** Rough size estimate (KB) of a base64 data URL, for owner-facing warnings. */
export function estimateDataUrlKB(dataUrl: string): number {
  const base64 = dataUrl.split(",")[1] || "";
  return Math.round((base64.length * 0.75) / 1024);
}
