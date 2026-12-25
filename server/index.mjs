import express from 'express';
import { createHmac, randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync, readFileSync, unlinkSync, readdirSync, statSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { db, ensureSample, hashPassword } from './db.mjs';

ensureSample();
const app = express();
app.disable('x-powered-by');
// Trust X-Forwarded-For only from same-host proxies (cloudflared/Nginx); external clients cannot spoof it.
app.set('trust proxy', 'loopback');
app.use(express.json({ limit: '20kb' }));
const port = Number(process.env.PORT || 3001);
const secret = process.env.SESSION_SECRET || randomBytes(32).toString('hex');
const uploadRoot=resolve(dirname(fileURLToPath(import.meta.url)),'uploads');
const loginFailures=new Map();
const dummySalt='00000000000000000000000000000000';
const dummyHash=scryptSync('dummy-password',dummySalt,64);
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
const galleryFor = tenantId => db.prepare('SELECT id,title,css_art,photo_url,hidden,sort_order FROM gallery_items WHERE tenant_id = ? ORDER BY sort_order ASC,id ASC').all(tenantId);
const publicGalleryFor = tenantId => db.prepare('SELECT id,title,css_art,photo_url FROM gallery_items WHERE tenant_id = ? AND hidden = 0 ORDER BY sort_order ASC,id ASC').all(tenantId);
const allowedThemes=tier=>tier==='premium'?['senja','khusyuk','ruang-putih']:['senja'];
const textField=(value,max,key)=>{if (value===undefined) return '';if(typeof value!=='string'||value.length>max) throw new Error(`${key}: teks maksimal ${max} karakter`);return value.trim()};
const fields={common:{intro:600,address:200,map_url:500,akad_time:30,resepsi_time:30,nickname_a:60,nickname_b:60,dresscode:160,song_url:500,whatsapp:30,cover_photo:500,couple_photo:500,thank_you:300},senja:{story:1000,sunset_mood:20,countdown_label:60},khusyuk:{prayer_choice:20,prayer_text:600,prayer_source:160,worship_place:160,officiant:160,worship_order:500},'ruang-putih':{cover_line:60,quick_date:100,quick_time:100,quick_place:100,closing_line:120}};
const prayers={syukur:'Ya Tuhan, tuntunlah langkah kami dalam kasih dan syukur.',kasih:'Semoga kasih dan kebaikan menyertai perjalanan kami.',damai:'Kiranya damai dan kebijaksanaan memenuhi rumah kami.'};
function validatedSettings(input,tenantId,tier){
  if(!input||typeof input!=='object'||Array.isArray(input)) throw new Error('Pengaturan tidak valid');
  const theme=input.theme;
  if(!allowedThemes(tier).includes(theme)) throw new Error('Tema tidak tersedia untuk tier ini');
  const allowed=new Set(['theme','bank_accounts',...Object.keys(fields.common),...Object.keys(fields[theme])]);
  if(Object.keys(input).some(key=>!allowed.has(key))) throw new Error('Field tidak diizinkan untuk tema ini');
  if(theme==='ruang-putih'&&typeof input.cover_line==='string'&&input.cover_line.length>60) throw new Error('terlalu panjang — potong jadi satu kalimat');
  const settings={theme};
  for(const [key,max] of Object.entries({...fields.common,...fields[theme]})) settings[key]=textField(input[key],max,key);
  for(const key of ['map_url','song_url']) if(settings[key]&&!/^https:\/\/[^\s]+$/i.test(settings[key])) throw new Error(`${key}: gunakan tautan HTTPS`);
  for(const key of ['cover_photo','couple_photo']) if(settings[key]&&!new RegExp(`^/uploads/${tenantId}/[a-f0-9]{32}\\.(png|jpg|webp)$`).test(settings[key])) throw new Error(`${key}: unggah foto melalui admin`);
  if(settings.whatsapp&&!/^\+?[0-9]{8,16}$/.test(settings.whatsapp)) throw new Error('Nomor WhatsApp tidak valid');
  if(theme==='senja'&&settings.sunset_mood&&!['lembut','hangat','temaram'].includes(settings.sunset_mood)) throw new Error('Nuansa senja tidak valid');
  if(theme==='khusyuk'){
    if(!['syukur','kasih','damai','sendiri',''].includes(settings.prayer_choice)) throw new Error('Pilihan doa tidak valid');
    if(settings.prayer_choice==='sendiri'&&(!settings.prayer_text||!settings.prayer_source)) throw new Error('Teks doa sendiri wajib mencantumkan sumber');
    if(settings.worship_order.split('\n').length>5) throw new Error('Urutan ibadah maksimal 5 baris');
  }
  if(!Array.isArray(input.bank_accounts)||input.bank_accounts.length>3) throw new Error('Maksimal 3 rekening');
  settings.bank_accounts=input.bank_accounts.map(x=>{if(!x||typeof x!=='object') throw new Error('Rekening tidak valid');return {bank:textField(x.bank,80,'bank'),number:textField(x.number,80,'number'),name:textField(x.name,80,'name')}});
  return settings;
}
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
app.use('/admin',(_req,res,next)=>{res.set({'X-Frame-Options':'DENY','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'"});next()});
app.get('/api/health', (_req,res) => res.json({ok:true}));
app.post('/api/auth/login', (req,res) => {
  const slug=safeText(req.body.slug,50).toLowerCase(), email=safeText(req.body.email,254).toLowerCase(), password=req.body.password;
  if (!slug || !email || typeof password !== 'string' || !password || password.length > 1024) return res.status(401).json({error:'Invalid credentials'});
  const limitKey=`${slug}:${req.ip}`;
  const now=Date.now();
  if (loginFailures.size > 500) {
    for (const [key,timestamps] of loginFailures) {
      if (timestamps.every(t=>now-t>=900000)) loginFailures.delete(key);
    }
  }
  const recent=(loginFailures.get(limitKey)||[]).filter(t=>now-t<900000);
  if(recent.length>=5) return res.status(429).json({error:'Invalid credentials'});
  // Resolve the tenant by slug first; the email must belong to that tenant.
  // There is no lookup by email alone: every query is scoped by tenant id.
  const tenant=db.prepare('SELECT id,slug,name,owner_email,password_hash,tier FROM tenants WHERE slug = ?').get(slug);
  const [salt,stored]=tenant?.password_hash.split(':') || [dummySalt,dummyHash.toString('hex')];
  const emailMatches=!!tenant && equal(tenant.owner_email,email);
  const derived=scryptSync(password,salt,64);
  const storedBytes=Buffer.from(stored,'hex');
  const hashMatches=storedBytes.length===derived.length && timingSafeEqual(derived,storedBytes);
  const valid=emailMatches && hashMatches;
  if (!valid) {recent.push(now);loginFailures.set(limitKey,recent);return res.status(401).json({error:'Invalid credentials'});}
  loginFailures.delete(limitKey);
  const token=randomBytes(32).toString('base64url');
  db.prepare('INSERT INTO sessions (id_hash,tenant_id,expires_at) VALUES (?,?,?)').run(hash(token),tenant.id,Date.now()+7*86400000);
  res.cookie('session',`${tenant.id}.${token}`,{httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',maxAge:7*86400000,path:'/'});
  res.json({tenant:{id:tenant.id,slug:tenant.slug,name:tenant.name,email:tenant.owner_email,tier:tenant.tier}});
});
app.get('/api/auth/me',auth,(req,res) => {
  const tenant=db.prepare('SELECT id,slug,name,owner_email AS email,tier FROM tenants WHERE id = ?').get(req.tenantId);
  res.json({tenant});
});
app.post('/api/auth/logout',auth,(req,res) => {
  const token=(cookies(req).session || '').split('.')[1];
  db.prepare('DELETE FROM sessions WHERE tenant_id = ? AND id_hash = ?').run(req.tenantId,hash(token));
  res.clearCookie('session',{path:'/'}).json({ok:true});
});
app.post('/api/admin/password',auth,(req,res)=>{
  const {old_password,new_password}=req.body;
  if(typeof old_password!=='string'||typeof new_password!=='string'||new_password.length<12||new_password.length>1024) return res.status(400).json({error:'Password baru minimal 12 karakter'});
  const tenant=db.prepare('SELECT password_hash FROM tenants WHERE id = ?').get(req.tenantId);
  const [salt,stored]=tenant.password_hash.split(':');
  if(!equal(scryptSync(old_password,salt,64).toString('hex'),stored)) return res.status(401).json({error:'Password lama salah'});
  db.prepare('UPDATE tenants SET password_hash = ? WHERE id = ?').run(hashPassword(new_password),req.tenantId);
  db.prepare('DELETE FROM sessions WHERE tenant_id = ?').run(req.tenantId);
  res.clearCookie('session',{path:'/'}).json({ok:true});
});
app.post('/api/admin/logout-all',auth,(req,res)=>{db.prepare('DELETE FROM sessions WHERE tenant_id = ?').run(req.tenantId);res.clearCookie('session',{path:'/'}).json({ok:true})});
app.get('/api/public/:slug', (req,res) => {
  const tenant=db.prepare('SELECT id,slug,name FROM tenants WHERE slug = ?').get(req.params.slug);
  if (!tenant) return res.status(404).json({error:'Invitation not found'});
  const invitation=invitationFor(tenant.id);
  if (!invitation) return res.status(404).json({error:'Invitation not published'});
  res.json({tenant:{slug:tenant.slug,name:tenant.name},invitation:{...invitation,settings:JSON.parse(invitation.settings_json),settings_json:undefined,tenant_id:undefined},gallery:publicGalleryFor(tenant.id)});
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
app.get('/api/admin/dashboard',auth,(req,res) => {const invitation=invitationFor(req.tenantId);res.json({invitation,gallery:galleryFor(req.tenantId),guests:invitation?db.prepare('SELECT g.*,r.attending,r.message FROM guests g LEFT JOIN rsvps r ON r.tenant_id=g.tenant_id AND r.invitation_id=g.invitation_id AND r.guest_name=g.name WHERE g.tenant_id = ? AND g.invitation_id = ? ORDER BY g.name').all(req.tenantId,invitation.id):[],tier:db.prepare('SELECT tier FROM tenants WHERE id = ?').get(req.tenantId).tier})});
app.put('/api/admin/invitation',auth,(req,res) => {
  for(const key of ['title','couple_a','couple_b','venue']) if(typeof req.body[key]!=='string'||req.body[key].length>160) return res.status(400).json({error:`${key}: maksimal 160 karakter`});
  const title=safeText(req.body.title),a=safeText(req.body.couple_a),b=safeText(req.body.couple_b),date=safeText(req.body.event_date,10),venue=safeText(req.body.venue);
  if (!title || !a || !b || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !venue) return res.status(400).json({error:'Complete title, couple, date, and venue'});
  let settings;
  try{settings=validatedSettings(req.body.settings,req.tenantId,db.prepare('SELECT tier FROM tenants WHERE id = ?').get(req.tenantId).tier)}catch(error){return res.status(400).json({error:error.message})}
  const old=invitationFor(req.tenantId);
  if (old) db.prepare('UPDATE invitations SET title=?,couple_a=?,couple_b=?,event_date=?,venue=?,settings_json=? WHERE id=? AND tenant_id=?').run(title,a,b,date,venue,JSON.stringify(settings),old.id,req.tenantId);
  else db.prepare('INSERT INTO invitations (tenant_id,title,couple_a,couple_b,event_date,venue,settings_json) VALUES (?,?,?,?,?,?,?)').run(req.tenantId,title,a,b,date,venue,JSON.stringify(settings));
  res.json({invitation:invitationFor(req.tenantId)});
});
app.post('/api/admin/guest-link',auth,(req,res) => {
  const invitation=invitationFor(req.tenantId),name=safeText(req.body.name,100);
  if (!invitation || !name) return res.status(400).json({error:'Create an invitation and enter a guest name'});
  const partySize=Number(req.body.party_size||1);
  if(!Number.isSafeInteger(partySize)||partySize<1||partySize>20) return res.status(400).json({error:'Jumlah tamu harus 1–20'});
  if(req.body.preview!==true) db.prepare('INSERT INTO guests (tenant_id,invitation_id,name,party_size) VALUES (?,?,?,?) ON CONFLICT(tenant_id,invitation_id,name) DO UPDATE SET party_size=excluded.party_size').run(req.tenantId,invitation.id,name,partySize);
  const encoded=Buffer.from(JSON.stringify({tenantId:req.tenantId,invitationId:invitation.id,name,expires:Date.now()+180*86400000})).toString('base64url');
  const slug=db.prepare('SELECT slug FROM tenants WHERE id = ?').get(req.tenantId).slug;
  const origin=process.env.PUBLIC_ORIGIN || process.env.CLIENT_ORIGIN || (process.env.NODE_ENV === 'production' ? '' : `http://localhost:${port}`);
  if (!origin || !/^https?:\/\/[^/]+$/.test(origin) || (process.env.NODE_ENV === 'production' && !origin.startsWith('https://'))) return res.status(503).json({error:'A valid PUBLIC_ORIGIN is required'});
  res.json({url:`${origin}/${slug}?guest=${encoded}.${sign(encoded)}`});
});
app.patch('/api/admin/guests/:id',auth,(req,res)=>{
  const invitation=invitationFor(req.tenantId);
  if(!invitation) return res.status(404).json({error:'Tamu tidak ditemukan'});
  const guest=db.prepare('SELECT id FROM guests WHERE id = ? AND tenant_id = ? AND invitation_id = ?').get(req.params.id,req.tenantId,invitation.id);
  if(!guest) return res.status(404).json({error:'Tamu tidak ditemukan'});
  const partySize=Number(req.body.party_size);
  if(!Number.isSafeInteger(partySize)||partySize<1||partySize>20||typeof req.body.notes!=='string'||req.body.notes.length>500) return res.status(400).json({error:'Jumlah tamu atau catatan tidak valid'});
  db.prepare('UPDATE guests SET party_size = ?,notes = ? WHERE id = ? AND tenant_id = ? AND invitation_id = ?').run(partySize,req.body.notes.trim(),guest.id,req.tenantId,invitation.id);
  res.json({ok:true});
});
app.post('/api/admin/gallery',auth,(req,res) => {
  const title=safeText(req.body.title,100),art=safeText(req.body.css_art,30);
  if (!title || !allowedArt.includes(art)) return res.status(400).json({error:'Title and valid CSS art required'});
  if(db.prepare('SELECT count(*) AS n FROM gallery_items WHERE tenant_id = ?').get(req.tenantId).n>=20) return res.status(400).json({error:'Maksimal 20 foto/karya'});
  const order=db.prepare('SELECT coalesce(max(sort_order),0)+1 AS n FROM gallery_items WHERE tenant_id = ?').get(req.tenantId).n;
  const id=db.prepare('INSERT INTO gallery_items (tenant_id,title,css_art,sort_order) VALUES (?,?,?,?)').run(req.tenantId,title,art,order).lastInsertRowid;
  res.json({item:db.prepare('SELECT * FROM gallery_items WHERE id = ? AND tenant_id = ?').get(id,req.tenantId)});
});
app.post('/api/admin/upload',auth,express.raw({type:['image/png','image/jpeg','image/webp'],limit:'5mb'}),(req,res)=>{
  if(!Buffer.isBuffer(req.body)||!req.body.length||req.body.length>5*1024*1024) return res.status(400).json({error:'Foto maksimal 5 MB, format PNG/JPEG/WebP'});
  const b=req.body;
  const kind=b.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex'))?'png':b.subarray(0,3).equals(Buffer.from('ffd8ff','hex'))?'jpg':b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP'?'webp':'';
  const mime={'png':'image/png','jpg':'image/jpeg','webp':'image/webp'}[kind];
  if(!kind||req.headers['content-type']!==mime) return res.status(400).json({error:'Format foto tidak cocok'});
  const folder=join(uploadRoot,String(req.tenantId));mkdirSync(folder,{recursive:true});
  const files=readdirSync(folder).map(name=>statSync(join(folder,name))).filter(stat=>stat.isFile());
  // 20 item galeri + cover + couple = 22 foto; 3 slot untuk unggahan yang sedang diproses.
  if(files.length>=25) return res.status(400).json({error:'Maksimal 25 foto per tenant'});
  if(files.reduce((total,file)=>total+file.size,0)+b.length>100*1024*1024) return res.status(400).json({error:'Total ukuran foto per tenant maksimal 100 MB'});
  const filename=`${randomBytes(16).toString('hex')}.${kind}`;
  writeFileSync(join(folder,filename),b,{flag:'wx'});
  res.json({url:`/uploads/${req.tenantId}/${filename}`});
});
app.post('/api/admin/gallery/photo',auth,(req,res)=>{
  const {photo_url}=req.body,title=safeText(req.body.title,100);
  if(!title||typeof photo_url!=='string'||!new RegExp(`^/uploads/${req.tenantId}/[a-f0-9]{32}\\.(png|jpg|webp)$`).test(photo_url)||!existsSync(join(uploadRoot,String(req.tenantId),photo_url.split('/').pop()))) return res.status(400).json({error:'Foto unggahan tidak valid'});
  if(db.prepare('SELECT count(*) AS n FROM gallery_items WHERE tenant_id = ?').get(req.tenantId).n>=20) return res.status(400).json({error:'Maksimal 20 foto/karya'});
  const order=db.prepare('SELECT coalesce(max(sort_order),0)+1 AS n FROM gallery_items WHERE tenant_id = ?').get(req.tenantId).n;
  // Existing SQLite tables retain css_art NOT NULL; 'photo' is a harmless marker.
  const id=db.prepare('INSERT INTO gallery_items (tenant_id,title,css_art,photo_url,sort_order) VALUES (?,?,?,?,?)').run(req.tenantId,title,'photo',photo_url,order).lastInsertRowid;
  res.json({item:db.prepare('SELECT * FROM gallery_items WHERE id = ? AND tenant_id = ?').get(id,req.tenantId)});
});
app.patch('/api/admin/gallery/:id',auth,(req,res)=>{
  const item=db.prepare('SELECT id FROM gallery_items WHERE id = ? AND tenant_id = ?').get(req.params.id,req.tenantId);
  if(!item) return res.status(404).json({error:'Foto tidak ditemukan'});
  if(typeof req.body.hidden!=='boolean') return res.status(400).json({error:'Status sembunyi tidak valid'});
  db.prepare('UPDATE gallery_items SET hidden = ? WHERE id = ? AND tenant_id = ?').run(Number(req.body.hidden),item.id,req.tenantId);
  res.json({ok:true});
});
app.put('/api/admin/gallery/order',auth,(req,res)=>{
  const ids=req.body.ids,existing=galleryFor(req.tenantId).map(x=>x.id);
  if(!Array.isArray(ids)||ids.length!==existing.length||new Set(ids).size!==ids.length||ids.some(id=>!existing.includes(id))) return res.status(404).json({error:'Foto tidak ditemukan'});
  db.transaction(()=>ids.forEach((id,index)=>db.prepare('UPDATE gallery_items SET sort_order = ? WHERE id = ? AND tenant_id = ?').run(index,id,req.tenantId)))();
  res.json({ok:true});
});
app.delete('/api/admin/gallery/:id',auth,(req,res) => {
  const item=db.prepare('SELECT photo_url FROM gallery_items WHERE id = ? AND tenant_id = ?').get(req.params.id,req.tenantId);
  if(!item) return res.status(404).json({error:'Foto tidak ditemukan'});
  db.prepare('DELETE FROM gallery_items WHERE id = ? AND tenant_id = ?').run(req.params.id,req.tenantId);
  if(item.photo_url){const inUse=db.prepare('SELECT id FROM gallery_items WHERE tenant_id = ? AND photo_url = ?').get(req.tenantId,item.photo_url)||db.prepare('SELECT id FROM invitations WHERE tenant_id = ? AND settings_json LIKE ?').get(req.tenantId,`%${item.photo_url}%`);const path=join(uploadRoot,String(req.tenantId),item.photo_url.split('/').pop());if(!inUse&&existsSync(path)) unlinkSync(path)}
  res.json({ok:true});
});
app.get('/uploads/:tenantId/:filename',(req,res)=>{
  if(!/^\d+$/.test(req.params.tenantId)||! /^[a-f0-9]{32}\.(png|jpg|webp)$/.test(req.params.filename)) return res.sendStatus(404);
  const url=`/uploads/${req.params.tenantId}/${req.params.filename}`;
  const [cookieTenant,token]=(cookies(req).session||'').split('.');
  const editor=Number(cookieTenant)===Number(req.params.tenantId)&&token&&db.prepare('SELECT id_hash FROM sessions WHERE tenant_id = ? AND id_hash = ? AND expires_at > ?').get(req.params.tenantId,hash(token),Date.now());
  const used=editor||db.prepare('SELECT id FROM gallery_items WHERE tenant_id = ? AND photo_url = ? AND hidden = 0').get(req.params.tenantId,url)||db.prepare('SELECT id FROM invitations WHERE tenant_id = ? AND settings_json LIKE ?').get(req.params.tenantId,`%${url}%`);
  if(!used) return res.sendStatus(404);
  const path=join(uploadRoot,req.params.tenantId,req.params.filename);
  if(!existsSync(path)) return res.sendStatus(404);
  res.type({'png':'image/png','jpg':'image/jpeg','webp':'image/webp'}[req.params.filename.split('.').pop()]).set('X-Content-Type-Options','nosniff').sendFile(path);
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
