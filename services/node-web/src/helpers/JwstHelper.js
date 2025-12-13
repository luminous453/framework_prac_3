const axios = require('axios');

class JwstHelper {
  constructor() {
    this.host = (process.env.JWST_HOST || 'https://api.jwstapi.com').replace(/\/$/, '');
    this.apiKey = process.env.JWST_API_KEY || '';
    this.email = process.env.JWST_EMAIL || null;
  }

  async get(path, queryParams = {}) {
    const url = `${this.host}/${path.replace(/^\//, '')}`;
    const headers = {
      'x-api-key': this.apiKey,
    };
    
    if (this.email) {
      headers['email'] = this.email;
    }

    try {
      const response = await axios.get(url, {
        params: queryParams,
        headers: headers,
        timeout: 30000,
      });
      
      return response.data || {};
    } catch (error) {
      console.error('[JwstHelper] Error:', error.message);
      return {};
    }
  }

  /**
   * Searches for the first valid image URL in nested object structure
   * @param {Object} obj - Object to search
   * @returns {string|null} - First valid image URL found
   */
  static pickImageUrl(obj) {
    const stack = [obj];
    
    while (stack.length > 0) {
      const current = stack.pop();
      
      if (!current || typeof current !== 'object') continue;
      
      for (const [key, value] of Object.entries(current)) {
        if (typeof value === 'string' && /^https?:\/\/.*\.(jpg|jpeg|png)$/i.test(value)) {
          return value;
        }
        if (typeof value === 'object' && value !== null) {
          stack.push(value);
        }
      }
    }
    
    return null;
  }
}

module.exports = JwstHelper;
