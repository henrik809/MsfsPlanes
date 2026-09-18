const STORAGE_KEY = "msfs-hangar-data-v1";

/** @typedef {{id:string,name:string,manufacturer:string,category:string,engineType:string,source:string,seats:number|null,cruiseKt:number|null,rangeNm:number|null,minRunwayFt:number|null,ifrEquipped:boolean,floatCapable:boolean,owned:boolean,favorite:boolean,notes:string,tags:string[],liveries:{id:string,name:string,installed:boolean}[]}} Aircraft */

function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function migrate(list) {
  // Fills in fields added after some users already had data saved, so older
  // saved hangars don't break when new features (like conditions-matching)
  // are added. Backfills from the matching seed entry (by name) when
  // possible, so existing users get real minRunwayFt/ifrEquipped/tags
  // instead of blank ones — falls back to safe generic defaults for
  // aircraft the user added themselves that aren't in the seed roster.
  const seedByName = new Map(SEED_AIRCRAFT.map((s) => [s.name, s]));
  return list.map((a) => {
    const seed = seedByName.get(a.name);
    return {
      minRunwayFt: seed?.minRunwayFt ?? null,
      ifrEquipped: seed?.ifrEquipped ?? false,
      floatCapable: seed?.floatCapable ?? false,
      tags: seed?.tags ? [...seed.tags] : [],
      ...a,
    };
  });
}

function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      return migrate(JSON.parse(raw));
    } catch (e) {
      console.error("Corrupt hangar data, reseeding.", e);
    }
  }
  const seeded = SEED_AIRCRAFT.map((a) => ({
    id: uid(),
    name: a.name,
    manufacturer: a.manufacturer,
    category: a.category,
    engineType: a.engineType,
    source: a.source,
    seats: null,
    cruiseKt: null,
    rangeNm: null,
    minRunwayFt: a.minRunwayFt ?? null,
    ifrEquipped: a.ifrEquipped ?? false,
    floatCapable: a.floatCapable ?? false,
    owned: false,
    favorite: false,
    notes: "",
    tags: a.tags ? [...a.tags] : [],
    liveries: [],
  }));
  saveData(seeded);
  return seeded;
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

let aircraft = loadData();
let editingId = null; // null = creating new

const state = {
  search: "",
  categories: new Set(),
  sources: new Set(),
  ownedOnly: false,
  favOnly: false,
  sort: "name",
  plannerCategories: new Set(),
  plannerRange: null,
  plannerSeats: null,
  plannerRunway: null,
  plannerIfr: false,
  plannerWater: false,
  plannerUnimproved: false,
  plannerOwnedOnly: false,
};

// ---------- DOM refs ----------
const $ = (sel) => document.querySelector(sel);
const grid = $("#aircraftGrid");
const emptyState = $("#emptyState");
const statsBar = $("#statsBar");
const categoryFilters = $("#categoryFilters");
const sourceFilters = $("#sourceFilters");
const plannerCategoryFilters = $("#plannerCategoryFilters");
const plannerResults = $("#plannerResults");
const plannerEmpty = $("#plannerEmpty");

// ---------- Tabs ----------
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const tab = btn.dataset.tab;
    $("#hangarTab").hidden = tab !== "hangar";
    $("#plannerTab").hidden = tab !== "planner";
    if (tab === "planner") {
      renderPlanner();
      initRouteMap();
    }
  });
});

// ---------- Filter chip builders ----------
function buildChipList(container, items, activeSet, onToggle) {
  container.innerHTML = "";
  items.forEach((item) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip" + (activeSet.has(item) ? " active" : "");
    chip.textContent = item;
    chip.addEventListener("click", () => {
      if (activeSet.has(item)) activeSet.delete(item);
      else activeSet.add(item);
      onToggle();
    });
    container.appendChild(chip);
  });
}

function refreshCategoryChips() {
  buildChipList(categoryFilters, CATEGORIES, state.categories, refreshCategoryChips);
  renderGrid();
}
function refreshSourceChips() {
  buildChipList(sourceFilters, SOURCES, state.sources, refreshSourceChips);
  renderGrid();
}
function refreshPlannerChips() {
  buildChipList(plannerCategoryFilters, CATEGORIES, state.plannerCategories, refreshPlannerChips);
  renderPlanner();
}

// ---------- Populate selects ----------
function populateSelect(sel, values) {
  sel.innerHTML = values.map((v) => `<option value="${v}">${v}</option>`).join("");
}

