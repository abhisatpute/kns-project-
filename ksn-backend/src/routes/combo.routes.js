const express = require('express');
const router = express.Router();
const comboController = require('../controllers/combo.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { uploadBanner } = require('../config/cloudinary');

// Public
router.get('/', comboController.getCombos);
router.get('/:id', comboController.getCombo);

// Admin only
router.post('/', authenticate, authorize('admin'), uploadBanner.single('banner'), comboController.createCombo);
router.patch('/:id', authenticate, authorize('admin'), uploadBanner.single('banner'), comboController.updateCombo);
router.delete('/:id', authenticate, authorize('admin'), comboController.deleteCombo);
router.get('/:id/analytics', authenticate, authorize('admin'), comboController.getComboAnalytics);

module.exports = router;
