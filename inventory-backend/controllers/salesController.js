const mongoose = require("mongoose");
const SalesMaster = require("../models/SalesMaster");
const SalesDetail = require("../models/SalesDetail");
const Stock = require("../models/Stock");
const Product = require("../models/Product");

/* ------------------------------------------------------------
   🧾 CREATE SALE (Multi-Item)
-------------------------------------------------------------*/
exports.createSale = async (req, res) => {
  try {
    const { date, customer_name, invoice_no, items } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res
        .status(400)
        .json({ message: "At least one sale item is required" });
    }

    // 🧮 Generate invoice number if missing
    let finalInvoiceNo = invoice_no;
    if (!finalInvoiceNo) {
      const lastSale = await SalesMaster.findOne().sort({ createdAt: -1 });
      const nextNumber = lastSale
        ? parseInt(lastSale.invoice_no?.split("-")[1] || 0) + 1
        : 1;
      finalInvoiceNo = `INV-${String(nextNumber).padStart(4, "0")}`;
    }

    // 💰 Calculate total
    let totalAmount = 0;
    for (const item of items) {
      totalAmount += item.qty * item.rate;
    }

    // 🧾 Create master
    const salesMaster = await SalesMaster.create({
      date: date || new Date(),
      customer_name: customer_name || "Walk-in Customer",
      invoice_no: finalInvoiceNo,
      amount: totalAmount,
    });

    // 🧩 Process each sale item
    for (let i = 0; i < items.length; i++) {
      const { product, product_id, qty, rate } = items[i];
      const productId = product || product_id;
      if (!mongoose.Types.ObjectId.isValid(productId)) {
        throw new Error(`Invalid product ID: ${productId}`);
      }

      const saleQty = Number(qty);
      const saleAmount = saleQty * rate;

      // 🧾 Detail record
      await SalesDetail.create({
        salesMaster: salesMaster._id,
        sr_no: i + 1,
        product: productId,
        qty: saleQty,
        rate,
        amount: saleAmount,
      });

      // ⚙️ Update Stock (decrement)
      const stock = await Stock.findOne({ product: productId });
      if (!stock || stock.qty < saleQty) {
        throw new Error(
          `Insufficient stock for product ${productId}. Available: ${stock ? stock.qty : 0}`
        );
      }
      stock.qty -= saleQty;
      stock.totalSold += saleQty;
      stock.lastSaleDate = date || new Date();
      await stock.save();

      // ⚙️ Update Product
      await Product.findByIdAndUpdate(productId, {
        $inc: { quantity: -saleQty },
        $set: { lastUpdated: new Date() },
      });
    }

    res.status(201).json({
      success: true,
      message: "✅ Sale created successfully and stock updated",
      invoice_no: finalInvoiceNo,
    });
  } catch (err) {
    console.error("createSale error:", err);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: err.message });
  }
};

/* ------------------------------------------------------------
   📋 GET ALL SALES (with totals)
-------------------------------------------------------------*/
exports.getSales = async (req, res) => {
  try {
    const masters = await SalesMaster.find().sort({ createdAt: -1 }).lean();
    const details = await SalesDetail.find()
      .populate("product", "name price")
      .lean();

    const detailsByMaster = details.reduce((acc, d) => {
      const key = String(d.salesMaster);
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
    console.error("getSales error:", err);
    res
      .status(500)
      .json({ message: "Error fetching sales", error: err.message });
  }
};

/* ------------------------------------------------------------
   🔍 GET SINGLE SALE DETAILS
-------------------------------------------------------------*/
exports.getSalesDetails = async (req, res) => {
  try {
    const master = await SalesMaster.findById(req.params.id);
    if (!master) return res.status(404).json({ message: "Sale not found" });

    const details = await SalesDetail.find({ salesMaster: req.params.id })
      .populate("product", "name price");

    res.json({ ...master.toObject(), items: details });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ------------------------------------------------------------
   ⚡ QUICK SINGLE-PRODUCT SALE
-------------------------------------------------------------*/
exports.createQuickSale = async (req, res) => {
  try {
    const { productId, qty, rate, customer_name, date } = req.body;
    if (!productId || !qty || !rate) {
      return res
        .status(400)
        .json({ message: "productId, qty, and rate are required" });
    }

    const saleQty = Number(qty);
    if (isNaN(saleQty) || saleQty <= 0) {
      return res
        .status(400)
        .json({ message: "Quantity must be a positive number" });
    }

    const stock = await Stock.findOne({ product: productId });
    if (!stock || stock.qty < saleQty) {
      return res.status(400).json({
        message: `Insufficient stock for product. Available: ${
          stock ? stock.qty : 0
        }`,
      });
    }

    // Auto-generate invoice
    const lastSale = await SalesMaster.findOne().sort({ createdAt: -1 });
    const nextNumber = lastSale
      ? parseInt(lastSale.invoice_no?.split("-")[1] || 0) + 1
      : 1;
    const finalInvoiceNo = `INV-${String(nextNumber).padStart(4, "0")}`;
    const amount = saleQty * rate;

    const master = await SalesMaster.create({
      date: date || new Date(),
      customer_name: customer_name || "Walk-in Customer",
      invoice_no: finalInvoiceNo,
      amount,
    });

    await SalesDetail.create({
      salesMaster: master._id,
      sr_no: 1,
      product: productId,
      qty: saleQty,
      rate,
      amount,
    });

    stock.qty -= saleQty;
    stock.totalSold += saleQty;
    stock.lastSaleDate = date || new Date();
    await stock.save();

    const product = await Product.findByIdAndUpdate(
      productId,
      { $inc: { quantity: -saleQty }, $set: { lastUpdated: new Date() } },
      { new: true }
    );

    res.status(201).json({
      message: "✅ Quick sale created successfully",
      invoice_no: finalInvoiceNo,
      amount,
      stock,
      product,
    });
  } catch (err) {
    console.error("createQuickSale error:", err);
    res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
};

/* ------------------------------------------------------------
   🗑️ DELETE SALE (Rollback stock & product)
-------------------------------------------------------------*/
exports.deleteSale = async (req, res) => {
  try {
    const saleId = req.params.id;
    const master = await SalesMaster.findById(saleId);
    if (!master) return res.status(404).json({ message: "Sale not found" });

    const details = await SalesDetail.find({ salesMaster: saleId });

    for (const d of details) {
      await Stock.findOneAndUpdate(
        { product: d.product },
        { $inc: { qty: d.qty, totalSold: -d.qty } }
      );
      await Product.findByIdAndUpdate(d.product, {
        $inc: { quantity: d.qty },
      });
    }

    await SalesDetail.deleteMany({ salesMaster: saleId });
    await SalesMaster.findByIdAndDelete(saleId);

    res.json({ message: "✅ Sale deleted and stock restored" });
  } catch (err) {
    console.error("deleteSale error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
