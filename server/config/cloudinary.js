const cloudinary = require('cloudinary').v2;

let cloudinaryEnabled = false;

function initCloudinary() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (cloudName && apiKey && apiSecret) {
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
    });
    cloudinaryEnabled = true;
    console.log('[Upload] Cloudinary configured for image uploads');
  } else {
    cloudinaryEnabled = false;
    console.log('[Upload] Cloudinary credentials not set — falling back to local /uploads storage');
  }
}

function isCloudinaryConfigured() {
  return cloudinaryEnabled;
}

async function uploadBufferToCloudinary(buffer, folder = 'eventify/events') {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ width: 1400, height: 800, crop: 'limit', quality: 'auto' }],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(buffer);
  });
}

module.exports = {
  initCloudinary,
  isCloudinaryConfigured,
  uploadBufferToCloudinary,
};
