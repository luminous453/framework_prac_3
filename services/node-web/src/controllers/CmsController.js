const db = require('../helpers/database');
const cache = require('../helpers/cache');

class CmsController {
  async page(req, res) {
    try {
      const slug = req.params.slug;
      
      // Cache CMS pages (TTL: 10 minutes)
      const cacheKey = `cms:page:${slug}`;
      const page = await cache.remember(cacheKey, async () => {
        const result = await db.query(
          'SELECT title, content FROM cms_blocks WHERE slug = $1 AND is_active = TRUE LIMIT 1',
          [slug]
        );
        return result.rows[0] || null;
      }, 600);

      if (!page) {
        return res.status(404).render('error', {
          title: '404 Not Found',
          message: 'Page not found'
        });
      }

      res.render('page', {
        title: page.title,
        html: page.content
      });
    } catch (error) {
      console.error('[CMS] Error:', error);
      res.status(500).render('error', {
        title: 'Error',
        message: 'Failed to load page'
      });
    }
  }

  async getBlock(slug) {
    try {
      const cacheKey = `cms:block:${slug}`;
      const block = await cache.remember(cacheKey, async () => {
        const result = await db.query(
          'SELECT content FROM cms_blocks WHERE slug = $1 AND is_active = TRUE LIMIT 1',
          [slug]
        );
        return result.rows[0] || null;
      }, 600);

      return block ? block.content : null;
    } catch (error) {
      console.error('[CMS] Get block error:', error);
      return null;
    }
  }
}

module.exports = new CmsController();
