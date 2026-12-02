
const content = document.getElementById("content");
const modal = document.getElementById("modal");
const form = document.getElementById("record-form");
const pageTitle = document.getElementById("page-title");

let currentPage = "dashboard";

let cache = {
  athletes: [],
  teams: [],
  events: [],
  registrations: []
};

// =====================================
// 1. CHECK LOGIN SESSION
// =====================================

async function checkLogin() {
  const { data, error } = await supabaseClient.auth.getSession();

  if (error || !data.session) {
    window.location.replace("/login.html");
    return false;
  }

  return true;
}

// =====================================
// 2. API FUNCTION WITH AUTHENTICATION
// =====================================

async function api(url, options = {}) {
  const { data, error } = await supabaseClient.auth.getSession();

  if (error || !data.session) {
    window.location.replace("/login.html");
    throw new Error("Please login first.");
  }

  const token = data.session.access_token;

  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
      "Authorization": `Bearer ${token}`
    }
  });

  if (response.status === 401) {
    await supabaseClient.auth.signOut();
    window.location.replace("/login.html");
    throw new Error("Session expired. Please login again.");
  }

  const responseText = await response.text();

  let result;

  try {
    result = responseText ? JSON.parse(responseText) : {};
  } catch {
    throw new Error("Server returned an invalid response. Check your backend.");
  }

  if (!response.ok) {
    throw new Error(result.error || "Something went wrong.");
  }

  return result;
}

// =====================================
// 3. LOGOUT FUNCTION
// =====================================

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
  logoutBtn.addEventListener("click", async () => {
    logoutBtn.disabled = true;

    const { error } = await supabaseClient.auth.signOut();

    if (error) {
      alert(error.message);
      logoutBtn.disabled = false;
      return;
    }

    window.location.replace("/login.html");
  });
}

// =====================================
// 4. TOAST MESSAGE
// =====================================

function toast(message) {
  const el = document.getElementById("toast");

  el.textContent = message;
  el.classList.add("show");

  setTimeout(() => el.classList.remove("show"), 2600);
}

// =====================================
// 5. ESCAPE HTML
// =====================================

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

// =====================================
// 6. LOAD ALL RECORDS
// =====================================

async function loadAll() {
  const [athletes, teams, events, registrations] =
    await Promise.all(
      ["athletes", "teams", "events", "registrations"]
        .map(x => api(`/api/${x}`))
    );

  cache = {
    athletes,
    teams,
    events,
    registrations
  };
}

// =====================================
// 7. TABLE FUNCTION
// =====================================

function table(headers, rows, emptyText = "No records found yet.") {
  if (!rows.length) {
    return `<div class="empty">${emptyText}</div>`;
  }

  return `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>${headers.map(h => `<th>${h}</th>`).join("")}</tr>
        </thead>
        <tbody>${rows.join("")}</tbody>
      </table>
    </div>
  `;
}

// =====================================
// 8. DASHBOARD STATISTICS
// =====================================

function stat(label, value, icon, note) {
  return `
    <div class="stat">
      <div class="stat-top">
        <span>${label}</span>
        <span class="stat-icon">${icon}</span>
      </div>
      <strong>${value}</strong>
      <small>${note}</small>
    </div>
  `;
}

// =====================================
// 9. RENDER PAGES
// =====================================

