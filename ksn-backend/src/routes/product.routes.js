const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { uploadProduct } = require('../config/cloudinary');

// Public
router.get('/', productController.getProducts);
router.get('/low-stock', authenticate, authorize('admin'), productController.getLowStockProducts);
router.get('/:id', productController.getProduct);

// Admin only
router.post('/', authenticate, authorize('admin'), uploadProduct.array('images', 8), productController.createProduct);
router.patch('/:id', authenticate, authorize('admin'), uploadProduct.array('images', 8), productController.updateProduct);
router.delete('/:id', authenticate, authorize('admin'), productController.deleteProduct);
router.patch('/:id/stock', authenticate, authorize('admin'), productController.updateStock);

module.exports = router;
