// Change this to your Render backend address (no slash at the end)
const API_BASE_URL = "https://gridwatch-backend-jok6.onrender.com";

// DOM Elements
const statusMessage = document.getElementById("statusMessage");
const userBadge = document.getElementById("userBadge");
const nav = document.getElementById("nav");
const logoutBtn = document.getElementById("logoutBtn");

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const profileForm = document.getElementById("profileForm");
const roleTag = document.getElementById("roleTag");
const profileName = document.getElementById("profileName");
const profileEmail = document.getElementById("profileEmail");
const profileLocation = document.getElementById("profileLocation");
const profileBackup = document.getElementById("profileBackup");
const nearbyTitle = document.getElementById("nearbyTitle");
const nearbyList = document.getElementById("nearbyList");
const nearbyRefreshBtn = document.getElementById("nearbyRefreshBtn");

const reportForm = document.getElementById("reportForm");
const southTableBody = document.getElementById("southTableBody");
const northTableBody = document.getElementById("northTableBody");
const southToggleBtn = document.getElementById("southToggleBtn");
const northToggleBtn = document.getElementById("northToggleBtn");
const filterBtn = document.getElementById("filterBtn");
const clearBtn = document.getElementById("clearBtn");
const refreshBtn = document.getElementById("refreshBtn");

const summaryBtn = document.getElementById("summaryBtn");
const summaryResult = document.getElementById("summaryResult");

const tipCategory = document.getElementById("tipCategory");
const myBookmarksBtn = document.getElementById("myBookmarksBtn");
const tipsList = document.getElementById("tipsList");

const advisoryList = document.getElementById("advisoryList");
const advisoryForm = document.getElementById("advisoryForm");
const advisoryFormTitle = document.getElementById("advisoryFormTitle");
const advisoryModeBadge = document.getElementById("advisoryModeBadge");
const advisorySubmitBtn = document.getElementById("advisorySubmitBtn");
const advisoryCancelBtn = document.getElementById("advisoryCancelBtn");
const adminStats = document.getElementById("adminStats");
const statsRefreshBtn = document.getElementById("statsRefreshBtn");
const usersTableBody = document.getElementById("usersTableBody");
const usersRefreshBtn = document.getElementById("usersRefreshBtn");

// The login token and user details are kept in the browser between visits
let token = localStorage.getItem("token");
let currentUser = null;
try {
  currentUser = JSON.parse(localStorage.getItem("user"));
} catch (error) {
  currentUser = null;
}

let showingBookmarks = false;
let advisoryCache = [];

const views = ["feed", "summary", "tips", "advisories", "profile", "admin", "login"];
const statusLabels = {
  power_on: "Power On",
  outage: "Outage",
  low_voltage: "Low Voltage"
};

// ------------------------------------------------------------
// Helpers
// ------------------------------------------------------------

// Makes user-written text safe to put inside HTML (prevents XSS)
function esc(text) {
  const div = document.createElement("div");
  div.textContent = text === null || text === undefined ? "" : text;
  return div.innerHTML;
}

// Show a temporary feedback banner
let messageTimer;
function showMessage(text, type = "success") {
  statusMessage.textContent = text;
  statusMessage.className = `alert ${type}`;
  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => statusMessage.classList.add("hidden"), 5000);
}

// One function that talks to the backend. It adds the login token automatically.
async function api(path, method = "GET", body) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = "Bearer " + token;

  let response;
  try {
    response = await fetch(API_BASE_URL + path, {
      method: method,
      headers: headers,
      body: body ? JSON.stringify(body) : undefined
    });
  } catch (error) {
    throw new Error(
      "Cannot reach the server. Check API_BASE_URL at the top of app.js, or wait a minute for the server to wake up and try again."
    );
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Something went wrong.");
  }
  return data;
}

function isAdmin() {
  return currentUser && currentUser.role === "admin";
}

// Stops guests from doing actions that need an account
function requireLogin() {
  if (!token) {
    showView("login");
    throw new Error("Please log in first.");
  }
}

