const STORAGE_KEY = "partnerup_requests_v1";

const BUSINESSES = [
  {
    id: "riverside-bakery",
    name: "Riverside Bakery",
    industry: "Bakery",
    location: "London",
    distance: "2.4 km",
    icon: "🧁",
    about: "Artisan bakery offering baked goods and catering services. We have spare oven capacity for larger orders.",
    resources: ["♨️ Oven Space", "🍳 Kitchen Facilities"]
  },
  {
    id: "maple-cafe",
    name: "Maple Café",
    industry: "Café",
    location: "London",
    distance: "3.1 km",
    icon: "☕",
    about: "Neighbourhood café looking for fresh pastries, morning bakes, and seasonal catering partners.",
    resources: ["☕ Espresso Bar", "🪑 Seating Area"]
  },
  {
    id: "kitchen-hub",
    name: "The Kitchen Hub",
    industry: "Shared Kitchen",
    location: "London",
    distance: "4.0 km",
    icon: "👨‍🍳",
    about: "Commercial prep and shared kitchen space available by the hour for growing food SMEs.",
    resources: ["♨️ Commercial Ovens", "❄️ Cold Storage"]
  },
  {
    id: "fresh-bites",
    name: "Fresh Bites Catering",
    industry: "Catering",
    location: "London",
    distance: "5.2 km",
    icon: "🍴",
    about: "Event and corporate catering team seeking reliable baking and prep support for large bookings.",
    resources: ["🚚 Delivery Vans", "📦 Packaging Stock"]
  }
];

const DEFAULT_REQUESTS = [
  {
    id: "req-101",
    senderBusiness: "Maple Café",
    targetBusinessId: "riverside-bakery",
    targetBusinessName: "Riverside Bakery",
    targetIndustry: "Bakery",
    note: "Looking for weekly morning pastry supply and weekend overflow baking.",
    status: "Waiting",
    createdAt: "Today"
  },
  {
    id: "req-102",
    senderBusiness: "Fresh Bites Catering",
    targetBusinessId: "kitchen-hub",
    targetBusinessName: "The Kitchen Hub",
    targetIndustry: "Shared Kitchen",
    note: "Need cold storage and prep space for Friday corporate events.",
    status: "Approved",
    createdAt: "Yesterday"
  },
  {
    id: "req-103",
    senderBusiness: "Riverside Bakery",
    targetBusinessId: "maple-cafe",
    targetBusinessName: "Maple Café",
    targetIndustry: "Café",
    note: "Offering custom sourdough loaves for your brunch menu.",
    status: "Denied",
    createdAt: "2 days ago"
  }
];

function getRequests() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_REQUESTS));
    return [...DEFAULT_REQUESTS];
  }
  try {
    return JSON.parse(saved);
  } catch {
    return [...DEFAULT_REQUESTS];
  }
}

function saveRequests(requests) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
  updateNavBadge();
}

function updateNavBadge() {
  const badge = document.getElementById("requestsCountBadge");
  if (!badge) return;
  const waiting = getRequests().filter((r) => r.status === "Waiting").length;
  badge.textContent = String(waiting);
}

function sendPartnershipRequest(businessId, senderName = "My Business (PartnerUp SME)", note = "") {
  const biz = BUSINESSES.find((b) => b.id === businessId);
  if (!biz) return null;

  const requests = getRequests();
  const cleanSender = (senderName || "").trim() || "My Business (PartnerUp SME)";
  const cleanNote = (note || "").trim() || `Partnership request sent to ${biz.name}.`;

  const newRequest = {
    id: "req-" + Date.now(),
    senderBusiness: cleanSender,
    targetBusinessId: biz.id,
    targetBusinessName: biz.name,
    targetIndustry: biz.industry,
    note: cleanNote,
    status: "Waiting",
    createdAt: "Just now"
  };

  requests.unshift(newRequest);
  saveRequests(requests);
  return newRequest;
}

function updateRequestStatus(requestId, nextStatus) {
  const requests = getRequests().map((req) =>
    req.id === requestId ? { ...req, status: nextStatus } : req
  );
  saveRequests(requests);
}

function getStatusBadgeClass(status) {
  if (status === "Approved") return "status-badge status-approved";
  if (status === "Denied") return "status-badge status-denied";
  return "status-badge status-waiting";
}