// ---------- Filtering / sorting ----------
function getFiltered() {
  let list = aircraft.filter((a) => {
    if (state.search) {
      const q = state.search.toLowerCase();
      if (!a.name.toLowerCase().includes(q) && !a.manufacturer.toLowerCase().includes(q)) return false;
    }
    if (state.categories.size && !state.categories.has(a.category)) return false;
    if (state.sources.size && !state.sources.has(a.source)) return false;
    if (state.ownedOnly && !a.owned) return false;
    if (state.favOnly && !a.favorite) return false;
    return true;
  });

  list.sort((a, b) => {
    if (state.sort === "owned") return (b.owned - a.owned) || a.name.localeCompare(b.name);
    if (state.sort === "manufacturer") return a.manufacturer.localeCompare(b.manufacturer) || a.name.localeCompare(b.name);
    if (state.sort === "category") return a.category.localeCompare(b.category) || a.name.localeCompare(b.name);
    return a.name.localeCompare(b.name);
  });

  return list;
}

// ---------- Rendering ----------
function renderStats() {
  const total = aircraft.length;
  const owned = aircraft.filter((a) => a.owned).length;
  const favs = aircraft.filter((a) => a.favorite).length;
  const liveries = aircraft.reduce((sum, a) => sum + a.liveries.filter((l) => l.installed).length, 0);
  statsBar.innerHTML = `
    <span><b>${total}</b> total</span>
    <span><b>${owned}</b> owned</span>
    <span><b>${favs}</b> favorites</span>
    <span><b>${liveries}</b> liveries installed</span>
  `;
}

function makeCard(a, opts = {}) {
  const card = document.createElement("div");
  card.className = "card-item" + (a.owned ? " owned" : "");
  const installedLiveries = a.liveries.filter((l) => l.installed).length;

  card.innerHTML = `
    <div class="card-item-top">
      <div>
        <div class="card-item-name">${escapeHtml(a.name)}</div>
        <div class="card-item-manufacturer">${escapeHtml(a.manufacturer)}</div>
      </div>
      <button class="fav-star ${a.favorite ? "active" : ""}" title="Toggle favorite">★</button>
    </div>
    <div class="badge-row">
      <span class="badge">${escapeHtml(a.category)}</span>
      <span class="badge">${escapeHtml(a.source)}</span>
      <span class="badge ${a.owned ? "owned" : "not-owned"}">${a.owned ? "Owned" : "Not owned"}</span>
    </div>
    <div class="card-item-meta">
      ${a.rangeNm ? `<span>${a.rangeNm} nm range</span>` : ""}
      ${a.seats ? `<span>${a.seats} seats</span>` : ""}
      ${a.minRunwayFt != null ? `<span>${a.minRunwayFt} ft min runway</span>` : ""}
      ${a.ifrEquipped ? `<span>IFR</span>` : ""}
      ${a.floatCapable ? `<span>Floats</span>` : ""}
      ${installedLiveries ? `<span>${installedLiveries} livery${installedLiveries > 1 ? "ies".slice(1) : ""} installed</span>` : ""}
    </div>
    ${opts.reasons ? `<ul class="match-reasons">${opts.reasons.map((r) => `<li class="${r.type}">${escapeHtml(r.text)}</li>`).join("")}</ul>` : ""}
  `;

  card.querySelector(".fav-star").addEventListener("click", (e) => {
    e.stopPropagation();
    a.favorite = !a.favorite;
    saveData(aircraft);
    renderStats();
    if (opts.rerender) opts.rerender();
  });

  card.addEventListener("click", () => openModal(a.id));
  return card;
}

function renderGrid() {
  const list = getFiltered();
  grid.innerHTML = "";
  list.forEach((a) => grid.appendChild(makeCard(a, { rerender: renderGrid })));
  emptyState.hidden = list.length !== 0;
}

