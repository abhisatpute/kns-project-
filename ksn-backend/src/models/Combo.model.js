const mongoose = require('mongoose');

const comboSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Combo name is required'],
    trim: true,
  },
  description: String,
  eventType: {
    type: String,
    enum: ['regular', 'festive', 'seasonal', 'clearance', 'exclusive'],
    default: 'regular',
  },
  banner: { type: String },              // Cloudinary image URL
  thumbnail: { type: String },

  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, default: 1, min: 1 },
    isRemovable: { type: Boolean, default: true },   // Customer can remove?
    isRequired: { type: Boolean, default: false },   // Must-have item
  }],

  pricing: {
    basePrice: { type: Number, required: true },     // Total MRP of all items
    comboPrice: { type: Number, required: true },    // Discounted combo price
    savingsAmount: { type: Number },                  // Auto-calculated
    savingsPercent: { type: Number },
  },

  minItems: { type: Number, default: 1 },            // Min items customer must keep
  allowCustomization: { type: Boolean, default: true },

  validFrom: Date,
  validUntil: Date,

  analytics: {
    views: { type: Number, default: 0 },
    addedToCart: { type: Number, default: 0 },
    sold: { type: Number, default: 0 },
    revenue: { type: Number, default: 0 },
  },

  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  displayOrder: { type: Number, default: 0 },
}, { timestamps: true });

// Auto-calculate savings
comboSchema.pre('save', function (next) {
  if (this.pricing.basePrice && this.pricing.comboPrice) {
    this.pricing.savingsAmount = this.pricing.basePrice - this.pricing.comboPrice;
    this.pricing.savingsPercent = Math.round(
      ((this.pricing.basePrice - this.pricing.comboPrice) / this.pricing.basePrice) * 100
    );
  }
  next();
});

module.exports = mongoose.model('Combo', comboSchema);
