import { v2 as cloudinary } from 'cloudinary';
import 'dotenv/config';
import fs from 'fs';

cloudinary.config({
  cloud_name: 'dmzkp55wq',
  api_key: '863535848473443',
  api_secret: 'FXfw5zTHskv4KAwnfjYwGNoPtdo'
});

async function uploadImages() {
  const images = [
    { name: 'men', path: '/home/silentshell/.gemini/antigravity/brain/78eaff6f-a2ce-46af-92f7-b8c91c52a265/menswear_category_cover_1774382900555.png' },
    { name: 'women', path: '/home/silentshell/.gemini/antigravity/brain/78eaff6f-a2ce-46af-92f7-b8c91c52a265/womenswear_category_cover_1774382914474.png' }
  ];

  const results: Record<string, string> = {};

  for (const img of images) {
    try {
      const result = await cloudinary.uploader.upload(img.path, {
        folder: 'fashion_nova/categories',
        public_id: img.name
      });
      console.log(`✅ Uploaded ${img.name}: ${result.secure_url}`);
      results[img.name] = result.secure_url;
    } catch (error) {
      console.error(`❌ Error uploading ${img.name}:`, error);
    }
  }

  return results;
}

uploadImages().then(res => {
  console.log('Final results:', JSON.stringify(res));
  process.exit();
});
