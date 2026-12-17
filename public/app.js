const STORAGE_HOME_KEY = 'skywatch_home_v1';
const STORAGE_PREFS_KEY = 'skywatch_prefs_v1';
const STORAGE_TRIPS_KEY = 'skywatch_trips_v1';

const state = {
  activePage: 'overhead', // 'overhead' | 'track'
  location: null, // { lat, lon, label, mode: 'home' | 'gps' }
  savedHome: null, // { lat, lon, label }
  radiusKm: 30,
  unit: 'km', // 'km' | 'mi'
  viewMode: 'radar', // 'radar' | 'map'
  planes: [],
  selectedHex: null,
  liveMode: false,
  liveTimer: null,
  sweepAngle: 0,
  radarPoints: [],
  map: null,
  mapHomeMarker: null,
  mapRadiusCircle: null,
  mapPlaneLayer: null,
  mapRouteLine: null,
  lastMapBoundsKey: null,
  // Track My Flight state
  trackedFlight: null,
  trackMap: null,
  trackMapLayer: null,
  savedTrips: [],
};

// DOM elements
const els = {
  unitToggle: document.getElementById('unitToggle'),
  locationBtn: document.getElementById('locationBtn'),
  locDot: document.getElementById('locDot'),
  locationLabel: document.getElementById('locationLabel'),
  scanBtn: document.getElementById('scanBtn'),
  scanBtnText: document.getElementById('scanBtnText'),
  liveToggleBtn: document.getElementById('liveToggleBtn'),
  radiusPills: document.getElementById('radiusPills'),
  statusText: document.getElementById('statusText'),
  lastUpdated: document.getElementById('lastUpdated'),
  planeCountBadge: document.getElementById('planeCountBadge'),
  radarViewBtn: document.getElementById('radarViewBtn'),
  mapViewBtn: document.getElementById('mapViewBtn'),
  radarWrap: document.getElementById('radarWrap'),
  mapWrap: document.getElementById('mapWrap'),
  viewHint: document.getElementById('viewHint'),
  radarCanvas: document.getElementById('radarCanvas'),
  emptyState: document.getElementById('emptyState'),
  flightDetail: document.getElementById('flightDetail'),
  closestBadge: document.getElementById('closestBadge'),
  flightCallsign: document.getElementById('flightCallsign'),
  flightIata: document.getElementById('flightIata'),
  flightReg: document.getElementById('flightReg'),
  flightAirline: document.getElementById('flightAirline'),
  flightPhoto: document.getElementById('flightPhoto'),
  fr24Link: document.getElementById('fr24Link'),
  originCode: document.getElementById('originCode'),
  originCity: document.getElementById('originCity'),
  destCode: document.getElementById('destCode'),
  destCity: document.getElementById('destCity'),
  routeProgress: document.getElementById('routeProgress'),
  progressFill: document.getElementById('progressFill'),
  progressPlane: document.getElementById('progressPlane'),
  progressPct: document.getElementById('progressPct'),
  progressRem: document.getElementById('progressRem'),
  guideDir: document.getElementById('guideDir'),
  guideElev: document.getElementById('guideElev'),
  metricAlt: document.getElementById('metricAlt'),
  metricVRate: document.getElementById('metricVRate'),
  metricSpeed: document.getElementById('metricSpeed'),
  metricSpeedAlt: document.getElementById('metricSpeedAlt'),
  metricDist: document.getElementById('metricDist'),
  metricBearing: document.getElementById('metricBearing'),
  metricModel: document.getElementById('metricModel'),
  metricHeading: document.getElementById('metricHeading'),
  planeList: document.getElementById('planeList'),
  sourceLabel: document.getElementById('sourceLabel'),
  // Modal
  locationModal: document.getElementById('locationModal'),
  closeModalBtn: document.getElementById('closeModalBtn'),
  useGpsBtn: document.getElementById('useGpsBtn'),
  useSavedHomeBtn: document.getElementById('useSavedHomeBtn'),
  savedHomePreview: document.getElementById('savedHomePreview'),
  searchPlaceForm: document.getElementById('searchPlaceForm'),
  placeInput: document.getElementById('placeInput'),
  searchResults: document.getElementById('searchResults'),
  latInput: document.getElementById('latInput'),
  lonInput: document.getElementById('lonInput'),
  saveHomeBtn: document.getElementById('saveHomeBtn'),
  modalError: document.getElementById('modalError'),
  // Navigation & Track My Flight
  navOverheadBtn: document.getElementById('navOverheadBtn'),
  navTrackBtn: document.getElementById('navTrackBtn'),
  overheadPage: document.getElementById('overheadPage'),
  trackPage: document.getElementById('trackPage'),
  trackForm: document.getElementById('trackForm'),
  trackInput: document.getElementById('trackInput'),
  trackSubmitBtn: document.getElementById('trackSubmitBtn'),
  trackStatus: document.getElementById('trackStatus'),
  trackResultSection: document.getElementById('trackResultSection'),
  trackLiveBadge: document.getElementById('trackLiveBadge'),
  trackMapHint: document.getElementById('trackMapHint'),
  trackStatusEyebrow: document.getElementById('trackStatusEyebrow'),
  trackCallsign: document.getElementById('trackCallsign'),
  trackIcaoChip: document.getElementById('trackIcaoChip'),
  trackRegChip: document.getElementById('trackRegChip'),
  trackAirline: document.getElementById('trackAirline'),
  trackPhoto: document.getElementById('trackPhoto'),
  trackOriginCode: document.getElementById('trackOriginCode'),
  trackOriginCity: document.getElementById('trackOriginCity'),
  trackDestCode: document.getElementById('trackDestCode'),
  trackDestCity: document.getElementById('trackDestCity'),
  trackRouteProgress: document.getElementById('trackRouteProgress'),
  trackProgressFill: document.getElementById('trackProgressFill'),
  trackProgressPlane: document.getElementById('trackProgressPlane'),
  trackProgressPct: document.getElementById('trackProgressPct'),
  trackProgressRem: document.getElementById('trackProgressRem'),
  trackModel: document.getElementById('trackModel'),
  trackRegSub: document.getElementById('trackRegSub'),
  trackAlt: document.getElementById('trackAlt'),
  trackVRate: document.getElementById('trackVRate'),
  trackSpeed: document.getElementById('trackSpeed'),
  trackSpeedAlt: document.getElementById('trackSpeedAlt'),
  trackHeading: document.getElementById('trackHeading'),
  trackSquawk: document.getElementById('trackSquawk'),
  trackTailHistoryLink: document.getElementById('trackTailHistoryLink'),
  trackFr24FlightLink: document.getElementById('trackFr24FlightLink'),
  quickSaveTripBtn: document.getElementById('quickSaveTripBtn'),
  saveTripForm: document.getElementById('saveTripForm'),
  tripFlightInput: document.getElementById('tripFlightInput'),
  tripPnrInput: document.getElementById('tripPnrInput'),
  tripNoteInput: document.getElementById('tripNoteInput'),
  savedTripsList: document.getElementById('savedTripsList'),
};

