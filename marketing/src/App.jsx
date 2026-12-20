import React from 'react';

// Landing page marketing UndangKita — Fase 2 (MWF-20261220-001).
// Situs statis: tidak ada API, tidak ada state server, tidak ada payment.
// Semua teks di bawah ini HANYA memakai fakta yang sudah diputuskan [VERIFIED]
// atau ditandai [MISSING] sebagai placeholder yang wajib diganti sebelum live.
// Aturan repo (AGENTS.md §3): teks publik harus final atau berlabel SAMPLE yang
// jelas — halaman ini BELUM BOLEH deploy ke produksi selama masih ada penanda
// [MISSING] di bawah. Token brand di style.css adalah FINAL "Tinta & Mawar"
// (DESIGN-brand.md, Natsu) — bukan stand-in.
//
// Struktur 7 section (sesuai arahan desain Fase 2):
// 1 hero + demo live + CTA · 2 cara kerja 3 langkah · 3 galeri tema ·
// 4 fitur · 5 harga · 6 FAQ · 7 CTA penutup. Mobile-first, 390px satu kolom.

const DEMO_URL = 'https://undangankita.ed22.asia/sample';

function Header() {
  return (
    <header className="topbar">
      <a className="brand" href="#atas">Undang<span>Kita</span></a>
      <nav className="topnav" aria-label="Navigasi utama">
        <a href="#demo">Demo</a>
        <a href="#cara-kerja">Cara Kerja</a>
        <a href="#tema">Tema</a>
        <a href="#harga">Harga</a>
        <a href="#faq">FAQ</a>
      </nav>
      <a className="button primary button-small" href={DEMO_URL} target="_blank" rel="noopener noreferrer">Lihat Demo</a>
    </header>
  );
}

function Hero() {
  return (
    <section className="hero" id="atas">
      <div className="hero-copy">
        <p className="eyebrow">Undangan Pernikahan Digital</p>
        <h1>UndangKita</h1>
        {/* [MISSING — tagline hero final dari owner. Jangan tayang sebelum diganti.] */}
        <p className="copy-missing" role="note">[MISSING — tagline hero final dari owner]</p>
        <p className="lead">Pilih tema, isi detail acara, bagikan tautan ke tamu, dan pantau RSVP dari satu dashboard.</p>
        <div className="hero-cta">
          <a className="button primary" href={DEMO_URL} target="_blank" rel="noopener noreferrer">Lihat Demo Live <span aria-hidden="true">↗</span></a>
          <a className="button secondary" href="#harga">Lihat Harga</a>
        </div>
        <p className="hero-note">Demo live: undangan fiktif Aksara &amp; Kirana (SAMPLE), Sabtu, 20 Maret 2027.</p>
      </div>
      <div className="hero-art" aria-hidden="true">
        <div className="sun" />
        <div className="hill hill-back" />
        <div className="hill hill-front" />
        <span className="art-stamp">SENJA DI TAMAN</span>
      </div>
    </section>
  );
}

