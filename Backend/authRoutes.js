const express = require('express');
const router = express.Router();
const authController = require('./src/controllers/auth.controller');
const protect = require('./src/middlewares/protect.middleware');

// @route   POST /api/auth/register
router.post('/register', authController.register);

// @route   POST /api/auth/login
router.post('/login', authController.login);

router.get('/me', protect, authController.me);
router.put('/me', protect, authController.updateProfile);

module.exports = router;