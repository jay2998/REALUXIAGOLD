const express = require('express');
const protect = require('../middlewares/protect.middleware');
const contactController = require('../controllers/contact.controller');

const router = express.Router();

router.post('/contact-requests', protect, contactController.create);
router.get('/contact-requests', protect, contactController.list);

module.exports = router;
