'use server';

import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function uploadImageAction(formData: FormData) {
  try {
    const file = formData.get('file') as File;
    if (!file) throw new Error('No file provided');

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    return new Promise<{ success: boolean; url?: string; error?: string }>((resolve) => {
      cloudinary.uploader.upload_stream(
        { folder: 'fashion_nova' },
        (error, result) => {
          if (error) {
            console.error("Cloudinary upload error:", error);
            return resolve({ success: false, error: error.message });
          }
          if (result) {
            return resolve({ success: true, url: result.secure_url });
          }
          resolve({ success: false, error: 'Unknown upload error' });
        }
      ).end(buffer);
    });
  } catch (error: unknown) {
    return { success: false, error: error instanceof Error ? error.message : String(error) };
  }
}
