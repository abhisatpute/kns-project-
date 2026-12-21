const mongoose = require('mongoose');

// ─── Promotion ────────────────────────────────────────────────────────────────
const promotionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  type: {
    type: String,
    enum: ['banner', 'popup', 'notification'],
    default: 'banner',
  },
  image: String,
  link: String,
  targetRoles: [{ type: String, enum: ['admin', 'retailer', 'customer'] }],
  validFrom: Date,
  validUntil: Date,
  isActive: { type: Boolean, default: true },
  displayOrder: { type: Number, default: 0 },
}, { timestamps: true });

// ─── Coupon ───────────────────────────────────────────────────────────────────
const couponSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
  },
  description: String,
  discountType: {
    type: String,
    enum: ['percentage', 'flat'],
    required: true,
  },
  discountValue: { type: Number, required: true, min: 0 },
  maxDiscount: { type: Number },          // Cap for % discounts
  minOrderValue: { type: Number, default: 0 },
  maxUses: { type: Number, default: null },  // null = unlimited
  usedCount: { type: Number, default: 0 },
  usedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  applicableTo: {
    type: String,
    enum: ['all', 'products', 'combos', 'retailers', 'customers'],
    default: 'all',
  },
  validFrom: Date,
  validUntil: Date,
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

couponSchema.methods.isValid = function (orderValue, userId) {
  const now = new Date();
  if (!this.isActive) return { valid: false, reason: 'Coupon is inactive' };
  if (this.validFrom && now < this.validFrom) return { valid: false, reason: 'Coupon not yet active' };
  if (this.validUntil && now > this.validUntil) return { valid: false, reason: 'Coupon has expired' };
  if (this.maxUses && this.usedCount >= this.maxUses) return { valid: false, reason: 'Coupon usage limit reached' };
  if (orderValue < this.minOrderValue) return { valid: false, reason: `Minimum order value ₹${this.minOrderValue} required` };
  if (this.usedBy.includes(userId)) return { valid: false, reason: 'You have already used this coupon' };
  return { valid: true };
};

couponSchema.methods.calculateDiscount = function (orderValue) {
  if (this.discountType === 'flat') return Math.min(this.discountValue, orderValue);
  const discount = (orderValue * this.discountValue) / 100;
  return this.maxDiscount ? Math.min(discount, this.maxDiscount) : discount;
};

const Promotion = mongoose.model('Promotion', promotionSchema);
const Coupon = mongoose.model('Coupon', couponSchema);

module.exports = { Promotion, Coupon };
