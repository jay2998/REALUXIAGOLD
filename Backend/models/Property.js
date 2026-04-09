const mongoose = require('mongoose');

const PropertySchema = new mongoose.Schema({
  agentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  title: { type: String, required: true },
  type: { type: String, enum: ['sale', 'rent'], required: true },
  category: { type: String, required: true },
  price: { type: String, required: true },
  city: { type: String, required: true },
  location: { type: String, required: true },
  beds: Number,
  baths: Number,
  size: String,
  description: String,
  images: [String], // URLs from Cloudinary/S3
  isVerified: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Property', PropertySchema);