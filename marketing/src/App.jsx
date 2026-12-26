import React, { useEffect } from 'react';

// Landing page marketing UndangKita — Fase 2 (MWF-20261220-001).
// Situs statis: tidak ada API, tidak ada state server, tidak ada payment.
// Copy di bawah ini memakai copy final yang diputuskan owner (copy-final.md,
// 2026-12-20) — tagline hero, sub-hero, 3 langkah, 6 fitur, 4 FAQ, channel
// WhatsApp, CTA penutup, footer legal, routing deploy. Sisanya ditandai
// [MISSING]. Aturan repo (AGENTS.md §3): teks publik harus final atau
// berlabel SAMPLE yang jelas — halaman ini BELUM BOLEH deploy ke produksi
// selama masih ada penanda [MISSING].
// Token brand FINAL "Tinta & Mawar" (DESIGN-brand.md, Natsu).
// Desain: desain-landing-page-undangankita.md (Natsu).
//
// Struktur 7 section: 1 hero + demo live + CTA · 2 cara kerja 3 langkah ·
// 3 galeri tema · 4 fitur · 5 harga · 6 FAQ · 7 CTA penutup. Mobile-first,
// 390px satu kolom.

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
        <p className="eyebrow">Undangan digital untuk harimu</p>
        <h1>Harimu, undangannya, dalam satu tautan.</h1>
        <p className="lead">Tanpa aplikasi dan tanpa ribet — tamu buka undanganmu langsung dari HP.</p>
        <div className="hero-cta">
          <a className="button primary" href={DEMO_URL} target="_blank" rel="noopener noreferrer">Lihat Demo Live <span aria-hidden="true">↗</span></a>
          <a className="text-link" href="#harga">Lihat Harga</a>
        </div>
        <p className="hero-note">Demo live: undangan fiktif Aksara &amp; Kirana (SAMPLE), Sabtu, 20 Maret 2027.</p>
      </div>
      <div className="hero-art">
        <div className="hero-art-decor" aria-hidden="true">
          <div className="sun" />
          <div className="hill hill-back" />
          <div className="hill hill-front" />
          <span className="art-stamp">SENJA DI TAMAN</span>
        </div>
        <figure className="hero-photo">
          <img src="/ai-senja-cover.jpg" alt="Contoh undangan tema Senja di Taman — pasangan fiktif" />
          <span className="theme-photo-label">Foto contoh (AI, pasangan fiktif)</span>
        </figure>
      </div>
    </section>
  );
}