// Show or hide menu items and sections depending on who is logged in
function updateNav() {
  // The menu bar only appears after logging in
  document.getElementById("navBar").classList.toggle("hidden", !token);

  document.querySelectorAll(".auth-only").forEach((el) => el.classList.toggle("hidden", !token));
  document.querySelectorAll(".guest-only").forEach((el) => el.classList.toggle("hidden", !!token));
  document.querySelectorAll(".admin-only").forEach((el) => el.classList.toggle("hidden", !isAdmin()));

  if (currentUser) {
    userBadge.textContent = currentUser.name + (isAdmin() ? " (Admin)" : "");
  } else {
    userBadge.textContent = "Guest";
  }
}

function showView(name) {
  // Login first: guests can only ever see the login page
  if (!token) name = "login";
  if (name === "admin" && !isAdmin()) name = "feed";

  views.forEach((view) => {
    document.getElementById("view-" + view).classList.toggle("hidden", view !== name);
  });
  nav.querySelectorAll("button[data-view]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === name);
  });

  if (name === "feed") fetchReports();
  if (name === "tips") fetchTips();
  if (name === "advisories") fetchAdvisories();
  if (name === "profile") fetchProfile();
  if (name === "admin") {
    fetchStats();
    fetchUsers();
  }
}

// ------------------------------------------------------------
// Navigation, login, register, logout
// ------------------------------------------------------------

nav.addEventListener("click", (event) => {
  const btn = event.target.closest("button[data-view]");
  if (btn) showView(btn.dataset.view);
});

async function loginUser(email, password) {
  const data = await api("/api/auth/login", "POST", { email, password });
  token = data.token;
  currentUser = data.user;
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(currentUser));
  updateNav();
  showView("feed");
  showMessage("Welcome, " + currentUser.name + "!");
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    await loginUser(
      document.getElementById("l-email").value.trim(),
      document.getElementById("l-password").value
    );
    loginForm.reset();
  } catch (error) {
    showMessage(error.message, "error");
  }
});

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = document.getElementById("g-email").value.trim();
  const password = document.getElementById("g-password").value;

  try {
    await api("/api/auth/register", "POST", {
      name: document.getElementById("g-name").value.trim(),
      email: email,
      password: password,
      city: document.getElementById("g-city").value.trim(),
      neighborhood: document.getElementById("g-neighborhood").value.trim(),
      backup_setup: document.getElementById("g-backup").value
    });
    // Log the new user in straight away
    await loginUser(email, password);
    registerForm.reset();
  } catch (error) {
    showMessage(error.message, "error");
  }
});

logoutBtn.addEventListener("click", () => {
  token = null;
  currentUser = null;
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  updateNav();
  showView("feed");
  showMessage("You have been logged out.");
});

// ------------------------------------------------------------
// Profile
// ------------------------------------------------------------

async function fetchProfile() {
  try {
    const data = await api("/api/users/me");
    document.getElementById("p-email").value = data.user.email;
    document.getElementById("p-name").value = data.user.name;
    document.getElementById("p-city").value = data.user.city || "";
    document.getElementById("p-neighborhood").value = data.user.neighborhood || "";
    document.getElementById("p-backup").value = data.user.backup_setup || "none";
    roleTag.textContent = data.user.role.toUpperCase();

    // Profile summary card
    profileName.textContent = data.user.name;
    profileEmail.textContent = data.user.email;
    profileLocation.textContent =
      "📍 " + ([data.user.neighborhood, data.user.city].filter(Boolean).join(", ") || "No location set");
    profileBackup.textContent = "🔋 " + (backupLabels[data.user.backup_setup] || "No backup");

    // Outages near the user's location
    fetchNearbyOutages(data.user);
  } catch (error) {
    showMessage(error.message, "error");
  }
}

const backupLabels = {
  none: "No backup",
  inverter: "Inverter",
  solar: "Solar",
  power_bank: "Power bank",
  generator: "Generator"
};

