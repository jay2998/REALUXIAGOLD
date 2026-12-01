/**
 * Seeds the 5 real REALUXIA GOLD listings.
 *
 * - Uploads images/videos from ../../assets/images/Properties to Cloudinary
 * - Creates/updates Property rows (matched by title, safe to re-run)
 *
 * Usage:  node scripts/seed-real-properties.js [--force]
 * Requires DATABASE_URL + CLOUDINARY_* in Backend/.env and `npx prisma generate`.
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const path = require('path');
const fs = require('fs');
const cloudinary = require('cloudinary').v2;
const { PrismaClient } = require('../generated/prisma');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const prisma = new PrismaClient();
const ASSETS = path.join(__dirname, '../../assets/images/Properties');
const FORCE = process.argv.includes('--force');

const CITY_COORDS = {
  Lahore: { lat: 31.5204, lng: 74.3587 },
  Gujranwala: { lat: 32.1877, lng: 74.1945 },
};

const PROPERTIES = [
  {
    key: 'property1',
    title: 'One Kanal Luxury Double Unit Owner-Built House — Sector D, OPF Lahore',
    type: 'SALE',
    category: 'HOUSE',
    price: 77000000,
    city: 'Lahore',
    location: 'Sector D, Overseas Housing Society (OPF), near Wapda Town & DHA Rahber',
    address: 'Sector D, Overseas Housing Society (OPF), Lahore',
    beds: 0,
    baths: 0,
    size: '1 Kanal',
    description:
      'One Kanal double unit modern and luxurious owner built premium house is available for sale at prime location of Sector D, Overseas Housing Society (OPF) near Wapda Town, Valencia Town, LDA Avenue 1 and DHA Rahber Lahore with following benefits:\n' +
      '1. Near Grand Mosque, main boulevard, park, commercial area\n' +
      '2. High rental value of about PKR 25 Lacs\n' +
      '3. Prices are increasing\n' +
      '4. Available at investor rate\n' +
      '5. Future investment as located in near vicinity of developed societies, Nawab Shareef Cancer Hospital, Ring Road and Motorway M2 and commercial hub, so has potential of high profit return',
    amenities: ['Corner Location', 'Park Nearby', 'Commercial Area Nearby', 'High Rental Yield', 'Motorway Access'],
    images: [
      'House1.0.jpeg', 'House1.1.jpeg', 'House1.2.jpeg',
      'WhatsApp Image 2026-11-30 at 10.38.57 AM.jpeg',
      'WhatsApp Image 2026-11-30 at 10.38.58 AM.jpeg',
      'WhatsApp Image 2026-11-30 at 10.38.58 AM (1).jpeg',
      'WhatsApp Image 2026-11-30 at 10.38.58 AM (2).jpeg',
      'WhatsApp Image 2026-11-30 at 10.39.06 AM.jpeg',
      'WhatsApp Image 2026-11-30 at 10.39.07 AM.jpeg',
      'WhatsApp Image 2026-11-30 at 10.39.08 AM.jpeg',
      'WhatsApp Image 2026-11-30 at 10.39.08 AM (1).jpeg',
      'WhatsApp Image 2026-11-30 at 10.39.08 AM (2).jpeg',
      'WhatsApp Image 2026-11-30 at 10.39.08 AM (3).jpeg',
      'WhatsApp Image 2026-11-30 at 10.39.09 AM.jpeg',
      'WhatsApp Image 2026-11-30 at 10.39.09 AM (1).jpeg',
      'WhatsApp Image 2026-11-30 at 10.39.09 AM (2).jpeg',
    ],
    videos: [],
  },
  {
    key: 'property2',
    title: 'Ten Marla Double Storey Brand New Owner-Built House — G Block DHA Gujranwala',
    type: 'SALE',
    category: 'HOUSE',
    price: 40000000,
    city: 'Gujranwala',
    location: 'G Block, DHA Gujranwala',
    address: 'G Block, DHA, Gujranwala',
    beds: 4,
    baths: 5,
    size: '10 Marla',
    description:
      'Ten Marla Double Storey Brand New Owner Built House for Sale in G Block DHA Gujranwala with following features:\n' +
      '1. Bedrooms - 4\n2. Bathrooms - 5\n3. Drawing, Dining Room\n4. TV Lounge\n5. Store room\n6. Kitchens - 2\n7. Lawn area\n8. Near Mosque, Park and Commercial Area\n9. Second Corner House\n\nOwner Demand - PKR 40 Millions (Negotiable)',
    amenities: ['Corner Plot', 'Lawn', 'Store Room', 'TV Lounge', '2 Kitchens', 'Park Nearby', 'Mosque Nearby', 'Commercial Area Nearby'],
    images: [],
    videos: ['Property2.0.mp4'],
  },
  {
    key: 'property3',
    title: 'Five Marla Double Storey House — Ajwa Housing Society Gujranwala',
    type: 'SALE',
    category: 'HOUSE',
    price: 16500000,
    city: 'Gujranwala',
    location: 'Ajwa Housing Society, Gujranwala',
    address: 'Ajwa Housing Society, Gujranwala',
    beds: 4,
    baths: 5,
    size: '5 Marla',
    description:
      'Brand New beautiful double storey five marla house at prime location is for sale in Ajwa Housing Society Gujranwala with following features / benefits:\n' +
      '1. Bedrooms - 4\n2. Bathrooms - 5\n3. Drawing / Dining - 1 room\n4. Living room - 2\n5. Kitchen - 1\n6. Store room - 1\n7. Carparking and open area etc\n8. Adjacent to Master City, Canal, Gujranwala - Sialkot / Lahore Road\n9. Near Grand Mosque, Parks, Commercial area & Gujranwala Expressway and commercial hub\n\nOwner Demand - PKR 16.5 M (One Crore & Sixty Five Lac) (Negotiable)',
    amenities: ['Car Parking', 'Open Area', 'Store Room', 'Park Nearby', 'Mosque Nearby', 'Commercial Area Nearby', 'Expressway Access'],
    images: [],
    videos: ['Property3.0.mp4'],
  },
  {
    key: 'property4',
    title: 'Five Marla Double Storey Double Unit House — Ajwa Housing Society Gujranwala',
    type: 'SALE',
    category: 'HOUSE',
    price: 15000000,
    city: 'Gujranwala',
    location: 'Ajwa Housing Society, Gujranwala',
    address: 'Ajwa Housing Society, Gujranwala',
    beds: 4,
    baths: 5,
    size: '5 Marla',
    description:
      'Brand New beautiful double storey, double unit five marla house at prime location is for sale in Ajwa Housing Society Gujranwala with following features / benefits:\n' +
      '1. Bedrooms - 4\n2. Bathrooms - 5\n3. Drawing / Dining - 1 room\n4. Living room - 2\n5. Kitchen - 1\n6. Store room - 1\n7. Carparking and open area etc\n8. Adjacent to Master City, Canal, Gujranwala - Sialkot / Lahore Road\n9. Near Grand Mosque, Parks, Commercial area & Gujranwala Expressway and commercial hub\n\nOwner Demand - PKR 15 M (One Crore & Fifty Lac) (Negotiable)',
    amenities: ['Double Unit', 'Car Parking', 'Open Area', 'Store Room', 'Park Nearby', 'Mosque Nearby', 'Commercial Area Nearby', 'Expressway Access'],
    images: [],
    videos: ['Property4.0.mp4'],
  },
  {
    key: 'property5',
    title: 'Five Marla Triple Storey Double Unit House — Iqbal Town, Rahwali Cantt Gujranwala',
    type: 'SALE',
    category: 'HOUSE',
    price: 21000000,
    city: 'Gujranwala',
    location: 'Iqbal Town, Rahwali Cantt, Gujranwala',
    address: 'Iqbal Town, Rahwali Cantt, Gujranwala',
    beds: 6,
    baths: 6,
    size: '5 Marla',
    description:
      'Brand New beautiful triple storey, five marla double unit house at prime location is for sale in Iqbal Town Rahwali Cantt Gujranwala with following features / benefits:\n' +
      '1. Bedrooms - 6\n2. Bathrooms - 6\n3. Drawing / Dining - 2 rooms\n4. Living room - 2\n5. Kitchen - 2\n6. Store room - 1\n7. Carparking and open area etc\n8. One marla is large and equal to 272 sqft\n9. Adjacent to DC Colony and main commercial hub of Gujranwala Cantt Road\n10. Near Grand Mosque, Parks, Commercial area & Gujranwala-Lahore GT Road\n\nOwner Demand - PKR 21 M (Negotiable)',
    amenities: ['Triple Storey', 'Double Unit', '6 Bedrooms', 'Car Parking', 'Open Area', 'Store Room', 'Park Nearby', 'Mosque Nearby', 'Commercial Area Nearby'],
    images: [],
    videos: ['Property5.0.mp4', 'Property5.1.mp4'],
  },
];

async function uploadToCloudinary(absPath, resourceType) {
  const result = await cloudinary.uploader.upload(absPath, {
    folder: resourceType === 'video' ? 'realuxia_properties/videos' : 'realuxia_properties',
    resource_type: resourceType,
    use_filename: true,
    unique_filename: true,
  });
  return result.secure_url;
}

async function getOrCreateAgent() {
  const existing =
    (await prisma.user.findFirst({ where: { role: 'ADMIN' } })) ||
    (await prisma.user.findFirst({ where: { role: 'AGENT' } }));
  if (existing) return existing;

  const bcrypt = require('bcryptjs');
  return prisma.user.create({
    data: {
      email: 'listings@realuxia.com',
      password: await bcrypt.hash('Password123!', 12),
      name: 'Realuxia Listings',
      role: 'AGENT',
      isVerified: true,
      city: 'Lahore',
    },
  });
}

async function main() {
  console.log('Seeding real properties...');
  const agent = await getOrCreateAgent();
  console.log(`Using agent: ${agent.email} (${agent.id})`);

  for (const p of PROPERTIES) {
    const dir = path.join(ASSETS, p.key);

    // Upload media
    const imageUrls = [];
    for (const img of p.images) {
      const abs = path.join(dir, img);
      if (!fs.existsSync(abs)) { console.warn(`  ! missing image ${abs}`); continue; }
      imageUrls.push(await uploadToCloudinary(abs, 'image'));
      console.log(`  uploaded image ${img}`);
    }

    let videoUrl = null;
    for (const vid of p.videos) {
      const abs = path.join(dir, vid);
      if (!fs.existsSync(abs)) { console.warn(`  ! missing video ${abs}`); continue; }
      const url = await uploadToCloudinary(abs, 'video');
      if (!videoUrl) videoUrl = url; // first video is the featured videoUrl
      console.log(`  uploaded video ${vid}`);
      // extra videos are kept as additional Image rows is NOT done; videoUrl holds the first.
      // Store remaining videos as image rows so clients can still reach them via the media list.
      if (videoUrl !== url) imageUrls.push(url);
    }

    const coords = CITY_COORDS[p.city] || {};
    const data = {
      title: p.title,
      type: p.type,
      category: p.category,
      price: p.price,
      city: p.city,
      location: p.location,
      address: p.address,
      lat: coords.lat ?? null,
      lng: coords.lng ?? null,
      beds: p.beds,
      baths: p.baths,
      size: p.size,
      description: p.description,
      status: 'AVAILABLE',
      isFeatured: true,
      amenities: p.amenities,
      agentId: agent.id,
      videoUrl,
    };

    const existing = await prisma.property.findFirst({ where: { title: p.title } });
    let property;
    if (existing && !FORCE) {
      await prisma.image.deleteMany({ where: { propertyId: existing.id } });
      property = await prisma.property.update({
        where: { id: existing.id },
        data: { ...data, images: { create: imageUrls.map((url) => ({ url })) } },
      });
      console.log(`  updated existing: ${p.title}`);
    } else {
      if (existing) await prisma.property.delete({ where: { id: existing.id } });
      property = await prisma.property.create({
        data: { ...data, images: { create: imageUrls.map((url) => ({ url })) } },
      });
      console.log(`  created: ${p.title}`);
    }
    console.log(`    -> id ${property.id} | images: ${imageUrls.length} | video: ${videoUrl ? 'yes' : 'no'}`);
  }

  console.log('Done.');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
