const multer = require('multer');
const cloudinary = require('cloudinary').v2;

// Cloudinary creds must be provided via environment variables
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const isVideo = (file) => file.mimetype && file.mimetype.startsWith('video/');

// Single multer pass: routes image/* files to the images folder and video/*
// files to the videos folder (resource_type 'video' keeps mp4 intact).
const storage = {
  _handleFile(req, file, cb) {
    const video = isVideo(file);
    const base = (file.originalname || (video ? 'video' : 'image')).split('.')[0];
    const publicId = `${video ? 'property-video' : 'property'}-${Date.now()}-${base}`;

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: video ? 'realuxia_properties/videos' : 'realuxia_properties',
        resource_type: video ? 'video' : 'image',
        public_id: publicId,
        ...(video ? {} : { format: 'jpeg' }),
      },
      (err, result) => {
        if (err) return cb(err);
        cb(null, {
          path: result.secure_url,
          filename: result.public_id,
          resourceType: video ? 'video' : 'image',
        });
      }
    );

    file.stream.on('error', (err) => uploadStream.destroy(err));
    file.stream.pipe(uploadStream);
  },
  _removeFile(req, file, cb) {
    cb(null);
  },
};

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const mime = file.mimetype || '';
    if (mime.startsWith('image/') || mime.startsWith('video/')) {
      return cb(null, true);
    }
    // Some clients send application/octet-stream; fall back to extension.
    const ext = (file.originalname || '').split('.').pop().toLowerCase();
    const imageExts = ['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif', 'gif', 'bmp'];
    const videoExts = ['mp4', 'mov', 'webm', '3gp', 'mkv', 'avi', 'm4v'];
    if (imageExts.includes(ext) || videoExts.includes(ext)) {
      return cb(null, true);
    }
    return cb(new Error('Only images and videos are allowed'), false);
  },
});

module.exports = { upload };
