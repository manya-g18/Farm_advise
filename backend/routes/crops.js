const express = require("express");
const router = express.Router();
const pool = require("../db");

const SERVER_URL = process.env.SERVER_URL || `http://localhost:${process.env.PORT || 5000}`;

// GET all crops with market data
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        c.id,
        c.name,
        c.scientific_name,
        c.recommended_soil_type,
        c.season,
        c.avg_yield_per_ha,
        c.avg_input_cost_per_ha,
        c.image_filename,

        m.demand_qty,
        m.produced_qty,
        m.status,
        m.current_price

      FROM crops c
      LEFT JOIN crop_market_status m
        ON m.crop_name = c.name
      ORDER BY c.name
    `);

    const mapped = rows.map(r => ({
      ...r,
      image_url: `${SERVER_URL}/crop_images/${r.image_filename}`
    }));

    res.json(mapped);
  } catch (err) {
    console.error("Error loading crops:", err);
    res.status(500).json({ error: "db error" });
  }
});

// GET one crop
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT * FROM crops WHERE id=?`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: "not found" });

    const crop = rows[0];
    crop.image_url = `${SERVER_URL}/crop_images/${crop.image_filename}`;
    res.json(crop);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "db error" });
  }
});

module.exports = router;
