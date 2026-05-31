const express = require('express');
const router = express.Router();
const propertyController = require('./src/controllers/property.controller');
const protect = require('./src/middlewares/protect.middleware');

// @route   GET /api/properties
router.get('/', propertyController.search);
router.get('/mine', protect, propertyController.getMine);
router.get('/saved', protect, propertyController.getSaved);
router.get('/:id', propertyController.getById);

const uploadToCloudinary = require('./src/middlewares/uploadToCloudinary');

router.post('/', protect, uploadToCloudinary.array('images', 6), propertyController.create);
router.put('/:id', protect, uploadToCloudinary.array('images', 6), propertyController.update);

router.patch('/:id/status', protect, propertyController.toggleStatus);
router.patch('/:id/featured', protect, propertyController.toggleFeatured);
router.delete('/:id', protect, propertyController.remove);
router.post('/:id/save', protect, propertyController.toggleSave);

module.exports = router;