const Product = require('../models/Product.model');
const { emitLowStock } = require('../config/socket');

// GET /api/products
exports.getProducts = async (req, res) => {
  const {
    page = 1, limit = 20, category, search,
    sort = '-createdAt', minPrice, maxPrice, inStock, featured
  } = req.query;

  const filter = { isActive: true };
  if (category) filter.category = category;
  if (inStock === 'true') filter.stock = { $gt: 0 };
  if (featured === 'true') filter.isFeatured = true;
  if (minPrice || maxPrice) {
    filter['prices.retail'] = {};
    if (minPrice) filter['prices.retail'].$gte = Number(minPrice);
    if (maxPrice) filter['prices.retail'].$lte = Number(maxPrice);
  }
  if (search) filter.$text = { $search: search };

  const skip = (Number(page) - 1) * Number(limit);

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .sort(sort)
      .skip(skip)
      .limit(Number(limit)),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: products,
    pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) },
  });
};

// GET /api/products/:id
exports.getProduct = async (req, res) => {
  const product = await Product.findById(req.params.id).populate('category', 'name slug');
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  res.json({ success: true, data: product });
};

// POST /api/products (Admin)
exports.createProduct = async (req, res) => {
  const data = req.body;

  // Handle uploaded images
  if (req.files?.length) {
    data.images = req.files.map(f => f.path || f.secure_url);
    data.thumbnail = data.images[0];
  }

  const product = await Product.create(data);
  await product.populate('category', 'name slug');

  res.status(201).json({ success: true, data: product, message: 'Product created successfully' });
};

// PATCH /api/products/:id (Admin)
exports.updateProduct = async (req, res) => {
  const data = req.body;

  if (req.files?.length) {
    const newImages = req.files.map(f => f.path || f.secure_url);
    // Append to existing images
    const existing = await Product.findById(req.params.id);
    data.images = [...(existing.images || []), ...newImages];
    if (!existing.thumbnail) data.thumbnail = newImages[0];
  }

  const product = await Product.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true })
    .populate('category', 'name slug');

  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

  // Emit low stock alert if needed
  if (product.stock <= product.lowStockThreshold && product.stock > 0) {
    emitLowStock({ id: product._id, name: product.name, stock: product.stock });
  }

  res.json({ success: true, data: product, message: 'Product updated successfully' });
};

// DELETE /api/products/:id (Admin)
exports.deleteProduct = async (req, res) => {
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    { new: true }
  );
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  res.json({ success: true, message: 'Product deactivated successfully' });
};

// PATCH /api/products/:id/stock (Admin)
exports.updateStock = async (req, res) => {
  const { quantity, operation = 'set' } = req.body;
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

  if (operation === 'add') product.stock += quantity;
  else if (operation === 'subtract') product.stock = Math.max(0, product.stock - quantity);
  else product.stock = quantity;

  await product.save();

  if (product.stock <= product.lowStockThreshold) emitLowStock(product);

  res.json({ success: true, data: product, message: 'Stock updated' });
};

// GET /api/products/low-stock (Admin)
exports.getLowStockProducts = async (req, res) => {
  const products = await Product.find({
    $expr: { $lte: ['$stock', '$lowStockThreshold'] },
    isActive: true,
  }).populate('category', 'name');

  res.json({ success: true, data: products, count: products.length });
};
