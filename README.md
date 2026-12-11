# IoT Weather Monitor

A Node.js, Express, and MongoDB app that collects current temperature and relative humidity from Open-Meteo, stores readings, and displays current, last-24-hour, and all stored readings. The default coordinates are Algiers (36.75, 3.06).

## Run locally

1. Install Node.js 18 or newer and MongoDB Atlas access.
2. In this folder, run `npm install`.
3. Copy `.env.example` to `.env` and replace `MONGODB_URI` with your Atlas connection string. Keep `.env` private; it is ignored by Git.
4. In MongoDB Atlas, allow your development IP under **Network Access** and ensure your database user can read and write the database.
5. Run `npm start` (or `npm run dev` while developing).
6. Open `http://localhost:3000`.

The app makes one collection attempt at startup and then collects every hour. Use **Fetch new reading** to collect on demand.

## API

| Method | Path | Behavior |
| --- | --- | --- |
| POST | `/api/readings/fetch-now` | Fetch current weather and store it |
| GET | `/api/readings/current` | Return the newest stored reading, or `null` |
| GET | `/api/readings/last24` | Return readings from the last 24 hours |
| GET | `/api/readings` | Return every stored reading |
| DELETE | `/api/readings/:id` | Delete one reading by MongoDB ID |
| GET | `/api/health` | Show app and MongoDB connection status |

## Deploy on Render (or a similar Node hosting service)

1. Create a GitHub repository and push this project. Do not commit `.env` or a MongoDB password.
2. Create a **Web Service** from the repository. Use build command `npm install` and start command `npm start`.
3. Add `MONGODB_URI` in the service's environment settings. Add `WEATHER_LATITUDE` and `WEATHER_LONGITUDE` only if you want a location other than Algiers. The host supplies `PORT`.
4. In MongoDB Atlas, add the hosting provider's outbound IPs or the access rule it documents, and verify the database user has access.
5. Choose an available service name that clearly includes your family name; the resulting public URL must include it.
6. Deploy, open the public URL, press **Fetch new reading**, and confirm the reading appears. Check `/api/health` and the service logs if the database does not connect.
7. Submit only the working public application URL through Moodle, as the assignment requests. Do not submit the source archive or repository URL.

Note: hourly collection runs while the web service process is running. If the hosting plan sleeps or restarts services, collection can pause until it wakes; the on-demand button remains available whenever the app is running.
