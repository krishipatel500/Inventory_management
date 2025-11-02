const mongoose = require("mongoose");

const salesDetailSchema = new mongoose.Schema({
  salesMaster: { type: mongoose.Schema.Types.ObjectId, ref: "SalesMaster", required: true },
  sr_no: { type: Number, required: true },
  product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  qty: { type: Number, required: true },
  rate: { type: Number, required: true },
  amount: { type: Number, required: true }
}, { timestamps: true });

module.exports = mongoose.model("SalesDetail", salesDetailSchema);
