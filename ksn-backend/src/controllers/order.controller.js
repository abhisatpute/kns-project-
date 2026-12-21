const Order = require('../models/Order.model');
const Product = require('../models/Product.model');
const Combo = require('../models/Combo.model');
const User = require('../models/User.model');
const { Coupon } = require('../models/Promotion.model');
const { emitOrderUpdate, emitNewOrder } = require('../config/socket');

// POST /api/orders
exports.createOrder = async (req, res) => {
  const { items, shippingAddress, paymentMethod = 'cod', couponCode, notes } = req.body;

  let subtotal = 0;
  const resolvedItems = [];

  for (const item of items) {
    if (item.product) {
      const product = await Product.findById(item.product);
      if (!product || !product.isActive) {
        return res.status(400).json({ success: false, message: `Product ${item.product} not found` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ success: false, message: `Insufficient stock for ${product.name}` });
      }

      // Use wholesale price for retailers, retail for customers
      const price = req.user.role === 'retailer' ? product.prices.wholesale : (product.prices.special || product.prices.retail);
      const total = price * item.quantity;
      subtotal += total;

      resolvedItems.push({
        product: product._id,
        name: product.name,
        sku: product.sku,
        image: product.thumbnail,
        quantity: item.quantity,
        unitPrice: price,
        totalPrice: total,
      });

      // Decrement stock
      product.stock -= item.quantity;
      product.soldCount += item.quantity;
      await product.save();

    } else if (item.combo) {
      const combo = await Combo.findById(item.combo).populate('items.product');
      if (!combo || !combo.isActive) {
        return res.status(400).json({ success: false, message: 'Combo not found' });
      }
      const price = combo.pricing.comboPrice;
      subtotal += price * item.quantity;
      resolvedItems.push({
        combo: combo._id,
        name: combo.name,
        image: combo.thumbnail,
        quantity: item.quantity,
        unitPrice: price,
        totalPrice: price * item.quantity,
        isComboItem: true,
      });
    }
  }

  // Apply coupon
  let discount = 0;
  if (couponCode) {
    const coupon = await Coupon.findOne({ code: couponCode.toUpperCase() });
    if (coupon) {
      const { valid, reason } = coupon.isValid(subtotal, req.user._id);
      if (!valid) return res.status(400).json({ success: false, message: reason });
      discount = coupon.calculateDiscount(subtotal);
      coupon.usedCount += 1;
      coupon.usedBy.push(req.user._id);
      await coupon.save();
    }
  }

  const tax = Math.round((subtotal - discount) * 0.05); // 5% GST
  const total = subtotal - discount + tax;

  // Credit check for retailers
  if (paymentMethod === 'credit') {
    const user = await User.findById(req.user._id);
    if (user.creditAvailable < total) {
      return res.status(400).json({ success: false, message: 'Insufficient credit balance' });
    }
    user.creditUsed += total;
    await user.save();
  }

  const order = await Order.create({
    customer: req.user._id,
    retailer: req.user.role === 'retailer' ? req.user._id : undefined,
    items: resolvedItems,
    pricing: { subtotal, discount, tax, total },
    shippingAddress,
    paymentMethod,
    paymentStatus: paymentMethod === 'online' ? 'pending' : (paymentMethod === 'credit' ? 'credit' : 'pending'),
    couponCode,
    notes,
  });

  await order.populate('customer', 'name email phone');

  emitNewOrder(order);

  res.status(201).json({ success: true, data: order, message: 'Order placed successfully' });
};

// GET /api/orders (Admin: all, others: own)
exports.getOrders = async (req, res) => {
  const { page = 1, limit = 20, status, paymentStatus, search } = req.query;
  const filter = {};

  // Non-admins can only see their own orders
  if (req.user.role !== 'admin') filter.customer = req.user._id;
  if (status) filter.status = status;
  if (paymentStatus) filter.paymentStatus = paymentStatus;
  if (search) filter.orderNumber = { $regex: search, $options: 'i' };

  const skip = (Number(page) - 1) * Number(limit);

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('customer', 'name email phone')
      .populate('retailer', 'name retailerDetails.businessName')
      .sort('-createdAt')
      .skip(skip)
      .limit(Number(limit)),
    Order.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: orders,
    pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) },
  });
};

// GET /api/orders/:id
exports.getOrder = async (req, res) => {
  const query = Order.findById(req.params.id)
    .populate('customer', 'name email phone addresses')
    .populate('items.product', 'name images')
    .populate('items.combo', 'name banner');

  if (req.user.role !== 'admin') query.where({ customer: req.user._id });

  const order = await query;
  if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

  res.json({ success: true, data: order });
};

// PATCH /api/orders/:id/status (Admin)
exports.updateOrderStatus = async (req, res) => {
  const { status, note } = req.body;

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    {
      status,
      $push: { statusHistory: { status, note, updatedBy: req.user._id } },
      ...(status === 'delivered' && { deliveredAt: new Date(), 'pricing.paymentStatus': 'paid' }),
      ...(status === 'cancelled' && { cancelledAt: new Date(), cancelReason: note }),
    },
    { new: true }
  ).populate('customer', 'name email');

  if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

  emitOrderUpdate(order);

  res.json({ success: true, data: order, message: `Order status updated to ${status}` });
};

// GET /api/orders/analytics (Admin)
exports.getOrderAnalytics = async (req, res) => {
  const { period = '30' } = req.query;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - Number(period));

  const [statusBreakdown, revenueByDay, topProducts] = await Promise.all([
    Order.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      { $group: { _id: '$status', count: { $sum: 1 }, revenue: { $sum: '$pricing.total' } } },
    ]),
    Order.aggregate([
      { $match: { createdAt: { $gte: startDate }, status: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          orders: { $sum: 1 },
          revenue: { $sum: '$pricing.total' },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([
      { $unwind: '$items' },
      { $match: { 'items.product': { $exists: true } } },
      { $group: { _id: '$items.product', totalSold: { $sum: '$items.quantity' }, revenue: { $sum: '$items.totalPrice' } } },
      { $sort: { totalSold: -1 } },
      { $limit: 10 },
      { $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'product' } },
      { $unwind: '$product' },
    ]),
  ]);

  res.json({ success: true, data: { statusBreakdown, revenueByDay, topProducts } });
};
