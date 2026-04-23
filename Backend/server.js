const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const fs = require('fs/promises');
const fsSync = require('fs');
const path = require('path');
const { randomUUID } = require('crypto');
const multer = require('multer');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' },
});

const DATA_DIR = path.join(__dirname, 'data');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const PROPERTIES_FILE = path.join(DATA_DIR, 'properties.json');
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.json');
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      try {
        fsSync.mkdirSync(UPLOADS_DIR, { recursive: true });
        cb(null, UPLOADS_DIR);
      } catch (error) {
        cb(error);
      }
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
      cb(null, `${randomUUID()}${ext}`);
    },
  }),
});

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));

const ensureFile = async (filePath) => {
  try {
    await fs.access(filePath);
  } catch {
    await fs.writeFile(filePath, '[]', 'utf8');
  }
};

const ensureStore = async () => {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  await Promise.all([ensureFile(USERS_FILE), ensureFile(PROPERTIES_FILE), ensureFile(MESSAGES_FILE)]);
};

const readCollection = async (filePath) => {
  await ensureStore();
  const raw = await fs.readFile(filePath, 'utf8');
  const parsed = JSON.parse(raw || '[]');
  return Array.isArray(parsed) ? parsed : [];
};

const writeCollection = async (filePath, data) => {
  await ensureStore();
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
};

const sanitizeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  phone: user.phone || '',
  role: user.role || 'tenant',
  city: user.city || '',
  createdAt: user.createdAt,
});

const attachAgent = (property, users) => ({
  ...property,
  agent: users.find((user) => user.id === property.agentId)
    ? sanitizeUser(users.find((user) => user.id === property.agentId))
    : null,
});

const signToken = (user) =>
  jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '30d' });

const parseImagesField = (images) => {
  if (!images) return [];
  if (Array.isArray(images)) return images.filter(Boolean);
  if (typeof images === 'string') {
    try {
      const parsed = JSON.parse(images);
      return Array.isArray(parsed) ? parsed.filter(Boolean) : [images];
    } catch {
      return [images];
    }
  }
  return [];
};

const getUploadedImageUrls = (req) =>
  (req.files || []).map((file) => `${req.protocol}://${req.get('host')}/uploads/${file.filename}`);

const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token' });
  }

  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    const users = await readCollection(USERS_FILE);
    const user = users.find((item) => item.id === decoded.id);

    if (!user) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    req.user = sanitizeUser(user);
    next();
  } catch {
    return res.status(401).json({ message: 'Not authorized' });
  }
};