function loadSavedState() {
  try {
    const prefs = JSON.parse(localStorage.getItem(STORAGE_PREFS_KEY) || '{}');
    if (prefs.radiusKm) state.radiusKm = Number(prefs.radiusKm);
    if (prefs.unit === 'mi' || prefs.unit === 'km') state.unit = prefs.unit;
    if (prefs.viewMode === 'map' || prefs.viewMode === 'radar') {
      state.viewMode = prefs.viewMode;
    }
  } catch {}

  try {
    const home = JSON.parse(localStorage.getItem(STORAGE_HOME_KEY) || 'null');
    if (home && Number.isFinite(home.lat) && Number.isFinite(home.lon)) {
      state.savedHome = home;
      state.location = { ...home, mode: 'home' };
    }
  } catch {}

  try {
    const trips = JSON.parse(localStorage.getItem(STORAGE_TRIPS_KEY) || '[]');
    if (Array.isArray(trips)) state.savedTrips = trips;
  } catch {}
}

function saveTrips() {
  try {
    localStorage.setItem(STORAGE_TRIPS_KEY, JSON.stringify(state.savedTrips));
  } catch {}
}

function savePrefs() {
  try {
    localStorage.setItem(
      STORAGE_PREFS_KEY,
      JSON.stringify({
        radiusKm: state.radiusKm,
        unit: state.unit,
        viewMode: state.viewMode,
      })
    );
  } catch {}
}

function saveHome(home) {
  state.savedHome = home;
  try {
    localStorage.setItem(STORAGE_HOME_KEY, JSON.stringify(home));
  } catch {}
}

function formatDistance(plane) {
  if (state.unit === 'mi') return `${plane.distanceMi.toFixed(1)} mi`;
  return `${plane.distanceKm.toFixed(1)} km`;
}

function formatRadiusLabel(km) {
  if (state.unit === 'mi') return `${Math.round(km * 0.621371)} mi`;
  return `${km} km`;
}

function updateRadiusPillsUI() {
  const buttons = els.radiusPills.querySelectorAll('.radius-pill');
  buttons.forEach((btn) => {
    const km = Number(btn.dataset.km);
    btn.textContent = formatRadiusLabel(km);
    btn.classList.toggle('active', km === state.radiusKm);
  });
  els.unitToggle.textContent = state.unit;
}

function updateLocationUI() {
  if (state.location) {
    els.locDot.classList.add('ready');
    const prefix = state.location.mode === 'gps' ? 'GPS' : '🏠';
    els.locationLabel.textContent = `${prefix} ${state.location.label}`;
  } else {
    els.locDot.classList.remove('ready');
    els.locationLabel.textContent = 'Set Location';
  }

  if (state.savedHome) {
    els.useSavedHomeBtn.classList.remove('hidden');
    els.savedHomePreview.textContent = state.savedHome.label;
  } else {
    els.useSavedHomeBtn.classList.add('hidden');
  }
}

function showModalError(msg) {
  if (!msg) {
    els.modalError.classList.add('hidden');
    els.modalError.textContent = '';
  } else {
    els.modalError.classList.remove('hidden');
    els.modalError.textContent = msg;
  }
}

function openLocationModal() {
  showModalError('');
  if (state.location) {
    els.latInput.value = state.location.lat.toFixed(5);
    els.lonInput.value = state.location.lon.toFixed(5);
  }
  updateLocationUI();
  els.locationModal.classList.remove('hidden');
}

function closeLocationModal() {
  els.locationModal.classList.add('hidden');
}

function requestGpsLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      return reject(new Error('GPS is not supported in this browser.'));
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          label: `${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)}`,
          mode: 'gps',
        });
      },
      (err) => {
        const msg =
          err.code === 1
            ? 'GPS permission denied. You can search your city or enter coordinates instead.'
            : 'Unable to get GPS fix. Note: mobile browsers require HTTPS for GPS.';
        reject(new Error(msg));
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
    );
  });
}

