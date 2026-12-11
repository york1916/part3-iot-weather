const axios = require("axios");

const LATITUDE = Number(process.env.WEATHER_LATITUDE || 36.75);
const LONGITUDE = Number(process.env.WEATHER_LONGITUDE || 3.06);

async function fetchWeather() {
  const response = await axios.get("https://api.open-meteo.com/v1/forecast", {
    params: {
      latitude: LATITUDE,
      longitude: LONGITUDE,
      current: "temperature_2m,relative_humidity_2m",
      timezone: "auto",
    },
    timeout: 15000,
  });

  const current = response.data?.current;
  const temperature = current?.temperature_2m;
  const humidity = current?.relative_humidity_2m;

  if (!Number.isFinite(temperature) || !Number.isFinite(humidity)) {
    throw new Error("Open-Meteo returned an incomplete current weather reading.");
  }

  return {
    temperature,
    humidity,
    timestamp: new Date(),
  };
}

module.exports = fetchWeather;
