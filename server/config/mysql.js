const mysql = require('mysql2/promise');
require('dotenv').config();

let pool = null;

/**
 * Creates and returns a MySQL2 promise-based connection pool.
 * Automatically initializes the database and tables on first connection.
 */
async function getPool() {
  if (pool) return pool;

  try {
    // First connect without a database to create it if needed
    const initConn = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      multipleStatements: true
    });

    await initConn.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'phishing_detector'}\``);
    await initConn.end();

    pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'phishing_detector',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    // Auto-initialize tables
    await initializeTables();

    console.log('[MySQL] ✅ Connected to database successfully.');
    return pool;

  } catch (err) {
    console.error('[MySQL] ❌ Database connection failed:', err.message);
    console.warn('[MySQL] ⚠️  Falling back to in-memory mock store. Data will NOT persist.');
    pool = createMockPool();
    return pool;
  }
}

/**
 * Create all required tables if they don't exist.
 */
async function initializeTables() {
  const createTablesSql = `
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS threat_reports (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NULL,
      type ENUM('URL', 'message') NOT NULL,
      input_content TEXT NOT NULL,
      overall_score DECIMAL(5,2) NOT NULL,
      classification ENUM('Safe', 'Suspicious', 'Phishing', 'Malicious') NOT NULL,
      explanation TEXT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS agent_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      report_id INT NOT NULL,
      agent_name VARCHAR(100) NOT NULL,
      score DECIMAL(5,2) NOT NULL,
      status VARCHAR(50) NOT NULL,
      details TEXT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (report_id) REFERENCES threat_reports(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS feedback (
      id INT AUTO_INCREMENT PRIMARY KEY,
      report_id INT NOT NULL,
      user_id INT NULL,
      user_feedback ENUM('Safe', 'Suspicious', 'Phishing', 'Malicious') NOT NULL,
      comments TEXT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (report_id) REFERENCES threat_reports(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS linked_platforms (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      platform_name VARCHAR(100) NOT NULL,
      email_username VARCHAR(255) NOT NULL,
      status ENUM('Safe', 'Breached') DEFAULT 'Safe',
      breach_count INT DEFAULT 0,
      breach_details TEXT NULL,
      last_scanned TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE KEY unique_user_platform (user_id, platform_name, email_username)
    );
  `;

  const conn = await pool.getConnection();
  try {
    // Execute each statement individually to avoid multipleStatements requirement on pool
    const statements = createTablesSql
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    for (const stmt of statements) {
      await conn.query(stmt);
    }
    console.log('[MySQL] ✅ All tables initialized.');
  } finally {
    conn.release();
  }
}

/**
 * In-memory mock store used as fallback when MySQL is unavailable.
 * Stores data in RAM — resets on server restart.
 */
function createMockPool() {
  const store = {
    users: [],
    threat_reports: [],
    agent_logs: [],
    feedback: [],
    linked_platforms: [],
    nextId: { users: 1, threat_reports: 1, agent_logs: 1, feedback: 1, linked_platforms: 1 }
  };

  return {
    query: async (sql, params = []) => {
      const s = sql.trim().toUpperCase();

      if (s.startsWith('SELECT')) {
        // Simple table routing
        if (s.includes('THREAT_REPORTS') && s.includes('USER_ID = ?')) {
          const userId = params[0];
          const rows = store.threat_reports.filter(r => r.user_id == userId);
          return [rows.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))];
        }
        if (s.includes('THREAT_REPORTS') && s.includes('ID = ?')) {
          const id = params[0]; const uid = params[1];
          return [store.threat_reports.filter(r => r.id == id && r.user_id == uid)];
        }
        if (s.includes('AGENT_LOGS') && s.includes('REPORT_ID = ?')) {
          return [store.agent_logs.filter(l => l.report_id == params[0])];
        }
        if (s.includes('LINKED_PLATFORMS')) {
          return [store.linked_platforms.filter(p => p.user_id == params[0])];
        }
        if (s.includes('USERS')) {
          if (params[0]) return [store.users.filter(u => u.email === params[0])];
          return [store.users];
        }
        return [[]];
      }

      if (s.startsWith('INSERT INTO USERS')) {
        const id = store.nextId.users++;
        const row = { id, email: params[0], password: params[1], created_at: new Date() };
        store.users.push(row);
        return [{ insertId: id, affectedRows: 1 }];
      }

      if (s.startsWith('INSERT INTO THREAT_REPORTS')) {
        const id = store.nextId.threat_reports++;
        const row = {
          id, user_id: params[0], type: params[1], input_content: params[2],
          overall_score: params[3], classification: params[4], explanation: params[5],
          created_at: new Date()
        };
        store.threat_reports.push(row);
        return [{ insertId: id, affectedRows: 1 }];
      }

      if (s.startsWith('INSERT INTO AGENT_LOGS')) {
        const id = store.nextId.agent_logs++;
        const row = {
          id, report_id: params[0], agent_name: params[1], score: params[2],
          status: params[3], details: params[4], created_at: new Date()
        };
        store.agent_logs.push(row);
        return [{ insertId: id, affectedRows: 1 }];
      }

      if (s.startsWith('INSERT INTO FEEDBACK') || s.startsWith('INSERT IGNORE INTO FEEDBACK')) {
        const id = store.nextId.feedback++;
        const row = {
          id, report_id: params[0], user_id: params[1],
          user_feedback: params[2], comments: params[3], created_at: new Date()
        };
        store.feedback.push(row);
        return [{ insertId: id, affectedRows: 1 }];
      }

      if (s.startsWith('REPLACE INTO LINKED_PLATFORMS') || s.startsWith('INSERT INTO LINKED_PLATFORMS')) {
        const existing = store.linked_platforms.findIndex(
          p => p.user_id == params[0] && p.platform_name == params[1] && p.email_username == params[2]
        );
        const row = {
          user_id: params[0], platform_name: params[1], email_username: params[2],
          status: params[3], breach_count: params[4], breach_details: params[5],
          last_scanned: new Date()
        };
        if (existing >= 0) {
          store.linked_platforms[existing] = { ...store.linked_platforms[existing], ...row };
        } else {
          const id = store.nextId.linked_platforms++;
          store.linked_platforms.push({ id, ...row });
        }
        return [{ insertId: row.id || 0, affectedRows: 1 }];
      }

      return [{ affectedRows: 0 }];
    },
    getConnection: async () => ({
      query: async (sql, params) => this.query(sql, params),
      release: () => {}
    }),
    end: async () => {}
  };
}

// Proxy object that lazily initializes the pool on first use
const db = {
  async query(sql, params) {
    const p = await getPool();
    const result = await p.query(sql, params);
    // mysql2 returns [rows, fields] — we return just the rows for convenience
    return Array.isArray(result) ? result[0] : result;
  },
  async getConnection() {
    const p = await getPool();
    return p.getConnection();
  }
};

// Eagerly initialize on module load (non-blocking)
getPool().catch(() => {});

module.exports = db;
