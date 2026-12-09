const { geocodeAddress } = require('./geocodingService');




const propertyRepository = require('../repositories/property.repository');
const { parsePriceToNumber } = require('./priceParser.service');

function parseAmenities(amenities) {
  if (!amenities) return [];
  try {
    const parsed = typeof amenities === 'string' ? JSON.parse(amenities) : amenities;
    if (!Array.isArray(parsed)) return [parsed];
    return parsed;
  } catch {
    return [];
  }
}

async function searchProperties(reqQuery) {
  const { city, type, category, minPrice, maxPrice, beds, baths, amenities, q, status, featured, sortBy, page = 1, limit = 20, excludeId } = reqQuery;

  const num = (v) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };

  // Query params can arrive as objects/arrays (e.g. ?q[x]=1) — only accept strings.
  const str = (v) => (typeof v === 'string' ? v : null);

  const pageNum = Math.max(Math.floor(num(page) || 1), 1);
  const limitNum = Math.min(Math.max(num(limit) || 20, 1), 100);
  const skip = (pageNum - 1) * limitNum;
  const take = limitNum;

  const VALID_TYPES = ['SALE', 'RENT'];
  const VALID_CATEGORIES = ['APARTMENT', 'HOUSE', 'PLOT', 'COMMERCIAL'];
  const VALID_STATUSES = ['AVAILABLE', 'SOLD', 'RENTED'];
  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  const where = {};
  const cityStr = str(city);
  if (cityStr && cityStr !== 'All Cities') where.city = { contains: cityStr, mode: 'insensitive' };

  const typeStr = str(type);
  if (typeStr && typeStr !== 'all' && typeStr !== 'All Types') {
    const t = typeStr.toUpperCase();
    if (VALID_TYPES.includes(t)) where.type = t;
  }

  const categoryStr = str(category);
  if (categoryStr && categoryStr !== 'All Categories') {
    const c = categoryStr.toUpperCase();
    if (VALID_CATEGORIES.includes(c)) where.category = c;
  }

  const bedsNum = num(beds);
  if (bedsNum != null && beds !== 'Any' && beds !== '0') where.beds = { gte: Math.floor(bedsNum) };
  const bathsNum = num(baths);
  if (bathsNum != null && baths !== 'Any' && baths !== '0') where.baths = { gte: Math.floor(bathsNum) };

  const statusStr = str(status);
  if (statusStr) {
    const s = statusStr.toUpperCase();
    if (VALID_STATUSES.includes(s)) where.status = s;
  }

  const excludeIdStr = str(excludeId);
  if (excludeIdStr && UUID_RE.test(excludeIdStr)) where.id = { not: excludeIdStr };
  if (featured === 'true') where.isFeatured = true;

  const minP = num(minPrice);
  const maxP = num(maxPrice);
  if (minP != null || maxP != null) {
    where.price = {};
    if (minP != null) where.price.gte = minP;
    if (maxP != null) where.price.lte = maxP;
  }

  const amenitiesStr = str(amenities);
  if (amenitiesStr) {
    const ams = amenitiesStr.split(',').map((s) => s.trim()).filter(Boolean);
    if (ams.length) where.amenities = { hasEvery: ams };
  }

  const qStr = str(q);
  if (qStr) {
    where.OR = [
      { title: { contains: qStr, mode: 'insensitive' } },
      { location: { contains: qStr, mode: 'insensitive' } },
      { city: { contains: qStr, mode: 'insensitive' } },
      { address: { contains: qStr, mode: 'insensitive' } },
    ];
  }

  let orderBy = { createdAt: 'desc' };
  if (sortBy === 'price_asc') orderBy = { price: 'asc' };
  if (sortBy === 'price_desc') orderBy = { price: 'desc' };

  return propertyRepository.searchProperties({ where, orderBy, skip, take });
}

function getIsFeaturedForRole({ role, isFeatured }) {
  if (role !== 'ADMIN') return false;
  return isFeatured === 'true' || isFeatured === true;
}

async function getCoordsForAddress(address) {
  if (!address) return { lat: null, lng: null };
  
  // Support Urdu addresses by ensuring region context
  const query = address.toLowerCase().includes('pakistan') ? address : `${address}, Pakistan`;
  const coords = await geocodeAddress(query);
  return coords ? { lat: coords.lat, lng: coords.lng } : { lat: null, lng: null };
}

