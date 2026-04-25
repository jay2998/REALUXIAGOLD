const express = require('express');
const http = require('http');
const cors = require('cors');
const path = require('path');
const os = require('os');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('./generated/prisma');
const { uploadImage } = require('./utils/cloudinary');
const multer = require('multer');
require('dotenv').config({ path: path.join(__dirname, '.env') });

// ─── Get Local Network IP for mobile access ────────────────────────────────
const getLocalIp = () => {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return '127.0.0.1';
};

const prisma = new PrismaClient();
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

const upload = multer({ dest: 'uploads/' });

app.use(cors());
app.use(express.json({ limit: '2mb' }));

// ─── Helpers ───────────────────────────────────────────────────────────────

const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return res.status(401).json({ message: 'No token' });

  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await prisma.user.findUnique({ where: { id: decoded.id } });
    if (!user) return res.status(401).json({ message: 'Not authorized' });

    req.user = { id: user.id, email: user.email, name: user.name, role: user.role, phone: user.phone };
    next();
  } catch {
    res.status(401).json({ message: 'Not authorized' });
  }
};

// Parse PKR price strings like "8.5 Crore", "45 Lakh", "1500000" to number
const parsePriceToNumber = (priceStr) => {
  if (typeof priceStr === 'number') return priceStr;
  if (!priceStr) return 0;
  const val = parseFloat(String(priceStr).replace(/[^0-9.]/g, ''));
  const lower = String(priceStr).toLowerCase();
  if (lower.includes('crore')) return val * 10000000;
  if (lower.includes('lakh')) return val * 100000;
  return val;
};

// ─── Auth Routes ───────────────────────────────────────────────────────────

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role, phone, city } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword, role, phone, city },
    });
    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '30d' });
    res.status(201).json({ token, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '30d' });
    res.json({ token, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/auth/me', protect, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, name: true, email: true, role: true, phone: true, city: true, createdAt: true },
    });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Property Routes ───────────────────────────────────────────────────────

app.get('/api/properties', async (req, res) => {
  try {
    const { city, type, category, minPrice, maxPrice, beds, baths, amenities, q } = req.query;

    const where = {};
    if (city && city !== 'All Cities') where.city = { equals: city, mode: 'insensitive' };
    if (type && type !== 'all') where.type = { equals: type, mode: 'insensitive' };
    if (category && category !== 'All Categories') where.category = { equals: category, mode: 'insensitive' };
    if (beds && beds !== 'Any' && beds !== '0') where.beds = { gte: parseInt(beds) };
    if (baths && baths !== 'Any' && baths !== '0') where.baths = { gte: parseInt(baths) };
    if (amenities) {
      const ams = Array.isArray(amenities) ? amenities : amenities.split(',');
      where.amenities = { hasEvery: ams };
    }
    if (q) {
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { location: { contains: q, mode: 'insensitive' } },
        { city: { contains: q, mode: 'insensitive' } },
        { address: { contains: q, mode: 'insensitive' } },
      ];
    }

    let properties = await prisma.property.findMany({
      where,
      include: { agent: true, images: true },
      orderBy: { createdAt: 'desc' },
    });

    // Filter by price in-memory since Prisma MongoDB can't do complex expressions on string fields easily
    if (minPrice || maxPrice) {
      properties = properties.filter((p) => {
        const num = parsePriceToNumber(p.price);
        const min = minPrice ? parseFloat(minPrice) : 0;
        const max = maxPrice ? parseFloat(maxPrice) : Infinity;
        return num >= min && num <= max;
      });
    }

    res.json(properties);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/properties/:id', async (req, res) => {
  try {
    const property = await prisma.property.findUnique({
      where: { id: req.params.id },
      include: { agent: true, images: true },
    });
    if (!property) return res.status(404).json({ message: 'Property not found' });
    res.json(property);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/properties/mine', protect, async (req, res) => {
  try {
    const properties = await prisma.property.findMany({
      where: { agentId: req.user.id },
      include: { agent: true, images: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(properties);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/properties', protect, upload.array('images', 6), async (req, res) => {
  try {
    const { title, type, category, price, city, location, address, beds, baths, size, description, amenities } = req.body;

    const imageUrls = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        imageUrls.push(await uploadImage(file.path));
      }
    }

    let parsedAmenities = [];
    if (amenities) {
      try {
        parsedAmenities = typeof amenities === 'string' ? JSON.parse(amenities) : amenities;
        if (!Array.isArray(parsedAmenities)) parsedAmenities = [parsedAmenities];
      } catch {
        parsedAmenities = [];
      }
    }

    const property = await prisma.property.create({
      data: {
        title,
        type,
        category,
        price,
        city,
        location,
        address: address || null,
        beds: parseInt(beds) || 0,
        baths: parseInt(baths) || 0,
        size: size || null,
        description: description || null,
        amenities: parsedAmenities,
        agentId: req.user.id,
        images: imageUrls.length > 0 ? { create: imageUrls.map((url) => ({ url })) } : undefined,
      },
      include: { agent: true, images: true },
    });
    res.status(201).json(property);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.delete('/api/properties/:id', protect, async (req, res) => {
  try {
    const existing = await prisma.property.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ message: 'Property not found' });
    if (existing.agentId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await prisma.image.deleteMany({ where: { propertyId: req.params.id } });
    await prisma.property.delete({ where: { id: req.params.id } });
    res.json({ message: 'Property deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Messages / Chat ───────────────────────────────────────────────────────

app.post('/api/messages', protect, async (req, res) => {
  try {
    const { text, receiverId } = req.body;
    const message = await prisma.message.create({
      data: { text, senderId: req.user.id, receiverId },
    });
    res.status(201).json(message);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/messages', protect, async (req, res) => {
  try {
    const messages = await prisma.message.findMany({
      where: {
        OR: [{ senderId: req.user.id }, { receiverId: req.user.id }],
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Server Start ──────────────────────────────────────────────────────────

const PORT = process.env.PORT || 5002;
const LOCAL_IP = getLocalIp();

server.listen(PORT, '0.0.0.0', () => {
  console.log(`╔══════════════════════════════════════════════════════════╗`);
  console.log(`║  REALUXIA GOLD Backend Server                            ║`);
  console.log(`╠══════════════════════════════════════════════════════════╣`);
  console.log(`║  Local:      http://localhost:${PORT}/api                ║`);
  console.log(`║  Network:     http://${LOCAL_IP}:${PORT}/api             ║`);
  console.log(`╚══════════════════════════════════════════════════════════╝`);
  console.log(`\nUse http://${LOCAL_IP}:${PORT}/api in your mobile app .env.local`);
});