function Demo() {
  return (
    <section className="section demo" id="demo">
      <span className="section-kicker">01 / DEMO LIVE</span>
      <h2>Undangan yang sebenarnya, <i>bukan mockup.</i></h2>
      <p className="lead">Ini undangan yang benar-benar berjalan. Buka dan coba sendiri — cover, hitung mundur, jadwal, lokasi, galeri, dan RSVP.</p>
      <div className="demo-card">
        <div className="demo-art" aria-hidden="true">
          <div className="sun" />
          <div className="hill hill-back" />
          <div className="hill hill-front" />
        </div>
        <div className="demo-body">
          <p className="demo-theme">Senja di Taman</p>
          <h3>Aksara &amp; Kirana</h3>
          <p>Sabtu, 20 Maret 2027 · SAMPLE — nama, lokasi, dan rekening adalah contoh fiktif.</p>
          <a className="button primary" href={DEMO_URL} target="_blank" rel="noopener noreferrer">Buka Demo Live <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  { n: '1', title: 'Pilih tema', text: 'Mulai dari Senja di Taman. Dua tema lagi menyusul.' },
  { n: '2', title: 'Isi detail & bagikan tautan', text: 'Isi nama, tanggal, lokasi, dan rincian acara, lalu bagikan tautan undangan ke tamu.' },
  { n: '3', title: 'Tamu RSVP, Anda memantau', text: 'Tamu membalas lewat tautan pribadi mereka; semua RSVP terkumpul di dashboard Anda.' },
];

function HowItWorks() {
  return (
    <section className="section steps" id="cara-kerja">
      <span className="section-kicker">02 / CARA KERJA</span>
      <h2>Tiga langkah, <i>tanpa ribet.</i></h2>
      <ol className="step-grid">
        {STEPS.map((s) => (
          <li key={s.n} className="step-card">
            <span className="step-num">{s.n}</span>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>
      {/* Kata-kata final tiap langkah masih menunggu copy final owner; deskripsi di atas hanya menjelaskan alur produk yang sebenarnya. */}
    </section>
  );
}

const THEMES = [
  {
    name: 'Senja di Taman', state: 'live', art: 'art-sunrise',
    desc: 'Tema pertama — sudah live. Hangat dan tenang, dengan matahari dan bukit dari seni CSS.',
  },
  {
    name: 'Sakral / Formal', state: 'soon', art: null,
    desc: 'Tema kedua — segera hadir. Desain masih dibuat.',
  },
  {
    name: 'Modern Minimal', state: 'soon', art: null,
    desc: 'Tema ketiga — segera hadir. Desain masih dibuat.',
  },
];

function Themes() {
  return (
    <section className="section themes" id="tema">
      <span className="section-kicker">03 / GALERI TEMA</span>
      <h2>Tema pertama — <i>tema baru menyusul.</i></h2>
      <p className="lead">Tiga tema saat peluncuran. Satu sudah live, dua lagi sedang dibuat.</p>
      <div className="theme-grid">
        {THEMES.map((t) => (
          <article key={t.name} className={`theme-card${t.state === 'soon' ? ' theme-soon' : ''}`}>
            {t.art
              ? <div className={`theme-art ${t.art}`} aria-hidden="true"><div className="sun" /></div>
              : <div className="theme-art theme-art-empty" aria-hidden="true"><span>Segera hadir</span></div>}
            <div className="theme-body">
              <h3>{t.name}</h3>
              <p>{t.desc}</p>
              {t.state === 'live'
                ? <a className="text-link" href={DEMO_URL} target="_blank" rel="noopener noreferrer">Lihat demo <span aria-hidden="true">↗</span></a>
                : <span className="theme-badge">Segera hadir</span>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

const FEATURES = [
  { title: 'Cover & hitung mundur', text: 'Halaman pembuka dengan nama pasangan, tanggal, dan hitung mundur.' },
  { title: 'Jadwal acara', text: 'Akad dan resepsi dengan waktu yang jelas.' },
  { title: 'Lokasi & peta', text: 'Alamat dan tautan peta untuk tamu.' },
  { title: 'Galeri', text: 'Galeri visual untuk momen dan cerita.' },
  { title: 'RSVP tamu', text: 'Tamu membalas lewat tautan pribadi mereka.' },
  { title: 'Amplop digital', text: 'Info rekening untuk tanda kasih, bila diinginkan.' },
  { title: 'Dashboard admin', text: 'Kelola undangan, tautan tamu, RSVP, dan galeri dari satu tempat.' },
];

function Features() {
  return (
    <section className="section features" id="fitur">
      <span className="section-kicker">04 / FITUR</span>
      <h2>Yang didapat <i>pasangan.</i></h2>
      <p className="lead">Semua fitur di bawah ini sudah ada di produk — bukan janji, melainkan yang dikerjakan demo live.</p>
      <ul className="feature-grid">
        {FEATURES.map((f) => (
          <li key={f.title} className="feature-card">
            <h3>{f.title}</h3>
            <p>{f.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

const TIERS = [
  { name: 'Dasar', price: 'Rp149.000', cta: 'Pesan Dasar' },
  { name: 'Premium', price: 'Rp199.000', cta: 'Pesan Premium' },
];

function Pricing() {
  return (
    <section className="section pricing" id="harga">
      <span className="section-kicker">05 / HARGA</span>
      <h2>Harga ditulis <i>di depan.</i></h2>
      <p className="lead">Dua tier berdasarkan template. Sekali bayar per acara, aktif 6 bulan.</p>
      <div className="price-grid">
        {TIERS.map((t) => (
          <article key={t.name} className="price-card">
            <h3>{t.name}</h3>
            <p className="price">{t.price}</p>
            <ul>
              <li>Sekali bayar per acara</li>
              <li>Aktif 6 bulan</li>
              <li>Tier berdasarkan template</li>
            </ul>
            {/* [MISSING — penetapan tema per tier (tema mana yang Dasar, mana yang Premium) dari owner.] */}
            <p className="copy-missing" role="note">[MISSING — tema untuk tier {t.name} ditetapkan owner]</p>
            <a className="button primary" href="#kontak">{t.cta}</a>
          </article>
        ))}
      </div>
      <p className="pricing-note">Pembayaran dan aktivasi otomatis adalah Fase 3+ (Midtrans) — di halaman ini hanya disiapkan slotnya, tanpa kode payment.</p>
    </section>
  );
}

function Faq() {
  return (
    <section className="section faq" id="faq">
      <span className="section-kicker">06 / FAQ</span>
      <h2>Pertanyaan yang <i>sering ditanyakan.</i></h2>
      {/* [MISSING — daftar pertanyaan & jawaban final dari owner. Bagian ini sengaja tidak diisi dengan karangan.] */}
      <p className="copy-missing" role="note">[MISSING — pertanyaan &amp; jawaban final dari owner]</p>
    </section>
  );
}

function Closing() {
  return (
    <section className="section closing" id="kontak">
      <span className="section-kicker">07 / MULAI</span>
      <h2>Siap membuat <i>undangan Anda?</i></h2>
      {/* [MISSING — channel kontak/pemesanan dari owner (mis. WhatsApp / email / formulir).] */}
      <p className="copy-missing" role="note">[MISSING — channel kontak/pemesanan dari owner]</p>
      <a className="button primary" href={DEMO_URL} target="_blank" rel="noopener noreferrer">Lihat Demo Live <span aria-hidden="true">↗</span></a>
    </section>
  );
}

function Footer() {
  return (
    <footer>
      <span className="brand">Undang<span>Kita</span></span>
      <p>Undangan pernikahan digital.</p>
      <nav className="footer-nav" aria-label="Navigasi footer">
        <a href="#demo">Demo</a>
        <a href="#tema">Tema</a>
        <a href="#harga">Harga</a>
        <a href="#faq">FAQ</a>
      </nav>
      <p>Harga Rp149.000–Rp199.000 · Sekali bayar per acara · Aktif 6 bulan.</p>
      <small>Demo: Aksara &amp; Kirana (SAMPLE) · Semua nama, lokasi, dan rekening demo adalah contoh fiktif.</small>
    </footer>
  );
}

export default function App() {
  return (
    <div className="marketing-page">
      <Header />
      <main>
        <Hero />
        <Demo />
        <HowItWorks />
        <Themes />
        <Features />
        <Pricing />
        <Faq />
        <Closing />
      </main>
      <Footer />
    </div>
  );
}
