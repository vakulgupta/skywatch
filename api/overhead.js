const { getOverheadFlights } = require('../lib/flightService');

module.exports = async function handler(req, res) {
  try {
    const lat = Number(req.query.lat);
    const lon = Number(req.query.lon);
    const radiusKm = Number(req.query.radiusKm || 30);

    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      return res.status(400).json({ error: 'Valid lat and lon parameters are required.' });
    }

    const data = await getOverheadFlights({ lat, lon, radiusKm });
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json(data);
  } catch (err) {
    return res.status(502).json({ error: err.message || 'Failed to fetch flight data' });
  }
};