io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) return next(new Error('Authentication error'));

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    socket.user = decoded;
    next();
  } catch {
    next(new Error('Authentication error'));
  }
});

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.user.id}`);

  socket.on('sendMessage', async (data) => {
    try {
      const messages = await readCollection(MESSAGES_FILE);
      const users = await readCollection(USERS_FILE);
      const user = users.find((item) => item.id === socket.user.id);
      const message = {
        id: randomUUID(),
        senderId: socket.user.id,
        text: data.text,
        sender: user?.role === 'agent' ? 'agent' : 'user',
        time: data.time || new Date().toISOString(),
        createdAt: new Date().toISOString(),
      };

      messages.push(message);
      await writeCollection(MESSAGES_FILE, messages);
      socket.broadcast.emit('message', message);
    } catch (err) {
      console.error('Socket message error:', err);
    }
  });

  socket.on('disconnect', () => console.log('User disconnected'));
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'realuxia-gold-backend' });
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const name = (req.body.name || '').trim();
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';
    const role = req.body.role === 'agent' ? 'agent' : 'tenant';
    const phone = (req.body.phone || '').trim();
    const city = (req.body.city || '').trim();

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const users = await readCollection(USERS_FILE);
    const userExists = users.find((user) => user.email === email);
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = {
      id: randomUUID(),
      name,
      email,
      password: hashedPassword,
      role,
      phone,
      city,
      createdAt: new Date().toISOString(),
    };

    users.push(user);
    await writeCollection(USERS_FILE, users);

    const token = signToken(user);
    res.status(201).json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';

    const users = await readCollection(USERS_FILE);
    const user = users.find((item) => item.email === email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = signToken(user);
    res.json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/auth/me', protect, async (req, res) => {
  res.json({ user: req.user });
});

app.patch('/api/auth/me', protect, async (req, res) => {
  try {
    const users = await readCollection(USERS_FILE);
    const index = users.findIndex((item) => item.id === req.user.id);
    if (index === -1) {
      return res.status(404).json({ message: 'User not found' });
    }

    const nextUser = {
      ...users[index],
      name: typeof req.body.name === 'string' ? req.body.name.trim() : users[index].name,
      phone: typeof req.body.phone === 'string' ? req.body.phone.trim() : users[index].phone,
      city: typeof req.body.city === 'string' ? req.body.city.trim() : users[index].city,
    };

    users[index] = nextUser;
    await writeCollection(USERS_FILE, users);

    res.json({ user: sanitizeUser(nextUser) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/properties', async (_req, res) => {
  try {
    const properties = await readCollection(PROPERTIES_FILE);
    const users = await readCollection(USERS_FILE);
    const enriched = properties
      .slice()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((property) => attachAgent(property, users));

    res.json(enriched);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/properties/mine', protect, async (req, res) => {
  try {
    const properties = await readCollection(PROPERTIES_FILE);
    const users = await readCollection(USERS_FILE);
    const mine = properties
      .filter((property) => property.agentId === req.user.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((property) => attachAgent(property, users));

    res.json(mine);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/properties/:id', async (req, res) => {
  try {
    const properties = await readCollection(PROPERTIES_FILE);
    const users = await readCollection(USERS_FILE);
    const property = properties.find((item) => item.id === req.params.id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    res.json(attachAgent(property, users));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/properties', protect, upload.array('images', 6), async (req, res) => {
  try {
    if (req.user.role !== 'agent') {
      return res.status(403).json({ message: 'Only agents can list properties' });
    }

    const {
      title,
      type,
      category,
      price,
      city,
      location,
      beds,
      baths,
      size,
      description,
      images = [],
    } = req.body;

    if (!title || !type || !category || !price || !city || !location) {
      return res.status(400).json({ message: 'Missing required property fields' });
    }

    const properties = await readCollection(PROPERTIES_FILE);
    const property = {
      id: randomUUID(),
      agentId: req.user.id,
      title: String(title).trim(),
      type: type === 'rent' ? 'rent' : 'sale',
      category: String(category).trim(),
      price: String(price).trim(),
      city: String(city).trim(),
      location: String(location).trim(),
      beds: beds !== undefined && beds !== '' ? Number(beds) : 0,
      baths: baths !== undefined && baths !== '' ? Number(baths) : 0,
      size: String(size || '').trim(),
      description: String(description || '').trim(),
      images: [...parseImagesField(images), ...getUploadedImageUrls(req)],
      isVerified: false,
      createdAt: new Date().toISOString(),
    };

    properties.push(property);
    await writeCollection(PROPERTIES_FILE, properties);

    const users = await readCollection(USERS_FILE);
    res.status(201).json(attachAgent(property, users));
  } catch (err) {
    res.status(500).json({ message: err.message || 'Error adding property' });
  }
});

app.get('/api/chat/messages', protect, async (_req, res) => {
  try {
    const messages = await readCollection(MESSAGES_FILE);
    res.json({ messages: messages.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)).slice(-50) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

const DEFAULT_PORT = 5002;
const configuredPort = Number(process.env.PORT);
const PORT = Number.isFinite(configuredPort) && configuredPort > 0 && configuredPort !== 5000
  ? configuredPort
  : DEFAULT_PORT;

const startServer = (port) => {
  server.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
};

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE' && PORT !== DEFAULT_PORT) {
    console.warn(`Port ${PORT} is busy, falling back to ${DEFAULT_PORT}`);
    startServer(DEFAULT_PORT);
    return;
  }

  console.error('Server failed to start:', err);
  process.exit(1);
});

ensureStore()
  .then(() => {
    startServer(PORT);
  })
  .catch((err) => {
    console.error('Failed to initialize data store:', err);
    process.exit(1);
  });
