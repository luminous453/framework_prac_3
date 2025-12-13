const axios = require('axios');

class OsdrController {
  constructor() {
    this.rustBase = process.env.RUST_BASE || 'http://rust_iss:3000';
    this.cachedData = null;
    this.cacheTime = null;
    this.cacheDuration = 5 * 60 * 1000;
  }

  async index(req, res) {
    try {
      res.render('osdr', {
        title: 'OSDR Data',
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

  async getAllData() {
    const now = Date.now();
    if (this.cachedData && this.cacheTime && (now - this.cacheTime < this.cacheDuration)) {
      console.log('[OSDR API] Using cached data');
      return this.cachedData;
    }

    console.log('[OSDR API] Fetching fresh data from Rust...');
    const url = `${this.rustBase}/osdr/list?limit=100`;

    const response = await axios.get(url, {
      timeout: 10000,
    }).catch(() => ({ data: { items: [] } }));

    const data = response.data || { items: [] };
    let items = data.items || [];

    console.log(`[OSDR API] Rust returned ${items.length} items`);

    items = this.flattenOsdr(items);
    
    console.log(`[OSDR API] After flatten: ${items.length} items`);

    this.cachedData = items;
    this.cacheTime = now;

    return items;
  }

  async apiList(req, res) {
    try {
      const limit = parseInt(req.query.limit) || 25;
      const page = parseInt(req.query.page) || 1;
      const offset = (page - 1) * limit;

      const allItems = await this.getAllData();
      
      const paginatedItems = allItems.slice(offset, offset + limit);
      
      console.log(`[OSDR API] Sending ${paginatedItems.length} items (limit: ${limit}, page: ${page}, offset: ${offset})`);

      res.json({
        success: true,
        items: paginatedItems,
        page: page,
        limit: limit,
        total: allItems.length
      });
    } catch (error) {
      console.error('[OSDR API] Error:', error);
      res.status(500).json({
        success: false,
        error: error.message,
        items: []
      });
    }
  }
}

module.exports = new OsdrController();
