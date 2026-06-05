const { Pool } = require("pg")

function createPool() {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    throw new Error("DATABASE_URL is required (see backend/.env.example)")
  }
  return new Pool({ connectionString })
}

async function migrate(pool) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      role TEXT NOT NULL,
      name TEXT NOT NULL,
      name_np TEXT,
      phone TEXT,
      username TEXT,
      password_hash TEXT,
      otp_code TEXT,
      dept_id TEXT,
      dept TEXT,
      designation TEXT,
      province TEXT,
      district TEXT,
      municipality TEXT,
      ward TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS applications (
      id TEXT PRIMARY KEY,
      citizen_id TEXT NOT NULL,
      dept_id TEXT NOT NULL,
      status TEXT NOT NULL,
      submitted_date TEXT NOT NULL,
      data_json JSONB NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id BIGSERIAL PRIMARY KEY,
      app_id TEXT NOT NULL,
      actor_id TEXT NOT NULL,
      actor_name TEXT NOT NULL,
      actor_role TEXT NOT NULL,
      action TEXT NOT NULL,
      timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      old_status TEXT,
      new_status TEXT,
      meta_json JSONB
    );

    CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
    CREATE INDEX IF NOT EXISTS idx_apps_dept ON applications(dept_id);
    CREATE INDEX IF NOT EXISTS idx_apps_citizen ON applications(citizen_id);
    CREATE INDEX IF NOT EXISTS idx_audit_app ON audit_logs(app_id);

    ALTER TABLE users ADD COLUMN IF NOT EXISTS province TEXT;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS district TEXT;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS municipality TEXT;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS ward TEXT;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS department TEXT;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS active BOOLEAN NOT NULL DEFAULT TRUE;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS pis_synced_at TIMESTAMPTZ;

    CREATE INDEX IF NOT EXISTS idx_users_office ON users(province, district, municipality, ward);
  `)
}

module.exports = { createPool, migrate }
