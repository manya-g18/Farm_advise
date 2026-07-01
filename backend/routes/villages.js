const express = require("express");
const router = express.Router();
const db = require("../db/index.js");

// GET all villages
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT id, name FROM villages ORDER BY id");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
