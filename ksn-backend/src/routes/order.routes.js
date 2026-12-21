const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

router.use(authenticate);

router.post('/', orderController.createOrder);
router.get('/', orderController.getOrders);
router.get('/analytics', authorize('admin'), orderController.getOrderAnalytics);
router.get('/:id', orderController.getOrder);
router.patch('/:id/status', authorize('admin'), orderController.updateOrderStatus);

module.exports = router;
