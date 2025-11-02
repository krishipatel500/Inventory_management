// const express = require("express");
// const router = express.Router();
// const auth = require("../middlewares/auth");
// const roles = require("../middlewares/roles");
// const productController = require("../controllers/productController");

// // Category routes
// router.post("/categories", auth, roles("Admin", "Manager"), productController.createCategory);
// router.get("/categories", auth, productController.getCategories);

// // Product CRUD
// router.post("/", auth, roles("Admin", "Manager"), productController.addProduct);
// router.get("/", auth, productController.getProducts);
// router.get("/:id", auth, productController.getProductById);
// router.put("/:id", auth, roles("Admin", "Manager"), productController.updateProduct);
// router.delete("/:id", auth, roles("Admin"), productController.deleteProduct);

// module.exports = router;



const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");
const Product = require("../models/Product");

// CATEGORY ROUTES
router.post("/categories", productController.createCategory);
router.get("/categories", productController.getCategories);

// PRODUCT ROUTES
router.post("/", productController.addProduct);
router.get("/", productController.getProducts);
router.get("/:id", productController.getProductById);
router.put("/:id", productController.updateProduct);
router.delete("/:id", productController.deleteProduct);

// GET all products
router.get("/", async (req, res) => {
  try {
    const products = await Product.find().select("name price");
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});



module.exports = router;
