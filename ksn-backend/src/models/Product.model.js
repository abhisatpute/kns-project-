const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [200, 'Name too long'],
  },
  description: { type: String, trim: true },
  sku: {
    type: String,
    required: [true, 'SKU is required'],
    unique: true,
    uppercase: true,
    trim: true,
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Category is required'],
  },
  prices: {
    retail: { type: Number, required: true, min: 0 },       // MRP
    wholesale: { type: Number, required: true, min: 0 },    // Retailer price
    special: { type: Number, min: 0 },                      // Special offer price
    combo: { type: Number, min: 0 },                        // Combo price
  },
  stock: { type: Number, default: 0, min: 0 },
  lowStockThreshold: { type: Number, default: 10 },
  images: [{ type: String }],
  thumbnail: { type: String },
  weight: { type: Number }, // in grams
  dimensions: {
    length: Number,
    width: Number,
    height: Number,
  },
  tags: [{ type: String }],
  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  ratings: {
    average: { type: Number, default: 0, min: 0, max: 5 },
    count: { type: Number, default: 0 },
  },
  soldCount: { type: Number, default: 0 },
}, { timestamps: true });

// Virtual: stock status
productSchema.virtual('stockStatus').get(function () {
  if (this.stock === 0) return 'out_of_stock';
  if (this.stock <= this.lowStockThreshold) return 'low_stock';
  return 'in_stock';
});

// Virtual: discount %
productSchema.virtual('discountPercent').get(function () {
  if (!this.prices.special) return 0;
  return Math.round(((this.prices.retail - this.prices.special) / this.prices.retail) * 100);
});

productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ category: 1, isActive: 1 });
productSchema.index({ sku: 1 });

productSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);
