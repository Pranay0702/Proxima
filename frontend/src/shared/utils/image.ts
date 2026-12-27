import { useEffect, useState } from 'react';

export const IMAGE_TYPES = 'image/jpeg,image/png,image/webp,image/gif';
const MAX_SIZE = 2 * 1024 * 1024;

// The reason a file cannot be uploaded, or null when it is fine. The server checks again.
export function imageProblem(file: File): string | null {
  if (!IMAGE_TYPES.split(',').includes(file.type)) return 'Only JPG, PNG, WebP and GIF images are allowed';
  return file.size > MAX_SIZE ? 'Image is too large. Max 2MB.' : null;
}

// Returns a URL for showing an image. Picked files get a temporary one, released when they change.
export function useImageUrl(image: string | File | null | undefined): string | undefined {
  const [preview, setPreview] = useState<string>();
  useEffect(() => {
    if (!(image instanceof File)) return setPreview(undefined);
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);
  return image instanceof File ? preview : image ?? undefined;
}
