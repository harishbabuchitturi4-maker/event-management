const express = require('express');
const { uploadImage } = require('../controllers/uploadController');
const { authenticate } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

const router = express.Router();

router.post('/image', authenticate, upload.single('image'), uploadImage);

module.exports = router;
