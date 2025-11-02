const Product = require("../models/Product");
const Stock = require("../models/Stock");
const PurchaseMaster = require("../models/PurchaseMaster");
const SalesMaster = require("../models/SalesMaster");

exports.summary = async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments();
    const totalStockItems = await Stock.aggregate([
      { $group: { _id: null, totalQty: { $sum: "$qty" } } }
    ]);
    const purchasesTotal = await PurchaseMaster.aggregate([
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);
    const salesTotal = await SalesMaster.aggregate([
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    res.json({
      totalProducts,
      totalStockQty: totalStockItems[0] ? totalStockItems[0].totalQty : 0,
      totalPurchaseAmount: purchasesTotal[0] ? purchasesTotal[0].total : 0,
      totalSalesAmount: salesTotal[0] ? salesTotal[0].total : 0
    });
  } catch (err) {
    console.error("dashboard summary:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};
