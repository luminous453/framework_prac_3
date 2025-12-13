const axios = require('axios');
const JwstHelper = require('../helpers/JwstHelper');
const cache = require('../helpers/cache');

class DashboardController {
  constructor() {
    this.rustBase = process.env.RUST_BASE || 'http://rust_iss:3000';
  }

  async getJson(url, queryParams = {}) {
    try {
      const response = await axios.get(url, {
        params: queryParams,
        timeout: 5000,
      });
      return response.data || {};
    } catch (error) {
      console.error(`[Dashboard] Error fetching ${url}:`, error.message);
      return {};
    }
  }

  async index(req, res) {
    try {
      // Fetch ISS data from Rust service
      const iss = await this.getJson(`${this.rustBase}/last`);

      const viewData = {
        title: 'ISS/OSDR Dashboard',
        iss: iss,
        trend: [],
        jw_gallery: [],
        jw_observation_raw: [],
        jw_observation_summary: [],
        jw_observation_images: [],
        jw_observation_files: [],
        metrics: {
          iss_speed: iss.payload?.velocity || null,
          iss_alt: iss.payload?.altitude || null,
          neo_total: 0,
        },
      };

      res.render('dashboard', viewData);
    } catch (error) {
      console.error('[Dashboard] Error:', error);
      res.status(500).render('error', {
        title: 'Error',
        message: 'Failed to load dashboard'
      });
    }
  }

  async issDashboard(req, res) {
    try {
      res.render('iss', { 
        title: 'ISS Monitoring', 
        page: 'iss' 
      });
    } catch (error) {
      console.error('[Dashboard] Error:', error);
      res.status(500).render('error', {
        title: 'Error',
        message: 'Failed to load ISS dashboard'
      });
    }
  }

  async jwstFeed(req, res) {
    try {
      const source = req.query.source || 'jpg';
      const suffix = String(req.query.suffix || '').trim();
      const program = String(req.query.program || '').trim();
      const instrument = String(req.query.instrument || '').trim().toUpperCase();
      const page = Math.max(1, parseInt(req.query.page) || 1);
      const perPage = Math.max(1, Math.min(60, parseInt(req.query.perPage) || 24));

      // Cache key for this specific query
      const cacheKey = `jwst:${source}:${suffix}:${program}:${instrument}:${page}:${perPage}`;
      
      // Try to get from cache (TTL: 5 minutes)
      const result = await cache.remember(cacheKey, async () => {
        const jwst = new JwstHelper();

        // Select endpoint based on source
        let path = 'all/type/jpg';
        if (source === 'suffix' && suffix) {
          path = `all/suffix/${suffix.replace(/^\//, '')}`;
        } else if (source === 'program' && program) {
          path = `program/id/${encodeURIComponent(program)}`;
        }

        const response = await jwst.get(path, { page, perPage });
        const list = response.body || response.data || (Array.isArray(response) ? response : []);

        const items = [];
        for (const item of list) {
          if (!item || typeof item !== 'object') continue;

          // Find valid image URL
          let url = null;
          const location = item.location || item.url || null;
          const thumbnail = item.thumbnail || null;

          for (const u of [location, thumbnail]) {
            if (typeof u === 'string' && /\.(jpg|jpeg|png)(\?.*)?$/i.test(u)) {
              url = u;
              break;
            }
          }

          if (!url) {
            url = JwstHelper.pickImageUrl(item);
          }

          if (!url) continue;

          // Filter by instrument
          const instList = [];
          const instruments = item.details?.instruments || [];
          for (const inst of instruments) {
            if (inst && inst.instrument) {
              instList.push(String(inst.instrument).toUpperCase());
            }
          }

          if (instrument && instList.length > 0 && !instList.includes(instrument)) {
            continue;
          }

          items.push({
            url: url,
            obs: String(item.observation_id || item.observationId || ''),
            program: String(item.program || ''),
            suffix: String(item.details?.suffix || item.suffix || ''),
            inst: instList,
            caption: [
              item.observation_id || item.id || '',
              'P' + (item.program || '-'),
              item.details?.suffix ? item.details.suffix : '',
              instList.length > 0 ? instList.join('/') : ''
            ].filter(Boolean).join(' · '),
            link: location || url,
          });

          if (items.length >= perPage) break;
        }

        return {
          source: path,
          count: items.length,
          items: items,
        };
      }, 300);

      res.json(result);
    } catch (error) {
      console.error('[Dashboard] JWST Feed error:', error);
      res.status(500).json({
        error: 'Failed to fetch JWST feed',
        source: '',
        count: 0,
        items: []
      });
    }
  }
}

module.exports = new DashboardController();
