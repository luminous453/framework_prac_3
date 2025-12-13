const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST || 'db',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_DATABASE || 'monolith',
  user: process.env.DB_USERNAME || 'monouser',
  password: process.env.DB_PASSWORD || 'monopass',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

pool.on('error', (err) => {
  console.error('[PostgreSQL] Unexpected error:', err);
});

pool.on('connect', () => {
  console.log('[PostgreSQL] Database connected');
});

/**
 * Execute a query
 * @param {string} text - SQL query
 * @param {Array} params - Query parameters
 * @returns {Promise<Object>} - Query result
 */
async function query(text, params) {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log('[PostgreSQL] Query executed', { duration, rows: res.rowCount });
    return res;
  } catch (error) {
    console.error('[PostgreSQL] Query error:', error.message);
    throw error;
  }
}

/**
 * Get a client from the pool
 * @returns {Promise<Object>} - PostgreSQL client
 */
async function getClient() {
  const client = await pool.connect();
  return client;
}

module.exports = {
  query,
  getClient,
  pool
};