const ALLOWED_CATEGORIES = ['APARTMENT', 'HOUSE', 'PLOT', 'COMMERCIAL'];

function requireAdmin(user) {
  if (!user || user.role !== 'ADMIN') {
    const err = new Error('Not authorized - Admin only');
    err.statusCode = 403;
    throw err;
  }
}

function validateCategory(category) {
  const normalized = (category || '').toUpperCase();
  if (!ALLOWED_CATEGORIES.includes(normalized)) {
    const err = new Error('Category must be APARTMENT, HOUSE, PLOT or COMMERCIAL');
    err.statusCode = 400;
    throw err;
  }
  return normalized;
}

function validatePropertyData(data) {
  if (!data.title || data.title.length < 10 || data.title.length > 200) {
    const err = new Error('Title must be between 10 and 200 characters');
    err.statusCode = 400;
    throw err;
  }
  if (!data.price || parseFloat(data.price) <= 0) {
    const err = new Error('Price must be greater than 0');
    err.statusCode = 400;
    throw err;
  }
  const beds = parseInt(data.beds);
  const baths = parseInt(data.baths);
  if (beds < 0 || beds > 10 || baths < 0 || baths > 10) {
    const err = new Error('Beds/Baths must be between 0 and 10');
    err.statusCode = 400;
    throw err;
  }
}

async function createProperty({ user, files, video, body }) {
  requireAdmin(user);
  validatePropertyData(body);
  if (!files || files.length === 0) throw { statusCode: 400, message: 'At least 1 image is required' };

  const videoUrl = video?.path || video?.secure_url || body.videoUrl || null;

  const {
    title,
    type,
    category,
    price,
    city,
    location,
    address,
    beds,
    baths,
    size,
    description,
    amenities,
    status,
    isFeatured,
  } = body;

  // Normalize enum values to uppercase for Prisma
  const normalizedType = (type || '').toUpperCase();
  const normalizedCategory = validateCategory(category);
  const normalizedStatus = (status || 'AVAILABLE').toUpperCase();

  // CloudinaryStorage middleware uploads directly; each file typically contains `path` as the secure URL.
  const imageUrls = (files || [])

    .map((file) => file.path || file.secure_url || file.url)
    .filter(Boolean);


  const parsedAmenities = parseAmenities(amenities);

  const { lat, lng } = await getCoordsForAddress(address);

  return propertyRepository.createProperty({
    data: {
      title,
      type: normalizedType,
      category: normalizedCategory,
      price: parsePriceToNumber(price),
      city,
      location,
      address: address || location || '',
      beds: parseInt(beds) || 0,
      lat,
      lng,
      baths: parseInt(baths) || 0,
      size: size || null,
      description: description || null,
      status: normalizedStatus,
      isFeatured: getIsFeaturedForRole({ role: user.role, isFeatured }),
      amenities: parsedAmenities,
      agent: { connect: { id: user.id } },
      videoUrl,
      images: imageUrls.length > 0 ? { create: imageUrls.map((url) => ({ url })) } : undefined,
    },
  });
}

