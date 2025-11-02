const mongoose = require("mongoose");

const PurchaseMasterSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  supplier_name: { type: String, required: true },
  amount: { type: Number, required: true },
  invoice_no: { type: String, required: true }, // ✅ add this
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
}, { timestamps: true });

module.exports = mongoose.model("PurchaseMaster", PurchaseMasterSchema);


