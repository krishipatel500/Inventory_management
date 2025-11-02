const mongoose = require("mongoose");

const salesMasterSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  // client_name: { type: String, default: "" },
   customer_name: { type: String, required: true },
  amount: { type: Number, required: true, default: 0 },
  // invoice_no: { type: String, default: "" },
  invoice_no: { type: String, required: true }, // ✅ must exist here
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
}, { timestamps: true });

module.exports = mongoose.model("SalesMaster", salesMasterSchema);
