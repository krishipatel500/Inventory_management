const express = require("express");
const router = express.Router();
const purchaseController = require("../controllers/purchaseController");

// Create purchase and view
router.post("/", purchaseController.createPurchase);
router.get("/", purchaseController.getPurchases);
router.get("/:id/details", purchaseController.getPurchaseDetails);
router.delete("/:id", purchaseController.deletePurchase); // 👈 ADD THIS


module.exports = router;