// Hard-filters an aircraft against the entered conditions, then scores and
// explains how well it fits. Returns null if it's ruled out (e.g. too short a
// range, no IFR gear when IFR is required). Missing data on the aircraft is
// never treated as a hard fail — it just skips that bonus and adds a note,
// since most fields start blank until the user fills them in.
function matchAircraft(a, cond) {
  if (cond.ownedOnly && !a.owned) return null;
  if (cond.categories.size && !cond.categories.has(a.category)) return null;
  if (cond.needIfr && !a.ifrEquipped) return null;
  if (cond.needWater && !a.floatCapable) return null;
  if (cond.distance != null && a.rangeNm != null && a.rangeNm < cond.distance) return null;
  if (cond.seats != null && a.seats != null && a.seats < cond.seats) return null;
  if (cond.runway != null && a.minRunwayFt != null && a.minRunwayFt > cond.runway) return null;

  let score = 0;
  const reasons = [];

  if (a.owned) {
    score += 2;
    reasons.push({ type: "good", text: "Already in your hangar" });
  } else {
    reasons.push({ type: "note", text: "Not in your hangar yet" });
  }

  if (cond.distance != null) {
    if (a.rangeNm != null) {
      score += 2;
      if (a.rangeNm >= cond.distance * 1.5) score += 1;
      reasons.push({ type: "good", text: `${a.rangeNm} nm range covers the ${cond.distance} nm trip` });
    } else {
      reasons.push({ type: "note", text: "No range entered — verify it can make the trip" });
    }
  }

  if (cond.seats != null) {
    if (a.seats != null) {
      score += 1;
      reasons.push({ type: "good", text: `Seats ${a.seats} (need ${cond.seats})` });
    } else {
      reasons.push({ type: "note", text: "No seat count entered" });
    }
  }

  if (cond.runway != null) {
    if (a.minRunwayFt != null) {
      score += 1;
      if (a.minRunwayFt <= cond.runway * 0.6) score += 1;
      reasons.push({ type: "good", text: `Rated for strips as short as ${a.minRunwayFt} ft` });
    } else {
      reasons.push({ type: "note", text: "No runway requirement entered" });
    }
  }

  if (cond.needIfr) {
    score += 1;
    reasons.push({ type: "good", text: "IFR equipped" });
  }

  if (cond.needWater) {
    score += 1;
    reasons.push({ type: "good", text: "Water/float capable" });
  }

  if (cond.unimproved) {
    const tags = (a.tags || []).map((t) => t.toLowerCase());
    if (tags.some((t) => ["bush", "stol", "tailwheel"].includes(t))) {
      score += 2;
      reasons.push({ type: "good", text: "Tagged for bush/STOL operations" });
    }
  }

  if (a.favorite) {
    score += 1;
    reasons.push({ type: "good", text: "Marked as a favorite" });
  }

  return { score, reasons };
}

function renderPlanner() {
  const cond = {
    distance: state.plannerRange,
    seats: state.plannerSeats,
    runway: state.plannerRunway,
    needIfr: state.plannerIfr,
    needWater: state.plannerWater,
    unimproved: state.plannerUnimproved,
    categories: state.plannerCategories,
    ownedOnly: state.plannerOwnedOnly,
  };

  const matches = aircraft
    .map((a) => {
      const result = matchAircraft(a, cond);
      return result ? { a, ...result } : null;
    })
    .filter(Boolean);

  matches.sort((x, y) => y.score - x.score || x.a.name.localeCompare(y.a.name));

  plannerResults.innerHTML = "";
  matches.forEach(({ a, reasons }) => plannerResults.appendChild(makeCard(a, { rerender: renderPlanner, reasons })));
  plannerEmpty.hidden = matches.length !== 0;
}

// ---------- Route map ----------
// A click-to-plot map (departure/destination pins) that computes the
// great-circle distance and feeds it into the conditions form above. Built on
// Leaflet + free CARTO dark tiles, loaded via CDN in index.html. The map
// can't be created while its tab is hidden (Leaflet needs a sized, visible
// container), so it's initialized lazily the first time the Flight Planner
// tab is opened, and resized on every subsequent visit in case the layout
// shifted while it was hidden.
let routeMap = null;
let departureMarker = null;
let destinationMarker = null;
let routeLine = null;
const routeState = { departure: null, destination: null, mode: "departure" };

const EARTH_RADIUS_NM = 3440.065;

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

function greatCircleDistanceNm(a, b) {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_NM * Math.asin(Math.min(1, Math.sqrt(h)));
}

function initialBearingDeg(a, b) {
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const dLng = toRad(b.lng - a.lng);
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  return (((Math.atan2(y, x) * 180) / Math.PI) + 360) % 360;
}

function formatLatLng(p) {
  return `${p.lat.toFixed(2)}°, ${p.lng.toFixed(2)}°`;
}

