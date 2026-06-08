const express = require('express');
const router = express.Router();

const { register, login, me, updateProfile, deleteAccount, refresh } = require('../controllers/auth.controller');
const protect = require('../middlewares/protect.middleware');

router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refresh);
router.get('/me', protect, me);
router.put('/me', protect, updateProfile);
router.delete('/me', protect, deleteAccount);

module.exports = router;
