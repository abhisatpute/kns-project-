const User = require('../models/User.model');
const Product = require('../models/Product.model');
const Order = require('../models/Order.model');
const Category = require('../models/Category.model');

// GET /api/admin/dashboard
exports.getDashboardStats = async (req, res) => {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  const [
    totalRevenue, monthRevenue, lastMonthRevenue,
    totalOrders, monthOrders,
    activeProducts, lowStockCount,
    totalRetailers, pendingRetailers,
    recentOrders, monthlySales,
  ] = await Promise.all([
    Order.aggregate([{ $match: { status: 'delivered' } }, { $group: { _id: null, total: { $sum: '$pricing.total' } } }]),
    Order.aggregate([{ $match: { createdAt: { $gte: monthStart }, status: { $ne: 'cancelled' } } }, { $group: { _id: null, total: { $sum: '$pricing.total' }, count: { $sum: 1 } } }]),
    Order.aggregate([{ $match: { createdAt: { $gte: lastMonthStart, $lt: monthStart }, status: { $ne: 'cancelled' } } }, { $group: { _id: null, total: { $sum: '$pricing.total' } } }]),
    Order.countDocuments(),
    Order.countDocuments({ createdAt: { $gte: monthStart } }),
    Product.countDocuments({ isActive: true, stock: { $gt: 0 } }),
    Product.countDocuments({ $expr: { $lte: ['$stock', '$lowStockThreshold'] }, isActive: true }),
    User.countDocuments({ role: 'retailer', isApproved: true }),
    User.countDocuments({ role: 'retailer', isApproved: false }),
    Order.find().sort('-createdAt').limit(5).populate('customer', 'name'),
    Order.aggregate([
      { $match: { createdAt: { $gte: new Date(now.getFullYear(), 0, 1) } } },
      { $group: { _id: { month: { $month: '$createdAt' } }, revenue: { $sum: '$pricing.total' }, orders: { $sum: 1 } } },
      { $sort: { '_id.month': 1 } },
    ]),
  ]);

  const currentRevenue = monthRevenue[0]?.total || 0;
  const previousRevenue = lastMonthRevenue[0]?.total || 0;
  const revenueGrowth = previousRevenue > 0
    ? Math.round(((currentRevenue - previousRevenue) / previousRevenue) * 100)
    : 0;

  res.json({
    success: true,
    data: {
      revenue: { total: totalRevenue[0]?.total || 0, thisMonth: currentRevenue, growth: revenueGrowth },
      orders: { total: totalOrders, thisMonth: monthOrders, thisMonthCount: monthOrders },
      products: { active: activeProducts, lowStock: lowStockCount },
      retailers: { total: totalRetailers, pending: pendingRetailers },
      recentOrders,
      monthlySales,
    },
  });
};

// GET /api/admin/retailers
exports.getRetailers = async (req, res) => {
  const { page = 1, limit = 20, approved, search } = req.query;
  const filter = { role: 'retailer' };
  if (approved !== undefined) filter.isApproved = approved === 'true';
  if (search) filter.$or = [
    { name: { $regex: search, $options: 'i' } },
    { email: { $regex: search, $options: 'i' } },
    { 'retailerDetails.businessName': { $regex: search, $options: 'i' } },
  ];

  const skip = (Number(page) - 1) * Number(limit);
  const [retailers, total] = await Promise.all([
    User.find(filter).sort('-createdAt').skip(skip).limit(Number(limit)),
    User.countDocuments(filter),
  ]);

  res.json({ success: true, data: retailers, pagination: { page: Number(page), total, pages: Math.ceil(total / limit) } });
};

// PATCH /api/admin/retailers/:id/approve
exports.approveRetailer = async (req, res) => {
  const { creditLimit = 50000 } = req.body;
  const retailer = await User.findByIdAndUpdate(
    req.params.id,
    { isApproved: true, creditLimit },
    { new: true }
  );
  if (!retailer) return res.status(404).json({ success: false, message: 'Retailer not found' });
  res.json({ success: true, data: retailer, message: 'Retailer approved successfully' });
};

// PATCH /api/admin/retailers/:id/block
exports.blockUser = async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  res.json({ success: true, message: 'User blocked successfully' });
};

