const axios = require('axios');
const cache = require('../helpers/cache');

class AstroController {
  async events(req, res) {
    try {
      const lat = parseFloat(req.query.lat) || 55.7558;
      const lon = parseFloat(req.query.lon) || 37.6176;
      const days = Math.max(1, Math.min(30, parseInt(req.query.days) || 7));

      const appId = process.env.ASTRO_APP_ID || '';
      const secret = process.env.ASTRO_APP_SECRET || '';

      if (!appId || !secret) {
        return res.status(500).json({
          error: 'Missing ASTRO_APP_ID/ASTRO_APP_SECRET'
        });
      }

      // Calculate date range
      const from = new Date().toISOString().split('T')[0];
      const toDate = new Date();
      toDate.setDate(toDate.getDate() + days);
      const to = toDate.toISOString().split('T')[0];

      // Cache key
      const cacheKey = `astro:${lat}:${lon}:${from}:${to}`;

      // Try cache first (TTL: 30 minutes)
      const result = await cache.remember(cacheKey, async () => {
        const auth = Buffer.from(`${appId}:${secret}`).toString('base64');
        const url = 'https://api.astronomyapi.com/api/v2/bodies/events';

        const response = await axios.get(url, {
          params: { latitude: lat, longitude: lon, from, to },
          headers: {
            'Authorization': `Basic ${auth}`,
            'Content-Type': 'application/json',
            'User-Agent': 'monolith-iss/1.0',
          },
          timeout: 25000,
        });

        return response.data || {};
      }, 1800);

      res.json(result);
    } catch (error) {
      console.error('[Astro] Error:', error.message);
      
      if (error.response) {
        return res.status(error.response.status || 500).json({
          error: error.message,
          code: error.response.status,
          raw: error.response.data
        });
      }

      res.status(500).json({
        error: 'Failed to fetch astronomical events',
        message: error.message
      });
    }
  }
}

module.exports = new AstroController();
