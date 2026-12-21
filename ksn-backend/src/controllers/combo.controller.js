const Combo = require('../models/Combo.model');

// GET /api/combos
exports.getCombos = async (req, res) => {
  const { featured, eventType, page = 1, limit = 12 } = req.query;
  const filter = { isActive: true };
  if (featured === 'true') filter.isFeatured = true;
  if (eventType) filter.eventType = eventType;

  // Check validity
  const now = new Date();
  filter.$or = [
    { validFrom: null, validUntil: null },
    { validFrom: { $lte: now }, validUntil: { $gte: now } },
    { validFrom: null, validUntil: { $gte: now } },
    { validFrom: { $lte: now }, validUntil: null },
  ];

  const skip = (Number(page) - 1) * Number(limit);
  const [combos, total] = await Promise.all([
    Combo.find(filter)
      .populate('items.product', 'name images prices thumbnail')
      .sort('displayOrder -createdAt')
      .skip(skip)
      .limit(Number(limit)),
    Combo.countDocuments(filter),
  ]);

  res.json({ success: true, data: combos, pagination: { page: Number(page), total, pages: Math.ceil(total / limit) } });
};

// GET /api/combos/:id
exports.getCombo = async (req, res) => {
  const combo = await Combo.findById(req.params.id)
    .populate('items.product', 'name description images prices thumbnail stock');
  if (!combo) return res.status(404).json({ success: false, message: 'Combo not found' });

  // Increment views
  combo.analytics.views += 1;
  await combo.save();

  res.json({ success: true, data: combo });
};

// POST /api/combos (Admin)
exports.createCombo = async (req, res) => {
  const data = req.body;
  if (req.file) {
    data.banner = req.file.path || req.file.secure_url;
    data.thumbnail = data.banner;
  }
  const combo = await Combo.create(data);
  await combo.populate('items.product', 'name images prices');
  res.status(201).json({ success: true, data: combo });
};

// PATCH /api/combos/:id (Admin)
exports.updateCombo = async (req, res) => {
  const data = req.body;
  if (req.file) data.banner = req.file.path || req.file.secure_url;

  const combo = await Combo.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true })
    .populate('items.product', 'name images prices');
  if (!combo) return res.status(404).json({ success: false, message: 'Combo not found' });

  res.json({ success: true, data: combo });
};

// DELETE /api/combos/:id (Admin)
exports.deleteCombo = async (req, res) => {
  await Combo.findByIdAndUpdate(req.params.id, { isActive: false });
  res.json({ success: true, message: 'Combo removed' });
};

// GET /api/combos/:id/analytics (Admin)
exports.getComboAnalytics = async (req, res) => {
  const combo = await Combo.findById(req.params.id, 'name analytics pricing');
  if (!combo) return res.status(404).json({ success: false, message: 'Combo not found' });
  res.json({ success: true, data: combo });
};
