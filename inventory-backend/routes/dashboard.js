const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth");
const roles = require("../middlewares/roles");
const dashboardController = require("../controllers/dashboardController");

router.get("/summary", auth, roles("Admin", "Manager"), dashboardController.summary);

module.exports = router;
