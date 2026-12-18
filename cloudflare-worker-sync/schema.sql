CREATE TABLE IF NOT EXISTS vaults (
  vault_id TEXT PRIMARY KEY,
  auth_hash TEXT NOT NULL,
  rev INTEGER NOT NULL,
  payload_b64 TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  last_access_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_vaults_last_access ON vaults (last_access_at);
