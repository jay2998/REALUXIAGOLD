const fs = require('fs/promises');
const path = require('path');
const { PrismaClient } = require('../Backend/generated/prisma');
const { uploadImage } = require('../Backend/utils/cloudinary');

require('dotenv').config({ path: path.join(__dirname, '..', 'Backend', '.env') });

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error('ERROR: DATABASE_URL is not set. Please check your Backend/.env file.');
  process.exit(1);
}

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: databaseUrl,
    },
  },
});

const DATA_DIR = path.join(__dirname, '..', 'Backend', 'data');
const UPLOADS_DIR = path.join(__dirname, '..', 'Backend', 'uploads');

async function migrate() {
  try {
    console.log('Starting migration to MongoDB Atlas...');

    // Helper to ensure valid MongoDB ObjectIds
    // If your JSON IDs are not 24-char hex, we map them to stay consistent
    const idMap = new Map();
    const toObjectId = (oldId) => {
      if (!oldId) return undefined;
      if (/^[0-9a-fA-F]{24}$/.test(oldId)) return oldId;
      if (idMap.has(oldId)) return idMap.get(oldId);
      const newId = Math.floor(Math.random() * 0xFFFFFFFFFFFFFFFF).toString(16).padEnd(24, '0');
      idMap.set(oldId, newId);
      return newId;
    };

    // Load JSON data
    const users = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'users.json'), 'utf8'));
    const properties = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'properties.json'), 'utf8'));

    // Migrate Users
    console.log(`Migrating ${users.length} users...`);
    for (const user of users) {
      await prisma.user.upsert({
        where: { email: user.email },
        update: {},
        create: {
          id: toObjectId(user.id),
          email: user.email,
          password: user.password,
          name: user.name,
          role: user.role || 'tenant',
          phone: user.phone,
          city: user.city,
          createdAt: new Date(user.createdAt),
        },
      });
    }

    // Migrate Properties
    console.log(`Migrating ${properties.length} properties...`);
    for (const prop of properties) {
      const createdProp = await prisma.property.create({
        data: {
          id: toObjectId(prop.id),
          title: prop.title,
          type: prop.type,
          category: prop.category,
          price: prop.price,
          city: prop.city,
          location: prop.location,
          beds: prop.beds || 0,
          baths: prop.baths || 0,
          size: prop.size,
          description: prop.description,
          isVerified: prop.isVerified || false,
          createdAt: new Date(prop.createdAt),
          agentId: toObjectId(prop.agentId),
        },
      });

      // Migrate Images
      if (prop.images && prop.images.length > 0) {
        for (const imgUrl of prop.images) {
          let cloudinaryUrl = imgUrl;
          if (imgUrl.startsWith('/uploads/')) {
            const localPath = path.join(UPLOADS_DIR, path.basename(imgUrl));
            try {
              cloudinaryUrl = await uploadImage(localPath);
            } catch (err) {
              console.warn(`Failed to upload ${localPath}, keeping local reference`);
            }
          }
          await prisma.image.create({
            data: { url: cloudinaryUrl, propertyId: createdProp.id },
          });
        }
      }
    }

    console.log('Migration completed successfully.');
  } catch (err) {
    console.error('Migration failed:', err);
  } finally {
    await prisma.$disconnect();
  }
}

migrate();
