const KM_TO_NM = 0.5399568;
const KM_TO_MI = 0.621371;
const FT_TO_M = 0.3048;
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

const routeCache = new Map();
const aircraftCache = new Map();

const AIRLINE_MAP = {
  AAL: 'American Airlines',
  ABY: 'Air Arabia',
  ACA: 'Air Canada',
  AFR: 'Air France',
  AIC: 'Air India',
  AKJ: 'Akasa Air',
  AMX: 'Aeromexico',
  ANA: 'All Nippon Airways',
  ASA: 'Alaska Airlines',
  AXB: 'Air India Express',
  BAW: 'British Airways',
  CAL: 'China Airlines',
  CCA: 'Air China',
  CES: 'China Eastern',
  CPA: 'Cathay Pacific',
  CSN: 'China Southern',
  DAL: 'Delta Air Lines',
  DLH: 'Lufthansa',
  EIN: 'Aer Lingus',
  ETD: 'Etihad Airways',
  ETH: 'Ethiopian Airlines',
  EVA: 'EVA Air',
  EZY: 'easyJet',
  FDX: 'FedEx Express',
  FFT: 'Frontier Airlines',
  FIN: 'Finnair',
  FDB: 'flydubai',
  GIA: 'Garuda Indonesia',
  GFA: 'Gulf Air',
  IBE: 'Iberia',
  IGO: 'IndiGo',
  JAL: 'Japan Airlines',
  JBU: 'JetBlue',
  KAL: 'Korean Air',
  KLM: 'KLM Royal Dutch Airlines',
  KAC: 'Kuwait Airways',
  LOT: 'LOT Polish Airlines',
  MAS: 'Malaysia Airlines',
  NKS: 'Spirit Airlines',
  OMA: 'Oman Air',
  PAL: 'Philippine Airlines',
  QFA: 'Qantas',
  QTR: 'Qatar Airways',
  RYR: 'Ryanair',
  SAS: 'Scandinavian Airlines',
  SEJ: 'SpiceJet',
  SIA: 'Singapore Airlines',
  SVA: 'Saudia',
  SWA: 'Southwest Airlines',
  SWR: 'SWISS',
  TAP: 'TAP Air Portugal',
  THA: 'Thai Airways',
  THY: 'Turkish Airlines',
  UAE: 'Emirates',
  UAL: 'United Airlines',
  UPS: 'UPS Airlines',
  VIR: 'Virgin Atlantic',
  VJT: 'VistaJet',
  VTI: 'Vistara',
  WJA: 'WestJet',
  WZZ: 'Wizz Air',
};

const IATA_TO_ICAO = {
  '6E': 'IGO',
  '5X': 'UPS',
  AA: 'AAL',
  AC: 'ACA',
  AF: 'AFR',
  AI: 'AIC',
  AM: 'AMX',
  AS: 'ASA',
  AY: 'FIN',
  B6: 'JBU',
  BA: 'BAW',
  BR: 'EVA',
  CA: 'CCA',
  CI: 'CAL',
  CX: 'CPA',
  CZ: 'CSN',
  DL: 'DAL',
  EI: 'EIN',
  EK: 'UAE',
  ET: 'ETH',
  EY: 'ETD',
  F9: 'FFT',
  FR: 'RYR',
  FX: 'FDX',
  FZ: 'FDB',
  G9: 'ABY',
  GA: 'GIA',
  GF: 'GFA',
  IB: 'IBE',
  IX: 'AXB',
  JL: 'JAL',
  KE: 'KAL',
  KL: 'KLM',
  KU: 'KAC',
  LH: 'DLH',
  LO: 'LOT',
  LX: 'SWR',
  MH: 'MAS',
  MU: 'CES',
  NH: 'ANA',
  NK: 'NKS',
  PR: 'PAL',
  QF: 'QFA',
  QP: 'AKJ',
  QR: 'QTR',
  SG: 'SEJ',
  SK: 'SAS',
  SQ: 'SIA',
  SV: 'SVA',
  TG: 'THA',
  TK: 'THY',
  TP: 'TAP',
  U2: 'EZY',
  UA: 'UAL',
  UK: 'VTI',
  VS: 'VIR',
  W6: 'WZZ',
  WN: 'SWA',
  WS: 'WJA',
  WY: 'OMA',
};

