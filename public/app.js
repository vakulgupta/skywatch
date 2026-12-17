const STORAGE_HOME_KEY = 'skywatch_home_v1';
const STORAGE_PREFS_KEY = 'skywatch_prefs_v1';

const state = {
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

/* ==================== EVENT LISTENERS ==================== */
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
requestAnimationFrame(drawRadar);

if (state.location) {
  scanSky();
}
