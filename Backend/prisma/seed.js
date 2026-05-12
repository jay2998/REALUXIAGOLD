const { PrismaClient } = require('../generated/prisma');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Clean up existing data
  await prisma.contactRequest.deleteMany();
  await prisma.savedProperty.deleteMany();
  await prisma.message.deleteMany();
  await prisma.image.deleteMany();
  await prisma.property.deleteMany();
  await prisma.user.deleteMany();

  // 2. Create Users
  const users = [];

  // Create 1 Admin
  users.push(await prisma.user.create({
    data: {
      email: 'admin@realuxia.com',
      password: 'password123',
      name: 'Global Admin',
      role: 'ADMIN',
      isVerified: true,
      city: 'Lahore'
    }
  }));

  // Create 5 Agents
  for (let i = 1; i <= 5; i++) {
    users.push(await prisma.user.create({
      data: {
        email: `agent${i}@realuxia.com`,
        password: 'password123',
        name: `Agent ${i}`,
        role: 'AGENT',
        isVerified: true,
        phone: `+44 7700 900${i}0`,
        city: i % 2 === 0 ? 'Lahore' : 'Islamabad'
      }
    }));
  }

  // Create 10 Tenants
  for (let i = 1; i <= 10; i++) {
    users.push(await prisma.user.create({
      data: {
        email: `user${i}@example.com`,
        password: 'password123',
        name: `User ${i}`,
        role: 'TENANT',
        isVerified: true,
        city: 'Lahore'
      }
    }));
  }

  const agents = users.filter(u => u.role === 'AGENT');

  // 3. Create 100+ Properties
  const cities = ['Lahore', 'Islamabad', 'Karachi', 'Lahore', 'Islamabad', 'Karachi'];
  const categories = ['HOUSE', 'FLAT', 'PLOT', 'COMMERCIAL', 'ROOM'];
  const types = ['SALE', 'RENT'];
  const amenities = ['Parking', 'Garden', 'WiFi', 'Balcony', 'Gym', 'Swimming Pool', 'Security'];

  for (let i = 1; i <= 110; i++) {
    const type = types[i % 2];
    const category = categories[i % 5];
    const city = cities[i % 6];
    const agent = agents[i % agents.length];

    await prisma.property.create({
      data: {
        title: `${type === 'SALE' ? 'Luxurious' : 'Modern'} ${category.toLowerCase()} in ${city}`,
        type,
        category,
        price: type === 'SALE' ? (150000 + (i * 2000)) : (450 + (i * 25)),
        city,
        location: `${city} Central`,
        address: `${i * 12} High Street, ${city}`,
        lat: 51.5074 + (Math.random() - 0.5) * 0.5,
        lng: -0.1278 + (Math.random() - 0.5) * 0.5,
        beds: (i % 4) + 1,
        baths: (i % 3) + 1,
        size: `${60 + (i * 5)} sqm`,
        description: `Stunning ${category.toLowerCase()} in ${city}. Features modern design and premium finishes.`,
        status: 'AVAILABLE',
        isFeatured: i % 10 === 0,
        amenities: [amenities[i % 7], amenities[(i + 2) % 7]],
        agentId: agent.id,
        images: {
          create: [
            { url: `https://picsum.photos/seed/${i}a/800/600` },
            { url: `https://picsum.photos/seed/${i}b/800/600` }
          ]
        }
      }
    });
  }

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });