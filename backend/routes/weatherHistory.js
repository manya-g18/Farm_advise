const express = require("express");
const router = express.Router();
const db = require("../db/index.js");

router.get("/:villageId", async (req, res) => {
  try {
    const { villageId } = req.params;

    const [rows] = await db.query(
      `SELECT temperature, humidity, description, fetched_at
       FROM village_weather
       WHERE village_id = ?
       ORDER BY fetched_at DESC`,
      [villageId]
    );

    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
