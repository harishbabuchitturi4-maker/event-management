const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { isCloudinaryConfigured, uploadBufferToCloudinary } = require('../config/cloudinary');
const { AppError, asyncHandler } = require('../utils/errors');

const EXT_MAP = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('No image file provided.', 400);
  }

  if (isCloudinaryConfigured()) {
    const result = await uploadBufferToCloudinary(req.file.buffer);
    return res.status(201).json({
      success: true,
      url: result.secure_url,
      provider: 'cloudinary',
    });
  }

  // Local fallback storage in server/uploads
  const uploadsDir = path.join(__dirname, '..', 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const ext = EXT_MAP[req.file.mimetype] || '.jpg';
  const filename = `evt-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`;
  const filepath = path.join(uploadsDir, filename);

  fs.writeFileSync(filepath, req.file.buffer);

  const baseUrl = `${req.protocol}://${req.get('host')}`;
  res.status(201).json({
    success: true,
    url: `${baseUrl}/uploads/${filename}`,
    provider: 'local_uploads',
  });
});

module.exports = { uploadImage };
