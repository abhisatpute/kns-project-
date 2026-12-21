const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// All admin routes require auth + admin role
router.use(authenticate, authorize('admin'));

// Dashboard
router.get('/dashboard', adminController.getDashboardStats);

// Retailers
router.get('/retailers', adminController.getRetailers);
router.patch('/retailers/:id/approve', adminController.approveRetailer);
router.patch('/retailers/:id/block', adminController.blockUser);
router.patch('/retailers/:id/credit', adminController.updateCreditLimit);

// Categories
router.get('/categories', adminController.getCategories);
router.post('/categories', adminController.createCategory);
router.patch('/categories/:id', adminController.updateCategory);
router.delete('/categories/:id', adminController.deleteCategory);

// Analytics (for Reports page)
router.get('/analytics/revenue', adminController.getRevenueAnalytics);
router.get('/analytics/products', adminController.getProductAnalytics);
router.get('/analytics/retailers', adminController.getRetailerAnalytics);

// Settings
router.get('/settings', adminController.getSettings);
router.patch('/settings', adminController.updateSettings);

module.exports = router;
