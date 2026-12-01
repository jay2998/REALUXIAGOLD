const express = require('express');

const protect = require('../middlewares/protect.middleware');
const propertyController = require('../controllers/property.controller');

const router = express.Router();

const required = [
  'search',
  'getSaved',
  'toggleSave',
  'getById',
  'getMine',
  'create',
  'update',
  'toggleStatus',
  'toggleFeatured',
  'remove',
];

if (typeof protect !== 'function') {
  throw new Error('property.routes: protect middleware is not a function (undefined export)');
}

for (const key of required) {
  if (typeof propertyController?.[key] !== 'function') {
    throw new Error(`property.routes: propertyController.${key} is not a function (undefined export)`);
  }
}

// Search/filter properties
router.get('/properties', propertyController.search);

// Saved (wishlist)
router.get('/properties/saved', protect, propertyController.getSaved);
router.post('/properties/:id/save', protect, propertyController.toggleSave);

// Mine must be registered before /properties/:id so it is not treated as an id.
router.get('/properties/mine', protect, propertyController.getMine);
router.get('/properties/:id', propertyController.getById);

const { upload } = require('../middlewares/uploadToCloudinary');

// Create/update (Cloudinary image + video upload)
const propertyUpload = upload.fields([
  { name: 'images', maxCount: 6 },
  { name: 'video', maxCount: 1 },
]);

router.post('/properties', protect, propertyUpload, propertyController.create);
router.put('/properties/:id', protect, propertyUpload, propertyController.update);





// Status/featured toggles

router.patch('/properties/:id/status', protect, propertyController.toggleStatus);
router.patch('/properties/:id/featured', protect, propertyController.toggleFeatured);

// Delete
router.delete('/properties/:id', protect, propertyController.remove);

module.exports = router;