async function scanSky() {
  if (!state.location) {
    // Try GPS automatically once; if unavailable, open Location modal
    els.statusText.textContent = 'Detecting your GPS location...';
    try {
      state.location = await requestGpsLocation();
      updateLocationUI();
    } catch (err) {
      els.statusText.textContent = 'Set your Home location to start scanning.';
      openLocationModal();
      showModalError(err.message);
      return;
    }
  }

  els.scanBtn.classList.add('loading');
  els.scanBtnText.textContent = 'Scanning Sky...';
  els.statusText.textContent = `Scanning within ${formatRadiusLabel(state.radiusKm)}...`;

  try {
    const { lat, lon } = state.location;
    const url = `/api/overhead?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(
      lon
    )}&radiusKm=${encodeURIComponent(state.radiusKm)}`;
    const res = await fetch(url);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Flight scan failed');

    state.planes = Array.isArray(data.planes) ? data.planes : [];

    // Keep previously selected plane if still in range, otherwise pick closest
    if (
      !state.selectedHex ||
      !state.planes.some((p) => p.hex === state.selectedHex)
    ) {
      state.selectedHex = state.planes[0]?.hex || null;
    }

    const nowStr = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    els.lastUpdated.textContent = `Updated ${nowStr}`;
    els.sourceLabel.textContent = data.source ? `Feed: ${data.source}` : '';
    els.planeCountBadge.textContent = `${state.planes.length} ${
      state.planes.length === 1 ? 'plane' : 'planes'
    }`;

    if (state.planes.length === 0) {
      els.statusText.textContent = `Clear skies within ${formatRadiusLabel(
        state.radiusKm
      )}. Try increasing the radius!`;
    } else {
      const closest = state.planes[0];
      els.statusText.textContent = `Closest: ${closest.callsign} (${formatDistance(
        closest
      )} ${closest.compass})`;
    }

    renderSelectedPlane();
    renderPlaneList();
    updateMapView();
  } catch (err) {
    els.statusText.textContent = `Scan error: ${err.message}`;
  } finally {
    els.scanBtn.classList.remove('loading');
    els.scanBtnText.textContent = "What's Overhead?";
  }
}

function formatEta(minutes) {
  if (!Number.isFinite(minutes) || minutes <= 0) return '';
  if (minutes < 60) return `~${minutes}m left`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `~${h}h ${m}m left` : `~${h}h left`;
}

function renderSelectedPlane() {
  const plane = state.planes.find((p) => p.hex === state.selectedHex) || state.planes[0];
  if (!plane) {
    els.emptyState.classList.remove('hidden');
    els.flightDetail.classList.add('hidden');
    return;
  }

  els.emptyState.classList.add('hidden');
  els.flightDetail.classList.remove('hidden');

  const isClosest = state.planes[0]?.hex === plane.hex;
  els.closestBadge.textContent = isClosest ? 'CLOSEST OVERHEAD' : 'SELECTED AIRCRAFT';
  els.flightCallsign.textContent = plane.iataFlight || plane.callsign;
  if (plane.iataFlight && plane.iataFlight !== plane.callsign) {
    els.flightIata.textContent = plane.callsign;
    els.flightIata.classList.remove('hidden');
  } else {
    els.flightIata.classList.add('hidden');
  }
  els.flightReg.textContent = plane.registration || plane.aircraftCode || '';
  els.flightReg.classList.toggle('hidden', !els.flightReg.textContent);
  els.flightAirline.textContent = plane.airline || 'Private / Unlisted Operator';
  if (plane.photoUrl) {
    els.flightPhoto.src = plane.photoUrl;
    els.flightPhoto.classList.remove('hidden');
  } else {
    els.flightPhoto.classList.add('hidden');
  }
  els.fr24Link.href = plane.fr24Url;

  if (plane.route) {
    els.originCode.textContent = plane.route.origin.iata || '---';
    els.originCity.textContent =
      plane.route.origin.city || plane.route.origin.name || 'Origin Airport';
    els.destCode.textContent = plane.route.destination.iata || '---';
    els.destCity.textContent =
      plane.route.destination.city || plane.route.destination.name || 'Destination';

    const prog = plane.route.progress;
    if (prog && Number.isFinite(prog.pct)) {
      els.routeProgress.classList.remove('hidden');
      els.progressFill.style.width = `${prog.pct}%`;
      els.progressPlane.style.left = `${prog.pct}%`;
      els.progressPct.textContent = `${prog.pct}% complete`;
      const remDist =
        state.unit === 'mi'
          ? `${prog.remainingMi.toLocaleString()} mi to ${plane.route.destination.iata}`
          : `${prog.remainingKm.toLocaleString()} km to ${plane.route.destination.iata}`;
      const eta = formatEta(prog.etaMinutes);
      els.progressRem.textContent = eta ? `${remDist} · ${eta}` : remDist;
    } else {
      els.routeProgress.classList.add('hidden');
    }
  } else {
    els.originCode.textContent = '---';
    els.originCity.textContent = 'Route not published';
    els.destCode.textContent = '---';
    els.destCity.textContent = 'Tap FR24 ↗ for details';
    els.routeProgress.classList.add('hidden');
  }

  els.guideDir.textContent = `${plane.compass} (${plane.bearing}°)`;
  if (plane.onGround) {
    els.guideElev.textContent = `${formatDistance(plane)} away · On ground`;
  } else {
    els.guideElev.textContent = `${formatDistance(plane)} away · Look ${plane.elevationDeg}° up`;
  }

  if (plane.onGround) {
    els.metricAlt.textContent = 'On Ground';
    els.metricVRate.textContent = 'Taxiing / Parked';
  } else if (plane.altitudeFt !== null) {
    els.metricAlt.textContent = `${plane.altitudeFt.toLocaleString()} ft`;
    const trendIcon =
      plane.verticalStatus === 'climbing'
        ? '↗ Climbing'
        : plane.verticalStatus === 'descending'
        ? '↘ Descending'
        : '→ Cruising';
    els.metricVRate.textContent = `${trendIcon} (${plane.altitudeM.toLocaleString()} m)`;
  } else {
    els.metricAlt.textContent = '—';
    els.metricVRate.textContent = '';
  }

  if (plane.speedKt !== null) {
    const mph = Math.round(plane.speedKt * 1.15078);
    els.metricSpeed.textContent =
      state.unit === 'mi' ? `${mph} mph` : `${plane.speedKmh} km/h`;
    els.metricSpeedAlt.textContent = `${plane.speedKt} kt`;
  } else {
    els.metricSpeed.textContent = '—';
    els.metricSpeedAlt.textContent = '';
  }

  els.metricDist.textContent = formatDistance(plane);
  els.metricBearing.textContent = `${plane.compass} · ${plane.bearing}°`;
  els.metricModel.textContent = plane.aircraftModel;
  els.metricHeading.textContent =
    plane.track !== null ? `Heading ${plane.track}°` : 'Heading —';
}

