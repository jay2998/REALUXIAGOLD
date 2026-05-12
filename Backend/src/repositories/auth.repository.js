const { prisma } = require('../lib/prisma');

async function createUser({ name, email, password, role, phone, city }) {
  return prisma.user.create({
    data: { name, email, password, role, phone, city },
  });
}

async function findUserByEmail(email) {
  return prisma.user.findUnique({ where: { email } });
}

async function findUserById(id) {
  return prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, role: true, phone: true, city: true, createdAt: true, isVerified: true, loginAttempts: true, lockUntil: true },
  });
}

async function updateUser(id, data) {
  return prisma.user.update({
    where: { id },
    data,
    select: { id: true, name: true, email: true, role: true, phone: true, city: true, createdAt: true, isVerified: true },
  });
}

module.exports = {
  createUser,
  findUserByEmail,
  findUserById,
  updateUser,
};
