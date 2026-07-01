const express = require("express");
const router = express.Router();
const db = require("../db/index.js");

// ✅ 1. Base route: return all crop market status
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT crop_name, demand_qty, produced_qty, status, updated_at
       FROM crop_market_status
       ORDER BY updated_at DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error("❌ Error loading crop market status:", err);
    res.status(500).json({ error: "Failed to load crop market status" });
  }
});

// ✅ 2. Single crop by name
router.get("/:cropName", async (req, res) => {
  try {
    const { cropName } = req.params;

    const [rows] = await db.query(
      `SELECT crop_name, demand_qty, produced_qty, status, updated_at
       FROM crop_market_status
       WHERE crop_name = ?
       ORDER BY updated_at DESC
       LIMIT 1`,
      [cropName]
    );

    res.json(rows);
  } catch (err) {
    console.error("❌ Error loading individual crop market data:", err);
    res.status(500).json({ error: err.message });
  }
});

// ✅ 3. Market Data for Dashboard (Frontend uses this)
router.get("/market-data/all", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT crop_name, demand_qty, produced_qty AS supply_qty, price_per_kg
      FROM crop_market_status
    `);

    res.json(rows);
  } catch (err) {
    console.error("❌ /market-data/all error:", err);
    res.status(500).json({ error: "Failed to load market data" });
  }
});

module.exports = router;
