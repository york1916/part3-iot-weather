const express = require("express");
const Reading = require("../models/Reading");
const fetchWeather = require("../utils/fetchWeather");

const router = express.Router();

async function fetchAndStore() {
  const readingData = await fetchWeather();
  return Reading.create(readingData);
}

// Fetch a fresh measurement from Open-Meteo and store it.
router.post("/fetch-now", async (req, res) => {
  try {
    const reading = await fetchAndStore();
    res.status(201).json(reading);
  } catch (error) {
    console.error("Could not fetch and store weather:", error.message);
    res.status(502).json({ error: "Could not fetch or store a weather reading." });
  }
});

// Return the most recently stored measurement, or null before the first one.
router.get("/current", async (req, res) => {
  try {
    const reading = await Reading.findOne().sort({ timestamp: -1, _id: -1 }).lean();
    res.json(reading);
  } catch (error) {
    res.status(500).json({ error: "Could not load the current reading." });
  }
});

router.get("/last24", async (req, res) => {
  try {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const readings = await Reading.find({ timestamp: { $gte: since } })
      .sort({ timestamp: -1 })
      .lean();
    res.json(readings);
  } catch (error) {
    res.status(500).json({ error: "Could not load readings from the last 24 hours." });
  }
});

router.get("/", async (req, res) => {
  try {
    const readings = await Reading.find().sort({ timestamp: -1 }).lean();
    res.json(readings);
  } catch (error) {
    res.status(500).json({ error: "Could not load stored readings." });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const reading = await Reading.findByIdAndDelete(req.params.id);
    if (!reading) return res.status(404).json({ error: "Reading not found." });
    res.json({ message: "Reading deleted.", id: reading._id });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ error: "Invalid reading ID." });
    }
    res.status(500).json({ error: "Could not delete the reading." });
  }
});

module.exports = { router, fetchAndStore };
