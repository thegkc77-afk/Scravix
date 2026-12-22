import { v2 as cloudinary } from 'cloudinary';
import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from './env.js';

const isConfigured = Boolean(
  env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET
);

if (isConfigured) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
  });
}

export const uploadAsset = async (file, folder = 'scravix/general', isPrivate = false) => {
  if (!file) return null;

  if (isConfigured) {
    const result = await cloudinary.uploader.upload(file.path, {
      folder,
      resource_type: 'auto',
      type: isPrivate ? 'authenticated' : 'upload',
    });
    await fs.unlink(file.path).catch(() => {});
    return {
      url: result.secure_url,
      publicId: result.public_id,
      provider: 'cloudinary',
    };
  }

  // Safe local fallback when Cloudinary credentials are not configured
  const relativePath = `/uploads/${path.basename(file.path)}`;
  return {
    url: relativePath,
    publicId: path.basename(file.path),
    provider: 'local',
  };
};