const AIRCRAFT_MAP = {
  A19N: 'Airbus A319neo',
  A20N: 'Airbus A320neo',
  A21N: 'Airbus A321neo',
  A318: 'Airbus A318',
  A319: 'Airbus A319',
  A320: 'Airbus A320',
  A321: 'Airbus A321',
  A332: 'Airbus A330-200',
  A333: 'Airbus A330-300',
  A339: 'Airbus A330-900neo',
  A343: 'Airbus A340-300',
  A346: 'Airbus A340-600',
  A359: 'Airbus A350-900',
  A35K: 'Airbus A350-1000',
  A388: 'Airbus A380-800',
  AT72: 'ATR 72',
  AT75: 'ATR 72-500',
  AT76: 'ATR 72-600',
  B38M: 'Boeing 737 MAX 8',
  B39M: 'Boeing 737 MAX 9',
  B737: 'Boeing 737-700',
  B738: 'Boeing 737-800',
  B739: 'Boeing 737-900',
  B744: 'Boeing 747-400',
  B748: 'Boeing 747-8',
  B752: 'Boeing 757-200',
  B763: 'Boeing 767-300',
  B772: 'Boeing 777-200',
  B77L: 'Boeing 777-200LR / Freighter',
  B77W: 'Boeing 777-300ER',
  B788: 'Boeing 787-8 Dreamliner',
  B789: 'Boeing 787-9 Dreamliner',
  B78X: 'Boeing 787-10 Dreamliner',
  BCS1: 'Airbus A220-100',
  BCS3: 'Airbus A220-300',
  C172: 'Cessna 172 Skyhawk',
  CRJ7: 'Bombardier CRJ-700',
  CRJ9: 'Bombardier CRJ-900',
  DH8D: 'Dash 8 Q400',
  E170: 'Embraer E170',
  E175: 'Embraer E175',
  E190: 'Embraer E190',
  E195: 'Embraer E195',
  E295: 'Embraer E195-E2',
};

function getCached(cache, key) {
  const entry = cache.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return undefined;
  }
  return entry.value;
}

function setCached(cache, key, value) {
  if (cache.size > 500) {
    const firstKey = cache.keys().next().value;
    cache.delete(firstKey);
  }
  cache.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
}

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

function toDeg(rad) {
  return (rad * 180) / Math.PI;
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function bearingDeg(lat1, lon1, lat2, lon2) {
  const dLon = toRad(lon2 - lon1);
  const y = Math.sin(dLon) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLon);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

function compassDirection(deg) {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(deg / 45) % 8];
}

function elevationAngleDeg(distanceKm, altitudeFt) {
  if (typeof altitudeFt !== 'number' || altitudeFt <= 0) return 0;
  const altKm = (altitudeFt * FT_TO_M) / 1000;
  if (distanceKm <= 0.05) return 90;
  return Math.round(toDeg(Math.atan2(altKm, distanceKm)));
}

function guessAirline(callsign, ownOp) {
  if (ownOp && typeof ownOp === 'string' && ownOp.trim()) {
    return ownOp.trim();
  }
  if (!callsign) return null;
  const prefix = callsign.slice(0, 3).toUpperCase();
  return AIRLINE_MAP[prefix] || null;
}

function formatAircraftModel(code, desc, category) {
  if (code && AIRCRAFT_MAP[code.toUpperCase()]) {
    return AIRCRAFT_MAP[code.toUpperCase()];
  }
  if (desc && typeof desc === 'string' && desc.trim()) {
    return desc.trim();
  }
  if (category && /^C[1-3]$/.test(category)) {
    return 'Airport Ground Vehicle';
  }
  return code || null;
}

