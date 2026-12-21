const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Invalid email format'],
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false,
  },
  role: {
    type: String,
    enum: ['admin', 'retailer', 'customer'],
    default: 'customer',
  },
  phone: { type: String, trim: true },
  avatar: { type: String },
  isActive: { type: Boolean, default: true },
  isApproved: { type: Boolean, default: false }, // For retailers

  // Retailer-specific
  retailerDetails: {
    businessName: String,
    gstNumber: String,
    city: String,
    state: String,
    address: String,
    pincode: String,
  },

  // Credit system (retailers)
  creditLimit: { type: Number, default: 0 },
  creditUsed: { type: Number, default: 0 },

  // Customer-specific
  addresses: [{
    label: { type: String, default: 'Home' },
    line1: String,
    city: String,
    state: String,
    pincode: String,
    isDefault: { type: Boolean, default: false },
  }],

  lastLogin: Date,
  passwordChangedAt: Date,
}, { timestamps: true });

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Credit available
userSchema.virtual('creditAvailable').get(function () {
  return this.creditLimit - this.creditUsed;
});

userSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('User', userSchema);
