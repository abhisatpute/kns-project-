const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth.middleware');
const User = require('../models/User.model');

router.use(authenticate);

// Manage addresses
router.get('/addresses', async (req, res) => {
  const user = await User.findById(req.user._id, 'addresses');
  res.json({ success: true, data: user.addresses });
});

router.post('/addresses', async (req, res) => {
  const user = await User.findById(req.user._id);
  user.addresses.push(req.body);
  await user.save();
  res.status(201).json({ success: true, data: user.addresses });
});

router.delete('/addresses/:addressId', async (req, res) => {
  const user = await User.findById(req.user._id);
  user.addresses = user.addresses.filter(a => a._id.toString() !== req.params.addressId);
  await user.save();
  res.json({ success: true, message: 'Address removed' });
});

module.exports = router;
