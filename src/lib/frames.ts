export type Frame = ImageBitmap | HTMLImageElement;

/**
 * Loads one animation frame fully decoded, so the first time it is drawn costs
 * nothing. Decoding during a scroll is what makes image sequences stutter.
 */
export const loadFrame = async (url: string): Promise<Frame> => {
  const img = new Image();
  img.src = url;
  await img.decode();
  return 'createImageBitmap' in window ? createImageBitmap(img).catch(() => img) : img;
};
