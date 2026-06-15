const { prisma } = require('../lib/prisma');

async function createUser({ name, email, password, role, phone, city }) {
  return prisma.user.create({
    data: { name, email, password, role, phone, city },
  });
}

async function findUserByEmail(email) {
  return prisma.user.findUnique({ where: { email, deletedAt: null } });
}

async function findUserById(id) {
  return prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, role: true, phone: true, city: true, createdAt: true, isVerified: true, refreshToken: true },
  });
}

async function updateUser(id, data) {
  return prisma.user.update({
    where: { id },
    data,
    select: { id: true, name: true, email: true, role: true, phone: true, city: true, createdAt: true, isVerified: true, refreshToken: true },
  });
}

async function findAllAgents({ page = 1, limit = 20, city, q } = {}) {
  const where = { role: 'AGENT', deletedAt: null };
  if (city) where.city = city;
  if (q) {
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { email: { contains: q, mode: 'insensitive' } },
      { city: { contains: q, mode: 'insensitive' } },
    ];
  }
  const [total, users] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      select: {
        id: true, name: true, email: true, phone: true, city: true,
        role: true, isVerified: true, createdAt: true,
        _count: { select: { properties: true } },
        properties: {
          where: { deletedAt: null, status: 'AVAILABLE' },
          select: { id: true },
          take: 6,
        },
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
  ]);
  return { agents: users, total, page, limit, pages: Math.ceil(total / limit) };
}

module.exports = {
  createUser,
  findUserByEmail,
  findUserById,
  updateUser,
  findAllAgents,
};