async function render() {
  await loadAll();

  const names = {
    dashboard: "Dashboard",
    athletes: "Athletes",
    teams: "Teams",
    events: "Sports Events",
    registrations: "Registrations"
  };

  pageTitle.textContent = names[currentPage];

  document.querySelectorAll(".nav").forEach(b => {
    b.classList.toggle(
      "active",
      b.dataset.page === currentPage
    );
  });

  if (currentPage === "dashboard") {
    return renderDashboard();
  }

  const configs = {

    athletes: {
      title: "Athlete Directory",
      add: "Add Athlete",
      headers: [
        "Student",
        "Student ID",
        "Department",
        "Sport",
        "Team",
        "Action"
      ],
      rows: cache.athletes.map(a => `
        <tr>
          <td>
            <b>${esc(a.name)}</b><br>
            <span class="muted">${esc(a.year)}</span>
          </td>
          <td>${esc(a.studentId)}</td>
          <td>${esc(a.department)}</td>
          <td><span class="pill">${esc(a.sport)}</span></td>
          <td>${esc(a.team)}</td>
          <td>
            <button class="btn danger"
              onclick="removeRecord('athletes',${a.id})">
              Delete
            </button>
          </td>
        </tr>
      `)
    },

    teams: {
      title: "Manage Teams",
      add: "Add Team",
      headers: ["Team Name", "Sport", "Coach", "Action"],
      rows: cache.teams.map(t => `
        <tr>
          <td><b>${esc(t.name)}</b></td>
          <td>${esc(t.sport)}</td>
          <td>${esc(t.coach)}</td>
          <td>
            <button class="btn danger"
              onclick="removeRecord('teams',${t.id})">
              Delete
            </button>
          </td>
        </tr>
      `)
    },

    events: {
      title: "Event Calendar",
      add: "Create Event",
      headers: [
        "Event",
        "Sport",
        "Date",
        "Venue",
        "Status",
        "Action"
      ],
      rows: cache.events.map(e => `
        <tr>
          <td><b>${esc(e.name)}</b></td>
          <td>${esc(e.sport)}</td>
          <td>${esc(e.date)}</td>
          <td>${esc(e.venue)}</td>
          <td><span class="pill">${esc(e.status)}</span></td>
          <td>
            <button class="btn danger"
              onclick="removeRecord('events',${e.id})">
              Delete
            </button>
          </td>
        </tr>
      `)
    },

    registrations: {
      title: "Event Registrations",
      add: "Register Athlete",
      headers: [
        "Athlete",
        "Event",
        "Registered On",
        "Action"
      ],
      rows: cache.registrations.map(r => {
        const a = cache.athletes.find(x => x.id === r.athleteId);
        const e = cache.events.find(x => x.id === r.eventId);

        return `
          <tr>
            <td>${esc(a?.name || "Unknown")}</td>
            <td>${esc(e?.name || "Unknown")}</td>
            <td>${new Date(r.registeredAt).toLocaleDateString()}</td>
            <td>
              <button class="btn danger"
                onclick="removeRecord('registrations',${r.id})">
                Delete
              </button>
            </td>
          </tr>
        `;
      })
    }

  };

  const c = configs[currentPage];

  content.innerHTML = `
    <div class="toolbar">
      <div>
        <h2 style="font:700 18px Manrope;margin:0">
          ${c.title}
        </h2>
        <p class="muted">
          View and manage your college sports information.
        </p>
      </div>

      <button class="btn" onclick="openForm('${currentPage}')">
        ＋ ${c.add}
      </button>
    </div>

    <div class="panel">
      ${table(c.headers, c.rows)}
    </div>
  `;
}

// =====================================
// 10. DASHBOARD
// =====================================

async function renderDashboard() {
  const d = await api("/api/dashboard");

  const eventRows = d.upcomingEvents.map(e => `
    <div class="event-item">
      <div class="event-date">
        ${new Date(e.date + "T00:00:00").toLocaleDateString(
          "en-IN",
          { day: "2-digit", month: "short" }
        )}
      </div>

      <div>
        <b>${esc(e.name)}</b>
        <small>${esc(e.sport)} · ${esc(e.venue)}</small>
      </div>
    </div>
  `).join("") ||
  `<div class="empty">No upcoming events. Add your first event.</div>`;

  const recent = cache.athletes.slice(-4).reverse().map(a => `
    <tr>
      <td><b>${esc(a.name)}</b></td>
      <td>${esc(a.studentId)}</td>
      <td>${esc(a.sport)}</td>
      <td>${esc(a.department)}</td>
    </tr>
  `);

  content.innerHTML = `
    <div class="welcome">
      <div>
        <h2>Welcome to Campus Sports Hub 👋</h2>
        <p>
          Manage athletes, teams, events and registrations in one place.
        </p>
      </div>
      <div class="welcome-art">🏅</div>
    </div>

    <div class="stats">
      ${stat("Total Athletes", d.athletes, "♟", "Registered students")}
      ${stat("Sports Teams", d.teams, "⚑", "Active teams")}
      ${stat("Sports Events", d.events, "◷", "Created events")}
      ${stat("Registrations", d.registrations, "✓", "Event sign-ups")}
    </div>

    <div class="two-col">
      <div class="panel">
        <div class="panel-head">
          <h3>Recently Added Athletes</h3>
          <button class="btn secondary"
            onclick="navigate('athletes')">
            View all
          </button>
        </div>

        ${table(
          ["Student", "Student ID", "Sport", "Department"],
          recent,
          "No athletes added yet."
        )}
      </div>

      <div class="panel">
        <div class="panel-head">
          <h3>Upcoming Events</h3>
          <button class="btn secondary"
            onclick="navigate('events')">
            View all
          </button>
        </div>

        ${eventRows}
      </div>
    </div>
  `;
}

// =====================================
// 11. FORM FIELD FUNCTION
// =====================================

