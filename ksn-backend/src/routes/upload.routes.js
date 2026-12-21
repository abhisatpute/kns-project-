const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { uploadProduct } = require('../config/cloudinary');

// Generic single image upload (admin only)
router.post('/image', authenticate, authorize('admin'), uploadProduct.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
  const url = req.file.path || req.file.secure_url || `/uploads/${req.file.filename}`;
  res.json({ success: true, url, message: 'Image uploaded successfully' });
});

// Multiple image upload
router.post('/images', authenticate, authorize('admin'), uploadProduct.array('images', 10), (req, res) => {
  if (!req.files?.length) return res.status(400).json({ success: false, message: 'No files uploaded' });
  const urls = req.files.map(f => f.path || f.secure_url || `/uploads/${f.filename}`);
  res.json({ success: true, urls });
});

module.exports = router;