async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 6000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'User-Agent': 'SkyWatch-Overhead-PWA/1.1',
        Accept: 'application/json',
        ...(options.headers || {}),
      },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} from ${url}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchNearbyRaw(lat, lon, distNm) {
  const clampedNm = Math.max(1, Math.min(250, Math.ceil(distNm)));
  const sources = [
    {
      name: 'adsb.lol',
      url: `https://api.adsb.lol/v2/point/${lat.toFixed(5)}/${lon.toFixed(5)}/${clampedNm}`,
    },
    {
      name: 'airplanes.live',
      url: `https://api.airplanes.live/v2/point/${lat.toFixed(5)}/${lon.toFixed(5)}/${clampedNm}`,
    },
  ];

  let lastErr;
  for (const src of sources) {
    try {
      const data = await fetchJsonWithTimeout(src.url, {}, 7500);
      if (data && Array.isArray(data.ac)) {
        return { source: src.name, aircraft: data.ac };
      }
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('Unable to reach flight tracking APIs');
}

async function lookupRoute(callsign) {
  const key = callsign.trim().toUpperCase();
  const cached = getCached(routeCache, key);
  if (cached !== undefined) return cached;

  // Primary: ADSBDB (rich origin/dest airport names, cities, airline, IATA flight #)
  try {
    const data = await fetchJsonWithTimeout(
      `https://api.adsbdb.com/v0/callsign/${encodeURIComponent(key)}`,
      {},
      4000
    );
    const fr = data?.response?.flightroute;
    if (fr && fr.origin && fr.destination) {
      const result = {
        iataFlight: fr.callsign_iata || null,
        airlineName: fr.airline?.name || null,
        origin: {
          iata: fr.origin.iata_code || fr.origin.icao_code || '---',
          icao: fr.origin.icao_code || null,
          name: fr.origin.name || '',
          city: fr.origin.municipality || fr.origin.name || '',
          country: fr.origin.country_name || fr.origin.country_iso_name || '',
          lat: Number.isFinite(Number(fr.origin.latitude))
            ? Number(fr.origin.latitude)
            : null,
          lon: Number.isFinite(Number(fr.origin.longitude))
            ? Number(fr.origin.longitude)
            : null,
        },
        destination: {
          iata: fr.destination.iata_code || fr.destination.icao_code || '---',
          icao: fr.destination.icao_code || null,
          name: fr.destination.name || '',
          city: fr.destination.municipality || fr.destination.name || '',
          country:
            fr.destination.country_name || fr.destination.country_iso_name || '',
          lat: Number.isFinite(Number(fr.destination.latitude))
            ? Number(fr.destination.latitude)
            : null,
          lon: Number.isFinite(Number(fr.destination.longitude))
            ? Number(fr.destination.longitude)
            : null,
        },
      };
      setCached(routeCache, key, result);
      return result;
    }
  } catch {}

  // Fallback: hexdb.io IATA route
  try {
    const data = await fetchJsonWithTimeout(
      `https://hexdb.io/api/v1/route/iata/${encodeURIComponent(key)}`,
      {},
      3500
    );
    if (data && typeof data.route === 'string' && data.route.includes('-')) {
      const parts = data.route.split('-').map((s) => s.trim());
      if (parts.length >= 2 && parts[0] && parts[parts.length - 1]) {
        const result = {
          iataFlight: null,
          airlineName: null,
          origin: {
            iata: parts[0],
            icao: null,
            name: '',
            city: parts[0],
            country: '',
          },
          destination: {
            iata: parts[parts.length - 1],
            icao: null,
            name: '',
            city: parts[parts.length - 1],
            country: '',
          },
        };
        setCached(routeCache, key, result);
        return result;
      }
    }
  } catch {}

  setCached(routeCache, key, null);
  return null;
}

async function lookupAircraft(hex) {
  const key = hex.trim().toLowerCase();
  if (!key) return null;
  const cached = getCached(aircraftCache, key);
  if (cached !== undefined) return cached;

  // Primary: ADSBDB aircraft registry + photo
  try {
    const data = await fetchJsonWithTimeout(
      `https://api.adsbdb.com/v0/aircraft/${encodeURIComponent(key)}`,
      {},
      4000
    );
    const ac = data?.response?.aircraft;
    if (ac && typeof ac === 'object') {
      const model =
        ac.icao_type && AIRCRAFT_MAP[ac.icao_type.toUpperCase()]
          ? AIRCRAFT_MAP[ac.icao_type.toUpperCase()]
          : [ac.manufacturer, ac.type].filter(Boolean).join(' ').trim() ||
            ac.icao_type ||
            null;
      const result = {
        aircraftCode: ac.icao_type || null,
        aircraftModel: model,
        registration: ac.registration || null,
        owner: ac.registered_owner || null,
        photoUrl: ac.url_photo_thumbnail || ac.url_photo || null,
      };
      setCached(aircraftCache, key, result);
      return result;
    }
  } catch {}

  // Fallback: hexdb.io aircraft registry
  try {
    const data = await fetchJsonWithTimeout(
      `https://hexdb.io/api/v1/aircraft/${encodeURIComponent(key)}`,
      {},
      3500
    );
    if (data && (data.Type || data.ICAOTypeCode || data.Registration)) {
      const code = data.ICAOTypeCode || null;
      const model =
        code && AIRCRAFT_MAP[code.toUpperCase()]
          ? AIRCRAFT_MAP[code.toUpperCase()]
          : [data.Manufacturer, data.Type].filter(Boolean).join(' ').trim() ||
            code ||
            null;
      const result = {
        aircraftCode: code,
        aircraftModel: model,
        registration: data.Registration || null,
        owner: data.RegisteredOwners || null,
        photoUrl: null,
      };
      setCached(aircraftCache, key, result);
      return result;
    }
  } catch {}

  setCached(aircraftCache, key, null);
  return null;
}

function computeRouteProgress(plane, route) {
  if (
    !route?.origin ||
    !route?.destination ||
    !Number.isFinite(route.origin.lat) ||
    !Number.isFinite(route.origin.lon) ||
    !Number.isFinite(route.destination.lat) ||
    !Number.isFinite(route.destination.lon)
  ) {
    return null;
  }
  const totalKm = haversineKm(
    route.origin.lat,
    route.origin.lon,
    route.destination.lat,
    route.destination.lon
  );
  if (totalKm < 5) return null;

  const fromOriginKm = haversineKm(
    route.origin.lat,
    route.origin.lon,
    plane.lat,
    plane.lon
  );
  const toDestKm = haversineKm(
    plane.lat,
    plane.lon,
    route.destination.lat,
    route.destination.lon
  );
  const denom = fromOriginKm + toDestKm;
  const pct =
    denom > 0
      ? Math.round(Math.max(0, Math.min(100, (fromOriginKm / denom) * 100)))
      : 0;
  const etaMinutes =
    !plane.onGround && plane.speedKmh && plane.speedKmh > 120
      ? Math.max(1, Math.round((toDestKm / plane.speedKmh) * 60))
      : null;

  return {
    pct,
    totalKm: Math.round(totalKm),
    totalMi: Math.round(totalKm * KM_TO_MI),
    remainingKm: Math.round(toDestKm),
    remainingMi: Math.round(toDestKm * KM_TO_MI),
    etaMinutes,
  };
}

async function enrichPlanes(planes) {
  // Enrich the top 12 closest planes in parallel for fast, reliable responses
  const targets = planes.slice(0, 12);
  await Promise.all(
    targets.map(async (plane, idx) => {
      const tasks = [];

      if (plane.hasCallsign) {
        tasks.push(
          lookupRoute(plane.callsign).then((rt) => {
            if (rt) {
              plane.route = {
                ...rt,
                progress: computeRouteProgress(plane, rt),
              };
              if (rt.iataFlight) plane.iataFlight = rt.iataFlight;
              if (rt.airlineName) plane.airline = rt.airlineName;
            }
          })
        );
      }

      // Fetch aircraft details for top 6 closest (for photo/owner) or any plane missing model/reg
      if (
        plane.hex &&
        (idx < 6 || !plane.aircraftModel || !plane.registration)
      ) {
        tasks.push(
          lookupAircraft(plane.hex).then((info) => {
            if (info) {
              if (!plane.aircraftModel && info.aircraftModel) {
                plane.aircraftModel = info.aircraftModel;
              }
              if (!plane.aircraftCode && info.aircraftCode) {
                plane.aircraftCode = info.aircraftCode;
              }
              if (!plane.registration && info.registration) {
                plane.registration = info.registration;
              }
              if (!plane.airline && info.owner) {
                plane.airline = info.owner;
              }
              if (info.photoUrl) {
                plane.photoUrl = info.photoUrl;
              }
            }
          })
        );
      }

      await Promise.all(tasks);

      if (!plane.aircraftModel) {
        plane.aircraftModel = 'Unknown Aircraft';
      }
    })
  );

  for (const plane of planes.slice(12)) {
    if (!plane.aircraftModel) {
      plane.aircraftModel = 'Unknown Aircraft';
    }
  }
}

async function getOverheadFlights({ lat, lon, radiusKm = 30 }) {
  const safeRadiusKm = Math.max(2, Math.min(250, Number(radiusKm) || 30));
  const distNm = safeRadiusKm * KM_TO_NM;

  const { source, aircraft } = await fetchNearbyRaw(lat, lon, distNm);

  const normalized = [];
  for (const ac of aircraft) {
    if (typeof ac.lat !== 'number' || typeof ac.lon !== 'number') continue;
    // Skip airport surface vehicles / fixed ground beacons (ADS-B category C1-C3)
    if (ac.category && /^C[1-3]$/.test(ac.category)) continue;

    const distanceKm = haversineKm(lat, lon, ac.lat, ac.lon);
    if (distanceKm > safeRadiusKm * 1.05) continue;

    const callsign = (ac.flight || '').trim().toUpperCase();
    const onGround = ac.alt_baro === 'ground' || ac.alt_baro === 0;
    const altFt =
      typeof ac.alt_baro === 'number'
        ? Math.round(ac.alt_baro)
        : typeof ac.alt_geom === 'number'
        ? Math.round(ac.alt_geom)
        : null;
    const speedKt = typeof ac.gs === 'number' ? Math.round(ac.gs) : null;
    const speedKmh = speedKt !== null ? Math.round(speedKt * 1.852) : null;
    const track = typeof ac.track === 'number' ? Math.round(ac.track) : null;
    const verticalRate =
      typeof ac.baro_rate === 'number' ? Math.round(ac.baro_rate) : 0;
    const bearing = Math.round(bearingDeg(lat, lon, ac.lat, ac.lon));
    const elevationDeg = onGround ? 0 : elevationAngleDeg(distanceKm, altFt);

    let verticalStatus = 'cruising';
    if (onGround) verticalStatus = 'ground';
    else if (verticalRate > 250) verticalStatus = 'climbing';
    else if (verticalRate < -250) verticalStatus = 'descending';

    normalized.push({
      hex: ac.hex || '',
      callsign: callsign || ac.r || ac.hex?.toUpperCase() || 'UNKNOWN',
      iataFlight: null,
      hasCallsign: Boolean(callsign),
      registration: ac.r || null,
      airline: guessAirline(callsign, ac.ownOp),
      aircraftCode: ac.t || null,
      aircraftModel: formatAircraftModel(ac.t, ac.desc, ac.category),
      photoUrl: null,
      lat: ac.lat,
      lon: ac.lon,
      altitudeFt: altFt,
      altitudeM: altFt !== null ? Math.round(altFt * FT_TO_M) : null,
      onGround,
      speedKt,
      speedKmh,
      track,
      verticalRate,
      verticalStatus,
      squawk: ac.squawk || null,
      distanceKm: Number(distanceKm.toFixed(2)),
      distanceMi: Number((distanceKm * KM_TO_MI).toFixed(2)),
      bearing,
      compass: compassDirection(bearing),
      elevationDeg,
      route: null,
      fr24Url: callsign
        ? `https://www.flightradar24.com/${encodeURIComponent(callsign)}`
        : `https://www.flightradar24.com/${ac.lat.toFixed(4)},${ac.lon.toFixed(4)}/12`,
    });
  }

  // Sort airborne first, then closest distance
  normalized.sort((a, b) => {
    if (a.onGround !== b.onGround) return a.onGround ? 1 : -1;
    return a.distanceKm - b.distanceKm;
  });

  await enrichPlanes(normalized);

  return {
    timestamp: new Date().toISOString(),
    source,
    center: { lat, lon },
    radiusKm: safeRadiusKm,
    count: normalized.length,
    planes: normalized,
  };
}

async function geocodePlace(query) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(
    query
  )}`;
  const results = await fetchJsonWithTimeout(url, {}, 7000);
  if (!Array.isArray(results)) return [];
  return results.map((item) => ({
    label: item.display_name,
    shortName: item.name || item.display_name.split(',')[0],
    lat: Number(item.lat),
    lon: Number(item.lon),
  }));
}

async function fetchByCallsignOrReg(candidates, rawReg) {
  const unique = [...new Set(candidates.filter(Boolean))];
  for (const cs of unique) {
    const urls = [
      `https://api.adsb.lol/v2/callsign/${encodeURIComponent(cs)}`,
      `https://api.airplanes.live/v2/callsign/${encodeURIComponent(cs)}`,
    ];
    for (const url of urls) {
      try {
        const data = await fetchJsonWithTimeout(url, {}, 5000);
        if (data && Array.isArray(data.ac) && data.ac.length > 0) {
          return { ac: data.ac[0], matchedBy: 'callsign', matchedQuery: cs };
        }
      } catch {}
    }
  }

  if (rawReg) {
    const regUrls = [
      `https://api.adsb.lol/v2/reg/${encodeURIComponent(rawReg)}`,
      `https://api.airplanes.live/v2/reg/${encodeURIComponent(rawReg)}`,
    ];
    for (const url of regUrls) {
      try {
        const data = await fetchJsonWithTimeout(url, {}, 5000);
        if (data && Array.isArray(data.ac) && data.ac.length > 0) {
          return { ac: data.ac[0], matchedBy: 'registration', matchedQuery: rawReg };
        }
      } catch {}
    }
  }

  return null;
}

