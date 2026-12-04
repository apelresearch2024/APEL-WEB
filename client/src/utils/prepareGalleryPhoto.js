const supportedTypes = ['image/jpeg', 'image/png', 'image/webp'];
const maximumEdge = 1600;

export async function prepareGalleryPhoto(file) {
  if (!supportedTypes.includes(file.type)) {
    throw new Error('Choose a JPEG, PNG, or WebP photo.');
  }

  let image;
  try {
    image = await createImageBitmap(file);
  } catch {
    throw new Error('This photo could not be opened. Choose a different image.');
  }

  try {
    const scale = Math.min(1, maximumEdge / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('This browser could not prepare the photo.');
    context.imageSmoothingQuality = 'high';
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.85));
    if (!blob) throw new Error('This browser could not prepare the photo.');

    const extension = blob.type === 'image/webp' ? 'webp' : 'png';
    const name = file.name.replace(/\.[^.]+$/, '');
    return new File([blob], `${name}.${extension}`, { type: blob.type });
  } finally {
    image.close();
  }
}
