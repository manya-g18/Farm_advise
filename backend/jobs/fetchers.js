require("dotenv").config();
const axios = require("axios");
const cron = require("node-cron");
const db = require("../db/index.js");

// Run every 5 minutes
cron.schedule("*/5 * * * *", async () => {
  try {
    
    const [villages] = await db.query("SELECT * FROM villages");

    for (let v of villages) {
      const WEATHER_API = `https://api.openweathermap.org/data/2.5/weather?lat=${v.latitude}&lon=${v.longitude}&units=metric&appid=${process.env.OPENWEATHER_API_KEY}`;

      const response = await axios.get(WEATHER_API);
      const data = response.data;

      const temp = data.main.temp;
      const humidity = data.main.humidity;
      const weather = data.weather[0].description;

      console.log(`🌦 Weather for ${v.name}: ${temp}°C, ${humidity}%, ${weather}`);

      // ✅ REPLACED INSERT GOES HERE
      await db.query(
        `INSERT INTO village_weather (village_id, temperature, humidity, description, fetched_at)
         VALUES (?, ?, ?, ?, NOW())
         ON DUPLICATE KEY UPDATE
         temperature = VALUES(temperature),
         humidity = VALUES(humidity),
         description = VALUES(description),
         fetched_at = NOW()`,
        [v.id, temp, humidity, weather]
      );
    }

    console.log("✅ Weather data updated for all villages");
  } catch (err) {
    console.log("❌ Weather fetch err:", err.message);
  }
});
