const jwt = require('jsonwebtoken');
const User = require('../models/User.model');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const sendTokenResponse = (user, statusCode, res) => {
  const token = signToken(user._id);
  user.password = undefined; // Remove password from output

  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isApproved: user.isApproved,
      avatar: user.avatar,
      creditLimit: user.creditLimit,
      creditUsed: user.creditUsed,
    },
  });
};

// POST /api/auth/register
exports.register = async (req, res) => {
  const { name, email, password, role, phone, retailerDetails } = req.body;

  const existing = await User.findOne({ email });
  if (existing) return res.status(400).json({ success: false, message: 'Email already registered' });

  const userData = { name, email, password, role: role || 'customer', phone };

  // Auto-approve admins and customers; retailers need manual approval
  if (role === 'retailer') {
    userData.retailerDetails = retailerDetails;
    userData.isApproved = false;
  } else {
    userData.isApproved = true;
  }

  const user = await User.create(userData);
  sendTokenResponse(user, 201, res);
};

// POST /api/auth/login
exports.login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  if (!user.isActive) return res.status(403).json({ success: false, message: 'Account deactivated' });

  // Update last login
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  sendTokenResponse(user, 200, res);
};

// GET /api/auth/me
exports.getMe = async (req, res) => {
  const user = await User.findById(req.user.id);
  res.json({ success: true, user });
};

// PATCH /api/auth/change-password
exports.changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user.id).select('+password');

  if (!(await user.comparePassword(currentPassword))) {
    return res.status(401).json({ success: false, message: 'Current password is incorrect' });
  }

  user.password = newPassword;
  user.passwordChangedAt = new Date();
  await user.save();

  sendTokenResponse(user, 200, res);
};

// PATCH /api/auth/update-profile
exports.updateProfile = async (req, res) => {
  const { name, phone, addresses } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { name, phone, addresses },
    { new: true, runValidators: true }
  );
  res.json({ success: true, user });
};