function initRouteMap() {
  if (routeMap) {
    routeMap.invalidateSize();
    return;
  }
  if (typeof L === "undefined") {
    $("#routeInfoText").textContent = "Map library failed to load (needs an internet connection).";
    return;
  }

  routeMap = L.map("routeMap", { worldCopyJump: true }).setView([30, 0], 2);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    subdomains: "abc",
    maxZoom: 19,
    className: "dark-tiles",
  }).addTo(routeMap);

  routeMap.on("click", (e) => {
    if (routeState.mode === "departure") {
      setRoutePoint("departure", e.latlng);
      setRouteMode("destination");
    } else {
      setRoutePoint("destination", e.latlng);
    }
  });
}

function setRouteMode(mode) {
  routeState.mode = mode;
  $("#setDepartureBtn").classList.toggle("active", mode === "departure");
  $("#setDestinationBtn").classList.toggle("active", mode === "destination");
}

function setRoutePoint(which, latlng) {
  routeState[which] = latlng;
  const emoji = which === "departure" ? "📍" : "🏁";
  const icon = L.divIcon({
    html: `<div class="route-pin">${emoji}</div>`,
    className: "route-pin-wrap",
    iconSize: [28, 28],
    iconAnchor: [14, 26],
  });
  const marker = L.marker(latlng, {
    title: which === "departure" ? "Departure" : "Destination",
    icon,
  }).addTo(routeMap);

  if (which === "departure") {
    if (departureMarker) routeMap.removeLayer(departureMarker);
    departureMarker = marker;
  } else {
    if (destinationMarker) routeMap.removeLayer(destinationMarker);
    destinationMarker = marker;
  }

  updateRouteLine();
}

function updateRouteLine() {
  const { departure, destination } = routeState;
  if (routeLine) {
    routeMap.removeLayer(routeLine);
    routeLine = null;
  }

  if (departure && destination) {
    routeLine = L.polyline([departure, destination], { color: "#4da3ff", weight: 2, dashArray: "6 6" }).addTo(routeMap);
    routeMap.fitBounds(routeLine.getBounds(), { padding: [40, 40] });

    const distance = greatCircleDistanceNm(departure, destination);
    const bearing = initialBearingDeg(departure, destination);
    $("#routeInfoText").innerHTML = `<b>${Math.round(distance)} nm</b> great-circle · initial course ${Math.round(bearing)}° · ${formatLatLng(departure)} → ${formatLatLng(destination)}`;
    $("#useDistanceBtn").hidden = false;
    $("#useDistanceBtn").dataset.distance = String(Math.round(distance));
  } else if (departure) {
    $("#routeInfoText").textContent = `Departure set at ${formatLatLng(departure)} — click again to set a destination.`;
    $("#useDistanceBtn").hidden = true;
  } else {
    $("#routeInfoText").textContent = "No route plotted yet — click the map to set a departure point.";
    $("#useDistanceBtn").hidden = true;
  }
}

function clearRoute() {
  if (departureMarker) routeMap.removeLayer(departureMarker);
  if (destinationMarker) routeMap.removeLayer(destinationMarker);
  if (routeLine) routeMap.removeLayer(routeLine);
  departureMarker = destinationMarker = routeLine = null;
  routeState.departure = null;
  routeState.destination = null;
  setRouteMode("departure");
  updateRouteLine();
}

$("#setDepartureBtn").addEventListener("click", () => setRouteMode("departure"));
$("#setDestinationBtn").addEventListener("click", () => setRouteMode("destination"));
$("#clearRouteBtn").addEventListener("click", clearRoute);
$("#useDistanceBtn").addEventListener("click", (e) => {
  const distance = Number(e.target.dataset.distance);
  state.plannerRange = distance;
  $("#plannerRange").value = distance;
  renderPlanner();
});

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

// ---------- Modal ----------
const modalOverlay = $("#modalOverlay");
let editingLiveries = [];
let editingTags = [];

function openModal(id) {
  editingId = id;
  const a = id ? aircraft.find((x) => x.id === id) : null;

  $("#modalTitle").textContent = a ? "Edit Aircraft" : "Add Aircraft";
  $("#f_name").value = a?.name ?? "";
  $("#f_manufacturer").value = a?.manufacturer ?? "";
  $("#f_category").value = a?.category ?? CATEGORIES[0];
  $("#f_engineType").value = a?.engineType ?? "";
  $("#f_source").value = a?.source ?? SOURCES[0];
  $("#f_seats").value = a?.seats ?? "";
  $("#f_cruiseKt").value = a?.cruiseKt ?? "";
  $("#f_rangeNm").value = a?.rangeNm ?? "";
  $("#f_minRunwayFt").value = a?.minRunwayFt ?? "";
  $("#f_owned").checked = a?.owned ?? false;
  $("#f_favorite").checked = a?.favorite ?? false;
  $("#f_ifrEquipped").checked = a?.ifrEquipped ?? false;
  $("#f_floatCapable").checked = a?.floatCapable ?? false;
  $("#f_notes").value = a?.notes ?? "";

  editingLiveries = a ? a.liveries.map((l) => ({ ...l })) : [];
  renderLiveryList();

  editingTags = a ? [...a.tags] : [];
  renderTagList();

  $("#deleteAircraftBtn").hidden = !a;
  modalOverlay.hidden = false;
}

