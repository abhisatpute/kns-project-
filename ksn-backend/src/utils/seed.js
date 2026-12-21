require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const User = require('../models/User.model');
const Category = require('../models/Category.model');
const Product = require('../models/Product.model');

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  // Clear existing data
  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Product.deleteMany({}),
  ]);
  console.log('Cleared existing data');

  // Seed users
  const [admin, retailer1, customer1] = await User.create([
    { name: 'KSN Admin', email: 'admin@ksn.com', password: 'admin123', role: 'admin', isApproved: true },
    { name: 'Sunita Enterprises', email: 'sunita@retailer.com', password: 'retailer123', role: 'retailer', isApproved: true, creditLimit: 100000, retailerDetails: { businessName: 'Sunita Enterprises', city: 'Pune', state: 'Maharashtra' } },
    { name: 'Rahul Kumar', email: 'rahul@customer.com', password: 'customer123', role: 'customer', isApproved: true },
  ]);
  console.log('✅ Users seeded');

  // Seed categories
  const categories = await Category.create([
    { name: 'Cookware', slug: 'cookware', displayOrder: 1, icon: '🥘' },
    { name: 'Dinnerware', slug: 'dinnerware', displayOrder: 2, icon: '🍽️' },
    { name: 'Storage', slug: 'storage', displayOrder: 3, icon: '🫙' },
    { name: 'Appliances', slug: 'appliances', displayOrder: 4, icon: '⚡' },
    { name: 'Cutlery', slug: 'cutlery', displayOrder: 5, icon: '🍴' },
  ]);
  console.log('✅ Categories seeded');

  const [cookware, dinnerware, storage, appliances] = categories;

  // Seed products
  await Product.create([
    { name: 'SS Pressure Cooker 5L', sku: 'SS-PC-005', description: 'Premium stainless steel pressure cooker', category: cookware._id, prices: { retail: 1299, wholesale: 899, combo: 799 }, stock: 142 },
    { name: 'Non-stick Kadai Set', sku: 'NS-KD-003', description: '3-piece non-stick kadai set with lids', category: cookware._id, prices: { retail: 2199, wholesale: 1499 }, stock: 67 },
    { name: 'Induction Tawa 30cm', sku: 'IN-TW-030', description: 'Compatible with all cooktops', category: cookware._id, prices: { retail: 999, wholesale: 699 }, stock: 89 },
    { name: 'Steel Dinner Set 27pc', sku: 'SS-DN-027', description: 'Complete family dinner set in stainless steel', category: dinnerware._id, prices: { retail: 3499, wholesale: 2299 }, stock: 23 },
    { name: 'Thermos Flask 1L', sku: 'TH-FL-001', description: 'Double-wall vacuum insulation, keeps hot/cold 12hrs', category: storage._id, prices: { retail: 799, wholesale: 549 }, stock: 8, lowStockThreshold: 15 },
    { name: 'Roti Maker Electric', sku: 'EL-RM-001', description: 'Auto roti maker with non-stick plates', category: appliances._id, prices: { retail: 1899, wholesale: 1299 }, stock: 0 },
    { name: 'Steel Container Set 3pc', sku: 'SS-CT-003', description: 'Airtight stainless steel containers', category: storage._id, prices: { retail: 599, wholesale: 399 }, stock: 210 },
    { name: 'Casserole 2L', sku: 'CS-2L-001', description: 'Hot pot casserole with inner steel pot', category: cookware._id, prices: { retail: 899, wholesale: 599 }, stock: 55 },
  ]);
  console.log('✅ Products seeded');

  console.log('\n🎉 Database seeded successfully!');
  console.log('Admin: admin@ksn.com / admin123');
  console.log('Retailer: sunita@retailer.com / retailer123');
  console.log('Customer: rahul@customer.com / customer123');

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
