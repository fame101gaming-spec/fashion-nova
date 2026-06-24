import { v2 as cloudinary } from 'cloudinary';
// Guaranteed Node 18+ environment, using global fetch

cloudinary.config({
  cloud_name: 'dmzkp55wq',
  api_key: '863535848473443',
  api_secret: 'FXfw5zTHskv4KAwnfjYwGNoPtdo',
});

const IMAGE_URLS = [
  'https://images.pexels.com/photos/1055691/pexels-photo-1055691.jpeg', // Floral Summer Maxi
  'https://images.pexels.com/photos/10026491/pexels-photo-10026491.jpeg', // Silk Camisole Top
  'https://images.pexels.com/photos/1381556/pexels-photo-1381556.jpeg', // High-Waist Performance Shorts
];

async function main() {
  for (const url of IMAGE_URLS) {
    try {
      console.log(`Uploading ${url}...`);
      const result = await cloudinary.uploader.upload(url, {
        folder: 'fashion_nova_demo',
      });
      console.log(`✅ Success: ${result.secure_url}`);
    } catch (e) {
      console.error(`❌ Failed to upload ${url}:`, e instanceof Error ? e.message : String(e));
    }
  }
}

main().catch(console.error);
