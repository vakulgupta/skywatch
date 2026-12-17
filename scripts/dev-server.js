const http = require('http');
const fs = require('fs');
const path = require('path');
const {
  getOverheadFlights,
  geocodePlace,
  trackFlight,
} = require('../api/_flightService');

const PORT = Number(process.env.PORT) || 3456;
const PUBLIC_DIR = path.join(__dirname, '..', 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

    if (reqUrl.pathname === '/api/overhead') {
      const lat = Number(reqUrl.searchParams.get('lat'));
      const lon = Number(reqUrl.searchParams.get('lon'));
      const radiusKm = Number(reqUrl.searchParams.get('radiusKm') || 30);

      if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
        return sendJson(res, 400, { error: 'Valid lat and lon parameters are required.' });
      }
      const data = await getOverheadFlights({ lat, lon, radiusKm });
      return sendJson(res, 200, data);
    }

    if (reqUrl.pathname === '/api/geocode') {
      const q = (reqUrl.searchParams.get('q') || '').trim();
      if (q.length < 2) {
        return sendJson(res, 400, { error: 'Please enter at least 2 characters.' });
      }
      const results = await geocodePlace(q);
      return sendJson(res, 200, { results });
    }

    if (reqUrl.pathname === '/api/track') {
      const q = (reqUrl.searchParams.get('q') || '').trim();
      if (q.length < 3) {
        return sendJson(res, 400, {
          error: 'Enter a flight number (e.g. EK512, BA83, 6E2134) or tail registration.',
        });
      }
      const data = await trackFlight(q);
      return sendJson(res, 200, data);
    }

    let safePath = decodeURIComponent(reqUrl.pathname);
    if (safePath === '/') safePath = '/index.html';
    const filePath = path.normalize(path.join(PUBLIC_DIR, safePath));

    if (!filePath.startsWith(PUBLIC_DIR)) {
      res.writeHead(403);
      return res.end('Forbidden');
    }

    fs.readFile(filePath, (err, content) => {
      if (err) {
        if (err.code === 'ENOENT') {
          res.writeHead(404);
          return res.end('Not found');
        }
        res.writeHead(500);
        return res.end('Server error');
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
        'Cache-Control':
          ext === '.html' || ext === '.js' || ext === '.css'
            ? 'no-cache'
            : 'public, max-age=3600',
      });
      res.end(content);
    });
  } catch (err) {
    console.error('[SkyWatch error]', err);
    sendJson(res, 502, {
      error: err.message || 'Failed to fetch flight data',
    });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`SkyWatch is running at http://localhost:${PORT}`);
});
