/** Image types accepted for the avatar selection (the server accepts webp, jpeg and png) */
export const ACCEPTED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];

/** Server rejects avatar files larger than this */
export const MAX_UPLOAD_IMAGE_BYTES = 200 * 1024;

type ResizeImageOptions = {
  /** Output width and height in pixels (square image) */
  size?: number;
  /** Encoder quality, 0..1 */
  quality?: number;
  /** Output file name without extension */
  fileName?: string;
};

const loadImage = (file: Blob): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not read the selected image."));
    };

    image.src = objectUrl;
  });

const canvasToBlob = (
  canvas: HTMLCanvasElement,
  type: string,
  quality: number
): Promise<Blob | null> =>
  new Promise((resolve) => canvas.toBlob(resolve, type, quality));

/**
 * Resize image client-side to a square avatar (center-crop, "cover"), encoded as webp (or jpeg, if the browser can not encode webp).
 */
export const resizeImage = async (
  file: File,
  { size = 256, quality = 0.85, fileName = "avatar" }: ResizeImageOptions = {}
): Promise<File> => {
  const image = await loadImage(file);

  const sourceWidth = image.naturalWidth;
  const sourceHeight = image.naturalHeight;
  if (!sourceWidth || !sourceHeight)
    throw new Error("Could not read the selected image.");

  // Center-crop the largest possible square
  const cropSize = Math.min(sourceWidth, sourceHeight);
  const cropX = (sourceWidth - cropSize) / 2;
  const cropY = (sourceHeight - cropSize) / 2;

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;

  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not process the selected image.");

  // Fill background for transparent images (jpeg has no alpha channel)
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, size, size);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(image, cropX, cropY, cropSize, cropSize, 0, 0, size, size);

  // Browsers that can not encode webp silently fall back to png - use jpeg in that case
  let blob = await canvasToBlob(canvas, "image/webp", quality);
  if (!blob || blob.type !== "image/webp") {
    blob = await canvasToBlob(canvas, "image/jpeg", quality);
  }

  if (!blob) throw new Error("Could not process the selected image.");

  const extension = blob.type === "image/webp" ? "webp" : "jpg";

  return new File([blob], `${fileName}.${extension}`, {
    type: blob.type,
    lastModified: Date.now(),
  });
};