function buildCallsignCandidates(rawQuery) {
  const cleaned = rawQuery.trim().toUpperCase();
  const compact = cleaned.replace(/[\s-]+/g, '');
  const candidates = [];

  // Check IATA prefix like EK512, 6E2134, BA83
  const iataMatch = compact.match(/^([A-Z0-9]{2})0*(\d+[A-Z]?)$/);
  if (iataMatch && IATA_TO_ICAO[iataMatch[1]]) {
    const icao = IATA_TO_ICAO[iataMatch[1]];
    const num = iataMatch[2];
    candidates.push(`${icao}${num}`);
    if (/^\d{1,2}$/.test(num)) {
      candidates.push(`${icao}${num.padStart(3, '0')}`);
    }
  }

  // Also include raw compact callsign (e.g. UAE512, BAW83)
  candidates.push(compact);

  // If 3-letter ICAO with leading zeros like BAW083 -> BAW83
  const icaoZeroMatch = compact.match(/^([A-Z]{3})0+(\d+[A-Z]?)$/);
  if (icaoZeroMatch) {
    candidates.push(`${icaoZeroMatch[1]}${icaoZeroMatch[2]}`);
  }

  return {
    cleaned,
    compact,
    candidates: [...new Set(candidates)],
    looksLikeReg: cleaned.includes('-') || /^[A-Z]{1,2}[A-Z0-9]{3,5}$/.test(compact),
  };
}

