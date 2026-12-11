const mongoose = require("mongoose");

const readingSchema = new mongoose.Schema(
  {
    temperature: { type: Number, required: true },
    humidity: { type: Number, required: true },
    timestamp: { type: Date, required: true, default: Date.now, index: true },
  },
  { versionKey: false }
);

module.exports = mongoose.model("Reading", readingSchema);
