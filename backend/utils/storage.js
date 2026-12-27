import fs from 'fs/promises';
import path from 'path';
import { v2 as cloudinary } from 'cloudinary';
import { UPLOAD_DIR } from '../middleware/upload.middleware.js';

// Moves an uploaded image to its permanent place and returns the value to save.
// Cloudinary is used when CLOUDINARY_URL is set, which hosts that wipe their disk need.
// Otherwise the file stays in backend/uploads.
export async function storeImage(file, name) {
  if (!process.env.CLOUDINARY_URL) return `uploads/${path.basename(file.path)}`;
  try {
    const result = await cloudinary.uploader.upload(file.path, {
      folder: 'proxima',
      public_id: name, // the same name every time, so a new photo replaces the old one
      overwrite: true,
      invalidate: true,
    });
    return result.secure_url;
  } finally {
    await fs.unlink(file.path).catch(() => {});
  }
}

// Deletes a stored image. "name" is the one it was stored under.
export async function removeImage(value, name) {
  try {
    if (value?.startsWith('uploads/')) {
      await fs.unlink(path.join(UPLOAD_DIR, path.basename(value)));
    } else if (value && process.env.CLOUDINARY_URL && value.includes('res.cloudinary.com')) {
      await cloudinary.uploader.destroy(`proxima/${name}`, { invalidate: true });
    }
  } catch (e) {
    // The post is already gone, so a leftover file is only worth a log line.
    console.error('Could not delete image:', e.message);
  }
}