function renderPlaneList() {
  if (state.planes.length === 0) {
    els.planeList.innerHTML =
      '<div class="list-placeholder">No aircraft detected in this radius.</div>';
    return;
  }

  els.planeList.innerHTML = '';
  for (const plane of state.planes) {
    const row = document.createElement('div');
    row.className = `plane-row${plane.hex === state.selectedHex ? ' selected' : ''}`;
    const routeTag = plane.route
      ? `<span class="route-pill">${plane.route.origin.iata} → ${plane.route.destination.iata}</span>`
      : '';
    const altText = plane.onGround
      ? 'Ground'
      : plane.altitudeFt !== null
      ? `${plane.altitudeFt.toLocaleString()} ft`
      : '—';

    row.innerHTML = `
      <div>
        <div class="plane-row-title">
          <span>${plane.callsign}</span>
          ${routeTag}
        </div>
        <div class="plane-row-sub">
          ${plane.airline ? plane.airline + ' · ' : ''}${plane.aircraftModel}
        </div>
      </div>
      <div class="plane-row-right">
        <div class="plane-row-dist">${formatDistance(plane)} ${plane.compass}</div>
        <div class="plane-row-alt">${altText}</div>
      </div>
    `;

    row.addEventListener('click', () => {
      state.selectedHex = plane.hex;
      renderSelectedPlane();
      renderPlaneList();
      updateMapView();
    });

    els.planeList.appendChild(row);
  }
}

