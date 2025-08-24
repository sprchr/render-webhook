// server.js
const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors()); // enable CORS for browser clients (optional)

// Health check
app.get("/", (_req, res) => res.send("Webhook is alive ✅"));

// 1) Webhook endpoint: receives JSON and enriches with advice
app.post("/webhook", async (req, res) => {
  try {
    const payload = req.body;

    // Free & secure API example: Advice Slip (no auth)
    const r = await axios.get("https://api.adviceslip.com/advice");
    const advice = r.data?.slip?.advice ?? "No advice this time 😅";

    res.json({ received: payload, suggestion: advice });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// 2) Optional: real weather demo (requires API key)
app.get("/weather", async (req, res) => {
  try {
    const city = req.query.q || "London";
    const key = process.env.OPENWEATHER_API_KEY;
    if (!key) return res.status(500).json({ error: "OPENWEATHER_API_KEY not set" });

    const r = await axios.get("https://api.openweathermap.org/data/2.5/weather", {
      params: { q: city, appid: key, units: "metric" },
    });
    res.json(r.data);
  } catch (err) {
    console.error(err?.response?.data || err.message);
    res.status(500).json({ error: "Weather fetch failed" });
  }
});

const PORT = process.env.PORT || 3000;
// Important: bind to 0.0.0.0 so Render can reach it
app.listen(PORT, "0.0.0.0", () => console.log(`Listening on :${PORT}`));
