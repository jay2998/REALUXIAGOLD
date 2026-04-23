const express = require('express');
const cors = require('cors');
const os = require('os');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Backend is connected to the Mobile App!',
    timestamp: new Date().toISOString(),
  });
});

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

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, '0.0.0.0', () => {
  const ip = getLocalIp();
  console.log('Backend service started.');
  console.log(`Local access:   http://localhost:${PORT}`);
  console.log(`Network access: http://${ip}:${PORT}/api/v1`);
  console.log(`Use http://${ip}:${PORT}/api/v1 from Expo Go or your APK.`);
});

server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Please kill the other process.`);
  }
});