/* ==================== LIVE MINI-RADAR CANVAS ==================== */
function drawRadar() {
  const canvas = els.radarCanvas;
  const ctx = canvas.getContext('2d');
  const size = canvas.width;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.44;

  ctx.clearRect(0, 0, size, size);

  // Background glow
  const bgGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, maxR);
  bgGrad.addColorStop(0, '#0f2544');
  bgGrad.addColorStop(1, '#050a14');
  ctx.fillStyle = bgGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, maxR, 0, Math.PI * 2);
  ctx.fill();

  // Concentric range rings
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
  ctx.lineWidth = 1;
  for (const frac of [0.33, 0.66, 1]) {
    ctx.beginPath();
    ctx.arc(cx, cy, maxR * frac, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Crosshairs
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.beginPath();
  ctx.moveTo(cx - maxR, cy);
  ctx.lineTo(cx + maxR, cy);
  ctx.moveTo(cx, cy - maxR);
  ctx.lineTo(cx, cy + maxR);
  ctx.stroke();

  // Animated sweep wedge
  state.sweepAngle = (state.sweepAngle + 0.018) % (Math.PI * 2);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(state.sweepAngle);
  const sweepGrad = ctx.createLinearGradient(0, 0, maxR, 0);
  sweepGrad.addColorStop(0, 'rgba(56, 189, 248, 0.26)');
  sweepGrad.addColorStop(1, 'rgba(56, 189, 248, 0.02)');
  ctx.fillStyle = sweepGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, maxR, -0.45, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Cardinal labels
  ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('N', cx, cy - maxR - 11);
  ctx.fillText('S', cx, cy + maxR + 11);
  ctx.fillText('E', cx + maxR + 11, cy);
  ctx.fillText('W', cx - maxR - 11, cy);

  // Outer radius label
  ctx.fillStyle = 'rgba(125, 211, 252, 0.65)';
  ctx.font = '10px system-ui, sans-serif';
  ctx.fillText(formatRadiusLabel(state.radiusKm), cx + 28, cy - maxR + 14);

  // Center Home dot
  ctx.fillStyle = '#34d399';
  ctx.beginPath();
  ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Plot aircraft
  state.radarPoints = [];
  for (const plane of state.planes) {
    const ratio = Math.min(0.96, plane.distanceKm / state.radiusKm);
    const rad = ((plane.bearing - 90) * Math.PI) / 180;
    const x = cx + Math.cos(rad) * (ratio * maxR);
    const y = cy + Math.sin(rad) * (ratio * maxR);
    const isSelected = plane.hex === state.selectedHex;

    state.radarPoints.push({ x, y, hex: plane.hex });

    if (isSelected) {
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 13, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Draw directional aircraft icon
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(((plane.track || 0) * Math.PI) / 180);
    ctx.fillStyle = isSelected ? '#34d399' : '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(6, 5);
    ctx.lineTo(0, 2.5);
    ctx.lineTo(-6, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Label closest / selected planes cleanly
    if (isSelected || state.planes.length <= 8) {
      ctx.fillStyle = isSelected ? '#6ee7b7' : 'rgba(226, 232, 240, 0.85)';
      ctx.font = isSelected ? 'bold 11px system-ui, sans-serif' : '10px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(plane.callsign, x + 9, y + 3);
    }
  }

  requestAnimationFrame(drawRadar);
}

/* ==================== DARK MAP VIEW (LEAFLET) ==================== */
function setViewMode(mode) {
  state.viewMode = mode === 'map' ? 'map' : 'radar';
  savePrefs();
  const isMap = state.viewMode === 'map';
  els.radarViewBtn.classList.toggle('active', !isMap);
  els.radarViewBtn.setAttribute('aria-selected', String(!isMap));
  els.mapViewBtn.classList.toggle('active', isMap);
  els.mapViewBtn.setAttribute('aria-selected', String(isMap));
  els.radarWrap.classList.toggle('hidden', isMap);
  els.mapWrap.classList.toggle('hidden', !isMap);
  els.viewHint.textContent = isMap
    ? 'Tap any aircraft on the map to inspect its route.'
    : 'Tap any aircraft on the radar to inspect its route.';

  if (isMap) {
    ensureMapInitialized();
    updateMapView(true);
    setTimeout(() => {
      if (state.map) state.map.invalidateSize();
    }, 60);
  }
}

function ensureMapInitialized() {
  if (state.map || typeof L === 'undefined') return;
  const center = state.location
    ? [state.location.lat, state.location.lon]
    : [28.6139, 77.209];

  state.map = L.map('liveMap', {
    center,
    zoom: 10,
    zoomControl: true,
    attributionControl: true,
  });

  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; OpenStreetMap contributors',
  }).addTo(state.map);

  state.mapPlaneLayer = L.layerGroup().addTo(state.map);
}

function createPlaneMapIcon(plane, isSelected) {
  const deg = plane.track || 0;
  const color = isSelected ? '#34d399' : '#38bdf8';
  const size = isSelected ? 24 : 18;
  const glow = isSelected
    ? 'drop-shadow(0 0 6px rgba(52, 211, 153, 0.95))'
    : 'drop-shadow(0 0 4px rgba(56, 189, 248, 0.65))';

  return L.divIcon({
    className: 'map-plane-icon',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" style="transform:rotate(${deg}deg);filter:${glow}">
      <path d="M12 2 L14.5 9.5 L21 13.5 L21 15.5 L14.5 13.5 L14 19 L17 21 L17 22.5 L12 21 L7 22.5 L7 21 L10 19 L9.5 13.5 L3 15.5 L3 13.5 L9.5 9.5 Z" fill="${color}"/>
    </svg>`,
  });
}

function updateMapView(forceFit = false) {
  if (state.viewMode !== 'map' || !state.map || !state.location) return;

  const { lat, lon } = state.location;
  const boundsKey = `${lat.toFixed(4)},${lon.toFixed(4)},${state.radiusKm}`;

  if (!state.mapHomeMarker) {
    state.mapHomeMarker = L.circleMarker([lat, lon], {
      radius: 6,
      color: '#031120',
      weight: 2,
      fillColor: '#34d399',
      fillOpacity: 1,
    })
      .bindTooltip('Home', { className: 'map-plane-tooltip' })
      .addTo(state.map);
  } else {
    state.mapHomeMarker.setLatLng([lat, lon]);
  }

  if (!state.mapRadiusCircle) {
    state.mapRadiusCircle = L.circle([lat, lon], {
      radius: state.radiusKm * 1000,
      color: '#38bdf8',
      weight: 1.2,
      opacity: 0.45,
      dashArray: '5 6',
      fillColor: '#38bdf8',
      fillOpacity: 0.04,
      interactive: false,
    }).addTo(state.map);
  } else {
    state.mapRadiusCircle.setLatLng([lat, lon]);
    state.mapRadiusCircle.setRadius(state.radiusKm * 1000);
  }

  if (forceFit || state.lastMapBoundsKey !== boundsKey) {
    state.lastMapBoundsKey = boundsKey;
    state.map.fitBounds(state.mapRadiusCircle.getBounds(), { padding: [14, 14] });
  }

  // Draw route line for selected plane if destination coordinates are known
  if (state.mapRouteLine) {
    state.map.removeLayer(state.mapRouteLine);
    state.mapRouteLine = null;
  }
  const selectedPlane = state.planes.find((p) => p.hex === state.selectedHex);
  if (
    selectedPlane?.route?.destination &&
    Number.isFinite(selectedPlane.route.destination.lat) &&
    Number.isFinite(selectedPlane.route.destination.lon)
  ) {
    state.mapRouteLine = L.polyline(
      [
        [selectedPlane.lat, selectedPlane.lon],
        [
          selectedPlane.route.destination.lat,
          selectedPlane.route.destination.lon,
        ],
      ],
      {
        color: '#34d399',
        weight: 1.5,
        opacity: 0.65,
        dashArray: '4 6',
        interactive: false,
      }
    ).addTo(state.map);
  }

  // Re-plot aircraft markers
  state.mapPlaneLayer.clearLayers();
  for (const plane of state.planes) {
    const isSelected = plane.hex === state.selectedHex;
    const marker = L.marker([plane.lat, plane.lon], {
      icon: createPlaneMapIcon(plane, isSelected),
      zIndexOffset: isSelected ? 1000 : 0,
    });
    const label = plane.iataFlight || plane.callsign;
    const routeText = plane.route
      ? ` · ${plane.route.origin.iata}→${plane.route.destination.iata}`
      : '';
    marker.bindTooltip(`${label}${routeText}`, {
      className: 'map-plane-tooltip',
      direction: 'top',
      offset: [0, -10],
    });
    marker.on('click', () => {
      state.selectedHex = plane.hex;
      renderSelectedPlane();
      renderPlaneList();
      updateMapView();
    });
    marker.addTo(state.mapPlaneLayer);
  }
}

/* ==================== TRACK MY FLIGHT PAGE ==================== */
function setActivePage(page) {
  state.activePage = page === 'track' ? 'track' : 'overhead';
  const isTrack = state.activePage === 'track';
  els.navOverheadBtn.classList.toggle('active', !isTrack);
  els.navOverheadBtn.setAttribute('aria-selected', String(!isTrack));
  els.navTrackBtn.classList.toggle('active', isTrack);
  els.navTrackBtn.setAttribute('aria-selected', String(isTrack));
  els.overheadPage.classList.toggle('hidden', isTrack);
  els.trackPage.classList.toggle('hidden', !isTrack);

  if (isTrack && state.trackMap) {
    setTimeout(() => state.trackMap.invalidateSize(), 60);
  } else if (!isTrack && state.viewMode === 'map' && state.map) {
    setTimeout(() => state.map.invalidateSize(), 60);
  }
}

function ensureTrackMap() {
  if (state.trackMap || typeof L === 'undefined') return;
  state.trackMap = L.map('trackMap', {
    center: [25, 45],
    zoom: 3,
    zoomControl: true,
    attributionControl: true,
  });
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; OpenStreetMap contributors',
  }).addTo(state.trackMap);
  state.trackMapLayer = L.layerGroup().addTo(state.trackMap);
}

function renderTrackMap(flight) {
  ensureTrackMap();
  if (!state.trackMap || !state.trackMapLayer) return;

  state.trackMapLayer.clearLayers();
  const points = [];
  const origin = flight.route?.origin;
  const dest = flight.route?.destination;
  const hasOrigin = origin && Number.isFinite(origin.lat) && Number.isFinite(origin.lon);
  const hasDest = dest && Number.isFinite(dest.lat) && Number.isFinite(dest.lon);
  const hasLivePos = Number.isFinite(flight.lat) && Number.isFinite(flight.lon);

  if (hasOrigin) {
    points.push([origin.lat, origin.lon]);
    L.circleMarker([origin.lat, origin.lon], {
      radius: 5,
      color: '#031120',
      weight: 2,
      fillColor: '#38bdf8',
      fillOpacity: 1,
    })
      .bindTooltip(`${origin.iata} (${origin.city || 'Origin'})`, {
        className: 'map-plane-tooltip',
      })
      .addTo(state.trackMapLayer);
  }

  if (hasDest) {
    points.push([dest.lat, dest.lon]);
    L.circleMarker([dest.lat, dest.lon], {
      radius: 5,
      color: '#031120',
      weight: 2,
      fillColor: '#34d399',
      fillOpacity: 1,
    })
      .bindTooltip(`${dest.iata} (${dest.city || 'Destination'})`, {
        className: 'map-plane-tooltip',
      })
      .addTo(state.trackMapLayer);
  }

  if (hasOrigin && hasLivePos) {
    L.polyline(
      [
        [origin.lat, origin.lon],
        [flight.lat, flight.lon],
      ],
      { color: '#38bdf8', weight: 2.2, opacity: 0.85 }
    ).addTo(state.trackMapLayer);
  }

  if (hasLivePos && hasDest) {
    L.polyline(
      [
        [flight.lat, flight.lon],
        [dest.lat, dest.lon],
      ],
      { color: '#34d399', weight: 1.8, opacity: 0.75, dashArray: '5 6' }
    ).addTo(state.trackMapLayer);
  } else if (hasOrigin && hasDest && !hasLivePos) {
    L.polyline(
      [
        [origin.lat, origin.lon],
        [dest.lat, dest.lon],
      ],
      { color: '#38bdf8', weight: 2, opacity: 0.65, dashArray: '5 6' }
    ).addTo(state.trackMapLayer);
  }

  if (hasLivePos) {
    points.push([flight.lat, flight.lon]);
    L.marker([flight.lat, flight.lon], {
      icon: createPlaneMapIcon(flight, true),
    })
      .bindTooltip(flight.iataFlight || flight.callsign, {
        className: 'map-plane-tooltip',
        direction: 'top',
        offset: [0, -10],
      })
      .addTo(state.trackMapLayer);
    els.trackMapHint.textContent = 'Solid line = flown · Dashed line = remaining route.';
  } else if (hasOrigin && hasDest) {
    els.trackMapHint.textContent = 'Planned route shown — live aircraft marker appears once airborne.';
  } else {
    els.trackMapHint.textContent = 'Live GPS position will appear once the flight is airborne.';
  }

  setTimeout(() => {
    if (!state.trackMap) return;
    state.trackMap.invalidateSize();
    if (points.length >= 2) {
      state.trackMap.fitBounds(L.latLngBounds(points), { padding: [26, 26] });
    } else if (points.length === 1) {
      state.trackMap.setView(points[0], 7);
    }
  }, 80);
}

function renderTrackedFlight(flight) {
  state.trackedFlight = flight;
  els.trackResultSection.classList.remove('hidden');

  if (flight.status === 'airborne') {
    els.trackLiveBadge.textContent = '● LIVE AIRBORNE';
    els.trackStatusEyebrow.textContent = 'LIVE IN FLIGHT';
  } else if (flight.status === 'on_ground') {
    els.trackLiveBadge.textContent = '● ON GROUND';
    els.trackStatusEyebrow.textContent = 'ON GROUND / TAXIING';
  } else {
    els.trackLiveBadge.textContent = 'SCHEDULED / NOT AIRBORNE';
    els.trackStatusEyebrow.textContent = 'ROUTE INFO (NOT CURRENTLY AIRBORNE)';
  }

  els.trackCallsign.textContent = flight.iataFlight || flight.callsign;
  if (flight.iataFlight && flight.callsign && flight.iataFlight !== flight.callsign) {
    els.trackIcaoChip.textContent = flight.callsign;
    els.trackIcaoChip.classList.remove('hidden');
  } else {
    els.trackIcaoChip.classList.add('hidden');
  }

  if (flight.registration) {
    els.trackRegChip.textContent = flight.registration;
    els.trackRegChip.classList.remove('hidden');
  } else {
    els.trackRegChip.classList.add('hidden');
  }

  els.trackAirline.textContent = flight.airline || 'Airline not listed';

  if (flight.photoUrl) {
    els.trackPhoto.src = flight.photoUrl;
    els.trackPhoto.classList.remove('hidden');
  } else {
    els.trackPhoto.classList.add('hidden');
  }

  if (flight.route) {
    els.trackOriginCode.textContent = flight.route.origin.iata || '---';
    els.trackOriginCity.textContent =
      flight.route.origin.city || flight.route.origin.name || 'Origin';
    els.trackDestCode.textContent = flight.route.destination.iata || '---';
    els.trackDestCity.textContent =
      flight.route.destination.city || flight.route.destination.name || 'Destination';

    const prog = flight.route.progress;
    if (prog && Number.isFinite(prog.pct)) {
      els.trackRouteProgress.classList.remove('hidden');
      els.trackProgressFill.style.width = `${prog.pct}%`;
      els.trackProgressPlane.style.left = `${prog.pct}%`;
      els.trackProgressPct.textContent = flight.live
        ? `${prog.pct}% complete`
        : 'Total distance';
      const distText =
        state.unit === 'mi'
          ? `${prog.remainingMi.toLocaleString()} mi`
          : `${prog.remainingKm.toLocaleString()} km`;
      const eta = formatEta(prog.etaMinutes);
      els.trackProgressRem.textContent = flight.live
        ? eta
          ? `${distText} to ${flight.route.destination.iata} · ${eta}`
          : `${distText} to ${flight.route.destination.iata}`
        : `${distText} (${flight.route.origin.iata} → ${flight.route.destination.iata})`;
    } else {
      els.trackRouteProgress.classList.add('hidden');
    }
  } else {
    els.trackOriginCode.textContent = '---';
    els.trackOriginCity.textContent = 'Route not published';
    els.trackDestCode.textContent = '---';
    els.trackDestCity.textContent = 'Check FR24 below';
    els.trackRouteProgress.classList.add('hidden');
  }

  els.trackModel.textContent = flight.aircraftModel || 'Unknown Aircraft';
  els.trackRegSub.textContent = flight.registration
    ? `Tail: ${flight.registration}`
    : flight.aircraftCode || 'Registration pending';

  if (flight.live && !flight.onGround && flight.altitudeFt !== null) {
    els.trackAlt.textContent = `${flight.altitudeFt.toLocaleString()} ft`;
    const trend =
      flight.verticalStatus === 'climbing'
        ? '↗ Climbing'
        : flight.verticalStatus === 'descending'
        ? '↘ Descending'
        : '→ Cruising';
    els.trackVRate.textContent = `${trend} (${flight.altitudeM.toLocaleString()} m)`;
  } else if (flight.live && flight.onGround) {
    els.trackAlt.textContent = 'On Ground';
    els.trackVRate.textContent = 'Taxiing / Parked';
  } else {
    els.trackAlt.textContent = '—';
    els.trackVRate.textContent = 'Not airborne';
  }

  if (flight.speedKt !== null) {
    const mph = Math.round(flight.speedKt * 1.15078);
    els.trackSpeed.textContent =
      state.unit === 'mi' ? `${mph} mph` : `${flight.speedKmh} km/h`;
    els.trackSpeedAlt.textContent = `${flight.speedKt} kt`;
  } else {
    els.trackSpeed.textContent = '—';
    els.trackSpeedAlt.textContent = '—';
  }

  els.trackHeading.textContent = flight.track !== null ? `${flight.track}°` : '—';
  els.trackSquawk.textContent = flight.squawk ? `Squawk ${flight.squawk}` : '';

  if (flight.fr24AircraftUrl) {
    els.trackTailHistoryLink.href = flight.fr24AircraftUrl;
    els.trackTailHistoryLink.classList.remove('hidden');
  } else {
    els.trackTailHistoryLink.classList.add('hidden');
  }
  els.trackFr24FlightLink.href = flight.fr24FlightUrl || '#';

  renderTrackMap(flight);
}

async function runFlightTrack(query) {
  const q = String(query || '').trim();
  if (q.length < 3) return;
  els.trackInput.value = q.toUpperCase();
  els.trackSubmitBtn.disabled = true;
  els.trackSubmitBtn.textContent = 'Tracking...';
  els.trackStatus.textContent = `Looking up ${q.toUpperCase()}...`;
  els.trackStatus.classList.remove('hidden');

  try {
    const res = await fetch(`/api/track?q=${encodeURIComponent(q)}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Flight lookup failed');

    if (data.found && data.flight) {
      els.trackStatus.classList.add('hidden');
      renderTrackedFlight(data.flight);
    } else {
      els.trackResultSection.classList.add('hidden');
      els.trackStatus.innerHTML = `${
        data.message || 'Flight not currently airborne.'
      } <a href="${
        data.fr24FlightUrl
      }" target="_blank" rel="noopener noreferrer" style="color:#fcd34d;font-weight:700;">Check schedule on FR24 ↗</a>`;
    }
  } catch (err) {
    els.trackStatus.textContent = `Error: ${err.message}`;
  } finally {
    els.trackSubmitBtn.disabled = false;
    els.trackSubmitBtn.textContent = 'Track ✈';
  }
}

function renderSavedTrips() {
  if (!state.savedTrips.length) {
    els.savedTripsList.innerHTML =
      '<div class="list-placeholder">No saved trips yet. Save a flight number & PNR above for 1-tap tracking.</div>';
    return;
  }

  els.savedTripsList.innerHTML = '';
  for (const trip of state.savedTrips) {
    const row = document.createElement('div');
    row.className = 'trip-row';
    const pnrHtml = trip.pnr
      ? `<span class="pnr-chip" title="Tap to copy PNR">PNR: ${trip.pnr}</span>`
      : '';
    const noteHtml = trip.note
      ? `<div class="plane-row-sub">${trip.note}</div>`
      : '';

    row.innerHTML = `
      <div>
        <div class="trip-meta">
          <strong>${trip.flight}</strong>
          ${pnrHtml}
        </div>
        ${noteHtml}
      </div>
      <div class="trip-actions">
        <button type="button" class="trip-track-btn">Track ✈</button>
        <button type="button" class="trip-del-btn" aria-label="Remove trip">✕</button>
      </div>
    `;

    const pnrEl = row.querySelector('.pnr-chip');
    if (pnrEl) {
      pnrEl.addEventListener('click', () => {
        navigator.clipboard?.writeText(trip.pnr).catch(() => {});
        pnrEl.textContent = `Copied: ${trip.pnr}`;
        setTimeout(() => {
          pnrEl.textContent = `PNR: ${trip.pnr}`;
        }, 1400);
      });
    }

    row.querySelector('.trip-track-btn').addEventListener('click', () => {
      runFlightTrack(trip.flight);
    });

    row.querySelector('.trip-del-btn').addEventListener('click', () => {
      state.savedTrips = state.savedTrips.filter((t) => t.id !== trip.id);
      saveTrips();
      renderSavedTrips();
    });

    els.savedTripsList.appendChild(row);
  }
}

/* ==================== EVENT LISTENERS ==================== */
els.navOverheadBtn.addEventListener('click', () => setActivePage('overhead'));
els.navTrackBtn.addEventListener('click', () => setActivePage('track'));

els.trackForm.addEventListener('submit', (e) => {
  e.preventDefault();
  runFlightTrack(els.trackInput.value);
});

els.quickSaveTripBtn.addEventListener('click', () => {
  if (!state.trackedFlight) return;
  const flightCode =
    state.trackedFlight.iataFlight || state.trackedFlight.callsign;
  els.tripFlightInput.value = flightCode;
  if (state.trackedFlight.route) {
    els.tripNoteInput.value = `${state.trackedFlight.route.origin.iata} → ${state.trackedFlight.route.destination.iata}`;
  }
  els.tripPnrInput.focus();
});

els.saveTripForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const flight = els.tripFlightInput.value.trim().toUpperCase();
  if (flight.length < 3) return;
  const pnr = els.tripPnrInput.value.trim().toUpperCase();
  const note = els.tripNoteInput.value.trim();

  state.savedTrips.unshift({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    flight,
    pnr,
    note,
  });
  saveTrips();
  renderSavedTrips();
  els.tripFlightInput.value = '';
  els.tripPnrInput.value = '';
  els.tripNoteInput.value = '';
});
els.radarViewBtn.addEventListener('click', () => setViewMode('radar'));
els.mapViewBtn.addEventListener('click', () => setViewMode('map'));
els.radarCanvas.addEventListener('click', (e) => {
  const rect = els.radarCanvas.getBoundingClientRect();
  const scaleX = els.radarCanvas.width / rect.width;
  const scaleY = els.radarCanvas.height / rect.height;
  const clickX = (e.clientX - rect.left) * scaleX;
  const clickY = (e.clientY - rect.top) * scaleY;

  let nearest = null;
  let bestDist = 26;
  for (const pt of state.radarPoints) {
    const d = Math.hypot(pt.x - clickX, pt.y - clickY);
    if (d < bestDist) {
      bestDist = d;
      nearest = pt;
    }
  }
  if (nearest) {
    state.selectedHex = nearest.hex;
    renderSelectedPlane();
    renderPlaneList();
  }
});