function field(label, name, type = "text", required = true, options = null) {

  let control = options
    ? `
      <select name="${name}" ${required ? "required" : ""}>
        <option value="">Choose ${label.toLowerCase()}</option>
        ${options.map(o => `
          <option value="${esc(o.value)}">
            ${esc(o.label)}
          </option>
        `).join("")}
      </select>
    `
    : `
      <input
        name="${name}"
        type="${type}"
        ${required ? "required" : ""}
        placeholder="Enter ${label.toLowerCase()}"
      >
    `;

  return `
    <div class="field">
      <label>${label}${required ? " *" : ""}</label>
      ${control}
    </div>
  `;
}

// =====================================
// 12. OPEN FORM
// =====================================

function openForm(resource) {

  const forms = {

    athletes: `
      <input type="hidden" name="resource" value="athletes">
      ${field("Student Name", "name")}
      ${field("Student ID", "studentId")}
      ${field("Department", "department", "text", false)}
      ${field("Year", "year", "text", false)}
      ${field("Sport", "sport")}
      ${field("Team", "team", "text", false)}
    `,

    teams: `
      <input type="hidden" name="resource" value="teams">
      ${field("Team Name", "name")}
      ${field("Sport", "sport")}
      ${field("Coach Name", "coach", "text", false)}
    `,

    events: `
      <input type="hidden" name="resource" value="events">
      ${field("Event Name", "name")}
      ${field("Sport", "sport")}
      ${field("Date", "date", "date")}
      ${field("Venue", "venue", "text", false)}
      ${field("Status", "status", "text", true, [
        { value: "Upcoming", label: "Upcoming" },
        { value: "Ongoing", label: "Ongoing" },
        { value: "Completed", label: "Completed" }
      ])}
    `,

    registrations: `
      <input type="hidden" name="resource" value="registrations">

      ${field(
        "Athlete",
        "athleteId",
        "text",
        true,
        cache.athletes.map(a => ({
          value: a.id,
          label: `${a.name} (${a.studentId})`
        }))
      )}

      ${field(
        "Event",
        "eventId",
        "text",
        true,
        cache.events.map(e => ({
          value: e.id,
          label: e.name
        }))
      )}
    `
  };

  if (
    resource === "registrations" &&
    (!cache.athletes.length || !cache.events.length)
  ) {
    return toast("Add at least one athlete and one event first.");
  }

  document.getElementById("modal-title").textContent = ({
    athletes: "Add Athlete",
    teams: "Add Team",
    events: "Create Sports Event",
    registrations: "Register Athlete"
  })[resource];

  form.innerHTML = forms[resource] + `
    <div class="form-actions">
      <button type="button" class="btn secondary"
        onclick="closeForm()">
        Cancel
      </button>

      <button class="btn" type="submit">
        Save record
      </button>
    </div>
  `;

  modal.classList.remove("hidden");
}

// =====================================
// 13. CLOSE FORM
// =====================================

function closeForm() {
  modal.classList.add("hidden");
}

// =====================================
// 14. DELETE RECORD
// =====================================

async function removeRecord(resource, id) {

  if (!confirm("Are you sure you want to delete this record?")) {
    return;
  }

  try {
    await api(`/api/${resource}/${id}`, {
      method: "DELETE"
    });

    toast("Record deleted.");

    await render();

  } catch (e) {
    toast(e.message);
  }
}

// =====================================
// 15. NAVIGATION
// =====================================

async function navigate(page) {
  currentPage = page;
  await render();
}

document.querySelectorAll(".nav").forEach(b => {
  b.addEventListener("click", () => navigate(b.dataset.page));
});

document.getElementById("close-modal").addEventListener(
  "click",
  closeForm
);

modal.addEventListener("click", e => {
  if (e.target === modal) {
    closeForm();
  }
});

// =====================================
// 16. SAVE FORM DATA
// =====================================

form.addEventListener("submit", async e => {

  e.preventDefault();

  const values = Object.fromEntries(
    new FormData(form).entries()
  );

  const resource = values.resource;

  delete values.resource;

  try {

    await api(`/api/${resource}`, {
      method: "POST",
      body: JSON.stringify(values)
    });

    closeForm();

    toast("Saved successfully!");

    await render();

  } catch (error) {
    toast(error.message);
  }
});

// =====================================
// 17. START APPLICATION
// =====================================

(async function startApplication() {

  const loggedIn = await checkLogin();

  if (!loggedIn) return;

  render().catch(e => {
    content.innerHTML = `
      <div class="panel">
        Could not load the app: ${esc(e.message)}.
        Check that the backend server is running.
      </div>
    `;
  });

})();
