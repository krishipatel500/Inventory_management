// const express = require("express");
// const router = express.Router();
// const auth = require("../middlewares/auth");
// const roles = require("../middlewares/roles");
// const stockController = require("../controllers/stockController");

// // List stock and single product stock
// router.get("/", auth, stockController.getAllStock);
// router.get("/product/:productId", auth, stockController.getStockByProduct);


// // Admin/Manager can set stock (overwrite)
// router.put("/product/:productId", auth, roles("Admin", "Manager"), stockController.setStock);
// // router.get("/", getStock);
// module.exports = router;


const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth");
const roles = require("../middlewares/roles");
const stockController = require("../controllers/stockController");

router.get("/", auth, stockController.getAllStock);
router.get("/product/:productId", auth, stockController.getStockByProduct);
router.put("/product/:productId", auth, roles("Admin", "Manager"), stockController.setStock);

module.exports = router;
