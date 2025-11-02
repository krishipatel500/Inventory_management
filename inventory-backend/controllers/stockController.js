const Stock = require("../models/Stock");
const Product = require("../models/Product");
const PurchaseDetail = require("../models/PurchaseDetail");
const SalesDetail = require("../models/SalesDetail");

/**
 * 🧾 Get all stock items
 */
exports.getAllStock = async (req, res) => {
  try {
    const stocks = await Stock.find().populate("product");

    // 🧹 Filter out any stock entries with missing/deleted products
    const validStocks = stocks.filter((s) => s.product !== null);

    // 🧮 Format for frontend
    const formatted = validStocks.map((item) => ({
      id: item._id,
      product_id: item.product._id,
      product_name: item.product.name,
      sku: item.product.sku || "",
      price: item.product.price || 0,
      qty: item.qty,
      openingStock: item.openingStock || 0,
      totalPurchased: item.totalPurchased || 0,
      totalSold: item.totalSold || 0,
      lastUpdated: item.updatedAt,
    }));

    res.status(200).json(formatted);
  } catch (err) {
    console.error("getAllStock error:", err);
    res.status(500).json({
      message: "Error fetching stock",
      error: err.message,
    });
  }
};

/**
 * 📦 Get stock by product ID
 */
exports.getStockByProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    const stock = await Stock.findOne({ product: productId }).populate(
      "product",
      "name sku price"
    );

    if (!stock)
      return res
        .status(404)
        .json({ message: "Stock not found for this product" });

    res.status(200).json(stock);
  } catch (err) {
    console.error("getStockByProduct error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

/**
 * ⚙️ Set or overwrite stock manually (Admin/Manager)
 */
exports.setStock = async (req, res) => {
  try {
    const { productId } = req.params;
    const { qty } = req.body;

    if (qty == null)
      return res.status(400).json({ message: "Quantity is required" });

    const product = await Product.findById(productId);
    if (!product)
      return res.status(404).json({ message: "Invalid product ID" });

    let stock = await Stock.findOne({ product: productId });

    if (!stock) {
      stock = new Stock({
        product: productId,
        qty,
        totalPurchased: qty,
        totalSold: 0,
      });
    } else {
      stock.qty = qty;
    }

    await stock.save();

    // 🔄 Keep product quantity in sync
    product.quantity = qty;
    await product.save();

    res.status(200).json({
      message: "Stock updated successfully",
      stock,
    });
  } catch (err) {
    console.error("setStock error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

/**
 * 🔄 Recalculate stock based on all purchases and sales
 */
exports.recalculateStock = async (req, res) => {
  try {
    const products = await Product.find();

    for (const product of products) {
      const purchased = await PurchaseDetail.aggregate([
        { $match: { product: product._id } },
        { $group: { _id: null, total: { $sum: "$qty" } } },
      ]);
      const sold = await SalesDetail.aggregate([
        { $match: { product: product._id } },
        { $group: { _id: null, total: { $sum: "$qty" } } },
      ]);

      const totalPurchased = purchased[0]?.total || 0;
      const totalSold = sold[0]?.total || 0;
      const finalQty = totalPurchased - totalSold;

      await Stock.findOneAndUpdate(
        { product: product._id },
        {
          product: product._id,
          qty: finalQty < 0 ? 0 : finalQty,
          totalPurchased,
          totalSold,
        },
        { upsert: true, new: true }
      );

      await Product.findByIdAndUpdate(product._id, { quantity: finalQty });
    }

    res.status(200).json({ message: "Stock recalculated successfully" });
  } catch (err) {
    console.error("recalculateStock error:", err);
    res.status(500).json({ message: "Error recalculating stock", error: err.message });
  }
};