function initDirectoryPage() {
  const listEl = document.getElementById("businessList");
  const detailEl = document.getElementById("businessDetail");
  const searchEl = document.getElementById("searchInput");
  const industryEl = document.getElementById("industryFilter");
  const locationEl = document.getElementById("locationFilter");
  const resetBtn = document.getElementById("resetFilters");
  const countEl = document.getElementById("resultsCount");
  if (!listEl || !detailEl) return;

  let selectedId = BUSINESSES[0].id;

  function getFilteredBusinesses() {
    const query = (searchEl?.value || "").trim().toLowerCase();
    const industry = industryEl?.value || "All";
    const location = locationEl?.value || "All";

    return BUSINESSES.filter((b) => {
      const matchesQuery =
        !query ||
        b.name.toLowerCase().includes(query) ||
        b.industry.toLowerCase().includes(query) ||
        b.about.toLowerCase().includes(query);
      const matchesIndustry = industry === "All" || b.industry === industry;
      const matchesLocation = location === "All" || b.location === location;
      return matchesQuery && matchesIndustry && matchesLocation;
    });
  }

  function renderDetail(biz) {
    if (!biz) {
      detailEl.innerHTML = `<p class="meta-label">No business selected.</p>`;
      return;
    }

    const existingRequests = getRequests().filter((r) => r.targetBusinessId === biz.id);
    const latestReq = existingRequests[0];

    detailEl.innerHTML = `
      <div class="detail-header">
        <div class="icon-box-lg">${biz.icon}</div>
        <div>
          <h2>${biz.name}</h2>
          <p>${biz.industry} &bull; ${biz.location} (${biz.distance})</p>
        </div>
      </div>

      <div class="detail-section">
        <h3>About</h3>
        <p>${biz.about}</p>
      </div>

      <div class="detail-section">
        <h3>Resources Available</h3>
        <div class="resource-tags">
          ${biz.resources.map((tag) => `<span class="resource-tag">${tag}</span>`).join("")}
        </div>
      </div>

      <div class="meta-rows">
        <div class="meta-row">
          <span class="meta-label">📍 Location</span>
          <span class="meta-value">${biz.location} (${biz.distance})</span>
        </div>
        <div class="meta-row">
          <span class="meta-label">🏢 Industry</span>
          <span class="meta-value">${biz.industry}</span>
        </div>
        <div class="meta-row">
          <span class="meta-label">📌 Request Status</span>
          <span class="meta-value">${
            latestReq
              ? `<span class="${getStatusBadgeClass(latestReq.status)}">${latestReq.status}</span>`
              : "Not requested yet"
          }</span>
        </div>
      </div>

      <div class="request-form-box">
        <label for="senderInput" class="field-label">Your Business Name (Who is sending)</label>
        <input id="senderInput" type="text" class="search-input" value="Riverside Bakery" placeholder="e.g. Riverside Bakery">

        <label for="noteInput" class="field-label" style="margin-top: 10px;">Partnership Message</label>
        <input id="noteInput" type="text" class="search-input" placeholder="e.g. Interested in sharing kitchen or supply capacity...">
      </div>

      <div class="action-buttons">
        <button id="sendRequestBtn" class="btn-primary">🤝 Request Partnership</button>
        <button id="saveBtn" class="btn-secondary" type="button">🔖 Save</button>
      </div>
      <p id="requestFeedback" class="feedback-msg"></p>
    `;

    document.getElementById("sendRequestBtn")?.addEventListener("click", () => {
      const senderVal = document.getElementById("senderInput")?.value;
      const noteVal = document.getElementById("noteInput")?.value;
      sendPartnershipRequest(biz.id, senderVal, noteVal);
      renderDetail(biz);
      const feedback = document.getElementById("requestFeedback");
      if (feedback) {
        feedback.textContent = `Request sent to ${biz.name} (Status: Waiting). View it in Requests or My Business.`;
      }
    });

    document.getElementById("saveBtn")?.addEventListener("click", () => {
      const feedback = document.getElementById("requestFeedback");
      if (feedback) {
        feedback.textContent = `${biz.name} saved to your bookmarked partners.`;
      }
    });
  }

  function renderList() {
    const filtered = getFilteredBusinesses();
    if (countEl) {
      countEl.textContent = `${filtered.length} ${filtered.length === 1 ? "business" : "businesses"} found`;
    }

    if (filtered.length > 0 && !filtered.some((b) => b.id === selectedId)) {
      selectedId = filtered[0].id;
    }

    listEl.innerHTML = filtered
      .map(
        (biz) => `
        <div class="business-item ${biz.id === selectedId ? "selected" : ""}" data-id="${biz.id}">
          <div class="business-item-left">
            <div class="icon-box">${biz.icon}</div>
            <div class="business-info">
              <h4>${biz.name}</h4>
              <p>${biz.industry} &bull; ${biz.location} (${biz.distance})</p>
            </div>
          </div>
          <span class="chevron">&rsaquo;</span>
        </div>
      `
      )
      .join("");

    listEl.querySelectorAll(".business-item").forEach((item) => {
      item.addEventListener("click", () => {
        selectedId = item.getAttribute("data-id");
        renderList();
        renderDetail(BUSINESSES.find((b) => b.id === selectedId));
      });
    });

    renderDetail(filtered.find((b) => b.id === selectedId) || null);
  }

  searchEl?.addEventListener("input", renderList);
  industryEl?.addEventListener("change", renderList);
  locationEl?.addEventListener("change", renderList);
  resetBtn?.addEventListener("click", () => {
    if (searchEl) searchEl.value = "";
    if (industryEl) industryEl.value = "All";
    if (locationEl) locationEl.value = "All";
    renderList();
  });

  renderList();
}

