const mongoose = require("mongoose");
const PurchaseMaster = require("../models/PurchaseMaster");
const PurchaseDetail = require("../models/PurchaseDetail");
const Stock = require("../models/Stock");
const Product = require("../models/Product");

/* ------------------------------------------------------------
   🧾 CREATE PURCHASE (Auto Updates Stock & Product Quantity)
-------------------------------------------------------------*/
exports.createPurchase = async (req, res) => {
  try {
    const { date, supplier_name, invoice_no, items } = req.body;

    // 🧩 Validation
    if (!supplier_name)
      return res.status(400).json({ message: "Supplier name is required" });
    if (!invoice_no)
      return res.status(400).json({ message: "Invoice number is required" });
    if (!items || !Array.isArray(items) || items.length === 0)
      return res
        .status(400)
        .json({ message: "At least one purchase item is required" });

    // 💰 Calculate total amount
    let totalAmount = 0;
    for (const item of items) {
      const productId = item.product || item.product_id;
      if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
        return res.status(400).json({ message: `Invalid product ID: ${productId}` });
      }
      totalAmount += item.qty * item.rate;
    }

    // 🧾 Create Purchase Master
    const purchaseMaster = await PurchaseMaster.create({
      date: date || new Date(),
      supplier_name,
      invoice_no,
      amount: totalAmount,
    });

    // 📦 Process each purchase detail + update stock & product
    const details = await Promise.all(
      items.map(async (item, index) => {
        const productId = item.product || item.product_id;
        const product = await Product.findById(productId);
        if (!product) throw new Error(`Product not found: ${productId}`);

        const amount = item.qty * item.rate;

        // ➕ Create Purchase Detail
        const detail = await PurchaseDetail.create({
          purchaseMaster: purchaseMaster._id,
          sr_no: index + 1,
          product: productId,
          qty: item.qty,
          rate: item.rate,
          amount,
        });

        // 🔁 Update or Create Stock
        let stock = await Stock.findOne({ product: productId });
        if (!stock) {
          stock = new Stock({
            product: productId,
            openingStock: 0,
            totalPurchased: item.qty,
            totalSold: 0,
            qty: item.qty,
            lastPurchaseDate: date || new Date(),
          });
        } else {
          stock.totalPurchased += item.qty;
          stock.qty += item.qty;
          stock.lastPurchaseDate = date || new Date();
        }
        await stock.save();

        // 🔄 Update Product quantity
        await Product.findByIdAndUpdate(productId, {
          $inc: { quantity: item.qty },
          $set: { lastUpdated: new Date() },
        });

        return detail;
      })
    );

    // ✅ Populate for frontend display
    const populatedDetails = await PurchaseDetail.find({
      purchaseMaster: purchaseMaster._id,
    }).populate("product", "name price");

    res.status(201).json({
      message: "✅ Purchase created successfully and stock updated",
      purchaseMaster,
      purchaseDetails: populatedDetails,
    });
  } catch (err) {
    console.error("❌ createPurchase error:", err);
    res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
};

/* ------------------------------------------------------------
   📋 GET ALL PURCHASES (for table view)
-------------------------------------------------------------*/
exports.getPurchases = async (req, res) => {
  try {
    const masters = await PurchaseMaster.find().lean().sort({ createdAt: -1 });
    const details = await PurchaseDetail.find()
      .populate("product", "name price")
      .lean();

    const detailsByMaster = details.reduce((acc, d) => {
      const key = String(d.purchaseMaster);
      if (!acc[key]) acc[key] = [];
      acc[key].push(d);
      return acc;
    }, {});

    const result = masters.map((m) => ({
      ...m,
      items: detailsByMaster[String(m._id)] || [],
    }));

    res.json(result);
  } catch (err) {
    console.error("getPurchases error:", err);
    res.status(500).json({
      message: "Error fetching purchases",
      error: err.message,
    });
  }
};

/* ------------------------------------------------------------
   🔍 GET PURCHASE DETAILS BY MASTER ID
-------------------------------------------------------------*/
exports.getPurchaseDetails = async (req, res) => {
  try {
    const details = await PurchaseDetail.find({
      purchaseMaster: req.params.id,
    }).populate("product", "name price");
    res.json(details);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ------------------------------------------------------------
   ❌ DELETE PURCHASE (Rollback stock & product quantities)
-------------------------------------------------------------*/
exports.deletePurchase = async (req, res) => {
  try {
    const purchaseId = req.params.id;

    // 🔍 Find purchase master
    const master = await PurchaseMaster.findById(purchaseId);
    if (!master)
      return res.status(404).json({ message: "Purchase not found" });

    // 🧾 Get related details
    const details = await PurchaseDetail.find({ purchaseMaster: purchaseId });

    // 🔁 Reverse stock and product changes
    for (const d of details) {
      const stock = await Stock.findOne({ product: d.product });
      if (stock) {
        stock.qty -= d.qty;
        stock.totalPurchased -= d.qty;
        await stock.save();
      }

      await Product.findByIdAndUpdate(d.product, {
        $inc: { quantity: -d.qty },
      });
    }

    // ❌ Delete purchase details and master
    await PurchaseDetail.deleteMany({ purchaseMaster: purchaseId });
    await PurchaseMaster.findByIdAndDelete(purchaseId);

    res.json({ message: "✅ Purchase deleted and stock updated" });
  } catch (err) {
    console.error("deletePurchase error:", err);
    res.status(500).json({
      message: "Error deleting purchase",
      error: err.message,
    });
  }
};
