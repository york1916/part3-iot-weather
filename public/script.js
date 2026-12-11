const statusEl = document.querySelector("#status");
const fetchButton = document.querySelector("#fetch-now");

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium", timeStyle: "short",
  }).format(date);
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data;
}

function renderCurrent(reading) {
  document.querySelector("#temperature").textContent = reading ? Number(reading.temperature).toFixed(1) : "—";
  document.querySelector("#humidity").textContent = reading ? Math.round(reading.humidity) : "—";
  document.querySelector("#current-time").textContent = reading ? `Recorded ${formatDate(reading.timestamp)}` : "Waiting for first reading";
}

function renderRows(element, readings) {
  element.replaceChildren();
  if (!readings.length) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.className = "empty-state";
    cell.textContent = "No readings yet. Fetch one to start your sensor log.";
    row.append(cell);
    element.append(row);
    return;
  }

  for (const reading of readings) {
    const row = document.createElement("tr");
    const date = document.createElement("td");
    date.className = "mono";
    date.textContent = formatDate(reading.timestamp);
    const temperature = document.createElement("td");
    temperature.className = "mono temp-reading";
    temperature.textContent = `${Number(reading.temperature).toFixed(1)} °C`;
    const humidity = document.createElement("td");
    humidity.className = "mono humidity-reading";
    humidity.textContent = `${Math.round(reading.humidity)} %`;
    const action = document.createElement("td");
    action.className = "action-column";
    const remove = document.createElement("button");
    remove.className = "delete-button";
    remove.type = "button";
    remove.textContent = "Delete";
    remove.setAttribute("aria-label", `Delete reading from ${formatDate(reading.timestamp)}`);
    remove.addEventListener("click", () => deleteReading(reading._id));
    action.append(remove);
    row.append(date, temperature, humidity, action);
    element.append(row);
  }
}

async function refresh() {
  const [current, recent, all] = await Promise.all([
    api("/api/readings/current"),
    api("/api/readings/last24"),
    api("/api/readings"),
  ]);
  renderCurrent(current);
  renderRows(document.querySelector("#recent-rows"), recent);
  renderRows(document.querySelector("#all-rows"), all);
  document.querySelector("#recent-count").textContent = recent.length;
  document.querySelector("#all-count").textContent = `${all.length} ${all.length === 1 ? "record" : "records"}`;
  statusEl.textContent = "Station connected · updates every hour";
  statusEl.classList.remove("error");
}

async function deleteReading(id) {
  if (!window.confirm("Delete this stored reading?")) return;
  try {
    await api(`/api/readings/${encodeURIComponent(id)}`, { method: "DELETE" });
    await refresh();
    statusEl.textContent = "Reading deleted.";
  } catch (error) {
    setError(error.message);
  }
}

function setError(message) {
  statusEl.textContent = message;
  statusEl.classList.add("error");
}

fetchButton.addEventListener("click", async () => {
  fetchButton.disabled = true;
  fetchButton.textContent = "Collecting…";
  statusEl.textContent = "Requesting a fresh reading…";
  try {
    await api("/api/readings/fetch-now", { method: "POST" });
    await refresh();
    statusEl.textContent = "New weather reading stored.";
  } catch (error) {
    setError(error.message);
  } finally {
    fetchButton.disabled = false;
    fetchButton.innerHTML = '<span class="button-symbol">＋</span> Fetch new reading';
  }
});

refresh().catch((error) => setError(error.message));
