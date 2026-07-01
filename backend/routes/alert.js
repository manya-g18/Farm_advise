const express = require('express');
const router = express.Router();
const db = require('../db/index.js');


// ✅ Get all alerts
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(`SELECT * FROM alerts ORDER BY triggered_at DESC`);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Get alerts by village
router.get('/:villageId', async (req, res) => {
  try {
    const { villageId } = req.params;
    const [rows] = await db.query(
      `SELECT * FROM alerts WHERE village_id = ? ORDER BY triggered_at DESC`,
      [villageId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
