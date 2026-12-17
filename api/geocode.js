const { geocodePlace } = require('../lib/flightService');

module.exports = async function handler(req, res) {
  try {
    const q = String(req.query.q || '').trim();
    if (q.length < 2) {
      return res.status(400).json({ error: 'Please enter at least 2 characters.' });
    }
    const results = await geocodePlace(q);
    return res.status(200).json({ results });
  } catch (err) {
    return res.status(502).json({ error: err.message || 'Geocoding failed' });
  }
};
