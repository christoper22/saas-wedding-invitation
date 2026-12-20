import Database from 'better-sqlite3';
import { randomBytes, scryptSync } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const dbPath = resolve(process.env.DB_PATH || './data/app.db');
mkdirSync(dirname(dbPath), { recursive: true });
export const db = new Database(dbPath);
db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');
db.exec(`
CREATE TABLE IF NOT EXISTS tenants (id INTEGER PRIMARY KEY, slug TEXT NOT NULL UNIQUE, name TEXT NOT NULL, owner_email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS invitations (id INTEGER PRIMARY KEY, tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE, title TEXT NOT NULL, couple_a TEXT NOT NULL, couple_b TEXT NOT NULL, event_date TEXT NOT NULL, venue TEXT NOT NULL, settings_json TEXT NOT NULL DEFAULT '{}', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS rsvps (id INTEGER PRIMARY KEY, tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE, invitation_id INTEGER NOT NULL REFERENCES invitations(id) ON DELETE CASCADE, guest_name TEXT NOT NULL, attending INTEGER NOT NULL, message TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE(tenant_id, invitation_id, guest_name));
CREATE TABLE IF NOT EXISTS gallery_items (id INTEGER PRIMARY KEY, tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE, title TEXT NOT NULL, css_art TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS sessions (id_hash TEXT PRIMARY KEY, tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE, expires_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS idx_invitation_tenant ON invitations(tenant_id);
CREATE INDEX IF NOT EXISTS idx_rsvps_tenant ON rsvps(tenant_id, invitation_id);
CREATE INDEX IF NOT EXISTS idx_gallery_tenant ON gallery_items(tenant_id);
`);

export function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
}

export function ensureSample() {
  if (db.prepare('SELECT id FROM tenants WHERE slug = ?').get('sample')) return;
  const sample = db.transaction(() => {
    const tenantId = db.prepare('INSERT INTO tenants (slug,name,owner_email,password_hash) VALUES (?,?,?,?)').run('sample', 'SAMPLE · Senja di Taman', 'sample-owner@example.invalid', hashPassword(randomBytes(32).toString('hex'))).lastInsertRowid;
    db.prepare('INSERT INTO invitations (tenant_id,title,couple_a,couple_b,event_date,venue,settings_json) VALUES (?,?,?,?,?,?,?)').run(tenantId, 'SAMPLE · Senja di Taman', 'Aksara', 'Kirana', '2027-03-20', 'Taman Senja · Jakarta (SAMPLE)', JSON.stringify({ address: 'Jl. Taman Fiksi No. 20, Jakarta (SAMPLE)', map_url: 'https://www.openstreetmap.org', akad_time: '09.00', resepsi_time: '11.00–14.00', intro: 'Dua cerita bertemu, lalu tumbuh menjadi satu perjalanan.', bank_accounts: [{bank:'Bank Contoh (SAMPLE)', number:'0000 0000 0000', name:'Aksara & Kirana (SAMPLE)'}] }));
    const insert = db.prepare('INSERT INTO gallery_items (tenant_id,title,css_art) VALUES (?,?,?)');
    [['SAMPLE · Morning light','sunrise'],['SAMPLE · Garden','garden'],['SAMPLE · Golden hour','golden']].forEach(([title,cssArt]) => insert.run(tenantId,title,cssArt));
  });
  sample();
}
