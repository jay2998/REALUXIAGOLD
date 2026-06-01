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

function createApp({ io } = {}) {
  const app = express();
  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(cors());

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

  app.use((err, req, res, next) => {
    console.error('SERVER_ERROR:', err.stack);
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({ message: err.message || 'Internal Server Error' });
  });

  return app;
}

module.exports = { createApp };