// Shows the most recent outage reports in the user's neighbourhood (falls back to their city)
async function fetchNearbyOutages(userInfo) {
  const place = userInfo.neighborhood || userInfo.city;

  if (!place) {
    nearbyTitle.textContent = "Recent Outages Near You";
    nearbyList.innerHTML = '<p class="empty-state">Add your neighbourhood to see outage reports near you.</p>';
    return;
  }

  nearbyTitle.textContent = "Recent Outages in " + place;
  nearbyList.innerHTML = '<p class="empty-state">Loading...</p>';

  try {
    let data = await api("/api/reports?status=outage&area=" + encodeURIComponent(place));
    let reports = data.reports;

    // Nothing in the neighbourhood? Try the whole city instead
    if (reports.length === 0 && userInfo.city && userInfo.city !== place) {
      data = await api("/api/reports?status=outage&area=" + encodeURIComponent(userInfo.city));
      reports = data.reports;
      nearbyTitle.textContent = "Recent Outages in " + userInfo.city;
    }

    if (reports.length === 0) {
      nearbyList.innerHTML = '<p class="empty-state">No outage reports near you right now.</p>';
      return;
    }

    nearbyList.innerHTML = "";

    // The feed is already newest first, so the first 5 are the most recent
    reports.slice(0, 5).forEach((report) => {
      const item = document.createElement("div");
      item.className = "item";

      item.innerHTML = `
        <span class="pill outage">Outage</span>
        ${report.verified ? '<span class="verified"> ✔ Verified</span>' : ""}
        <h3>${esc(report.area)}, ${esc(report.city)}</h3>
        <p>${esc(report.notes || "No details given")}</p>
        <small>
          ${report.duration ? "Duration: " + esc(report.duration) + " · " : ""}
          Posted by ${esc(report.posted_by)} · ${new Date(report.created_at).toLocaleString()} · 👍 ${report.confirmations}
        </small>
      `;
      nearbyList.appendChild(item);
    });
  } catch (error) {
    nearbyList.innerHTML = "";
    showMessage(error.message, "error");
  }
}

nearbyRefreshBtn.addEventListener("click", fetchProfile);

profileForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    const data = await api("/api/users/me", "PUT", {
      name: document.getElementById("p-name").value.trim(),
      city: document.getElementById("p-city").value.trim(),
      neighborhood: document.getElementById("p-neighborhood").value.trim(),
      backup_setup: document.getElementById("p-backup").value
    });
    currentUser = Object.assign({}, currentUser, data.user);
    localStorage.setItem("user", JSON.stringify(currentUser));
    updateNav();
    showMessage(data.message || "Profile updated.");
    fetchProfile(); // refresh the summary card and nearby outages with the new location
  } catch (error) {
    showMessage(error.message, "error");
  }
});

// ------------------------------------------------------------
// Outage feed: read, post, confirm, verify, remove
// ------------------------------------------------------------

// READ — GET /api/reports (with optional filters)
async function fetchReports() {
  const params = new URLSearchParams();
  const area = document.getElementById("f-area").value.trim();
  const status = document.getElementById("f-status").value;
  const recent = document.getElementById("f-recent").value;
  if (area) params.set("area", area);
  if (status) params.set("status", status);
  if (recent) params.set("recent", recent);

  setFeedMessage("Loading reports... (the server can take up to a minute to wake up)");

  try {
    const data = await api("/api/reports?" + params.toString());
    allReports = data.reports;
    renderFeed();
  } catch (error) {
    setFeedMessage("Could not connect to server: " + esc(error.message));
  }
}

// ----- The feed is split into two sections: Southern and Northern Ghana -----

let allReports = [];
let showAllSouth = false;
let showAllNorth = false;

const northernRegions = ["Northern", "Upper East", "Upper West", "Savannah", "North East"];
const northernCities = [
  "tamale", "yendi", "bolgatanga", "bawku", "navrongo", "wa", "tumu",
  "damongo", "bole", "nalerigu", "walewale", "gushegu", "savelugu"
];

// Decides which section a report belongs to.
// Sample reports carry their region in the note, e.g. "[Upper East Region] ...".
// Reports posted by users are placed by their city.
function isNorthern(report) {
  const match = /^\[(.+?) Region\]/.exec(report.notes || "");
  if (match) return northernRegions.includes(match[1]);
  return northernCities.includes(String(report.city).trim().toLowerCase());
}

function setFeedMessage(text) {
  const row = `<tr><td colspan="6" class="empty-state">${text}</td></tr>`;
  southTableBody.innerHTML = row;
  northTableBody.innerHTML = row;
}

function renderFeed() {
  const south = allReports.filter((report) => !isNorthern(report));
  const north = allReports.filter((report) => isNorthern(report));
  renderSection(south, southTableBody, southToggleBtn, showAllSouth);
  renderSection(north, northTableBody, northToggleBtn, showAllNorth);
}

