const cloudinary = require('cloudinary').v2;
const fs = require('fs');

// These should be in your .env file
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const uploadImage = async (filePath) => {
  try {
    const result = await cloudinary.uploader.upload(filePath, {
      folder: 'realuxia_gold_properties',
    });
    // Clean up local temp file after upload
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    return result.secure_url;
  } catch (error) {
    console.error('[Cloudinary Error]:', error);
    throw new Error('Image upload failed');
  }
};

module.exports = { uploadImage };