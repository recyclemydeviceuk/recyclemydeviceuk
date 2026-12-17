export const IMAGE_TYPES = 'image/png,image/jpeg,image/webp';
const MAX_BYTES = 10 * 1024 * 1024;

/** Makes a picture small enough to upload quickly: at most `maxSide` pixels wide or high. */
export async function shrinkImage(file: File, maxSide: number, type: 'image/webp' | 'image/jpeg'): Promise<File> {
  if (!IMAGE_TYPES.includes(file.type) || !file.type) throw new Error(`${file.name} isn’t a JPG, PNG or WebP picture`);
  if (file.size > MAX_BYTES) throw new Error(`${file.name} is too big. Pictures can be up to 10MB.`);

  const picture = await createImageBitmap(file).catch(() => {
    throw new Error(`We couldn’t open ${file.name}. Please try another picture.`);
  });
  const scale = Math.min(1, maxSide / Math.max(picture.width, picture.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(picture.width * scale));
  canvas.height = Math.max(1, Math.round(picture.height * scale));
  const context = canvas.getContext('2d')!;
  if (type === 'image/jpeg') {
    context.fillStyle = '#fff'; // JPEG has no see-through areas
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  context.drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();

  // A browser that can't write WebP gives a PNG instead
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, type, 0.85));
  if (!blob) throw new Error(`We couldn’t open ${file.name}. Please try another picture.`);
  const ending = blob.type.split('/')[1];
  return new File([blob], `${file.name.replace(/\.[^.]+$/, '')}.${ending}`, { type: blob.type });
}

export const toDataUrl = (file: Blob) =>
  new Promise<string>((done, failed) => {
    const reader = new FileReader();
    reader.onload = () => done(String(reader.result));
    reader.onerror = () => failed(reader.error);
    reader.readAsDataURL(file);
  });
