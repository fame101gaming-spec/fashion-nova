import { v2 as cloudinary } from 'cloudinary';
// Node 18+ has built-in fetch, removing node-fetch import to unblock the build

cloudinary.config({
  cloud_name: 'dmzkp55wq',
  api_key: '863535848473443',
  api_secret: 'FXfw5zTHskv4KAwnfjYwGNoPtdo',
});

const IMAGE_URLS = [
  // Dresses Category
  'https://images.unsplash.com/photo-1515347619362-e6fdef0659cb?q=80&w=1000&auto=format&fit=crop',
  // Activewear Category
  'https://images.unsplash.com/photo-1518310383802-640c2de311b2?q=80&w=1000&auto=format&fit=crop',
  // Tops Category
  'https://images.unsplash.com/photo-1503342394128-c104d54dba01?q=80&w=1000&auto=format&fit=crop',

  // Banners
  'https://images.unsplash.com/photo-1469334031218-e382a71b716b?q=80&w=2000&auto=format&fit=crop',

  // Products
  'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?q=80&w=800&auto=format&fit=crop', // Midnight Black Bodycon Dress
  'https://images.unsplash.com/photo-1572804013309-82a88b4ee370?q=80&w=800&auto=format&fit=crop', // Floral Summer Maxi
  'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?q=80&w=800&auto=format&fit=crop', // Ribbed Knit Crop Top
  'https://images.unsplash.com/photo-1506629082955-511b1aa562c8?q=80&w=800&auto=format&fit=crop', // Seamless Workout Leggings
  'https://images.unsplash.com/photo-1485230895905-eb56f66378ea?q=80&w=800&auto=format&fit=crop', // Silk Camisole Top
  'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?q=80&w=800&auto=format&fit=crop', // Elegant Evening Gown
  'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=800&auto=format&fit=crop', // Cotton Essential T-Shirt
  'https://images.unsplash.com/photo-1599058945522-28d584b6f4ff?q=80&w=800&auto=format&fit=crop', // High-Waist Performance Shorts
  'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?q=80&w=800&auto=format&fit=crop', // Classic Denim Jacket
  'https://images.unsplash.com/photo-1612336307429-8a898d10e223?q=80&w=800&auto=format&fit=crop', // Wrap Front Midi Dress
  'https://images.unsplash.com/photo-1606902965551-dce093cda6e7?q=80&w=800&auto=format&fit=crop', // Athletic Sports Bra
  'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=800&auto=format&fit=crop'  // Oversized Graphic Hoodie
];

async function main() {
  console.log('Uploading images to Cloudinary securely...');
  
  for (const url of IMAGE_URLS) {
    try {
      console.log(`Uploading ${url}...`);
      // Cloudinary's upload API can take direct HTTP URLs
      const result = await cloudinary.uploader.upload(url, {
        folder: 'fashion_nova_demo',
        use_filename: true,
        unique_filename: true,
      });
      console.log(`✅ Success: ${result.secure_url}`);
    } catch (e) {
      console.error(`❌ Failed to upload ${url}:`, e instanceof Error ? e.message : String(e));
    }
  }
}

main().catch(console.error);
