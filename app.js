const KEY = "missionControl";

function save(data) {
  localStorage.setItem(KEY, JSON.stringify(data));
}

function load() {
  return JSON.parse(localStorage.getItem(KEY));
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function dayIndex(start) {
  const startDate = new Date(start + "T00:00:00");
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.max(0, Math.min(29, Math.floor((now - startDate) / 86400000)));
}

function createMission() {
  const name = document.getElementById("missionName").value.trim();
  if (!name) return;

  const data = {
    name,
    start: todayISO(),
    days: Array.from({ length: 30 }, (_, i) => ({
      day: i + 1,
      objective: "",
      actions: "",
      blocker: "",
      note: "",
      status: ""
    }))
  };

  save(data);
  render();
}

function render() {
  const data = load();
  if (!data) return;

  const index = dayIndex(data.start);

  document.getElementById("missionHeader").innerHTML =
    `<strong>${data.name}</strong><span>Day ${index + 1} of 30</span>`;

  const planned = data.days.filter(d => d.status === "planned").length;
  const revised = data.days.filter(d => d.status === "revised").length;
  const completed = data.days.filter(d => d.status === "complete").length;
  const missed = data.days.filter(d => d.status === "missed").length;

  document.getElementById("progressText").innerText =
    `${completed} / 30 complete`;

  document.getElementById("progressFill").style.width =
    `${(completed / 30) * 100}%`;

  document.getElementById("plannedCount").innerText = `Planned: ${planned}`;
  document.getElementById("revisedCount").innerText = `Revised: ${revised}`;
  document.getElementById("completeCount").innerText = `Complete: ${completed}`;
  document.getElementById("missedCount").innerText = `Missed: ${missed}`;

  renderToday(data, index);
  renderTimeline(data, index);
}

function renderToday(data, index) {
  const d = data.days[index];

  document.getElementById("todayCard").innerHTML = `
    <h2>Today</h2>

    <input
      placeholder="Objective"
      value="${escapeHtml(d.objective)}"
      onchange="update(${index}, 'objective', this.value)"
    >

    <textarea
      placeholder="Critical Actions"
      onchange="update(${index}, 'actions', this.value)"
    >${escapeHtml(d.actions)}</textarea>

    <input
      placeholder="Blocker"
      value="${escapeHtml(d.blocker)}"
      onchange="update(${index}, 'blocker', this.value)"
    >

    <textarea
      placeholder="Note"
      onchange="update(${index}, 'note', this.value)"
    >${escapeHtml(d.note)}</textarea>

    <div class="status-actions">
      <button onclick="setStatus(${index}, 'planned')">Planned</button>
      <button onclick="setStatus(${index}, 'complete')">Complete</button>
      <button onclick="setStatus(${index}, 'revised')">Revised</button>
      <button onclick="setStatus(${index}, 'missed')">Missed</button>
    </div>
  `;
}

function renderTimeline(data, index) {
  const el = document.getElementById("timeline");
  el.innerHTML = "";

  data.days.forEach((d, i) => {
    const div = document.createElement("div");
    div.className = `day ${d.status || ""} ${i === index ? "active" : ""}`.trim();
    div.innerHTML = `Day ${d.day}`;
    div.onclick = () => {
      renderToday(data, i);
      highlightActiveDay(i);
    };
    el.appendChild(div);
  });
}

function highlightActiveDay(activeIndex) {
  const pills = document.querySelectorAll(".day");
  pills.forEach((pill, i) => {
    pill.classList.toggle("active", i === activeIndex);
  });
}

function update(i, field, val) {
  const data = load();
  data.days[i][field] = val;
  save(data);
}

function setStatus(i, status) {
  const data = load();
  data.days[i].status = status;
  save(data);
  render();
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

render();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("service-worker.js");
}