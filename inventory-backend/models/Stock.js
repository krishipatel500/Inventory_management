// // models/Stock.js
// const mongoose = require("mongoose");

// const stockSchema = new mongoose.Schema({
//   product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true, unique: true },
//   qty: { type: Number, default: 0 },            // current available quantity
//   totalPurchased: { type: Number, default: 0 },  // cumulative purchased (+)
//   totalSold: { type: Number, default: 0 },       // cumulative sold (-)
//   lastPurchaseDate: { type: Date },
//   lastSaleDate: { type: Date },
//   minStockLevel: { type: Number, default: 0 },
// }, { timestamps: true });

// module.exports = mongoose.model("Stock", stockSchema);





const mongoose = require("mongoose");

const stockSchema = new mongoose.Schema({
  product: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Product", 
    required: true, 
    unique: true 
  },
  productName: { type: String },
  sku: { type: String },
  cost: { type: Number, default: 0 },
  openingStock: { type: Number, default: 0 },
  qty: { type: Number, default: 0 },
  totalPurchased: { type: Number, default: 0 },
  totalSold: { type: Number, default: 0 },
  minStockLevel: { type: Number, default: 5 },
  lastPurchaseDate: { type: Date },
  lastSaleDate: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model("Stock", stockSchema);

