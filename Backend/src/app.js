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
const cityRoutes = require('./routes/city.routes');
const supportRoutes = require('./routes/support.routes');
const errorHandler = require('../utils/errorHandler');

function createApp({ io } = {}) {
  const app = express();
  app.set('trust proxy', 1);

  const allowedOrigins = process.env.NODE_ENV === 'production'
    ? ['https://realuxiagold.com', 'https://www.realuxiagold.com']
    : ['http://localhost:5173', 'http://127.0.0.1:5173'];

  app.use(helmet());
  app.use(cors({
    origin: process.env.NODE_ENV === 'production' ? allowedOrigins : '*',
    credentials: true,
  }));

  app.use((req, res, next) => {
    req.requestId = Math.random().toString(36).substring(7);
    next();
  });

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: { message: 'Too many requests, please try again later' },
  });
  app.use('/api/auth', authLimiter);

  const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    message: { message: 'Too many requests, please try again later' },
  });
  app.use('/api', generalLimiter);

  const geocodeLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 10,
    message: { message: 'Too many geocoding requests, please slow down' },
  });
  app.use('/api/geocode', geocodeLimiter);

  const contactLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 20,
    message: { message: 'Too many contact requests, please try again later' },
  });
  app.use('/api/contact-requests', contactLimiter);

  app.use(morgan('dev'));
  app.use(express.json({ limit: '2mb' }));

  app.locals.io = io;

  app.use('/api', healthRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api', propertyRoutes);
  app.use('/api', messageRoutes);
  app.use('/api', geocodingRoutes);
  app.use('/api', contactRoutes);
  app.use('/api', cityRoutes);
  app.use('/api', supportRoutes);

  app.use('/api/*', (req, res) => {
    res.status(404).json({ message: 'Route not found' });
  });

  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