async function trackFlight(rawQuery) {
  const { cleaned, compact, candidates, looksLikeReg } =
    buildCallsignCandidates(rawQuery);

  const liveMatch = await fetchByCallsignOrReg(
    candidates,
    looksLikeReg ? cleaned : null
  );

  // Also resolve route across candidates (works even when plane isn't currently airborne!)
  let route = null;
  const routeCandidates = liveMatch?.ac?.flight
    ? [liveMatch.ac.flight.trim().toUpperCase(), ...candidates]
    : candidates;

  for (const cs of [...new Set(routeCandidates)]) {
    if (cs.length < 3) continue;
    const found = await lookupRoute(cs);
    if (found) {
      route = found;
      break;
    }
  }

  if (liveMatch && liveMatch.ac) {
    const ac = liveMatch.ac;
    const callsign = (ac.flight || '').trim().toUpperCase() || compact;
    const onGround = ac.alt_baro === 'ground' || ac.alt_baro === 0;
    const altFt =
      typeof ac.alt_baro === 'number'
        ? Math.round(ac.alt_baro)
        : typeof ac.alt_geom === 'number'
        ? Math.round(ac.alt_geom)
        : null;
    const speedKt = typeof ac.gs === 'number' ? Math.round(ac.gs) : null;
    const speedKmh = speedKt !== null ? Math.round(speedKt * 1.852) : null;
    const track = typeof ac.track === 'number' ? Math.round(ac.track) : null;
    const verticalRate =
      typeof ac.baro_rate === 'number' ? Math.round(ac.baro_rate) : 0;

    let verticalStatus = 'cruising';
    if (onGround) verticalStatus = 'ground';
    else if (verticalRate > 250) verticalStatus = 'climbing';
    else if (verticalRate < -250) verticalStatus = 'descending';

    const aircraftInfo = ac.hex ? await lookupAircraft(ac.hex) : null;

    const plane = {
      live: true,
      status: onGround ? 'on_ground' : 'airborne',
      hex: ac.hex || '',
      callsign,
      iataFlight: route?.iataFlight || (compact !== callsign ? compact : null),
      registration: ac.r || aircraftInfo?.registration || null,
      airline:
        route?.airlineName ||
        guessAirline(callsign, ac.ownOp) ||
        aircraftInfo?.owner ||
        null,
      aircraftCode: ac.t || aircraftInfo?.aircraftCode || null,
      aircraftModel:
        formatAircraftModel(ac.t, ac.desc, ac.category) ||
        aircraftInfo?.aircraftModel ||
        'Unknown Aircraft',
      photoUrl: aircraftInfo?.photoUrl || null,
      lat: typeof ac.lat === 'number' ? ac.lat : null,
      lon: typeof ac.lon === 'number' ? ac.lon : null,
      altitudeFt: altFt,
      altitudeM: altFt !== null ? Math.round(altFt * FT_TO_M) : null,
      onGround,
      speedKt,
      speedKmh,
      track,
      verticalRate,
      verticalStatus,
      squawk: ac.squawk || null,
      route: route
        ? {
            ...route,
            progress:
              typeof ac.lat === 'number' && typeof ac.lon === 'number'
                ? computeRouteProgress(
                    { lat: ac.lat, lon: ac.lon, onGround, speedKmh },
                    route
                  )
                : null,
          }
        : null,
      fr24FlightUrl: `https://www.flightradar24.com/data/flights/${encodeURIComponent(
        (route?.iataFlight || compact).toLowerCase()
      )}`,
      fr24AircraftUrl:
        ac.r || aircraftInfo?.registration
          ? `https://www.flightradar24.com/data/aircraft/${encodeURIComponent(
              (ac.r || aircraftInfo.registration).toLowerCase()
            )}`
          : null,
    };

    return { found: true, timestamp: new Date().toISOString(), flight: plane };
  }

  // Not currently airborne — still return route/schedule metadata if known
  if (route) {
    let totalKm = null;
    if (
      Number.isFinite(route.origin?.lat) &&
      Number.isFinite(route.origin?.lon) &&
      Number.isFinite(route.destination?.lat) &&
      Number.isFinite(route.destination?.lon)
    ) {
      totalKm = Math.round(
        haversineKm(
          route.origin.lat,
          route.origin.lon,
          route.destination.lat,
          route.destination.lon
        )
      );
    }

    return {
      found: true,
      timestamp: new Date().toISOString(),
      flight: {
        live: false,
        status: 'not_airborne',
        callsign: candidates[0] || compact,
        iataFlight: route.iataFlight || compact,
        registration: null,
        airline: route.airlineName || guessAirline(candidates[0], null),
        aircraftCode: null,
        aircraftModel: 'Assigned closer to departure',
        photoUrl: null,
        lat: null,
        lon: null,
        altitudeFt: null,
        altitudeM: null,
        onGround: true,
        speedKt: null,
        speedKmh: null,
        track: null,
        verticalStatus: 'scheduled',
        route: {
          ...route,
          progress: totalKm
            ? {
                pct: 0,
                totalKm,
                totalMi: Math.round(totalKm * KM_TO_MI),
                remainingKm: totalKm,
                remainingMi: Math.round(totalKm * KM_TO_MI),
                etaMinutes: null,
              }
            : null,
        },
        fr24FlightUrl: `https://www.flightradar24.com/data/flights/${encodeURIComponent(
          (route.iataFlight || compact).toLowerCase()
        )}`,
        fr24AircraftUrl: null,
      },
    };
  }

  return {
    found: false,
    timestamp: new Date().toISOString(),
    query: cleaned,
    fr24FlightUrl: `https://www.flightradar24.com/data/flights/${encodeURIComponent(
      compact.toLowerCase()
    )}`,
    message:
      'Flight is not currently airborne and no route record was found in the open database.',
  };
}

module.exports = {
  getOverheadFlights,
  geocodePlace,
  trackFlight,
};
