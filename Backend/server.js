const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const rateLimit = require('express-rate-limit');
const multer = require('multer');
const { PrismaClient } = require('./generated/prisma');
const logger = require('./utils/logger');
const errorHandler = require('./utils/errorHandler');

dotenv.config();

process.on('uncaughtException', (err) => {
  logger.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  logger.error(err);
  process.exit(1);
});

const app = express();
const server = http.createServer(app);

// Initialize Socket.io
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173", "http://localhost:3000"],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    credentials: true
  }
});

// Inject Socket.io into app locals for use in controllers
app.locals.io = io;

const prisma = new PrismaClient();
const PORT = process.env.PORT || 5002;

// 1. Security & Logging Middleware
app.use(helmet());
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:3000"],
  credentials: true
}));

// Request logging with unique ID for debugging
app.use((req, res, next) => {
  req.requestId = Math.random().toString(36).substring(7);
  next();
});
app.use(morgan('[:date[iso]] :requestId :method :url :status :response-time ms'));

// 2. Body Parsers with limits
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// 3. Multer configuration for image uploads
const upload = multer({
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit per file
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only images are allowed'), false);
  }
});
app.set('multer', upload);

// 4. Rate Limiting for Auth
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { message: "Too many attempts, please try again in 15 minutes" }
});
app.use('/api/auth', authLimiter);

// 5. Import & Mount Routes
const authRoutes = require('./authRoutes');
const propertyRoutes = require('./propertyRoutes');
const messageRoutes = require('./messageRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/messages', messageRoutes);

// Health Check
app.get('/api/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({ status: 'OK', database: 'Connected', uptime: process.uptime() });
  } catch (error) {
    res.status(500).json({ status: 'Error', database: 'Disconnected', error: error.message });
  }
});

// Track online users locally for status broadcasting
const onlineUsers = new Set();

// 6. Socket.io Events
io.on('connection', (socket) => {
  console.log('🔌 New client connected:', socket.id);
  
  socket.on('join', (userId) => {
    socket.join(userId);
    onlineUsers.add(userId);
    console.log(`👤 User ${userId} joined their room`);
    io.emit('user_online', { userId, status: 'online' });
  });

  socket.on('typing_start', ({ receiverId, senderId }) => {
    socket.to(receiverId).emit('typing', { senderId, isTyping: true });
  });

  socket.on('typing_stop', ({ receiverId, senderId }) => {
    socket.to(receiverId).emit('typing', { senderId, isTyping: false });
  });

  socket.on('disconnect_user', (userId) => {
    onlineUsers.delete(userId);
    io.emit('user_offline', { userId, status: 'offline' });
  });

  socket.on('disconnect', () => {
    console.log('🔌 Socket disconnected');
  });
});

// 7. Global Error Handling
app.use(errorHandler);

// 8. Graceful Shutdown Implementation
const shutdown = async () => {
  console.log('🛑 Shutting down gracefully...');
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

const runningServer = server.listen(PORT, () => {
  logger.info(`🚀 Realuxia Gold Backend running on http://localhost:${PORT}`);
  logger.info(`📡 Socket.io features enabled`);
});

process.on('unhandledRejection', (err) => {
  logger.error('UNHANDLED REJECTION! 💥 Shutting down...');
  logger.error(err);
  runningServer.close(() => process.exit(1));
});

module.exports = { prisma, upload };