import initSqlJs from 'sql.js';
import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'data', 'claimshield.db');

let db = null;

export async function getDb() {
  if (db) return db;

  const SQL = await initSqlJs();
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  if (fs.existsSync(DB_PATH)) {
    const buffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  // Create tables
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT,
      email TEXT UNIQUE,
      email_verified INTEGER DEFAULT 0,
      hashed_password TEXT,
      image TEXT,
      organization TEXT,
      role TEXT DEFAULT 'user',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS accounts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      type TEXT NOT NULL,
      provider TEXT NOT NULL,
      provider_account_id TEXT NOT NULL,
      refresh_token TEXT,
      access_token TEXT,
      expires_at INTEGER,
      token_type TEXT,
      scope TEXT,
      id_token TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE(provider, provider_account_id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      session_token TEXT UNIQUE NOT NULL,
      user_id TEXT NOT NULL,
      expires TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS subscriptions (
      id TEXT PRIMARY KEY,
      user_id TEXT UNIQUE NOT NULL,
      plan TEXT DEFAULT 'free_trial',
      status TEXT DEFAULT 'active',
      trial_ends_at TEXT,
      current_period_start TEXT DEFAULT (datetime('now')),
      current_period_end TEXT,
      claims_used INTEGER DEFAULT 0,
      claims_limit INTEGER DEFAULT 1000,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS scans (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      file_name TEXT,
      file_size INTEGER DEFAULT 0,
      total_claims INTEGER DEFAULT 0,
      flagged_claims INTEGER DEFAULT 0,
      critical_claims INTEGER DEFAULT 0,
      amount_at_risk REAL DEFAULT 0,
      estimated_savings REAL DEFAULT 0,
      model_accuracy REAL DEFAULT 0,
      status TEXT DEFAULT 'processing',
      results TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      completed_at TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS claims (
      id TEXT PRIMARY KEY,
      scan_id TEXT NOT NULL,
      claim_ref TEXT,
      patient_id TEXT,
      facility_name TEXT,
      facility_level INTEGER,
      county TEXT,
      procedure_code TEXT,
      procedure_name TEXT,
      icd11_code TEXT,
      amount REAL,
      billed_amount REAL,
      claim_date TEXT,
      submission_hour INTEGER,
      risk_score REAL DEFAULT 0,
      risk_level TEXT DEFAULT 'low',
      status TEXT DEFAULT 'pending',
      anomaly_type TEXT,
      anomaly_detail TEXT,
      rule_violations TEXT,
      ai_report TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (scan_id) REFERENCES scans(id) ON DELETE CASCADE
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      amount REAL,
      currency TEXT DEFAULT 'KES',
      method TEXT,
      status TEXT DEFAULT 'pending',
      reference TEXT,
      plan TEXT,
      mpesa_phone TEXT,
      mpesa_receipt TEXT,
      metadata TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      completed_at TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  saveDb();
  return db;
}

export function saveDb() {
  if (!db) return;
  const data = db.export();
  const buffer = Buffer.from(data);
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(DB_PATH, buffer);
}

// Helper: run query and return rows as objects
export async function query(sql, params = []) {
  const database = await getDb();
  const stmt = database.prepare(sql);
  if (params.length) stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

// Helper: run INSERT/UPDATE/DELETE
export async function execute(sql, params = []) {
  const database = await getDb();
  database.run(sql, params);
  saveDb();
}

// Helper: get single row
export async function queryOne(sql, params = []) {
  const rows = await query(sql, params);
  return rows[0] || null;
}
