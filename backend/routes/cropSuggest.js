const express = require("express");
const router = express.Router();  // Initialize the router here
const db = require("../db/index.js");  // Your database logic

// Your route code follows
router.get("/:villageId", async (req, res) => {
  const { villageId } = req.params;  // Capture the villageId from the URL
  try {
    const [weather] = await db.query(
      `SELECT temperature, humidity, description 
       FROM village_weather 
       WHERE village_id = ? ORDER BY fetched_at DESC LIMIT 1`,
      [villageId]
    );

    if (!weather.length) return res.status(404).json({ message: "No weather found" });

    const temp = weather[0].temperature;
    const humidity = weather[0].humidity;

    const [crops] = await db.query(
      `SELECT common_name, season 
       FROM crops 
       WHERE temp_min <= ? AND temp_max >= ? 
       AND humidity_min <= ? AND humidity_max >= ?`,
      [temp, temp, humidity, humidity]
    );

    res.json({ weather: weather[0], suggestedCrops: crops });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;  // Don't forget to export the router at the end