function Demo() {
  return (
    <section className="section demo" id="demo">
      <span className="section-kicker">01 / DEMO LIVE</span>
      <h2>Demo Live</h2>
      <p className="lead">Ini undangan yang benar-benar berjalan. Buka dan coba sendiri — cover, hitung mundur, jadwal, lokasi, galeri, dan RSVP.</p>
      <div className="demo-card">
        <div className="demo-art">
          <div className="demo-art-decor" aria-hidden="true">
            <div className="sun" />
            <div className="hill hill-back" />
            <div className="hill hill-front" />
          </div>
          <figure className="demo-photo">
            <img src="/ai-senja-cover.jpg" alt="Contoh undangan tema Senja di Taman — pasangan fiktif" />
            <span className="theme-photo-label">Foto contoh (AI, pasangan fiktif)</span>
          </figure>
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
  { n: '1', title: 'Pilih tema', text: 'Pilih dari galeri tema, mulai dari Senja di Taman.', photos: [
    { src: '/ai-senja-cover.jpg', alt: 'Contoh undangan tema Senja di Taman — pasangan fiktif' },
    { src: '/ai-khusyuk-cover.jpg', alt: 'Contoh undangan tema Khusyuk — pasangan fiktif' },
    { src: '/ai-ruang-putih-cover.jpg', alt: 'Contoh undangan tema Ruang Putih — pasangan fiktif' },
  ] },
  { n: '2', title: 'Isi detail acara', text: 'Nama, tanggal, lokasi, dan foto, semua bisa diisi dari HP.' },
  { n: '3', title: 'Bagikan tautan', text: 'Kirim tautan undangan ke tamu lewat chat, selesai.' },
];

function HowItWorks() {
  return (
    <section className="section steps" id="cara-kerja">
      <span className="section-kicker">02 / CARA KERJA</span>
      <h2>Cara Kerja</h2>
      <ol className="step-grid">
        {STEPS.map((s) => (
          <li key={s.n} className="step-card">
            <span className="step-num">{s.n}</span>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
            {s.photos && (
              <>
                <div className="step-thumbs">
                  {s.photos.map((ph) => (
                    <img key={ph.src} src={ph.src} alt={ph.alt} />
                  ))}
                </div>
                <p className="step-thumbs-label">Foto contoh (AI, pasangan fiktif)</p>
              </>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

const THEMES = [
  {
    name: 'Senja di Taman', state: 'live', art: 'art-sunrise', photo: '/ai-senja-cover.jpg', demo: DEMO_URL,
    desc: 'Tema pertama — sudah live. Hangat dan tenang, dengan motif matahari dan bukit dari seni CSS di dalam tema.',
  },
  {
    name: 'Khusyuk', state: 'live', art: 'art-khusyuk', photo: '/ai-khusyuk-cover.jpg', demo: `${DEMO_URL}?theme=khusyuk`,
    desc: 'Tema kedua — sudah live. Sakral dan tenang, dengan garis doa dan aksen emas.',
  },
  {
    name: 'Ruang Putih', state: 'live', art: 'art-ruang-putih', photo: '/ai-ruang-putih-cover.jpg', demo: `${DEMO_URL}?theme=ruang-putih`,
    desc: 'Tema ketiga — sudah live. Modern minimal, berani kosong.',
  },
];

function Themes() {
  return (
    <section className="section themes" id="tema">
      <span className="section-kicker">03 / GALERI TEMA</span>
      <h2>Galeri Tema</h2>
      <p className="lead">Tiga tema sudah live.</p>
      <div className="theme-grid">
        {THEMES.map((t) => (
          <article key={t.name} className={`theme-card${t.state === 'soon' ? ' theme-soon' : ''}`}>
            {t.photo
              ? <div className="theme-art theme-art-photo"><img src={t.photo} alt={`Contoh undangan tema ${t.name} — pasangan fiktif`} /><span className="theme-photo-label">Foto contoh (AI, pasangan fiktif)</span></div>
              : t.art
              ? <div className={`theme-art ${t.art}`} aria-hidden="true">{t.art === 'art-sunrise' && <div className="sun" />}</div>
              : <div className="theme-art theme-art-empty" aria-hidden="true"><span>Segera hadir</span></div>}
            <div className="theme-body">
              <h3>{t.name}</h3>
              <p>{t.desc}</p>
              {t.state === 'live'
                ? <a className="text-link" href={t.demo} target="_blank" rel="noopener noreferrer">Lihat demo <span aria-hidden="true">↗</span></a>
                : <span className="theme-badge">Segera hadir</span>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

// Daftar fitur final (copy-final.md item 4) — hanya judul, tanpa kalimat
// tambahan yang dikarang. "Musik" dilabeli "segera hadir" (koreksi QC Erika
// 18:39 WIB, diputuskan Christoper): produk belum punya musik sama sekali,
// jadi tidak boleh tercantum seolah sudah termasuk saat membeli.
const FEATURES = [
  'Undangan online yang dibuka dari HP',
  'Tautan per tamu',
  'RSVP & ucapan',
  'Amplop digital',
  'Galeri foto',
  'Musik — segera hadir',
];

function Features() {
  return (
    <section className="section features" id="fitur">
      <span className="section-kicker">04 / FITUR</span>
      <h2>Yang Kamu Dapatkan</h2>
      <ul className="feature-list">
        {FEATURES.map((f) => (
          <li key={f} className="feature-item">{f}</li>
        ))}
      </ul>
    </section>
  );
}

const TIERS = [
  { name: 'Dasar', price: 'Rp149.000', cta: 'Pesan Dasar', premium: false, themes: 'Senja di Taman' },
  { name: 'Premium', price: 'Rp199.000', cta: 'Pesan Premium', premium: true, themes: 'semua 3 tema' },
];

function Pricing() {
  return (
    <section className="section pricing" id="harga">
      <span className="section-kicker">05 / HARGA</span>
      <h2>Harga</h2>
      <p className="lead">Dua tier berdasarkan template. Sekali bayar per acara, aktif 6 bulan.</p>
      <div className="price-grid">
        {TIERS.map((t) => (
          <article key={t.name} className={`price-card${t.premium ? ' price-card--premium' : ''}`}>
            {t.premium && <span className="price-badge">Paling lengkap</span>}
            <h3>{t.name}</h3>
            <p className="price">{t.price}</p>
            <ul>
              <li>Sekali bayar per acara</li>
              <li>Aktif 6 bulan</li>
              <li>Tier berdasarkan template</li>
            </ul>
            {/* Tema per tier — copy-final.md #5, diputuskan owner 2026-12-20 17:59 WIB ("terima jadi"). */}
            <p className="tier-themes">Tema: {t.themes}</p>
            <a className="button primary" href="#kontak">{t.cta}</a>
          </article>
        ))}
      </div>
      <p className="pricing-note">Sekali bayar per acara, aktif 6 bulan.</p>
      <div className="payment-slot" role="note">Pembayaran — metode &amp; checkout menyusul</div>
    </section>
  );
}

const FAQS = [
  { q: 'Berapa lama undangan saya aktif?', a: 'Undangan aktif selama 6 bulan sejak pembelian. Sekali bayar per acara.' },
  { q: 'Apakah tamu perlu menginstal aplikasi?', a: 'Tidak. Tamu membuka undangan langsung dari HP lewat tautan, tanpa aplikasi.' },
  { q: 'Bagaimana cara membagikan undangan?', a: 'Setelah undangan jadi, kamu mendapat tautan yang bisa dibagikan ke tamu lewat chat.' },
  { q: 'Bagaimana cara membayar?', a: 'Sekali bayar per acara. Harga Dasar Rp149.000, Premium Rp199.000.' },
  { q: 'Apa bedanya paket Dasar dan Premium?', a: 'Paket Dasar (Rp149.000) memakai tema Senja di Taman. Paket Premium (Rp199.000) bisa memilih dari semua 3 tema yang tersedia.' },
];

function Faq() {
  return (
    <section className="section faq" id="faq">
      <span className="section-kicker">06 / FAQ</span>
      <h2>Pertanyaan Umum</h2>
      <div className="faq-list">
        {FAQS.map((f) => (
          <details key={f.q} className="faq-item">
            <summary className="faq-q">{f.q}</summary>
            <p className="faq-a">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

function Closing() {
  return (
    <section className="section closing" id="kontak">
      <span className="section-kicker">07 / MULAI</span>
      <h2>Siap undang dengan cara baru?</h2>
      <div className="closing-cta">
        <a className="button button-light" href={DEMO_URL} target="_blank" rel="noopener noreferrer">Lihat Demo Live <span aria-hidden="true">↗</span></a>
        {/* Nomor WhatsApp Christoper (copy-final.md #7, diberikan 2026-12-20 17:43 WIB). */}
        <a className="button button-whatsapp" href="https://wa.me/6287886185289" target="_blank" rel="noopener noreferrer">Chat WhatsApp <span aria-hidden="true">↗</span></a>
      </div>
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
      <p>Dikelola oleh Christoper Febian Wijaya.</p>
      <small>Demo: Aksara &amp; Kirana (SAMPLE) · Semua nama, lokasi, dan rekening demo adalah contoh fiktif.</small>
    </footer>
  );
}

export default function App() {
  // Scroll-reveal + card cascade (3D, Fase 2): tandai section yang masuk
  // viewport dengan .is-visible. html.js-reveal membuat section tersembunyi
  // HANYA bila JS jalan — tanpa JS atau dengan reduced motion, konten tetap
  // terlihat (lihat style.css).
  useEffect(() => {
    document.documentElement.classList.add('js-reveal');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.marketing-page .section').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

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
