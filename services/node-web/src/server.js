require('dotenv').config();
const express = require('express');
const path = require('path');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet({
  contentSecurityPolicy: false, // Для работы inline scripts (можно настроить строже)
}));
app.use(compression());
app.use(morgan('combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../views'));

// Static files
app.use(express.static(path.join(__dirname, '../public')));

// Rate limiting middleware
const rateLimitMiddleware = require('./middleware/rateLimit');
app.use('/api/', rateLimitMiddleware);

// Routes
const routes = require('./routes');
app.use('/', routes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  const status = err.status || 500;
  res.status(status).json({
    error: err.message || 'Internal Server Error',
    status
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).render('error', {
    title: '404 Not Found',
    message: 'Page not found'
  });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`[node-web] Server listening on port ${PORT}`);
  console.log(`[node-web] Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
