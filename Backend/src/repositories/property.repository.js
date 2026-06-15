const { prisma } = require('../lib/prisma');

async function searchProperties({ where, orderBy, skip, take, includeSavedCount = false }) {
  return prisma.property.findMany({
    where: { ...where, deletedAt: null },
    include: { 
      agent: { select: { id: true, name: true, phone: true, isVerified: true } }, 
      images: { select: { url: true } },
      ...(includeSavedCount && { _count: { select: { savedBy: true } } })
    },
    orderBy: [
      { isFeatured: 'desc' },
      ...(Array.isArray(orderBy) ? orderBy : [orderBy || { createdAt: 'desc' }])
    ],
    skip,
    take,
  });
}

async function getPropertyById(id) {
  return prisma.property.findUnique({
    where: { id },
    include: { 
      agent: { select: { id: true, name: true, phone: true, email: true, city: true, isVerified: true } }, 
      images: true,
      _count: { select: { savedBy: true } } // Always include for single property view
    },
  });
}

async function getMyProperties(agentId) {
  return prisma.property.findMany({
    where: { agentId, deletedAt: null },
    include: { agent: { select: { id: true, name: true, phone: true, isVerified: true } }, images: true },
    orderBy: { createdAt: 'desc' },
  });
}

async function getSavedPropertiesByUserId(userId, { skip, take }) {
  const saved = await prisma.savedProperty.findMany({
    where: { userId, property: { deletedAt: null } },
    include: {
      property: {
        include: { 
          agent: { select: { name: true, phone: true, isVerified: true } }, 
          images: true,
          _count: { select: { savedBy: true } }
        }
      }
    },
    orderBy: { createdAt: 'desc' },
    skip,
    take
  });
  return saved.map(s => s.property);
}

async function createProperty({ data }) {
  return prisma.property.create({
    data,
    include: { agent: { select: { id: true, name: true, phone: true, isVerified: true } }, images: true },
  });
}

async function updateProperty({ propertyId, data }) {
  return prisma.property.update({
    where: { id: propertyId },
    data,
    include: { agent: { select: { id: true, name: true, phone: true, isVerified: true } }, images: true },
  });
}

async function replaceImagesForProperty({ propertyId, keepImages, newImageUrls }) {
  // Mirrors previous server.js behavior:
  // - delete all existing images for propertyId
  // - create images with kept + new urls
  await prisma.image.deleteMany({ where: { propertyId } });

  const imageCreatePayload = [...(keepImages || []), ...(newImageUrls || []).map((url) => ({ url }))];

  return prisma.property.update({
    where: { id: propertyId },
    data: {
      images: {
        create: imageCreatePayload,
      },
    },
  });
}

async function toggleSavedProperty({ userId, propertyId }) {
  const existing = await prisma.savedProperty.findUnique({
    where: { userId_propertyId: { userId, propertyId } }
  });

  if (existing) {
    await prisma.savedProperty.delete({
      where: { id: existing.id }
    });
    return { saved: false };
  }

  await prisma.savedProperty.create({
    data: { userId, propertyId }
  });
  return { saved: true };
}

async function softDeleteProperty(propertyId) {
  return prisma.property.update({
    where: { id: propertyId },
    data: { deletedAt: new Date() }
  });
}

module.exports = {
  searchProperties,
  getPropertyById,
  getMyProperties,
  getSavedPropertiesByUserId,
  createProperty,
  updateProperty,
  replaceImagesForProperty,
  toggleSavedProperty,
  softDeleteProperty,
};