// Each section shows its 5 most recent reports, with a button to see the rest
function renderSection(reports, tbody, toggleBtn, showAll) {
  const visible = showAll ? reports : reports.slice(0, 5);
  renderReports(visible, tbody);
  toggleBtn.classList.toggle("hidden", reports.length <= 5);
  toggleBtn.textContent = showAll ? "Show fewer" : "Show all (" + reports.length + ")";
}

southToggleBtn.addEventListener("click", () => {
  showAllSouth = !showAllSouth;
  renderFeed();
});

northToggleBtn.addEventListener("click", () => {
  showAllNorth = !showAllNorth;
  renderFeed();
});

function renderReports(reports, tbody) {
  if (reports.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="empty-state">No reports in this section yet.</td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = "";

  reports.forEach((report) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td><strong>${esc(report.area)}</strong><br><small class="muted">${esc(report.city)}</small></td>
      <td>
        <span class="pill ${esc(report.status)}">${esc(statusLabels[report.status])}</span>
        ${report.verified ? '<br><small class="verified">✔ Verified</small>' : ""}
      </td>
      <td>
        ${esc(report.notes || "-")}
        ${report.duration ? `<br><small class="muted">Duration: ${esc(report.duration)}</small>` : ""}
      </td>
      <td>${esc(report.posted_by)}<br><small class="muted">${new Date(report.created_at).toLocaleString()}</small></td>
      <td><button class="btn btn-edit btn-confirm">👍 Confirm (${report.confirmations})</button></td>
      <td>
        ${isAdmin()
          ? `<div class="actions-cell">
               <button class="btn btn-edit btn-verify">Verify</button>
               <button class="btn btn-delete btn-remove">Remove</button>
             </div>`
          : '<span class="muted">-</span>'}
      </td>
    `;

    // Attach click handlers directly to this row's buttons
    row.querySelector(".btn-confirm").addEventListener("click", () => confirmReport(report.id));
    if (isAdmin()) {
      row.querySelector(".btn-verify").addEventListener("click", () => verifyReport(report.id));
      row.querySelector(".btn-remove").addEventListener("click", () => removeReport(report.id));
    }

    tbody.appendChild(row);
  });
}

// CREATE — POST /api/reports
reportForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    requireLogin();
    const data = await api("/api/reports", "POST", {
      city: document.getElementById("r-city").value.trim(),
      area: document.getElementById("r-area").value.trim(),
      status: document.getElementById("r-status").value,
      duration: document.getElementById("r-duration").value.trim(),
      notes: document.getElementById("r-notes").value.trim()
    });
    reportForm.reset();
    showMessage(data.message || "Report posted.");
    fetchReports();
  } catch (error) {
    showMessage(error.message, "error");
  }
});

// CONFIRM — POST /api/reports/:id/confirm
async function confirmReport(id) {
  try {
    requireLogin();
    await api(`/api/reports/${id}/confirm`, "POST");
    showMessage("Thanks, report confirmed.");
    fetchReports();
  } catch (error) {
    showMessage(error.message, "error");
  }
}

// ADMIN VERIFY — PUT /api/admin/reports/:id/verify
async function verifyReport(id) {
  try {
    const data = await api(`/api/admin/reports/${id}/verify`, "PUT");
    showMessage(data.message || "Report verified.");
    fetchReports();
  } catch (error) {
    showMessage(error.message, "error");
  }
}

// ADMIN REMOVE — DELETE /api/admin/reports/:id
async function removeReport(id) {
  const confirmed = confirm("Remove this report permanently?");
  if (!confirmed) return;

  try {
    const data = await api(`/api/admin/reports/${id}`, "DELETE");
    showMessage(data.message || "Report removed.");
    fetchReports();
  } catch (error) {
    showMessage(error.message, "error");
  }
}

filterBtn.addEventListener("click", fetchReports);
refreshBtn.addEventListener("click", fetchReports);
clearBtn.addEventListener("click", () => {
  document.getElementById("f-area").value = "";
  document.getElementById("f-status").value = "";
  document.getElementById("f-recent").value = "";
  fetchReports();
});

// ------------------------------------------------------------
// Area summary
// ------------------------------------------------------------

summaryBtn.addEventListener("click", async () => {
  const area = document.getElementById("summaryArea").value.trim();
  if (!area) {
    showMessage("Enter an area first.", "error");
    return;
  }

  try {
    const data = await api("/api/reports/summary?area=" + encodeURIComponent(area));
    const counts = { outage: 0, low_voltage: 0, power_on: 0 };
    data.last24Hours.forEach((row) => {
      counts[row.status] = row.count;
    });
    const total = counts.outage + counts.low_voltage + counts.power_on;

    if (total === 0) {
      summaryResult.innerHTML = `<p class="empty-state">No reports for "${esc(area)}" in the last 24 hours.</p>`;
      return;
    }

    summaryResult.innerHTML = `
      <div class="stat-grid">
        <div class="stat"><strong>${counts.outage}</strong>Outage reports</div>
        <div class="stat"><strong>${counts.low_voltage}</strong>Low voltage reports</div>
        <div class="stat"><strong>${counts.power_on}</strong>Power on reports</div>
        <div class="stat"><strong>${total}</strong>Total reports</div>
      </div>
    `;
  } catch (error) {
    showMessage(error.message, "error");
  }
});

// ------------------------------------------------------------
// Tips and bookmarks
// ------------------------------------------------------------

async function fetchTips() {
  const category = document.getElementById("tipCategory").value;
  myBookmarksBtn.textContent = showingBookmarks ? "Show All Tips" : "Show My Bookmarks";

  try {
    let data;
    if (showingBookmarks) {
      data = await api("/api/tips/bookmarks/me");
      if (category) {
        data.tips = data.tips.filter((tip) => tip.category === category);
      }
    } else {
      data = await api("/api/tips" + (category ? "?category=" + category : ""));
    }
    renderTips(data.tips);
  } catch (error) {
    showMessage(error.message, "error");
  }
}

function renderTips(tips) {
  if (tips.length === 0) {
    tipsList.innerHTML = '<p class="empty-state">No tips found.</p>';
    return;
  }

  tipsList.innerHTML = "";

  tips.forEach((tip) => {
    const item = document.createElement("div");
    item.className = "item";

    item.innerHTML = `
      <span class="tag">${esc(tip.category.replace("_", " "))}</span>
      <h3>${esc(tip.title)}</h3>
      <p>${esc(tip.content)}</p>
      <div class="item-actions">
        <button class="btn btn-edit btn-bookmark">🔖 Bookmark</button>
      </div>
    `;

    item.querySelector(".btn-bookmark").addEventListener("click", () => bookmarkTip(tip.id));
    tipsList.appendChild(item);
  });
}

// POST /api/tips/:id/bookmark
async function bookmarkTip(id) {
  try {
    requireLogin();
    await api(`/api/tips/${id}/bookmark`, "POST");
    showMessage("Tip bookmarked.");
  } catch (error) {
    showMessage(error.message, "error");
  }
}

tipCategory.addEventListener("change", fetchTips);
myBookmarksBtn.addEventListener("click", () => {
  showingBookmarks = !showingBookmarks;
  fetchTips();
});

// ------------------------------------------------------------
// Advisories (everyone can read, admins can publish and edit)
// ------------------------------------------------------------

async function fetchAdvisories() {
  try {
    const data = await api("/api/advisories");
    advisoryCache = data.advisories;
    renderAdvisories(advisoryCache);
  } catch (error) {
    showMessage(error.message, "error");
  }
}

function renderAdvisories(advisories) {
  if (advisories.length === 0) {
    advisoryList.innerHTML = '<p class="empty-state">No official advisories yet.</p>';
    return;
  }

  advisoryList.innerHTML = "";

  advisories.forEach((advisory) => {
    const item = document.createElement("div");
    item.className = "item";

    item.innerHTML = `
      <h3>${esc(advisory.title)}</h3>
      <p>${esc(advisory.body)}</p>
      <small>Published ${new Date(advisory.created_at).toLocaleString()}</small>
      ${isAdmin() ? '<div class="item-actions"><button class="btn btn-edit btn-edit-advisory">Edit</button></div>' : ""}
    `;

    if (isAdmin()) {
      item.querySelector(".btn-edit-advisory").addEventListener("click", () => startEditAdvisory(advisory));
    }
    advisoryList.appendChild(item);
  });
}

// ------------------------------------------------------------
// Admin: advisory form (create / edit) and platform metrics
// ------------------------------------------------------------

function startEditAdvisory(advisory) {
  showView("admin");
  document.getElementById("a-id").value = advisory.id;
  document.getElementById("a-title").value = advisory.title;
  document.getElementById("a-body").value = advisory.body;

  advisoryFormTitle.textContent = "Edit Advisory";
  advisoryModeBadge.textContent = "EDIT MODE";
  advisoryModeBadge.classList.add("editing");
  advisorySubmitBtn.textContent = "Update Advisory";
  advisoryCancelBtn.classList.remove("hidden");
}

function resetAdvisoryForm() {
  advisoryForm.reset();
  document.getElementById("a-id").value = "";

  advisoryFormTitle.textContent = "Publish Advisory";
  advisoryModeBadge.textContent = "CREATE MODE";
  advisoryModeBadge.classList.remove("editing");
  advisorySubmitBtn.textContent = "Publish Advisory";
  advisoryCancelBtn.classList.add("hidden");
}

// CREATE (POST) or UPDATE (PUT) an advisory
advisoryForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const id = document.getElementById("a-id").value;
  const payload = {
    title: document.getElementById("a-title").value.trim(),
    body: document.getElementById("a-body").value.trim()
  };

  try {
    let data;
    if (id) {
      data = await api("/api/admin/advisories/" + id, "PUT", payload);
    } else {
      data = await api("/api/admin/advisories", "POST", payload);
    }
    showMessage(data.message || "Advisory saved.");
    resetAdvisoryForm();
  } catch (error) {
    showMessage(error.message, "error");
  }
});

advisoryCancelBtn.addEventListener("click", resetAdvisoryForm);

// GET /api/admin/stats
async function fetchStats() {
  try {
    const stats = await api("/api/admin/stats");
    adminStats.innerHTML = `
      <div class="stat"><strong>${stats.totalReports}</strong>Total reports</div>
      <div class="stat"><strong>${stats.activeOutageAreas}</strong>Active outage areas</div>
      <div class="stat"><strong>${stats.registeredUsers}</strong>Registered users</div>
    `;
  } catch (error) {
    showMessage(error.message, "error");
  }
}

statsRefreshBtn.addEventListener("click", fetchStats);

// GET /api/admin/users
async function fetchUsers() {
  try {
    const data = await api("/api/admin/users");
    renderUsers(data.users);
  } catch (error) {
    usersTableBody.innerHTML = `
      <tr>
        <td colspan="5" class="empty-state">Could not load users: ${esc(error.message)}</td>
      </tr>
    `;
  }
}

function renderUsers(users) {
  if (users.length === 0) {
    usersTableBody.innerHTML = `
      <tr>
        <td colspan="5" class="empty-state">No users found.</td>
      </tr>
    `;
    return;
  }

  usersTableBody.innerHTML = "";

  users.forEach((person) => {
    const row = document.createElement("tr");
    // Admins and your own account cannot be deleted
    const canDelete = person.role !== "admin" && person.id !== currentUser.id;

    row.innerHTML = `
      <td><strong>${esc(person.name)}</strong></td>
      <td>${esc(person.email)}</td>
      <td><span class="tag">${esc(person.role)}</span></td>
      <td>${esc([person.neighborhood, person.city].filter(Boolean).join(", ") || "-")}</td>
      <td>${canDelete ? '<button class="btn btn-delete btn-delete-user">Delete</button>' : '<span class="muted">-</span>'}</td>
    `;

    if (canDelete) {
      row.querySelector(".btn-delete-user").addEventListener("click", () => deleteUser(person));
    }

    usersTableBody.appendChild(row);
  });
}

// DELETE /api/admin/users/:id (their reports, confirmations and bookmarks are removed too)
async function deleteUser(person) {
  const confirmed = confirm(
    "Delete " + person.name + "? Their reports, confirmations and bookmarks will be deleted too."
  );
  if (!confirmed) return;

  try {
    const data = await api("/api/admin/users/" + person.id, "DELETE");
    showMessage(data.message || "User deleted.");
    fetchUsers();
    fetchStats();
  } catch (error) {
    showMessage(error.message, "error");
  }
}

usersRefreshBtn.addEventListener("click", fetchUsers);

// ------------------------------------------------------------
// Start: show the feed as soon as the page opens
// ------------------------------------------------------------
if (API_BASE_URL.includes("YOUR-BACKEND-NAME")) {
  showMessage("Set API_BASE_URL on the first line of app.js to your Render backend address.", "error");
}

updateNav();
showView("feed");