els.scanBtn.addEventListener('click', () => scanSky());

els.liveToggleBtn.addEventListener('click', () => {
  state.liveMode = !state.liveMode;
  els.liveToggleBtn.setAttribute('aria-pressed', String(state.liveMode));
  if (state.liveTimer) {
    clearInterval(state.liveTimer);
    state.liveTimer = null;
  }
  if (state.liveMode) {
    scanSky();
    state.liveTimer = setInterval(scanSky, 10000);
  }
});

els.radiusPills.addEventListener('click', (e) => {
  const btn = e.target.closest('.radius-pill');
  if (!btn) return;
  state.radiusKm = Number(btn.dataset.km);
  savePrefs();
  updateRadiusPillsUI();
  if (state.location) scanSky();
});

els.unitToggle.addEventListener('click', () => {
  state.unit = state.unit === 'km' ? 'mi' : 'km';
  savePrefs();
  updateRadiusPillsUI();
  renderSelectedPlane();
  renderPlaneList();
  if (state.trackedFlight) renderTrackedFlight(state.trackedFlight);
});

els.locationBtn.addEventListener('click', openLocationModal);
els.closeModalBtn.addEventListener('click', closeLocationModal);
els.locationModal.addEventListener('click', (e) => {
  if (e.target === els.locationModal) closeLocationModal();
});

