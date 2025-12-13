const express = require('express');
const router = express.Router();

// Controllers
const DashboardController = require('../controllers/DashboardController');
const ProxyController = require('../controllers/ProxyController');
const OsdrController = require('../controllers/OsdrController');
const AstroController = require('../controllers/AstroController');
const CmsController = require('../controllers/CmsController');
const LegacyController = require('../controllers/LegacyController');

// Validators
const { jwstFeedValidator, osdrListValidator } = require('../validators/jwstValidator');
const { astroEventsValidator } = require('../validators/astroValidator');

// Root redirect to ISS (main dashboard)
router.get('/', (req, res) => DashboardController.issDashboard(req, res));

// Dashboard pages
router.get('/dashboard', (req, res) => DashboardController.issDashboard(req, res));
router.get('/iss', (req, res) => DashboardController.issDashboard(req, res));
router.get('/jwst', (req, res) => res.render('jwst', { title: 'JWST Gallery', page: 'jwst' }));
router.get('/osdr', osdrListValidator, (req, res) => OsdrController.index(req, res));
router.get('/astro', (req, res) => res.render('astro', { title: 'Astro Events', page: 'astro' }));
router.get('/legacy', (req, res) => LegacyController.index(req, res));

// API: Proxy to rust_iss
router.get('/api/iss/last', (req, res) => ProxyController.last(req, res));
router.get('/api/iss/trend', (req, res) => ProxyController.trend(req, res));

// API: JWST feed
router.get('/api/jwst/feed', jwstFeedValidator, (req, res) => DashboardController.jwstFeed(req, res));

// API: Astro events
router.get('/api/astro/events', astroEventsValidator, (req, res) => AstroController.events(req, res));

// API: Legacy telemetry data
router.get('/api/legacy/data', (req, res) => LegacyController.getData(req, res));

// API: OSDR list
router.get('/api/osdr/list', (req, res) => OsdrController.apiList(req, res));

// CMS pages
router.get('/page/:slug', (req, res) => CmsController.page(req, res));

module.exports = router;
