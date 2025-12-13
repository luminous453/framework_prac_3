const axios = require('axios');

class OsdrController {
  constructor() {
    this.rustBase = process.env.RUST_BASE || 'http://rust_iss:3000';
  }

  async index(req, res) {
    try {
      const limit = req.query.limit || '20';
      const url = `${this.rustBase}/osdr/list?limit=${limit}`;

      const response = await axios.get(url, {
        timeout: 5000,
      }).catch(() => ({ data: { items: [] } }));

      const data = response.data || { items: [] };
      let items = data.items || [];

      // Flatten OSDR data structure (ported from PHP)
      items = this.flattenOsdr(items);

      res.render('osdr', {
        title: 'OSDR Data',
        items: items,
        src: url,
        page: 'osdr'
      });
    } catch (error) {
      console.error('[OSDR] Error:', error);
      res.status(500).render('error', {
        title: 'Error',
        message: 'Failed to load OSDR data'
      });
    }
  }

  flattenOsdr(items) {
    const output = [];

    for (const row of items) {
      const raw = row.raw || {};

      if (typeof raw === 'object' && this.looksOsdrDict(raw)) {
        // Process dictionary structure
        for (const [key, value] of Object.entries(raw)) {
          if (typeof value !== 'object' || value === null) continue;

          const restUrl = value.REST_URL || value.rest_url || value.rest || null;
          let title = value.title || value.name || null;

          // Fallback: use last segment of URL as title
          if (!title && typeof restUrl === 'string') {
            title = restUrl.split('/').filter(Boolean).pop();
          }

          output.push({
            id: row.id,
            dataset_id: key,
            title: title,
            status: row.status || null,
            updated_at: row.updated_at || null,
            inserted_at: row.inserted_at || null,
            rest_url: restUrl,
            raw: value,
          });
        }
      } else {
        // Regular row structure
        row.rest_url = (typeof raw === 'object') 
          ? (raw.REST_URL || raw.rest_url || null) 
          : null;
        output.push(row);
      }
    }

    return output;
  }

  looksOsdrDict(raw) {
    if (typeof raw !== 'object' || raw === null) return false;

    for (const [key, value] of Object.entries(raw)) {
      // Check for "OSD-xxx" keys
      if (typeof key === 'string' && key.startsWith('OSD-')) {
        return true;
      }
      
      // Check for REST_URL in values
      if (typeof value === 'object' && value !== null) {
        if (value.REST_URL || value.rest_url) {
          return true;
        }
      }
    }

    return false;
  }
}

module.exports = new OsdrController();
