const { getOverheadFlights } = require('./_flightService');

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

module.exports = async function handler(req, res) {
  try {
    const reqUrl = new URL(req.url || '/', 'http://localhost');
    const latRaw = reqUrl.searchParams.get('lat');
    const lonRaw = reqUrl.searchParams.get('lon');
    const lat = latRaw !== null && latRaw !== '' ? Number(latRaw) : NaN;
    const lon = lonRaw !== null && lonRaw !== '' ? Number(lonRaw) : NaN;
    const radiusKm = Number(reqUrl.searchParams.get('radiusKm') || 30);

    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      return sendJson(res, 400, {
        error: 'Valid lat and lon parameters are required.',
      });
    }

    const data = await getOverheadFlights({ lat, lon, radiusKm });
    return sendJson(res, 200, data);
  } catch (err) {
    return sendJson(res, 502, {
      error: (err && err.message) || 'Failed to fetch flight data',
    });
  }
};
