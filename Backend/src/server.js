const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const os = require('os');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const { createApp } = require('./app');

const getLocalIp = () => {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) return iface.address;
    }
  }
  return '127.0.0.1';
};

function startServer() {
  const app = createApp();

  const server = http.createServer(app);
  const io = new Server(server, { cors: { origin: '*' } });

  // expose io to services/controllers via app locals if needed later
  app.locals.io = io;

  // Socket.io listeners can be added here if needed
  io.on('connection', (socket) => {
    // no-op (events emitted by message routes)
    socket.on('disconnect', () => {});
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

  return { server, io };
}

module.exports = { startServer };

if (require.main === module) {
  startServer();
}
