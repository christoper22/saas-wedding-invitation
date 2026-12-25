import { db, hashPassword } from '../db.mjs';

const [slug, name, email, password, tier='dasar'] = process.argv.slice(2);
if (!slug || !name || !email || !password || !/^[a-z0-9-]{2,50}$/.test(slug) || password.length < 12 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !['dasar','premium'].includes(tier)) {
  console.error('Usage: npm run create-tenant -- <slug> <name> <email> <password> [dasar|premium] (password: at least 12 characters)');
  process.exit(1);
}
if (['admin','api','sample'].includes(slug)) { console.error('That slug is reserved.'); process.exit(1); }
try {
  db.prepare('INSERT INTO tenants (slug,name,owner_email,password_hash,tier) VALUES (?,?,?,?,?)').run(slug, name, email.toLowerCase(), hashPassword(password), tier);
  console.log(`Tenant created. Public URL: http://localhost:${process.env.PORT || 3001}/${slug}`);
  console.log('Sign in at /admin to create the invitation.');
} catch (error) {
  console.error(error.code === 'SQLITE_CONSTRAINT_UNIQUE' ? 'Slug or email already exists.' : error.message);
  process.exit(1);
}
