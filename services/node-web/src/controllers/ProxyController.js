const axios = require('axios');

class ProxyController {
  constructor() {
    this.rustBase = process.env.RUST_BASE || 'http://rust_iss:3000';
  }

  async pipe(path, req, res) {
    const url = `${this.rustBase}${path}`;
    
    try {
      const response = await axios.get(url, {
        timeout: 5000,
        validateStatus: () => true, // Accept any status code
      });

      let body = response.data;
      
      // Ensure valid JSON response
      if (!body || (typeof body === 'string' && body.trim() === '')) {
        body = {};
      }

      res.status(response.status).json(body);
    } catch (error) {
      console.error(`[Proxy] Error fetching ${url}:`, error.message);
      res.status(200).json({ error: 'upstream' });
    }
  }

  async last(req, res) {
    await this.pipe('/last', req, res);
  }

  async trend(req, res) {
    const queryString = req.url.split('?')[1] || '';
    const path = queryString ? `/iss/trend?${queryString}` : '/iss/trend';
    await this.pipe(path, req, res);
  }
}

module.exports = new ProxyController();
