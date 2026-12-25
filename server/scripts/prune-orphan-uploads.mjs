// Jalankan dari server/: node scripts/prune-orphan-uploads.mjs [--tenant <slug>] [--delete]
// Tanpa --delete, hanya tampilkan file yatim. --tenant membatasi pemeriksaan ke satu tenant.
import { existsSync, readdirSync, statSync, unlinkSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { db } from '../db.mjs';

const args = process.argv.slice(2);
const deleteFiles = args.includes('--delete');
const tenantFlag = args.indexOf('--tenant');
const validArgs = args.every((arg, index) => arg === '--delete' || arg === '--tenant' || (index === tenantFlag + 1 && tenantFlag !== -1));
if (!validArgs || (tenantFlag !== -1 && !args[tenantFlag + 1]) || args.filter(arg => arg === '--delete').length > 1 || args.filter(arg => arg === '--tenant').length > 1) {
  console.error('Usage: node scripts/prune-orphan-uploads.mjs [--tenant <slug>] [--delete]');
  process.exit(1);
}

const uploadRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../uploads');
const selectedTenant = tenantFlag === -1 ? null : db.prepare('SELECT id FROM tenants WHERE slug = ?').get(args[tenantFlag + 1]);
if (tenantFlag !== -1 && !selectedTenant) {
  console.error('Tenant tidak ditemukan');
  process.exit(1);
}

if (existsSync(uploadRoot)) {
  for (const folder of readdirSync(uploadRoot, { withFileTypes: true })) {
    if (!folder.isDirectory() || !/^[0-9]+$/.test(folder.name) || (selectedTenant && folder.name !== String(selectedTenant.id))) continue;
    const tenantId = Number(folder.name);
    const galleryUrls = new Set(db.prepare('SELECT photo_url FROM gallery_items WHERE tenant_id = ? AND photo_url IS NOT NULL').all(tenantId).map(row => row.photo_url));
    const settings = db.prepare('SELECT settings_json FROM invitations WHERE tenant_id = ?').all(tenantId).map(row => row.settings_json);
    const tenantFolder = join(uploadRoot, folder.name);
    for (const file of readdirSync(tenantFolder)) {
      if (!/^[a-f0-9]{32}\.(png|jpg|webp)$/.test(file)) continue;
      const path = join(tenantFolder, file);
      if (!statSync(path).isFile()) continue;
      const url = `/uploads/${folder.name}/${file}`;
      if (galleryUrls.has(url) || settings.some(json => json.includes(url))) continue;
      if (deleteFiles) unlinkSync(path);
      console.log(`${deleteFiles ? 'Dihapus' : 'Yatim'}: ${url}`);
    }
  }
}
