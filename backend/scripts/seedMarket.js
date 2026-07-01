require('dotenv').config();
const db = require('../db');

async function seedMarket() {
  try {
    const [crops] = await db.query("SELECT name FROM crops");

    for (let crop of crops) {
      let demand = Math.floor(Math.random() * 5000) + 2000;
      let produced = Math.floor(Math.random() * 10000) + 3000;
      let status = "normal";

      if (produced > demand * 1.3) status = "oversupply";
      if (produced < demand * 0.7) status = "shortage";

      await db.query(
        `INSERT INTO crop_market_status (crop_name, demand_qty, produced_qty, status, updated_at)
         VALUES (?, ?, ?, ?, NOW())
         ON DUPLICATE KEY UPDATE 
         demand_qty = VALUES(demand_qty),
         produced_qty = VALUES(produced_qty),
         status = VALUES(status),
         updated_at = NOW()`,
        [crop.name, demand, produced, status]
      );

      console.log(`✅ Done for: ${crop.name} → ${status}`);
    }

    console.log("🎉 Seeding completed!");
    process.exit();
  } catch (err) {
    console.error("❌ Error:", err.message);
    process.exit();
  }
}

seedMarket();
