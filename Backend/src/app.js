const express = require('express');
const cors = require('cors');
const multer = require('multer');

const healthRoutes = require('./routes/health.routes');
const authRoutes = require('./routes/auth.routes');
const propertyRoutes = require('./routes/property.routes');
const messageRoutes = require('./routes/message.routes');

const { protect } = require('./middlewares/protect.middleware');

function createApp({ io } = {}) {
  // Debug: verify route/controller exports at runtime
  try {
    const pCtrl = require('./controllers/property.controller');
    const protectExport = require('./middlewares/protect.middleware');
    console.log('[BOOT] protect.middleware typeof:', typeof protectExport);
    console.log('[BOOT] propertyController keys:', Object.keys(pCtrl || {}));
    console.log('[BOOT] propertyController.search typeof:', typeof pCtrl?.search);
  } catch (e) {
    console.log('[BOOT] debug import failed:', e?.message || e);
  }

  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '2mb' }));

  // Multer: writes to Backend/uploads/ by default (same as previous server.js)
  const upload = multer({ dest: 'uploads/' });
  app.set('upload', upload);

  // Routes
  app.use('/api', healthRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api', propertyRoutes);
  app.use('/api', messageRoutes);

  // Global error handler (keeps behavior close to server.js)
  app.use((err, req, res, next) => {
    console.error('SERVER_ERROR:', err.stack);
    res.status(500).json({ message: 'Internal Server Error', error: err.message });
  });

  return app;
}

module.exports = { createApp };