els.useGpsBtn.addEventListener('click', async () => {
  showModalError('');
  els.useGpsBtn.textContent = '📍 Locating...';
  try {
    const gps = await requestGpsLocation();
    state.location = gps;
    els.latInput.value = gps.lat.toFixed(5);
    els.lonInput.value = gps.lon.toFixed(5);
    updateLocationUI();
    closeLocationModal();
    scanSky();
  } catch (err) {
    showModalError(err.message);
  } finally {
    els.useGpsBtn.textContent = '📍 Use My Current GPS Location';
  }
});

els.useSavedHomeBtn.addEventListener('click', () => {
  if (!state.savedHome) return;
  state.location = { ...state.savedHome, mode: 'home' };
  updateLocationUI();
  closeLocationModal();
  scanSky();
});

els.searchPlaceForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  showModalError('');
  const q = els.placeInput.value.trim();
  if (q.length < 2) return;
  els.searchResults.innerHTML = '<div class="muted">Searching...</div>';
  try {
    const res = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Search failed');
    els.searchResults.innerHTML = '';
    if (!data.results || data.results.length === 0) {
      els.searchResults.innerHTML = '<div class="muted">No matching places found.</div>';
      return;
    }
    for (const item of data.results) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'search-result-item';
      btn.textContent = item.label;
      btn.addEventListener('click', () => {
        els.latInput.value = item.lat.toFixed(5);
        els.lonInput.value = item.lon.toFixed(5);
        els.latInput.dataset.placeName = item.shortName;
        els.searchResults.innerHTML = '';
      });
      els.searchResults.appendChild(btn);
    }
  } catch (err) {
    els.searchResults.innerHTML = '';
    showModalError(err.message);
  }
});

els.saveHomeBtn.addEventListener('click', () => {
  showModalError('');
  const lat = Number(els.latInput.value);
  const lon = Number(els.lonInput.value);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    showModalError('Please enter valid latitude and longitude (or search a city above).');
    return;
  }
  const label =
    els.latInput.dataset.placeName ||
    els.placeInput.value.trim() ||
    `${lat.toFixed(2)}, ${lon.toFixed(2)}`;

  const home = { lat, lon, label };
  saveHome(home);
  state.location = { ...home, mode: 'home' };
  updateLocationUI();
  closeLocationModal();
  scanSky();
});

// Register PWA service worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

// Init
loadSavedState();
updateRadiusPillsUI();
updateLocationUI();
setViewMode(state.viewMode);
renderSavedTrips();
requestAnimationFrame(drawRadar);

if (state.location) {
  scanSky();
}
