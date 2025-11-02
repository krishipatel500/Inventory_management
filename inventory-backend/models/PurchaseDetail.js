const mongoose = require("mongoose");

const purchaseDetailSchema = new mongoose.Schema({
  purchaseMaster: { type: mongoose.Schema.Types.ObjectId, ref: "PurchaseMaster", required: true },
  sr_no: { type: Number, required: true },
  product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
   product_name: { type: String }, // 👈 add this line
  qty: { type: Number, required: true },
  rate: { type: Number, required: true },
  amount: { type: Number, required: true }
}, { timestamps: true });

module.exports = mongoose.model("PurchaseDetail", purchaseDetailSchema);
