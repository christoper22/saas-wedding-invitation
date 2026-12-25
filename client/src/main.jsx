import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const api = async (path, options={}) => {
  const response=await fetch(`/api${path}`,{credentials:'same-origin',headers:{'Content-Type':'application/json'},...options});
  const data=await response.json();
  if (!response.ok) throw new Error(data.error || 'Request failed');
  return data;
};
const fmtDate = date => new Intl.DateTimeFormat('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Jakarta'}).format(new Date(`${date}T00:00:00+07:00`));

// Tema undangan. 'senja' = tema 1 "Senja di Taman" (default). Tema dipilih
// per tenant (settings.theme) dan bisa di-override untuk preview demo via
// ?theme= (client-side saja, tanpa ubah database). Tema yang belum dibangun
// jatuh kembali ke 'senja'.
const THEMES = ['senja', 'khusyuk', 'ruang-putih'];
const BUILT_THEMES = ['senja', 'khusyuk', 'ruang-putih'];
const resolveTheme = (settings) => {
  const param = new URLSearchParams(location.search).get('theme');
  if (BUILT_THEMES.includes(param)) return param;
  if (settings && BUILT_THEMES.includes(settings.theme)) return settings.theme;
  return 'senja';
};
function Countdown({date}) {
  const [now,setNow]=useState(Date.now());
  useEffect(()=>{const t=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(t)},[]);
  const left=Math.max(0,new Date(`${date}T09:00:00+07:00`).getTime()-now);
  const values=[['Hari',Math.floor(left/86400000)],['Jam',Math.floor(left/3600000)%24],['Menit',Math.floor(left/60000)%60],['Detik',Math.floor(left/1000)%60]];
  return <div className="countdown">{values.map(([label,value])=><div key={label}><strong>{String(value).padStart(2,'0')}</strong><span>{label}</span></div>)}</div>;
}
function HeroDepth({quiet=false, prayer=false}) {
  return <div className="hero-depth" aria-hidden="true"><i data-depth={prayer?'.02':quiet?'.04':'.08'}/><i data-depth={prayer?'.03':quiet?'.06':'.16'}/><i data-depth={prayer?'.04':quiet?'.08':'.24'}/></div>;
}
// Topbar — brand adalah nama tema.
function Topbar({theme}) {
  return <div className="topbar">
    {theme === 'khusyuk' ? <span className="brand">khusyuk</span>
      : theme === 'ruang-putih' ? <span className="brand">ruang putih</span>
      : <span className="brand">senja<span>di taman</span></span>}
    <span>THE WEDDING INVITATION</span>
  </div>;
}
// RSVP — dipakai semua tema; kicker beda per tema, isi formulir sama.
function RsvpSection({slug, guestName, guestToken, attending, setAttending, message, setMessage, onSubmit, status, kicker}) {
  return <section className="rsvp section" id="rsvp"><span className="section-kicker">{kicker}</span><div className="rsvp-layout"><div><h2>Kami menunggu<br/><i>kehadiranmu.</i></h2><p>Konfirmasi kehadiran Anda melalui tautan tamu yang dibagikan oleh pasangan.</p></div><form onSubmit={onSubmit}><label>Nama tamu<input value={guestName} readOnly placeholder="Buka tautan tamu Anda"/></label><label>Kehadiran</label><div className="radio-row"><button type="button" className={attending===true?'selected':''} onClick={()=>setAttending(true)}>Ya, saya hadir</button><button type="button" className={attending===false?'selected':''} onClick={()=>setAttending(false)}>Maaf, tidak hadir</button></div><label>Pesan untuk pasangan<textarea value={message} onChange={e=>setMessage(e.target.value)} placeholder="Tulis doa dan harapan…" maxLength={500}/></label><button className="button primary" disabled={!guestToken || attending===null}>Kirim RSVP <span>↗</span></button>{!guestToken && <p className="form-note">Minta tautan tamu pribadi kepada pasangan untuk mengirim RSVP.</p>}{status && <p role="status" className="form-note">{status}</p>}</form></div></section>;
}
// Amplop digital — dipakai semua tema; kicker beda per tema.
function EnvelopeSection({slug, settings, kicker}) {
  return <section className="envelope section"><span className="section-kicker">{kicker}</span><h2>Tanda <i>kasih.</i></h2><p>Doa dan kehadiran Anda adalah hadiah terindah. Jika ingin memberikan tanda kasih, informasi berikut tersedia di bawah.</p><div className="bank-grid">{(settings.bank_accounts || []).map((bank,index)=><div className="bank-card" key={index}><span>{slug==='sample'?'SAMPLE · BUKAN REKENING NYATA':'DIGITAL ENVELOPE'}</span><h3>{bank.bank}</h3><strong>{bank.number}</strong><p>{bank.name}</p></div>)}</div></section>;
}
// Footer — dipakai semua tema; brand adalah nama tema.
function SiteFooter({theme, coupleA, coupleB, slug}) {
  return <footer>
    {theme === 'khusyuk' ? <span className="brand">khusyuk</span>
      : theme === 'ruang-putih' ? <span className="brand">ruang putih</span>
      : <span className="brand">senja<span>di taman</span></span>}
    <h2>{coupleA} <i>&</i> {coupleB}</h2><p>Terima kasih telah menjadi bagian dari cerita kami.</p>{slug==='sample' && <small>SAMPLE DEMO · All names, accounts and artwork are fictional.</small>}
  </footer>;
}
// Tema 1 "Senja di Taman" — JSX tidak diubah dari versi live (regresi nol).
// <main> tanpa class tema (Senja adalah default; tidak ada override CSS).
function SenjaLayout({slug, i, s, gallery, rsvp}) {
  return <main className="public-page">
    {slug==='sample' && <div className="sample-banner">SAMPLE · Undangan fiktif untuk demonstrasi. Nama, lokasi, rekening, dan galeri adalah contoh.</div>}
    <Topbar theme="senja" />
    <section className="hero"><div className="hero-art"><div className="hero-sky"/><div className="depth-layer sun-layer" data-depth=".08"><div className="sun"/></div><div className="depth-layer" data-depth=".12"><div className="hill hill-far"/></div><div className="depth-layer" data-depth=".19"><div className="hill hill-back"/></div><div className="depth-layer" data-depth=".27"><div className="hill hill-front"/></div><div className="hero-foreground" aria-hidden="true"/><div className="light-particles" aria-hidden="true">{Array.from({length:10},(_,n)=><i key={n}/>)}</div><span className="art-stamp">A CELEBRATION OF LOVE</span></div><div className="hero-copy"><div className="eyebrow">Dengan penuh syukur dan bahagia</div><div className="hero-line"/><p className="small-caps">THE WEDDING OF</p><h1>{i.couple_a}<em>&</em>{i.couple_b}</h1><p className="hero-date">{fmtDate(i.event_date)}</p><Countdown date={i.event_date}/><a className="button primary" href="#details">Lihat Undangan <span>↗</span></a></div></section>
    <section className="intro section" id="intro"><span className="section-kicker">01 / OUR STORY</span><div className="intro-content"><h2>Setiap kisah punya<br/><i>awal yang indah.</i></h2><p>{s.intro || 'Bersama, kami menulis babak baru dalam perjalanan ini.'}</p>{slug==='sample' && <p className="sample-note">SAMPLE · Kisah pasangan fiktif untuk demonstrasi produk.</p>}</div><div className="flower">✿</div></section>
    <section className="details section" id="details"><span className="section-kicker">02 / THE CELEBRATION</span><h2>Hari yang <i>istimewa</i></h2><p className="lead">Dengan segala kerendahan hati, kami mengundang Anda untuk hadir dan berbagi kebahagiaan bersama kami.</p><div className="event-grid"><article className="event-card"><span className="event-num">I.</span><h3>Akad Nikah</h3><div className="divider"/><p>{fmtDate(i.event_date)}</p><strong>{s.akad_time || '09.00'} WIB</strong></article><article className="event-card"><span className="event-num">II.</span><h3>Resepsi</h3><div className="divider"/><p>{fmtDate(i.event_date)}</p><strong>{s.resepsi_time || '11.00–14.00'} WIB</strong></article></div></section>
    <section className="venue section"><span className="section-kicker">03 / THE PLACE</span><div className="venue-layout"><div><h2>Tempat kita<br/><i>berjumpa.</i></h2><p className="venue-name">{i.venue}</p><p>{s.address}</p>{s.map_url && <a className="text-link" href={s.map_url} target="_blank" rel="noopener noreferrer">Buka Peta <span>↗</span></a>}</div><div className="venue-art"><div className="venue-circle"/><span>✳</span></div></div></section>
    <section className="gallery section"><span className="section-kicker">04 / LITTLE MOMENTS</span><div className="section-heading"><h2>Galeri <i>cerita.</i></h2><p>Potongan warna dari kisah yang sedang tumbuh.</p></div><div className="gallery-grid">{gallery.map((item,index)=><div className={`gallery-card art-${item.css_art}`} key={item.id}><span className="gallery-index">0{index+1}</span><div className="gallery-label">{item.title}<small>{slug==='sample'?'SAMPLE · ':''}CSS ART</small></div></div>)}</div></section>
    <RsvpSection slug={slug} kicker="05 / YOUR REPLY" {...rsvp} />
    <EnvelopeSection slug={slug} settings={s} kicker="06 / A TOKEN OF LOVE" />
    <SiteFooter theme="senja" coupleA={i.couple_a} coupleB={i.couple_b} slug={slug} />
  </main>;
}
// Tema 2 "Khusyuk" (sakral) — lihat DESIGN-tema-2.md. Varian struktural:
// cover tanpa foto besar + garis doa, doa pembuka, dua kartu mempelai
// vertikal, satu kartu jadwal (waktu besar, peta di bawah, countdown kecil
// di bawah), galeri vertikal 3 foto, RSVP, amplop, penutup.
function KhusyukLayout({slug, i, s, gallery, rsvp}) {
  return <main className="public-page theme-khusyuk">
    {slug==='sample' && <div className="sample-banner">SAMPLE · Undangan fiktif untuk demonstrasi. Nama, lokasi, rekening, dan galeri adalah contoh.</div>}
    <Topbar theme="khusyuk" />
    <div className="prayer-line" aria-hidden="true" />
    <section className="hero khusyuk-hero"><HeroDepth prayer/><div className="hero-copy"><div className="prayer-dot" aria-hidden="true" /><div className="eyebrow">Dengan penuh syukur dan bahagia</div><p className="small-caps">THE WEDDING OF</p><h1>{i.couple_a}<em>&</em>{i.couple_b}</h1><p className="hero-date">{fmtDate(i.event_date)}</p><a className="button primary" href="#jadwal">Lihat Undangan <span>↗</span></a></div></section>
    <section className="section prayer" id="doa"><span className="section-kicker">01 / DOA PEMBUKA</span><p className="prayer-text">{s.intro || 'Bersama, kami menulis babak baru dalam perjalanan ini.'}</p>{slug==='sample' && <p className="sample-note">SAMPLE · Kisah pasangan fiktif untuk demonstrasi produk.</p>}</section>
    <section className="section couple"><span className="section-kicker">02 / MEMPELAI</span><div className="couple-grid"><article className="couple-card"><span className="couple-num">I.</span><h3>{i.couple_a}</h3></article><article className="couple-card"><span className="couple-num">II.</span><h3>{i.couple_b}</h3></article></div></section>
    <section className="section schedule" id="jadwal"><span className="section-kicker">03 / JADWAL</span><article className="schedule-card"><h3>Akad Nikah</h3><p>{fmtDate(i.event_date)}</p><strong>{s.akad_time || '09.00'} WIB</strong><div className="divider" /><h3>Resepsi</h3><p>{fmtDate(i.event_date)}</p><strong>{s.resepsi_time || '11.00–14.00'} WIB</strong><div className="divider" /><p className="venue-name">{i.venue}</p><p>{s.address}</p></article>{s.map_url && <a className="text-link" href={s.map_url} target="_blank" rel="noopener noreferrer">Buka Peta <span>↗</span></a>}<div className="countdown-small"><Countdown date={i.event_date} /></div></section>
    <section className="section gallery"><span className="section-kicker">04 / GALERI</span><div className="section-heading"><h2>Galeri.</h2></div><div className="gallery-vertical">{gallery.slice(0,3).map((item,index)=><div className={`gallery-card art-${item.css_art}`} key={item.id}><span className="gallery-index">0{index+1}</span><div className="gallery-label">{item.title}<small>{slug==='sample'?'SAMPLE · ':''}CSS ART</small></div></div>)}</div></section>
    <RsvpSection slug={slug} kicker="05 / RSVP" {...rsvp} />
    <EnvelopeSection slug={slug} settings={s} kicker="06 / AMPLOP" />
    <SiteFooter theme="khusyuk" coupleA={i.couple_a} coupleB={i.couple_b} slug={slug} />
  </main>;
}
// Tema 3 "Ruang Putih" (modern minimal) — lihat DESIGN-tema-3.md.
// Varian struktural: cover satu kalimat besar + foto kecil di samping,
// info cepat 3 baris, nama pasangan saja, jadwal + peta satu baris,
// galeri strip horizontal (swipe), RSVP tersingkat, amplop, penutup
// satu baris. Tanpa countdown besar, tanpa ornamen.
function RuangPutihLayout({slug, i, s, gallery, rsvp}) {
  return <main className="public-page theme-ruang-putih">
    {slug==='sample' && <div className="sample-banner">SAMPLE · Undangan fiktif untuk demonstrasi. Nama, lokasi, rekening, dan galeri adalah contoh.</div>}
    <Topbar theme="ruang-putih" />
    <section className="hero rp-hero"><HeroDepth quiet/><div className="rp-hero-copy"><h1>{i.couple_a}<em>&</em>{i.couple_b}</h1><p className="hero-date">{fmtDate(i.event_date)}</p><a className="button primary" href="#jadwal">Lihat Undangan <span>↗</span></a></div><div className="rp-hero-art" aria-hidden="true"><div className="rp-art" /></div></section>
    <section className="section quick-info"><div className="quick-line"><span>Tanggal</span><strong>{fmtDate(i.event_date)}</strong></div><div className="quick-line"><span>Waktu</span><strong>{s.akad_time || '09.00'} &amp; {s.resepsi_time || '11.00–14.00'} WIB</strong></div><div className="quick-line"><span>Tempat</span><strong>{i.venue}</strong></div></section>
    <section className="section couple-names"><h2>{i.couple_a} <i>&</i> {i.couple_b}</h2></section>
    <section className="section schedule" id="jadwal"><div className="schedule-line"><div className="schedule-item"><h3>Akad Nikah</h3><p>{fmtDate(i.event_date)}</p><strong>{s.akad_time || '09.00'} WIB</strong></div><div className="schedule-item"><h3>Resepsi</h3><p>{fmtDate(i.event_date)}</p><strong>{s.resepsi_time || '11.00–14.00'} WIB</strong></div>{s.map_url && <a className="text-link" href={s.map_url} target="_blank" rel="noopener noreferrer">Buka Peta <span>↗</span></a>}</div></section>
    <section className="section gallery"><div className="gallery-strip">{gallery.map((item,index)=><div className="rp-gallery-item" key={item.id}><div className={`gallery-card art-${item.css_art}`}><span className="gallery-index">0{index+1}</span><div className="gallery-label">{item.title}<small>{slug==='sample'?'SAMPLE · ':''}CSS ART</small></div></div></div>)}</div></section>
    <RsvpSection slug={slug} kicker="RSVP" {...rsvp} />
    <EnvelopeSection slug={slug} settings={s} kicker="AMPLOP" />
    <SiteFooter theme="ruang-putih" coupleA={i.couple_a} coupleB={i.couple_b} slug={slug} />
  </main>;
}
function PublicPage({slug}) {
  const [data,setData]=useState(null),[error,setError]=useState(''),[attending,setAttending]=useState(null),[message,setMessage]=useState(''),[status,setStatus]=useState('');
  const guestToken=new URLSearchParams(location.search).get('guest');
  let guestName='';
  try { guestName=JSON.parse(atob((guestToken||'').split('.')[0].replace(/-/g,'+').replace(/_/g,'/'))).name || ''; } catch {}
  useEffect(()=>{api(`/public/${encodeURIComponent(slug)}`).then(setData).catch(e=>setError(e.message))},[slug]);
  // Scroll-reveal + card cascade (3D, Fase 2): tandai section yang masuk
  // viewport dengan .is-visible. html.js-reveal membuat section tersembunyi
  // HANYA bila JS jalan — tanpa JS atau dengan reduced motion, konten tetap
  // terlihat (lihat style.css).
  useEffect(()=>{
    if (!data) return;
    document.documentElement.classList.add('js-reveal');
    const io=new IntersectionObserver(es=>{es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('is-visible');io.unobserve(en.target)}})},{threshold:.12});
    document.querySelectorAll('.public-page .section').forEach(el=>io.observe(el));
    return ()=>io.disconnect();
  },[data]);
  useEffect(()=>{
    if (!data) return;
    const page=document.querySelector('.public-page');
    const hero=page?.querySelector('.hero');
    if (!hero) return;
    const layers=[...hero.querySelectorAll('[data-depth]')];
    const cards=[...page.querySelectorAll('.gallery-grid .gallery-card')];
    const art=page.querySelector('.rp-art');
    const artFrame=page.querySelector('.rp-hero-art');
    const strip=page.querySelector('.gallery-strip');
    const stripCards=[...(strip?.querySelectorAll('.gallery-card') || [])];
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer=matchMedia('(hover: hover) and (pointer: fine)');
    let frame=0, settle=0, stripSettle=0, previousY=window.scrollY, previousX=strip?.scrollLeft || 0, pointer=null;
    const tiltArt=(x,y)=>{
      if (!art) return;
      art.style.transform=`rotateX(${x.toFixed(2)}deg) rotateY(${y.toFixed(2)}deg)`;
      artFrame.style.setProperty('--shadow-x',`${(-y*1.8).toFixed(1)}px`);
      artFrame.style.setProperty('--shadow-y',`${(8+Math.abs(x)*1.7).toFixed(1)}px`);
      artFrame.style.setProperty('--shadow-scale',`${(1+Math.max(Math.abs(x),Math.abs(y))*.018).toFixed(3)}`);
      artFrame.style.setProperty('--shadow-opacity',`${(.28+Math.max(Math.abs(x),Math.abs(y))*.045).toFixed(3)}`);
    };
    const resetArt=()=>tiltArt(0,0);
    const clear=()=>{
      layers.forEach(el=>{el.style.transform='';});
      cards.forEach(el=>{el.style.transform='';});
      stripCards.forEach(el=>{el.style.transform='';});
      if (art) {art.style.transform='';['--shadow-x','--shadow-y','--shadow-scale','--shadow-opacity'].forEach(name=>artFrame.style.removeProperty(name));}
    };
    const update=()=>{
      frame=0;
      if (motion.matches) { clear(); return; }
      const travel=Math.max(-500,Math.min(500,-hero.getBoundingClientRect().top));
      const mobile=art ? 1 : innerWidth<=520 ? .45 : 1;
      layers.forEach(el=>{
        const offset=travel*Number(el.dataset.depth)*mobile*.2;
        el.style.transform=`translate3d(0,${offset.toFixed(1)}px,0)`;
      });
      const direction=Math.max(-2,Math.min(2,(window.scrollY-previousY)/16));
      if (direction && cards.length) {
        cards.forEach(el=>{el.style.transform=`rotateX(${direction.toFixed(2)}deg)`;});
        clearTimeout(settle);
        settle=setTimeout(()=>cards.forEach(el=>{el.style.transform='';}),220);
      }
      if (art) {
        if (pointer && finePointer.matches) tiltArt(-pointer.y*4,pointer.x*4);
        else if (direction) {
          tiltArt(direction*1.6,Math.max(-4,Math.min(4,travel/125)));
          clearTimeout(settle);
          settle=setTimeout(resetArt,260);
        }
      }
      if (stripCards.length) {
        const delta=strip.scrollLeft-previousX;
        if (delta) {
          const angle=Math.max(-2,Math.min(2,delta/12));
          stripCards.forEach(el=>{el.style.transform=`rotateY(${angle.toFixed(2)}deg)`;});
          clearTimeout(stripSettle);
          stripSettle=setTimeout(()=>stripCards.forEach(el=>{el.style.transform='';}),180);
        }
        previousX=strip.scrollLeft;
      }
      previousY=window.scrollY;
    };
    const schedule=()=>{if (!frame) frame=requestAnimationFrame(update);};
    const onPointerMove=e=>{if (motion.matches || !finePointer.matches) return;const box=art.getBoundingClientRect();pointer={x:Math.max(-1,Math.min(1,(e.clientX-box.left)/box.width*2-1)),y:Math.max(-1,Math.min(1,(e.clientY-box.top)/box.height*2-1))};schedule();};
    const onPointerLeave=()=>{pointer=null;if (!motion.matches) resetArt();};
    const onMotion=()=>{if (motion.matches) {cancelAnimationFrame(frame);frame=0;clearTimeout(settle);clearTimeout(stripSettle);pointer=null;clear();} else schedule();};
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule,{passive:true});
    strip?.addEventListener('scroll',schedule,{passive:true});
    art?.addEventListener('pointermove',onPointerMove);
    art?.addEventListener('pointerleave',onPointerLeave);
    motion.addEventListener('change',onMotion);
    schedule();
    return ()=>{window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);strip?.removeEventListener('scroll',schedule);art?.removeEventListener('pointermove',onPointerMove);art?.removeEventListener('pointerleave',onPointerLeave);motion.removeEventListener('change',onMotion);cancelAnimationFrame(frame);clearTimeout(settle);clearTimeout(stripSettle);clear();};
  },[data]);
  const submit=async e=>{e.preventDefault();setStatus('');try{await api(`/public/${encodeURIComponent(slug)}/rsvp`,{method:'POST',body:JSON.stringify({guest_token:guestToken,attending,message})});setStatus('Terima kasih! RSVP Anda telah tersimpan.')}catch(err){setStatus(err.message)}};
  if (error) return <div className="center-state"><h1>Undangan tidak ditemukan</h1><p>{error}</p></div>;
  if (!data) return <div className="center-state">Memuat undangan…</div>;
  const {invitation:i,gallery}=data, s=i.settings || {};
  const theme=resolveTheme(s);
  const rsvp={guestName,guestToken,attending,setAttending,message,setMessage,onSubmit:submit,status};
  if (theme==='khusyuk') return <KhusyukLayout slug={slug} i={i} s={s} gallery={gallery} rsvp={rsvp} />;
  if (theme==='ruang-putih') return <RuangPutihLayout slug={slug} i={i} s={s} gallery={gallery} rsvp={rsvp} />;
  return <SenjaLayout slug={slug} i={i} s={s} gallery={gallery} rsvp={rsvp} />;
}
const empty={title:'',couple_a:'',couple_b:'',event_date:'',venue:'',settings:{intro:'',address:'',map_url:'',akad_time:'09.00',resepsi_time:'11.00–14.00',bank_accounts:[],theme:'senja'}};
function Admin() {
  const [tenant,setTenant]=useState(null),[login,setLogin]=useState({slug:'',email:'',password:''}),[data,setData]=useState(null),[form,setForm]=useState(empty),[bankText,setBankText]=useState('[]'),[error,setError]=useState(''),[notice,setNotice]=useState(''),[guest,setGuest]=useState(''),[link,setLink]=useState(''),[art,setArt]=useState('sunrise'),[artTitle,setArtTitle]=useState('');
  const refresh=()=>api('/admin/dashboard').then(d=>{setData(d);const next=d.invitation?{...d.invitation,settings:JSON.parse(d.invitation.settings_json)}:empty;setForm(next);setBankText(JSON.stringify(next.settings.bank_accounts || [],null,2))});
  useEffect(()=>{api('/auth/me').then(d=>{setTenant(d.tenant);refresh()}).catch(()=>{})},[]);
  const signIn=async e=>{e.preventDefault();setError('');try{const d=await api('/auth/login',{method:'POST',body:JSON.stringify(login)});setTenant(d.tenant);await refresh()}catch(err){setError(err.message)}};
  const save=async e=>{e.preventDefault();setNotice('');try{const accounts=JSON.parse(bankText);if(!Array.isArray(accounts)) throw new Error('Bank accounts must be a JSON array');await api('/admin/invitation',{method:'PUT',body:JSON.stringify({...form,settings:{...form.settings,bank_accounts:accounts}})});await refresh();setNotice('Undangan tersimpan.')}catch(err){setNotice(err.message)}};
  const setting=(key,value)=>setForm(f=>({...f,settings:{...f.settings,[key]:value}}));
  const makeLink=async e=>{e.preventDefault();try{const d=await api('/admin/guest-link',{method:'POST',body:JSON.stringify({name:guest})});setLink(d.url)}catch(err){setNotice(err.message)}};
  const addArt=async e=>{e.preventDefault();try{await api('/admin/gallery',{method:'POST',body:JSON.stringify({title:artTitle,css_art:art})});setArtTitle('');refresh()}catch(err){setNotice(err.message)}};
  if (!tenant) return <div className="admin-login"><form onSubmit={signIn}><span className="brand">senja<span>di taman</span></span><h1>Masuk admin</h1><p>Kelola undangan Anda.</p><label>Slug undangan<input required value={login.slug} onChange={e=>setLogin({...login,slug:e.target.value})} placeholder="contoh: aksara-kirana"/></label><label>Email<input type="email" required value={login.email} onChange={e=>setLogin({...login,email:e.target.value})}/></label><label>Password<input type="password" required value={login.password} onChange={e=>setLogin({...login,password:e.target.value})}/></label><button className="button primary">Masuk ↗</button>{error && <p role="alert">{error}</p>}</form></div>;
  return <main className="admin"><header><span className="brand">senja<span>di taman</span></span><div><a href={`/${tenant.slug}`} target="_blank">View invitation ↗</a><button onClick={async()=>{await api('/auth/logout',{method:'POST'});setTenant(null)}}>Sign out</button></div></header><div className="admin-body"><aside><span className="section-kicker">TENANT WORKSPACE</span><h1>{tenant.name}</h1><p>/{tenant.slug}</p><nav><a href="#invitation">Invitation</a><a href="#guest-links">Guest links</a><a href="#responses">RSVP responses</a><a href="#gallery-admin">Gallery</a></nav></aside><div className="admin-main"><section id="invitation"><h2>Invitation</h2><p>Create or update your public invitation.</p><form onSubmit={save} className="admin-form"><div className="two-col"><label>Title<input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label><label>Wedding date<input required type="date" value={form.event_date} onChange={e=>setForm({...form,event_date:e.target.value})}/></label><label>Partner one<input required value={form.couple_a} onChange={e=>setForm({...form,couple_a:e.target.value})}/></label><label>Partner two<input required value={form.couple_b} onChange={e=>setForm({...form,couple_b:e.target.value})}/></label></div><label>Theme<select value={form.settings.theme || 'senja'} onChange={e=>setting('theme',e.target.value)}><option value="senja">Senja di Taman</option><option value="khusyuk">Khusyuk</option><option value="ruang-putih">Ruang Putih</option></select></label><label>Introduction<textarea value={form.settings.intro || ''} onChange={e=>setting('intro',e.target.value)}/></label><div className="two-col"><label>Venue<input required value={form.settings.venue} onChange={e=>setForm({...form,venue:e.target.value})}/></label><label>Address<input value={form.settings.address || ''} onChange={e=>setting('address',e.target.value)}/></label><label>Map URL<input type="url" value={form.settings.map_url || ''} onChange={e=>setting('map_url',e.target.value)}/></label><label>Akad time<input value={form.settings.akad_time || ''} onChange={e=>setting('akad_time',e.target.value)}/></label><label>Resepsi time<input value={form.settings.resepsi_time || ''} onChange={e=>setting('resepsi_time',e.target.value)}/></label></div><label>Digital envelope (JSON array of bank, number, name)<textarea value={bankText} onChange={e=>setBankText(e.target.value)}/></label><button className="button primary">Save invitation</button></form></section><section id="guest-links"><h2>Guest links</h2><p>Each signed link allows one named guest to RSVP.</p><form onSubmit={makeLink} className="inline-form"><input placeholder="Guest name" required value={guest} onChange={e=>setGuest(e.target.value)}/><button className="button primary">Generate link</button></form>{link && <div className="generated-link"><input readOnly value={link}/><button onClick={()=>navigator.clipboard.writeText(link)}>Copy</button></div>}</section><section id="responses"><h2>RSVP responses</h2>{!data?.rsvps.length?<p>No responses yet.</p>:<div className="table-wrap"><table><thead><tr><th>Guest</th><th>Attending</th><th>Message</th><th>Received</th></tr></thead><tbody>{data.rsvps.map(r=><tr key={r.id}><td>{r.guest_name}</td><td>{r.attending?'Yes':'No'}</td><td>{r.message}</td><td>{r.created_at}</td></tr>)}</tbody></table></div>}</section><section id="gallery-admin"><h2>CSS art gallery</h2><form onSubmit={addArt} className="inline-form"><input placeholder="Card title" required value={artTitle} onChange={e=>setArtTitle(e.target.value)}/><select value={art} onChange={e=>setArt(e.target.value)}>{['sunrise','garden','golden','dusk','floral','terra'].map(x=><option key={x}>{x}</option>)}</select><button className="button primary">Add card</button></form><div className="admin-gallery">{data?.gallery.map(item=><div key={item.id} className={`art-${item.css_art}`}><span>{item.title}</span><button onClick={async()=>{await api(`/admin/gallery/${item.id}`,{method:'DELETE'});refresh()}}>Remove</button></div>)}</div></section>{notice && <p role="status" className="admin-notice">{notice}</p>}</div></div></main>;
}
const path=location.pathname.split('/').filter(Boolean);
createRoot(document.getElementById('root')).render(path[0]==='admin'?<Admin/>:<PublicPage slug={path[0] || 'sample'}/>);
