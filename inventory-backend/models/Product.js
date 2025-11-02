const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
  sku: { type: String },
  name: { type: String, required: true, unique: true, trim: true },
  description: { type: String },
  price: { type: Number, default: 0 },
  quantity: { type: Number, default: 0 },
  openingStock: { type: Number, default: 0 },
}, { timestamps: true }); 

// Case-insensitive unique index
productSchema.index({ name: 1 }, { unique: true, collation: { locale: "en", strength: 2 } });

module.exports = mongoose.model("Product", productSchema);
