import express from 'express';
import { createHmac, randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { db, ensureSample } from './db.mjs';

ensureSample();
const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '20kb' }));
const port = Number(process.env.PORT || 3001);
const secret = process.env.SESSION_SECRET || randomBytes(32).toString('hex');
if (process.env.NODE_ENV === 'production' && !process.env.SESSION_SECRET) throw new Error('SESSION_SECRET is required in production');
const hash = value => createHash('sha256').update(value).digest('hex');
const sign = value => createHmac('sha256', secret).update(value).digest('base64url');
const equal = (a,b) => { const x=Buffer.from(a), y=Buffer.from(b); return x.length===y.length && timingSafeEqual(x,y); };
const cookies = req => {
  const result = {};
  for (const part of (req.headers.cookie || '').split(';')) {
    const at = part.indexOf('=');
    if (at < 1) continue;
    try { result[part.slice(0, at).trim()] = decodeURIComponent(part.slice(at + 1)); } catch { /* Ignore malformed cookies. */ }
  }
  return result;
};
const safeText = (value,max=160) => typeof value === 'string' ? value.trim().slice(0,max) : '';
const allowedArt = ['sunrise','garden','golden','dusk','floral','terra'];
const invitationFor = tenantId => db.prepare('SELECT * FROM invitations WHERE tenant_id = ? ORDER BY id DESC LIMIT 1').get(tenantId);
const galleryFor = tenantId => db.prepare('SELECT id,title,css_art FROM gallery_items WHERE tenant_id = ? ORDER BY id DESC').all(tenantId);
function auth(req,res,next) {
  const [tenantIdRaw, token] = (cookies(req).session || '').split('.');
  const tenantId = Number(tenantIdRaw);
  if (!Number.isSafeInteger(tenantId) || !token) return res.status(401).json({ error:'Sign in required' });
  const session = db.prepare('SELECT tenant_id FROM sessions WHERE tenant_id = ? AND id_hash = ? AND expires_at > ?').get(tenantId,hash(token),Date.now());
  if (!session) return res.status(401).json({ error:'Sign in required' });
  req.tenantId = tenantId;
  next();
}
function sameOrigin(req,res,next) {
  const origin=req.headers.origin;
  if (origin && origin !== `${req.protocol}://${req.get('host')}` && origin !== process.env.CLIENT_ORIGIN) return res.status(403).json({error:'Invalid origin'});
  next();
}
app.use('/api',sameOrigin);
app.get('/api/health', (_req,res) => res.json({ok:true}));
app.post('/api/auth/login', (req,res) => {
  const slug=safeText(req.body.slug,50).toLowerCase(), email=safeText(req.body.email,254).toLowerCase(), password=req.body.password;
  if (!slug || !email || typeof password !== 'string' || !password || password.length > 1024) return res.status(400).json({error:'Slug, email and password required'});
  // Resolve the tenant by slug first; the email must belong to that tenant.
  // There is no lookup by email alone: every query is scoped by tenant id.
  const tenant=db.prepare('SELECT id,slug,name,owner_email,password_hash FROM tenants WHERE slug = ?').get(slug);
  const [salt,stored]=tenant?.password_hash.split(':') || [];
  const emailMatches=!!tenant && equal(tenant.owner_email,email);
  const valid=emailMatches && salt && stored && equal(scryptSync(password,salt,64).toString('hex'),stored);
  if (!valid) return res.status(401).json({error:'Invalid credentials'});
  const token=randomBytes(32).toString('base64url');
  db.prepare('INSERT INTO sessions (id_hash,tenant_id,expires_at) VALUES (?,?,?)').run(hash(token),tenant.id,Date.now()+7*86400000);
  res.cookie('session',`${tenant.id}.${token}`,{httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',maxAge:7*86400000,path:'/'});
  res.json({tenant:{id:tenant.id,slug:tenant.slug,name:tenant.name,email:tenant.owner_email}});
});
app.get('/api/auth/me',auth,(req,res) => {
  const tenant=db.prepare('SELECT id,slug,name,owner_email AS email FROM tenants WHERE id = ?').get(req.tenantId);
  res.json({tenant});
});
app.post('/api/auth/logout',auth,(req,res) => {
  const token=(cookies(req).session || '').split('.')[1];
  db.prepare('DELETE FROM sessions WHERE tenant_id = ? AND id_hash = ?').run(req.tenantId,hash(token));
  res.clearCookie('session',{path:'/'}).json({ok:true});
});
app.get('/api/public/:slug', (req,res) => {
  const tenant=db.prepare('SELECT id,slug,name FROM tenants WHERE slug = ?').get(req.params.slug);
  if (!tenant) return res.status(404).json({error:'Invitation not found'});
  const invitation=invitationFor(tenant.id);
  if (!invitation) return res.status(404).json({error:'Invitation not published'});
  res.json({tenant:{slug:tenant.slug,name:tenant.name},invitation:{...invitation,settings:JSON.parse(invitation.settings_json),settings_json:undefined,tenant_id:undefined},gallery:galleryFor(tenant.id)});
});
app.post('/api/public/:slug/rsvp', (req,res) => {
  const tenant=db.prepare('SELECT id FROM tenants WHERE slug = ?').get(req.params.slug);
  if (!tenant) return res.status(404).json({error:'Invitation not found'});
  const invitation=invitationFor(tenant.id);
  if (!invitation) return res.status(404).json({error:'Invitation not found'});
  const [encoded,signature]=(safeText(req.body.guest_token,1000)).split('.');
  if (!encoded || !signature || !equal(sign(encoded),signature)) return res.status(401).json({error:'A valid guest link is required to RSVP'});
  let guest;
  try { guest=JSON.parse(Buffer.from(encoded,'base64url').toString()); } catch { return res.status(401).json({error:'Invalid guest link'}); }
  if (guest.tenantId !== tenant.id || guest.invitationId !== invitation.id || !guest.name || guest.expires < Date.now()) return res.status(401).json({error:'Guest link expired or invalid'});
  if (typeof req.body.attending !== 'boolean') return res.status(400).json({error:'Choose an attendance option'});
  db.prepare(`INSERT INTO rsvps (tenant_id,invitation_id,guest_name,attending,message) VALUES (?,?,?,?,?) ON CONFLICT(tenant_id,invitation_id,guest_name) DO UPDATE SET attending=excluded.attending,message=excluded.message,created_at=CURRENT_TIMESTAMP`).run(tenant.id,invitation.id,guest.name,Number(req.body.attending),safeText(req.body.message,500));
  res.json({ok:true});
});
app.get('/api/admin/dashboard',auth,(req,res) => res.json({invitation:invitationFor(req.tenantId),gallery:galleryFor(req.tenantId),rsvps:db.prepare('SELECT id,guest_name,attending,message,created_at FROM rsvps WHERE tenant_id = ? ORDER BY created_at DESC').all(req.tenantId)}));
app.put('/api/admin/invitation',auth,(req,res) => {
  const title=safeText(req.body.title),a=safeText(req.body.couple_a),b=safeText(req.body.couple_b),date=safeText(req.body.event_date,10),venue=safeText(req.body.venue);
  if (!title || !a || !b || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !venue) return res.status(400).json({error:'Complete title, couple, date, and venue'});
  const input=req.body.settings || {};
  const settings={theme:['senja','khusyuk','ruang-putih'].includes(input.theme)?input.theme:'senja',intro:safeText(input.intro,400),address:safeText(input.address,200),map_url:safeText(input.map_url,500),akad_time:safeText(input.akad_time,30),resepsi_time:safeText(input.resepsi_time,30),bank_accounts:Array.isArray(input.bank_accounts)?input.bank_accounts.slice(0,3).map(x=>({bank:safeText(x.bank,80),number:safeText(x.number,80),name:safeText(x.name,80)})):[]};
  if (settings.map_url && !/^https:\/\//i.test(settings.map_url)) return res.status(400).json({error:'Map URL must start with https://'});
  const old=invitationFor(req.tenantId);
  if (old) db.prepare('UPDATE invitations SET title=?,couple_a=?,couple_b=?,event_date=?,venue=?,settings_json=? WHERE id=? AND tenant_id=?').run(title,a,b,date,venue,JSON.stringify(settings),old.id,req.tenantId);
  else db.prepare('INSERT INTO invitations (tenant_id,title,couple_a,couple_b,event_date,venue,settings_json) VALUES (?,?,?,?,?,?,?)').run(req.tenantId,title,a,b,date,venue,JSON.stringify(settings));
  res.json({invitation:invitationFor(req.tenantId)});
});
app.post('/api/admin/guest-link',auth,(req,res) => {
  const invitation=invitationFor(req.tenantId),name=safeText(req.body.name,100);
  if (!invitation || !name) return res.status(400).json({error:'Create an invitation and enter a guest name'});
  const encoded=Buffer.from(JSON.stringify({tenantId:req.tenantId,invitationId:invitation.id,name,expires:Date.now()+180*86400000})).toString('base64url');
  const slug=db.prepare('SELECT slug FROM tenants WHERE id = ?').get(req.tenantId).slug;
  const origin=process.env.PUBLIC_ORIGIN || process.env.CLIENT_ORIGIN || (process.env.NODE_ENV === 'production' ? '' : `http://localhost:${port}`);
  if (!origin || !/^https?:\/\/[^/]+$/.test(origin) || (process.env.NODE_ENV === 'production' && !origin.startsWith('https://'))) return res.status(503).json({error:'A valid PUBLIC_ORIGIN is required'});
  res.json({url:`${origin}/${slug}?guest=${encoded}.${sign(encoded)}`});
});
app.post('/api/admin/gallery',auth,(req,res) => {
  const title=safeText(req.body.title,100),art=safeText(req.body.css_art,30);
  if (!title || !allowedArt.includes(art)) return res.status(400).json({error:'Title and valid CSS art required'});
  const id=db.prepare('INSERT INTO gallery_items (tenant_id,title,css_art) VALUES (?,?,?)').run(req.tenantId,title,art).lastInsertRowid;
  res.json({item:db.prepare('SELECT id,title,css_art FROM gallery_items WHERE id = ? AND tenant_id = ?').get(id,req.tenantId)});
});
app.delete('/api/admin/gallery/:id',auth,(req,res) => {
  db.prepare('DELETE FROM gallery_items WHERE id = ? AND tenant_id = ?').run(req.params.id,req.tenantId);
  res.json({ok:true});
});
const dist=resolve(dirname(fileURLToPath(import.meta.url)),'../client/dist');
// Marketing landing page (Fase 2, MWF-20261220-001) — served at the exact
// root (/). The demo invitation (client/) moves to /sample and other tenant
// slugs. Mounted FIRST so GET / serves marketing/index.html; client assets
// are found via the client mount below (hashed filenames never collide).
const marketingDist=resolve(dirname(fileURLToPath(import.meta.url)),'../marketing/dist');
if (existsSync(marketingDist)) {
  app.use(express.static(marketingDist));
}
if (existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*',(_req,res)=>res.sendFile(resolve(dist,'index.html')));
}
app.listen(port,()=>console.log(`Wedding SaaS API listening on http://localhost:${port}`));
