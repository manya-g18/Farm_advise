const express = require("express");
const router = express.Router();
const db = require("../db/index.js");

// ✅ GET all crop alerts
// Existing code to get crop alerts
router.get("/", async (req, res) => {
  try {
    // Adjusted the table name to crop_alerts
    const [rows] = await db.query(`
      SELECT crop_name, message, triggered_at 
      FROM crop_alerts  -- updated table name
      ORDER BY triggered_at DESC
    `);

    res.json(rows);
  } catch (err) {
    console.error("❌ cropAlerts error:", err);
    res.status(500).json({ error: "Failed to load crop alerts" });
  }
});

module.exports = router;



