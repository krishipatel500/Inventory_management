const Product = require("../models/Product");
const Category = require("../models/Category");
const Stock = require("../models/Stock"); // ✅ added for stock management

// ---------------- CREATE CATEGORY ----------------
exports.createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name || !name.trim())
      return res.status(400).json({ message: "Category name is required" });

    const normalized = name.trim();
    const exists = await Category.findOne({ name: normalized }).collation({ locale: 'en', strength: 2 });
    if (exists) return res.status(400).json({ message: "Category already exists" });

    try {
      const category = await Category.create({ name: normalized, description });
      return res.status(201).json(category);
    } catch (err) {
      if (err.code === 11000)
        return res.status(400).json({ message: "Category already exists" });
      throw err;
    }
  } catch (err) {
    console.error("createCategory:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ---------------- GET ALL CATEGORIES ----------------
exports.getCategories = async (req, res) => {
  try {
    const categories = await Category.find();
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// ---------------- ADD PRODUCT (with stock) ----------------
exports.addProduct = async (req, res) => {
  try {
    const { category, sku, name, description, price, quantity } = req.body;

    if (!name || !name.trim())
      return res.status(400).json({ message: "Product name is required" });

    if (!category)
      return res.status(400).json({ message: "Category is required" });

    // Validate category exists
    const categoryObj = await Category.findById(category);
    if (!categoryObj)
      return res.status(400).json({ message: "Invalid category" });

    // Check for duplicate product name (case-insensitive)
    const existingProduct = await Product.findOne({ name: name.trim() })
      .collation({ locale: 'en', strength: 2 });
    if (existingProduct)
      return res.status(400).json({ message: "Product name already exists" });

    const qty = Number(quantity) || 0;

    // ✅ Create product with opening stock
    const product = await Product.create({
      category,
      sku: sku || null,
      name: name.trim(),
      description: description || "",
      price: Number(price) || 0,
      quantity: qty,
      openingStock: qty,
    });

    // ✅ Add entry to Stock collection (initial opening)
    if (qty > 0) {
      await Stock.create({
        product: product._id,
        productName: product.name,
        openingStock: qty,
        qty: qty,
        source: "opening",
      });
    }

    await product.populate("category", "name");
    res.status(201).json(product);
  } catch (err) {
    if (err.code === 11000)
      return res.status(400).json({ message: "Product name already exists" });

    console.error("addProduct:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ---------------- GET ALL PRODUCTS ----------------
// exports.getProducts = async (req, res) => {
//   try {
//     const { category } = req.query;
//     const query = category ? { category } : {};

//     const products = await Product.find(query)
//       .populate("category", "name")
//       .sort({ name: 1 })
//       .lean();

//     res.json(products);
//   } catch (err) {
//     console.error("getProducts:", err);
//     res.status(500).json({ message: "Server error" });
//   }
// };




exports.getProducts = async (req, res) => {
  try {
    const { category } = req.query;
    const query = category ? { category } : {};

    // Get all products by category (if passed)
    const products = await Product.find(query)
      .populate("category", "name")
      .sort({ name: 1 })
      .lean();

    // ✅ Attach available stock quantity for each product
    const productsWithStock = await Promise.all(
      products.map(async (p) => {
        const stock = await Stock.findOne({ product: p._id });
        return {
          ...p,
          availableQty: stock ? stock.qty : 0, // add this field safely
        };
      })
    );

    res.json(productsWithStock);
  } catch (err) {
    console.error("getProducts:", err);
    res.status(500).json({ message: "Server error" });
  }
};





// ---------------- GET SINGLE PRODUCT ----------------
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate("category", "name");
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// ---------------- UPDATE PRODUCT ----------------

exports.updateProduct = async (req, res) => {
  try {
    const { name, description, price, quantity, category } = req.body;

    // ✅ Update product
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { name, description, price, quantity, category },
      { new: true }
    );

    if (!product) return res.status(404).json({ message: "Product not found" });

    // ✅ Update or create stock entry for this product
    const stock = await Stock.findOne({ product: product._id });

    if (stock) {
      // Update existing stock record
      const qtyDifference = quantity - stock.qty;

      stock.qty = quantity;
      stock.productName = name;
      stock.cost = price;
      stock.totalPurchased += qtyDifference > 0 ? qtyDifference : 0;
      stock.totalSold += qtyDifference < 0 ? Math.abs(qtyDifference) : 0;

      await stock.save();
    } else {
      // Create new stock record if missing
      await Stock.create({
        product: product._id,
        productName: name,
        cost: price,
        qty: quantity,
        totalPurchased: quantity,
      });
    }

    res.json({
      message: "Product and stock updated successfully",
      product,
    });
  } catch (error) {
    console.error("Error updating product:", error);
    res.status(500).json({ message: "Error updating product", error });
  }
};










// ---------------- DELETE PRODUCT ----------------
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json({ message: "Product deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};
