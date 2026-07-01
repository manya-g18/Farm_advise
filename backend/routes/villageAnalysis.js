const express = require("express");
const router = express.Router();
const db = require("../db/index.js");

router.get("/:villageId", async (req, res) => {
  try {
    const { villageId } = req.params;

    const [soil] = await db.query("SELECT * FROM soil_snapshots WHERE village_id = ? ORDER BY captured_at DESC LIMIT 1", [villageId]);
    const [weather] = await db.query("SELECT * FROM village_weather WHERE village_id = ? ORDER BY fetched_at DESC LIMIT 1", [villageId]);

    res.json({ soil: soil[0] || null, weather: weather[0] || null });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