function closeModal() {
  modalOverlay.hidden = true;
  editingId = null;
  editingLiveries = [];
  editingTags = [];
}

function renderTagList() {
  const container = $("#tagList");
  container.innerHTML = "";
  editingTags.forEach((tag) => {
    const pill = document.createElement("span");
    pill.className = "tag-pill";
    pill.innerHTML = `${escapeHtml(tag)} <button type="button" title="Remove tag">✕</button>`;
    pill.querySelector("button").addEventListener("click", () => {
      editingTags = editingTags.filter((t) => t !== tag);
      renderTagList();
    });
    container.appendChild(pill);
  });
}

function addTag(rawName) {
  const name = rawName.trim();
  if (!name || editingTags.some((t) => t.toLowerCase() === name.toLowerCase())) return;
  editingTags.push(name);
  renderTagList();
}

$("#suggestedTags").innerHTML = SUGGESTED_TAGS.map((t) => `<button type="button" class="chip">${escapeHtml(t)}</button>`).join("");
$("#suggestedTags").addEventListener("click", (e) => {
  if (e.target.matches(".chip")) addTag(e.target.textContent);
});

$("#addTagBtn").addEventListener("click", () => {
  const input = $("#newTagName");
  addTag(input.value);
  input.value = "";
});
$("#newTagName").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    $("#addTagBtn").click();
  }
});

function renderLiveryList() {
  const container = $("#liveryList");
  container.innerHTML = "";
  if (!editingLiveries.length) {
    const p = document.createElement("p");
    p.className = "livery-empty";
    p.textContent = "No liveries added yet.";
    container.appendChild(p);
    return;
  }
  editingLiveries.forEach((l) => {
    const row = document.createElement("div");
    row.className = "livery-row";
    row.innerHTML = `
      <input type="text" value="${escapeHtml(l.name)}" data-id="${l.id}" class="livery-name-input" />
      <label class="switch-row">
        <input type="checkbox" ${l.installed ? "checked" : ""} class="livery-installed-cb" />
        <span>Installed</span>
      </label>
      <button class="livery-remove" title="Remove livery">✕</button>
    `;
    row.querySelector(".livery-name-input").addEventListener("input", (e) => {
      l.name = e.target.value;
    });
    row.querySelector(".livery-installed-cb").addEventListener("change", (e) => {
      l.installed = e.target.checked;
    });
    row.querySelector(".livery-remove").addEventListener("click", () => {
      editingLiveries = editingLiveries.filter((x) => x.id !== l.id);
      renderLiveryList();
    });
    container.appendChild(row);
  });
}

$("#addLiveryBtn").addEventListener("click", () => {
  const input = $("#newLiveryName");
  const name = input.value.trim();
  if (!name) return;
  editingLiveries.push({ id: uid(), name, installed: true });
  input.value = "";
  renderLiveryList();
});
$("#newLiveryName").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    $("#addLiveryBtn").click();
  }
});

$("#saveBtn").addEventListener("click", () => {
  const name = $("#f_name").value.trim();
  if (!name) {
    $("#f_name").focus();
    return;
  }
  const payload = {
    name,
    manufacturer: $("#f_manufacturer").value.trim(),
    category: $("#f_category").value,
    engineType: $("#f_engineType").value.trim(),
    source: $("#f_source").value,
    seats: $("#f_seats").value ? Number($("#f_seats").value) : null,
    cruiseKt: $("#f_cruiseKt").value ? Number($("#f_cruiseKt").value) : null,
    rangeNm: $("#f_rangeNm").value ? Number($("#f_rangeNm").value) : null,
    minRunwayFt: $("#f_minRunwayFt").value ? Number($("#f_minRunwayFt").value) : null,
    owned: $("#f_owned").checked,
    favorite: $("#f_favorite").checked,
    ifrEquipped: $("#f_ifrEquipped").checked,
    floatCapable: $("#f_floatCapable").checked,
    notes: $("#f_notes").value,
    tags: editingTags,
    liveries: editingLiveries,
  };

  if (editingId) {
    const idx = aircraft.findIndex((x) => x.id === editingId);
    aircraft[idx] = { ...aircraft[idx], ...payload };
  } else {
    aircraft.push({ id: uid(), ...payload });
  }
  saveData(aircraft);
  closeModal();
  renderStats();
  renderGrid();
});