async function updateProperty({ user, propertyId, files, video, body }) {
  requireAdmin(user);
  validatePropertyData(body);

  const { keepImages } = body;

  const existing = await propertyRepository.getPropertyById(propertyId);
  if (!existing) {
    const err = new Error('Property not found');
    err.statusCode = 404;
    throw err;
  }

  if (existing.agentId !== user.id && user.role !== 'ADMIN') {
    const err = new Error('Not authorized');
    err.statusCode = 403;
    throw err;
  }


  // When using CloudinaryStorage middleware, files already contain Cloudinary URLs.

  const imageUrls = (files || [])
    .map((file) => file.path || file.secure_url || file.url)
    .filter(Boolean);


  const { address } = body;
  let lat = existing.lat;
  let lng = existing.lng;

  if (address && address !== existing.address) {
    const coords = await geocodeAddress(address);
    if (coords) {
      lat = coords.lat;
      lng = coords.lng;
    }
  }

  const parsedAmenities = parseAmenities(body.amenities);

  const updateData = {
    title: body.title,
    type: (body.type || '').toUpperCase(),
    category: validateCategory(body.category),
    price: parsePriceToNumber(body.price),
    city: body.city,
    location: body.location,
    address,
    lat,
    lng,
    beds: parseInt(body.beds) || 0,
    baths: parseInt(body.baths) || 0,
    size: body.size,
    description: body.description,
    status: (body.status || 'AVAILABLE').toUpperCase(),
    amenities: parsedAmenities,
  };

  if (video?.path || video?.secure_url) {
    updateData.videoUrl = video.path || video.secure_url;
  } else if (body.videoUrl !== undefined) {
    updateData.videoUrl = body.videoUrl || null;
  }

  if (user.role === 'ADMIN') {
    updateData.isFeatured = getIsFeaturedForRole({ role: user.role, isFeatured: body.isFeatured });
  }

  let finalImages = [];
  if (keepImages) {
    finalImages = (() => {
      try {
        const toKeep = typeof keepImages === 'string' ? JSON.parse(keepImages) : keepImages;
        return toKeep.map((url) => ({ url }));
      } catch {
        return [];
      }
    })();
  }

  if (imageUrls.length > 0 || keepImages) {
    // Sync logic mirrors previous server.js
    await propertyRepository.replaceImagesForProperty({
      propertyId,
      keepImages: finalImages,
      newImageUrls: imageUrls,
    });

    updateData.images = {
      create: [...finalImages, ...imageUrls.map((url) => ({ url }))],
    };
  }

  return propertyRepository.updateProperty({
    propertyId,
    data: updateData,
  });
}

async function toggleStatus({ user, propertyId, status }) {
  requireAdmin(user);
  const validStatuses = ['AVAILABLE', 'SOLD', 'RENTED'];
  if (!validStatuses.includes(status)) {
    const err = new Error('Invalid status');
    err.statusCode = 400;
    throw err;
  }

  const existing = await propertyRepository.getPropertyById(propertyId);
  if (!existing) {
    const err = new Error('Property not found');
    err.statusCode = 404;
    throw err;
  }

  if (existing.agentId !== user.id && user.role !== 'ADMIN') {
    const err = new Error('Not authorized');
    err.statusCode = 403;
    throw err;
  }

  return propertyRepository.updateProperty({ propertyId, data: { status } });
}

async function toggleFeatured({ user, propertyId, isFeatured }) {
  if (user.role !== 'ADMIN') {
    const err = new Error('Not authorized - Admin only');
    err.statusCode = 403;
    throw err;
  }

  const existing = await propertyRepository.getPropertyById(propertyId);
  if (!existing) {
    const err = new Error('Property not found');
    err.statusCode = 404;
    throw err;
  }

  return propertyRepository.updateProperty({
    propertyId,
    data: { isFeatured: !!isFeatured },
  });
}

async function deleteProperty({ user, propertyId }) {
  requireAdmin(user);
  const existing = await propertyRepository.getPropertyById(propertyId);
  if (!existing) {
    const err = new Error('Property not found');
    err.statusCode = 404;
    throw err;
  }

  if (existing.agentId !== user.id && user.role !== 'ADMIN') {
    const err = new Error('Not authorized');
    err.statusCode = 403;
    throw err;
  }

  await propertyRepository.softDeleteProperty(propertyId);
  return { message: 'Property archived successfully' };
}

async function getMine({ user }) {
  return propertyRepository.getMyProperties(user.id);
}

async function getSaved({ user, query }) {
  const num = (v, d) => {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : d;
  };
  const page = num(query.page, 1);
  const limit = Math.min(num(query.limit, 20), 100);
  const skip = (page - 1) * limit;
  return propertyRepository.getSavedPropertiesByUserId(user.id, { skip, take: limit });
}

async function saveToggle({ user, propertyId }) {
  return propertyRepository.toggleSavedProperty({ userId: user.id, propertyId });
}

async function getById({ propertyId }) {
  const property = await propertyRepository.getPropertyById(propertyId);
  if (!property) {
    const err = new Error('Property not found');
    err.statusCode = 404;
    throw err;
  }
  return property;
}

module.exports = {
  searchProperties,
  getSaved,
  saveToggle,
  getById,
  getMine,
  createProperty,
  updateProperty,
  toggleStatus,
  toggleFeatured,
  deleteProperty,
};
