const express = require("express");
const router = express.Router();
const db = require("../db/index.js");

// Get latest weather by village ID
router.get("/:villageId", async (req, res) => {
  try {
    const { villageId } = req.params;

    // mysql2 returns [rows]
    const [rows] = await db.query(
      `SELECT temperature, humidity, description, fetched_at
       FROM village_weather
       WHERE village_id = ?
       ORDER BY fetched_at DESC
       LIMIT 1`,
      [villageId]
    );

    if (!rows || rows.length === 0) {
      return res.status(404).json({ message: "No weather data found for this village" });
    }

    res.json(rows[0]); // return first row
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
