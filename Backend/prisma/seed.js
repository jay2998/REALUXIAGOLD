const { PrismaClient } = require('../generated/prisma');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

const CITY_COORDS = {
  Lahore: { lat: 31.5204, lng: 74.3587 },
  Islamabad: { lat: 33.6844, lng: 73.0479 },
  Karachi: { lat: 24.8607, lng: 67.0011 },
  Rawalpindi: { lat: 33.5651, lng: 73.0169 },
  Gujranwala: { lat: 32.1877, lng: 74.1945 },
  Faisalabad: { lat: 31.4504, lng: 73.1350 },
  Multan: { lat: 30.1575, lng: 71.5249 },
  Peshawar: { lat: 34.0151, lng: 71.5249 },
};

async function main() {
  console.log('Seeding database...');

  await prisma.contactRequest.deleteMany();
  await prisma.savedProperty.deleteMany();
  await prisma.message.deleteMany();
  await prisma.image.deleteMany();
  await prisma.property.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await bcrypt.hash('Password123!', 12);

  const users = [];

  users.push(await prisma.user.create({
    data: {
      email: 'admin@realuxia.com',
      password: hashedPassword,
      name: 'Global Admin',
      role: 'ADMIN',
      isVerified: true,
      city: 'Lahore',
    },
  }));

  for (let i = 1; i <= 5; i++) {
    users.push(await prisma.user.create({
      data: {
        email: `agent${i}@realuxia.com`,
        password: hashedPassword,
        name: `Agent ${i}`,
        role: 'AGENT',
        isVerified: true,
        phone: '+923377486486',
        city: 'Lahore',
      },
    }));
  }

  for (let i = 1; i <= 10; i++) {
    users.push(await prisma.user.create({
      data: {
        email: `user${i}@example.com`,
        password: hashedPassword,
        name: `User ${i}`,
        role: 'TENANT',
        isVerified: true,
        city: 'Lahore',
      },
    }));
  }

  const agents = users.filter(u => u.role === 'AGENT');
  const cities = ['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi', 'Gujranwala', 'Faisalabad', 'Multan', 'Peshawar'];
  const categories = ['APARTMENT', 'HOUSE'];
  const types = ['SALE', 'RENT'];
  const amenities = ['Parking', 'Garden', 'WiFi', 'Balcony', 'Gym', 'Swimming Pool', 'Security'];

  const locationNames = {
    Lahore: ['DHA Phase 6', 'Gulberg III', 'Model Town', 'Johar Town', 'Bahria Town'],
    Islamabad: ['Sector F-7', 'Sector G-10', 'Sector E-11', 'Bahria Town', 'Blue Area'],
    Karachi: ['Clifton Block 5', 'DHA Phase 8', 'Gulshan-e-Maymar', 'Bahria Town', 'Korangi'],
    Rawalpindi: ['Bahria Town', 'Westridge', 'Satellite Town', 'Chaklala'],
    Gujranwala: ['Satellite Town', 'Model Town', 'Civil Lines'],
    Faisalabad: ['D Ground', 'Peoples Colony', 'Canal Road'],
    Multan: ['Shah Rukn-e-Alam', 'Gulgasht Colony', 'LMQ Road'],
    Peshawar: ['Hayatabad', 'University Town', 'Karkhano Market'],
  };

  for (let i = 1; i <= 110; i++) {
    const type = types[i % 2];
    const category = categories[i % categories.length];
    const city = cities[i % 6];
    const agent = agents[i % agents.length];
    const coords = CITY_COORDS[city] || CITY_COORDS.Lahore;
    const locs = locationNames[city] || locationNames.Lahore;

    await prisma.property.create({
      data: {
        title: `${type === 'SALE' ? 'Luxurious' : 'Modern'} ${category.toLowerCase()} in ${city}`,
        type,
        category,
        price: type === 'SALE' ? 5000000 + i * 150000 : 25000 + i * 1500,
        city,
        location: locs[i % locs.length],
        address: `${i * 12} Street ${i % 50}, ${locs[i % locs.length]}, ${city}`,
        lat: coords.lat + (Math.random() - 0.5) * 0.05,
        lng: coords.lng + (Math.random() - 0.5) * 0.05,
        beds: (i % 5) + 1,
        baths: (i % 4) + 1,
        size: `${3 + (i % 8)} Marla`,
        description: `Stunning ${category.toLowerCase()} in prime location of ${city}. Features modern design, premium finishes, and excellent connectivity. Ideal for ${type === 'SALE' ? 'investment' : 'renting'} in one of the most sought-after areas.`,
        status: 'AVAILABLE',
        isFeatured: i % 10 === 0,
        amenities: [amenities[i % 7], amenities[(i + 2) % 7], amenities[(i + 4) % 7]],
        agentId: agent.id,
        images: {
          create: [
            { url: `https://picsum.photos/seed/${i}a/800/600` },
            { url: `https://picsum.photos/seed/${i}b/800/600` },
          ],
        },
      },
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