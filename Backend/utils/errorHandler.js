const logger = require('./logger');

const maskSensitiveData = (data) => {
  if (!data || typeof data !== 'object') return data;
  const masked = Array.isArray(data) ? [...data] : { ...data };
  const sensitiveFields = ['password', 'token', 'refreshToken', 'accessToken'];

  Object.keys(masked).forEach(key => {
    if (sensitiveFields.includes(key)) {
      masked[key] = '********';
    } else if (typeof masked[key] === 'object') {
      masked[key] = maskSensitiveData(masked[key]);
    }
  });
  return masked;
};

module.exports = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  const isOperational = statusCode < 500;

  // Log error with context
  logger.error({
    message,
    stack: err.stack,
    statusCode,
    requestId: req.requestId,
    path: req.originalUrl,
    method: req.method,
    body: maskSensitiveData(req.body),
    isOperational
  });

  res.status(statusCode).json({
    success: false,
    error: message,
    statusCode,
    requestId: req.requestId,
    ...(process.env.NODE_ENV === 'development' && !isOperational && { stack: err.stack })
  });
};