$("#deleteAircraftBtn").addEventListener("click", () => {
  if (!editingId) return;
  if (!confirm("Delete this aircraft from your hangar? This cannot be undone.")) return;
  aircraft = aircraft.filter((x) => x.id !== editingId);
  saveData(aircraft);
  closeModal();
  renderStats();
  renderGrid();
});

$("#cancelBtn").addEventListener("click", closeModal);
$("#modalCloseBtn").addEventListener("click", closeModal);
modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modalOverlay.hidden) closeModal();
});

$("#addAircraftBtn").addEventListener("click", () => openModal(null));

// ---------- Filters wiring ----------
$("#searchInput").addEventListener("input", (e) => {
  state.search = e.target.value;
  renderGrid();
});
$("#ownedOnly").addEventListener("change", (e) => {
  state.ownedOnly = e.target.checked;
  renderGrid();
});
$("#favOnly").addEventListener("change", (e) => {
  state.favOnly = e.target.checked;
  renderGrid();
});
$("#sortSelect").addEventListener("change", (e) => {
  state.sort = e.target.value;
  renderGrid();
});
$("#resetFiltersBtn").addEventListener("click", () => {
  state.search = "";
  state.categories.clear();
  state.sources.clear();
  state.ownedOnly = false;
  state.favOnly = false;
  state.sort = "name";
  $("#searchInput").value = "";
  $("#ownedOnly").checked = false;
  $("#favOnly").checked = false;
  $("#sortSelect").value = "name";
  refreshCategoryChips();
  refreshSourceChips();
});

$("#plannerRange").addEventListener("input", (e) => {
  state.plannerRange = e.target.value ? Number(e.target.value) : null;
  renderPlanner();
});
$("#plannerSeats").addEventListener("input", (e) => {
  state.plannerSeats = e.target.value ? Number(e.target.value) : null;
  renderPlanner();
});
$("#plannerRunway").addEventListener("input", (e) => {
  state.plannerRunway = e.target.value ? Number(e.target.value) : null;
  renderPlanner();
});
$("#plannerIfr").addEventListener("change", (e) => {
  state.plannerIfr = e.target.checked;
  renderPlanner();
});
$("#plannerWater").addEventListener("change", (e) => {
  state.plannerWater = e.target.checked;
  renderPlanner();
});
$("#plannerUnimproved").addEventListener("change", (e) => {
  state.plannerUnimproved = e.target.checked;
  renderPlanner();
});
$("#plannerOwnedOnly").addEventListener("change", (e) => {
  state.plannerOwnedOnly = e.target.checked;
  renderPlanner();
});
$("#plannerResetBtn").addEventListener("click", () => {
  state.plannerCategories.clear();
  state.plannerRange = null;
  state.plannerSeats = null;
  state.plannerRunway = null;
  state.plannerIfr = false;
  state.plannerWater = false;
  state.plannerUnimproved = false;
  state.plannerOwnedOnly = false;
  $("#plannerRange").value = "";
  $("#plannerSeats").value = "";
  $("#plannerRunway").value = "";
  $("#plannerIfr").checked = false;
  $("#plannerWater").checked = false;
  $("#plannerUnimproved").checked = false;
  $("#plannerOwnedOnly").checked = false;
  refreshPlannerChips();
});

// ---------- Export / Import ----------
$("#exportBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(aircraft, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `msfs-hangar-export-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
});

$("#importInput").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (!Array.isArray(parsed)) throw new Error("Expected an array");
      if (!confirm(`Import ${parsed.length} aircraft? This will replace your current hangar data.`)) return;
      aircraft = parsed;
      saveData(aircraft);
      renderStats();
      renderGrid();
      renderPlanner();
    } catch (err) {
      alert("Could not import file: " + err.message);
    }
  };
  reader.readAsText(file);
  e.target.value = "";
});

// ---------- Init ----------
populateSelect($("#f_category"), CATEGORIES);
populateSelect($("#f_source"), SOURCES);
refreshCategoryChips();
refreshSourceChips();
refreshPlannerChips();
renderStats();
renderGrid();
