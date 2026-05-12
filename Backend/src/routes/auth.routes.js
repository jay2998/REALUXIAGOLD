const express = require('express');
const router = express.Router();

const { register, login, me } = require('../controllers/auth.controller');
const protect = require('../middlewares/protect.middleware');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, me);

module.exports = router;
