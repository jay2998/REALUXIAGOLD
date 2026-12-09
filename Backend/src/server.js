const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const os = require('os');
const jwt = require('jsonwebtoken');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const { createApp } = require('./app');
const { prisma } = require('./lib/prisma');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

const getLocalIp = () => {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) return iface.address;
    }
  }
  return '127.0.0.1';
};

// Keep the process alive on stray async errors — on Render a crash means
// ~30-60s of 502s for every user while the instance restarts.
process.on('unhandledRejection', (err) => {
  console.error('Unhandled rejection:', err);
});
process.on('uncaughtException', (err) => {
  console.error('Uncaught exception:', err);
});

function startServer() {
  const io = new Server({
    cors: {
      origin: process.env.NODE_ENV === 'production'
        ? ['https://realuxiagold.com', 'https://www.realuxiagold.com']
        : '*',
    },
  });
  const app = createApp({ io });

  const server = http.createServer(app);
  io.attach(server);

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication required'));
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      socket.userId = decoded.id;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    socket.on('join', (userId) => {
      if (userId && userId === socket.userId) {
        socket.join(userId);
      }
    });
    socket.on('typing_start', ({ receiverId, senderId }) => {
      if (senderId === socket.userId) {
        io.to(receiverId).emit('typing', { senderId, isTyping: true });
      }
    });
    socket.on('typing_stop', ({ receiverId, senderId }) => {
      if (senderId === socket.userId) {
        io.to(receiverId).emit('typing', { senderId, isTyping: false });
      }
    });
  });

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

  const shutdown = async () => {
    console.log('\nShutting down gracefully...');
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);

  return { server, io };
}

module.exports = { startServer };

if (require.main === module) {
  startServer();
}
