const pool = require('../helpers/database');

class LegacyController {
  async index(req, res) {
    try {
      res.render('legacy', {
        title: 'Legacy CSV Viewer',
        page: 'legacy'
      });
    } catch (error) {
      console.error('[Legacy] Error:', error);
      res.status(500).render('error', {
        title: 'Error',
        message: 'Failed to load legacy viewer'
      });
    }
  }

  async getData(req, res) {
    try {
      const limit = Math.min(parseInt(req.query.limit) || 100, 1000);
      
      const query = `
        SELECT 
          id,
          timestamp,
          recorded_at,
          voltage,
          temp,
          is_active,
          status,
          source_file,
          created_at
        FROM telemetry_legacy
        ORDER BY recorded_at DESC
        LIMIT $1
      `;

      const result = await pool.query(query, [limit]);

      res.json({
        success: true,
        count: result.rows.length,
        items: result.rows
      });
    } catch (error) {
      console.error('[Legacy] getData error:', error);
      res.status(500).json({
        success: false,
        error: error.message,
        items: []
      });
    }
  }
}

module.exports = new LegacyController();
