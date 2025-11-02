const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth");
const roles = require("../middlewares/roles");
const salesController = require("../controllers/salesController");

// Create sale and view
router.post("/", auth, roles("Admin", "Manager", "Staff"), salesController.createSale);
// Quick single-product sale (simpler endpoint for POS-like flows)
router.post("/quick", auth, roles("Admin", "Manager", "Staff"), salesController.createQuickSale);
router.get("/", auth, roles("Admin", "Manager"), salesController.getSales);
router.get("/:id/details", auth, roles("Admin", "Manager"), salesController.getSalesDetails);


// Delete sale
router.delete("/:id", auth, roles("Admin", "Manager"), salesController.deleteSale);



module.exports = router;