// PATCH /api/admin/retailers/:id/credit
exports.updateCreditLimit = async (req, res) => {
  const { creditLimit } = req.body;
  const retailer = await User.findByIdAndUpdate(
    req.params.id,
    { creditLimit },
    { new: true }
  );
  if (!retailer) return res.status(404).json({ success: false, message: 'Retailer not found' });
  res.json({ success: true, data: retailer });
};

// Category CRUD
exports.getCategories = async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort('displayOrder');
  res.json({ success: true, data: categories });
};

exports.createCategory = async (req, res) => {
  const category = await Category.create(req.body);
  res.status(201).json({ success: true, data: category });
};

exports.updateCategory = async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, data: category });
};

exports.deleteCategory = async (req, res) => {
  await Category.findByIdAndUpdate(req.params.id, { isActive: false });
  res.json({ success: true, message: 'Category removed' });
};

// ─── Analytics ────────────────────────────────────────────────────────────────
exports.getRevenueAnalytics = async (req, res) => {
  const { period = '30' } = req.query;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - Number(period));

  const revenueByDay = await Order.aggregate([
    { $match: { createdAt: { $gte: startDate }, status: { $ne: 'cancelled' } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        retail: { $sum: { $cond: [{ $ne: ['$retailer', null] }, 0, '$pricing.total'] } },
        wholesale: { $sum: { $cond: [{ $ne: ['$retailer', null] }, '$pricing.total', 0] } },
        orders: { $sum: 1 },
        total: { $sum: '$pricing.total' },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const categoryRevenue = await Order.aggregate([
    { $match: { createdAt: { $gte: startDate } } },
    { $unwind: '$items' },
    { $match: { 'items.product': { $exists: true } } },
    { $lookup: { from: 'products', localField: 'items.product', foreignField: '_id', as: 'product' } },
    { $unwind: '$product' },
    { $lookup: { from: 'categories', localField: 'product.category', foreignField: '_id', as: 'category' } },
    { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
    { $group: { _id: '$category.name', revenue: { $sum: '$items.totalPrice' }, units: { $sum: '$items.quantity' } } },
    { $sort: { revenue: -1 } },
  ]);

  res.json({ success: true, data: { revenueByDay, categoryRevenue } });
};

exports.getProductAnalytics = async (req, res) => {
  const topProducts = await Order.aggregate([
    { $unwind: '$items' },
    { $match: { 'items.product': { $exists: true } } },
    { $group: { _id: '$items.product', totalSold: { $sum: '$items.quantity' }, revenue: { $sum: '$items.totalPrice' } } },
    { $sort: { totalSold: -1 } },
    { $limit: 10 },
    { $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'product' } },
    { $unwind: '$product' },
    { $project: { name: '$product.name', sku: '$product.sku', totalSold: 1, revenue: 1 } },
  ]);

  res.json({ success: true, data: { topProducts } });
};

exports.getRetailerAnalytics = async (req, res) => {
  const topRetailers = await Order.aggregate([
    { $match: { retailer: { $exists: true } } },
    { $group: { _id: '$retailer', orders: { $sum: 1 }, revenue: { $sum: '$pricing.total' } } },
    { $sort: { revenue: -1 } },
    { $limit: 10 },
    { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'retailer' } },
    { $unwind: '$retailer' },
    { $project: { name: '$retailer.name', businessName: '$retailer.retailerDetails.businessName', city: '$retailer.retailerDetails.city', orders: 1, revenue: 1 } },
  ]);

  res.json({ success: true, data: { topRetailers } });
};

// ─── Settings ─────────────────────────────────────────────────────────────────
// In production these would be stored in a Settings collection in MongoDB
const DEFAULT_SETTINGS = {
  storeName: 'KSN Platform',
  tagline: 'Kitchen & Steel Network',
  email: 'admin@ksn.com',
  phone: '',
  currency: 'INR',
  taxRate: 5,
  lowStockThreshold: 10,
  autoApproveRetailers: false,
  maintenanceMode: false,
  orderPrefix: 'KSN',
  freeShippingThreshold: 2000,
  defaultShippingCharge: 80,
  defaultCreditLimit: 50000,
  gst: { enabled: true, rate: 5 },
  payments: { cod: true, upi: true, cards: false, credit: true },
};

exports.getSettings = async (req, res) => {
  res.json({ success: true, data: DEFAULT_SETTINGS });
};

exports.updateSettings = async (req, res) => {
  // In production: upsert a Settings document
  res.json({ success: true, data: { ...DEFAULT_SETTINGS, ...req.body }, message: 'Settings updated successfully' });
};

