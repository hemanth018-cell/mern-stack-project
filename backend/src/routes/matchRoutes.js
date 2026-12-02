const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const {
  getMatches,
  getDashboardOverview,
} = require("../controllers/matchController");

router.get("/", protect, getMatches);
router.get("/overview", protect, getDashboardOverview);

module.exports = router;
