const { trackFlight } = require('./_flightService');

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
    if (q.length < 3) {
      return sendJson(res, 400, {
        error: 'Enter a flight number (e.g. EK512, BA83, 6E2134) or tail registration.',
      });
    }

    const data = await trackFlight(q);
    return sendJson(res, 200, data);
  } catch (err) {
    return sendJson(res, 502, {
      error: (err && err.message) || 'Failed to track flight',
    });
  }
};
