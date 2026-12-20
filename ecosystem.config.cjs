// PM2 config for UndangKita (saas-wedding-invitation) on serverhp.
// Reads .env next to this file (never committed) and passes it to the app.
// No secret is stored in this file.
const { readFileSync, existsSync } = require('node:fs');
const { resolve } = require('node:path');

const env = {};
const envFile = resolve(__dirname, '.env');
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const at = trimmed.indexOf('=');
    if (at < 1) continue;
    env[trimmed.slice(0, at).trim()] = trimmed.slice(at + 1).trim();
  }
}

module.exports = {
  apps: [{
    name: 'saas_undangankita',
    script: 'server/index.mjs',
    cwd: __dirname,
    autorestart: true,
    max_memory_restart: '512M',
    env: {
      NODE_ENV: 'production',
      ...env,
    },
  }],
};
