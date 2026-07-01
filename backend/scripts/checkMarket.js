require("dotenv").config();
const nodeCron = require("node-cron");
const db = require("../db/index.js");

nodeCron.schedule("*/1 * * * *", async () => {
  try {
    console.log("📊 Checking market for oversupply…");

    const [rows] = await db.query(
      "SELECT crop_name, demand_qty, produced_qty FROM crop_market_status"
    );

    for (const crop of rows) {
      if (crop.produced_qty > crop.demand_qty * 1.5) {
        console.log(`🟠 ALERT: ${crop.crop_name} is in OVERSUPPLY!`);

        const message = `🟠 ${crop.crop_name} oversupply! Consider cold-storage, processing, or alternate markets.`;

        // ✅ Insert or Update – prevents duplicate crashes
        await db.query(
          `INSERT INTO crop_alerts (crop_name, message, triggered_at)
           VALUES (?, ?, NOW())
           ON DUPLICATE KEY UPDATE
           message = VALUES(message),
           triggered_at = NOW()`,
          [crop.crop_name, message]
        );
      }
    }

    console.log("✅ Market check completed!");
  } catch (err) {
    console.error("❌ Cron job error:", err.message);
  }
});
