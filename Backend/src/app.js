const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const healthRoutes = require('./routes/health.routes');
const authRoutes = require('./routes/auth.routes');
const propertyRoutes = require('./routes/property.routes');
const messageRoutes = require('./routes/message.routes');
const geocodingRoutes = require('./routes/geocoding.routes');
const contactRoutes = require('./routes/contact.routes');
const errorHandler = require('../../utils/errorHandler');

function createApp({ io } = {}) {
  const app = express();
  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(cors());

  app.use((req, res, next) => {
    req.requestId = Math.random().toString(36).substring(7);
    next();
  });

  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: { message: 'Too many requests, please try again later' },
  });
  app.use('/api/auth', limiter);

  app.use(morgan('dev'));
  app.use(express.json({ limit: '2mb' }));

  app.locals.io = io;

  app.use('/api', healthRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api', propertyRoutes);
  app.use('/api', messageRoutes);
  app.use('/api', geocodingRoutes);
  app.use('/api', contactRoutes);

  app.use('/api/*', (req, res) => {
    res.status(404).json({ message: 'Route not found' });
  });

  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
