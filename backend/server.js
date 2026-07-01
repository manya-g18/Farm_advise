require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");


// ✅ 1. Init Express app FIRST
const app = express();
app.use(cors());
app.use(express.json());

// ✅ ---------- FIXED CRON (no crop_id / no village column used since table doesn't have it)
const nodeCron = require("node-cron");
const axios = require("axios");
const db = require("./db/index.js"); // ✅ Your actual DB file

nodeCron.schedule("*/1 * * * *", async () => {
  try {
    console.log("📊 Checking market for oversupply…");

    // ✅ Select only existing columns from crop_market_status
    const [rows] = await db.query(
      "SELECT crop_name, demand_qty, produced_qty FROM crop_market_status"
    );

    for (const crop of rows) {
      if (crop.produced_qty > crop.demand_qty * 1.5) {
        const message = `🟠 ALERT: ${crop.crop_name} is in OVERSUPPLY! Consider storage or selling in other markets.`;

        console.log(`🟠 ALERT: ${crop.crop_name} is in OVERSUPPLY!`);

        // ✅ Insert only into columns that actually exist in alerts table
        await db.query(
          `INSERT IGNORE INTO alerts (crop_name, message, triggered_at, resolved)
           VALUES (?, ?, NOW(), 0)`,
          [crop.crop_name, message]
        );
      }
    }

    console.log("✅ Market check completed!");
  } catch (err) {
    console.error("❌ Cron job error:", err.message);
  }
});
// ✅ ---------- CRON END

// ✅ 2. Start background cron script normally (won't crash server)
require("./scripts/checkMarket");

// ✅ 3. Import all routes AFTER app is created
const weatherRoute = require("./routes/weather");
const weatherHistoryRoute = require("./routes/weatherHistory");
const villagesRoutes = require("./routes/villages");
const villageAnalysisRoute = require("./routes/villageAnalysis");
const cropSuggestRoute = require("./routes/cropSuggest");
const cropsRoutes = require("./routes/crops");

// ❗ FIX import path for alert route DB
const alertRoute = require("./routes/alert"); // ✅ Now works because routes/alert.js will find ../db if you update it later
const cropMarketRoutes = require("./routes/cropMarket");
const cropAlertsRoute = require("./routes/cropAlerts");

// ✅ 4. Register routes properly
app.use("/api/weather", weatherRoute);
app.use("/api/weatherHistory", weatherHistoryRoute);
app.use("/api/villages", villagesRoutes);
app.use("/api/villages/analysis", villageAnalysisRoute);
app.use("/api/crop/suggest", cropSuggestRoute);
app.use("/api/crops", cropsRoutes);
app.use("/api/alerts", alertRoute);
app.use("/api/crop-market", cropMarketRoutes);

app.use("/crop_images", express.static(path.join(__dirname, "public/crop_images")));

app.use("/api/crop-alerts", cropAlertsRoute);

// ✅ 5. Alert endpoint for UI graph & cards




// ✅ 6. PORT handling
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`))
  .on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.log(`❌ Port ${PORT} in use – switching to port 5001`);
      const retryServer = app.listen(5001, () => console.log("✅ Server running on port 5001"));
      process.on("SIGINT", () => retryServer.close(() => process.exit()));
    } else {
      console.log("❌ Server error:", err.message);
    }
  });

// ✅ 7. Graceful shutdown
process.on("SIGINT", () => {
  console.log("\n🛑 Server shutting down...");
  server.close(() => {
    console.log("✅ Port released.");
    process.exit();
  });
});
