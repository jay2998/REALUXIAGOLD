const jwt = require('jsonwebtoken');
const authRepository = require('../repositories/auth.repository');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return res.status(401).json({ message: 'No token' });

  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    
    const result = await authRepository.findUserById(decoded.id);
    if (!result || !result.user) return res.status(401).json({ message: 'Not authorized' });

    req.user = result.user;
    next();
  } catch {
    res.status(401).json({ message: 'Not authorized' });
  }
};

module.exports = protect;