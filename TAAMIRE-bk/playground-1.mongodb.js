/* global use, db */
// MongoDB Playground – Liste des produits

// 1. استخدام قاعدة البيانات
use("TAAMIRE-bk");

// 2. جلب جميع المنتجات
const allProducts = db.products.find({}).toArray();

// 3. طباعة المنتجات كاملة
console.log("📦 Liste des produits disponibles:");
console.log(allProducts);
