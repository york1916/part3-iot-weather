require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const { router: readingRoutes, fetchAndStore } = require("./routes/readingRoutes");

const app = express();
const PORT = Number(process.env.PORT || 3000);
const HOUR_MS = 60 * 60 * 1000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use("/api/readings", readingRoutes);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" });
});

async function start() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error("MONGODB_URI is missing. Copy .env.example to .env and add your Atlas connection string.");
  }

  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10000 });
  console.log("Connected to MongoDB.");

  app.listen(PORT, () => console.log(`Weather app listening on port ${PORT}.`));

  // Collect once on startup, then once every hour. A failure is logged and the next run continues.
  fetchAndStore().then(
    () => console.log("Startup weather reading stored."),
    (error) => console.error("Startup weather collection failed:", error.message)
  );
  const hourlyTimer = setInterval(() => {
    fetchAndStore().then(
      () => console.log("Hourly weather reading stored."),
      (error) => console.error("Hourly weather collection failed:", error.message)
    );
  }, HOUR_MS);
  hourlyTimer.unref();
}

start().catch((error) => {
  console.error("Could not start the application:", error.message);
  process.exit(1);
});