function renderRequestsTable(containerId, filterStatus = "All") {
  const container = document.getElementById(containerId);
  if (!container) return;

  const all = getRequests();
  const filtered = filterStatus === "All" ? all : all.filter((r) => r.status === filterStatus);

  if (filtered.length === 0) {
    container.innerHTML = `<p class="meta-label">No partnership requests in this view yet.</p>`;
    return;
  }

  container.innerHTML = filtered
    .map(
      (req) => `
      <div class="request-card">
        <div class="request-card-top">
          <div>
            <h4>From: ${req.senderBusiness} &rarr; To: ${req.targetBusinessName}</h4>
            <p class="request-meta">${req.targetIndustry} &bull; ${req.createdAt}</p>
          </div>
          <span class="${getStatusBadgeClass(req.status)}">${req.status}</span>
        </div>
        <p class="request-note">${req.note}</p>
        <div class="request-actions">
          <button class="btn-sm btn-approve" data-id="${req.id}" data-status="Approved">Approve</button>
          <button class="btn-sm btn-waiting" data-id="${req.id}" data-status="Waiting">Waiting</button>
          <button class="btn-sm btn-deny" data-id="${req.id}" data-status="Denied">Deny</button>
        </div>
      </div>
    `
    )
    .join("");

  container.querySelectorAll("[data-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-id");
      const status = btn.getAttribute("data-status");
      updateRequestStatus(id, status);
      initRequestsPage();
      initBusinessPage();
    });
  });
}

function initRequestsPage() {
  const listEl = document.getElementById("requestsList");
  if (!listEl) return;
  const activeFilter = document.getElementById("statusFilter")?.value || "All";
  renderRequestsTable("requestsList", activeFilter);
}

function initBusinessPage() {
  const bizReqEl = document.getElementById("businessRequestsList");
  if (!bizReqEl) return;

  const requests = getRequests();
  const waitingCount = requests.filter((r) => r.status === "Waiting").length;
  const approvedCount = requests.filter((r) => r.status === "Approved").length;
  const deniedCount = requests.filter((r) => r.status === "Denied").length;

  const summaryEl = document.getElementById("businessStatusSummary");
  if (summaryEl) {
    summaryEl.innerHTML = `
      <span class="status-badge status-waiting">Waiting: ${waitingCount}</span>
      <span class="status-badge status-approved">Approved: ${approvedCount}</span>
      <span class="status-badge status-denied">Denied: ${deniedCount}</span>
    `;
  }

  renderRequestsTable("businessRequestsList", "All");
}

document.addEventListener("DOMContentLoaded", () => {
  updateNavBadge();
  initDirectoryPage();
  initRequestsPage();
  initBusinessPage();

  document.getElementById("statusFilter")?.addEventListener("change", initRequestsPage);
});
