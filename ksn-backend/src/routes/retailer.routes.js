// retailer.routes.js
const express = require('express');
const router = express.Router();
const { authenticate, authorize, requireApproved } = require('../middleware/auth.middleware');
const User = require('../models/User.model');

router.use(authenticate, authorize('retailer'), requireApproved);

// Get own profile + credit info
router.get('/profile', async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ success: true, data: user });
});

// Request credit increase
router.post('/credit-request', async (req, res) => {
  const { requestedLimit, reason } = req.body;
  // In production: create a CreditRequest model and notify admin via socket
  res.json({ success: true, message: 'Credit increase request submitted for review' });
});

module.exports = router;
