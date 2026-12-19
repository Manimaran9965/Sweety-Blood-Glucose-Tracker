const express = require("express");
const authenticate = require("../middleware/AuthMiddleware");

const {
    getDailyReport,
    getMTDReport,
    getMonthlyReport
} = require("../controllers/reportController");

const router = express.Router();

// Daily report
router.get("/daily", authenticate, getDailyReport);

// Month-to-date report
router.get("/mtd", authenticate, getMTDReport);

// Previous month report
router.get("/monthly", authenticate, getMonthlyReport);

module.exports = router;