const catchAsync = require('../../utils/catchAsync');
const { prisma } = require('../lib/prisma');

const create = catchAsync(async (req, res) => {
  const { propertyId, message } = req.body;
  if (!propertyId || !message) {
    const err = new Error('Property ID and message are required');
    err.statusCode = 400;
    throw err;
  }
  const property = await prisma.property.findUnique({ where: { id: propertyId } });
  if (!property) {
    const err = new Error('Property not found');
    err.statusCode = 404;
    throw err;
  }
  const contactRequest = await prisma.contactRequest.create({
    data: {
      message,
      userId: req.user.id,
      agentId: property.agentId,
      propertyId,
    },
  });
  res.status(201).json(contactRequest);
});

const list = catchAsync(async (req, res) => {
  const requests = await prisma.contactRequest.findMany({
    where: { agentId: req.user.id },
    include: { user: { select: { id: true, name: true, email: true, phone: true } }, property: { select: { id: true, title: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json(requests);
});

module.exports = { create, list };
