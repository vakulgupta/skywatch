const { geocodePlace } = require('./_flightService');

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

module.exports = async function handler(req, res) {
  try {
    const reqUrl = new URL(req.url || '/', 'http://localhost');
    const q = (reqUrl.searchParams.get('q') || '').trim();
    if (q.length < 2) {
      return sendJson(res, 400, {
        error: 'Please enter at least 2 characters.',
      });
    }

    const results = await geocodePlace(q);
    return sendJson(res, 200, { results });
  } catch (err) {
    return sendJson(res, 502, {
      error: (err && err.message) || 'Geocoding failed',
    });
  }
};
