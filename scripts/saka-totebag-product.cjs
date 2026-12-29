'use strict';

const fs = require('node:fs');
const path = require('node:path');

function renderProduct(root, site, { title, summary, canonical, image, price, body, gallery, category, details }, escape) {
  const reference = path.join(root, 'produk', 'tote-bag-drill-american-sablon-1-warna.html');
  const template = fs.readFileSync(reference, 'utf8');
  const navbar = template.match(/<nav class="navbar\b[\s\S]*?<\/nav>/i)?.[0];
  const footer = template.match(/<footer[\s\S]*?<\/footer>/i)?.[0];
  const styles = template.match(/<style>[\s\S]*?<\/style>/i)?.[0];
  const stylesheets = [...template.matchAll(/<link\b[^>]*\brel="stylesheet"[^>]*>/gi)]
    .map(([link]) => link.replace(/href="\.\.\//, 'href="/'))
    .join('\n');
  const bootstrap = template.match(/<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/bootstrap[^"]+"><\/script>/i)?.[0];
  if (!(navbar && footer && styles && stylesheets && bootstrap)) {
    throw new Error('Totebag product layout is incomplete');
  }

  const photos = [
    ...(image ? [image] : []),
    ...gallery.map(entry => `<img src="${escape(entry.image)}" alt="${escape(entry.alt || title)}" width="600" height="600" loading="lazy">`),
  ];
  const photo = photos.length ? `<div class="col-lg-5"><div class="detail-gallery-card">${renderGallery(photos)}</div></div>` : '';
  const specs = [
    ['Bahan', details?.material],
    ['Ukuran', details?.size],
    ['Kategori', category],
    ['Minimum Order', details?.minimum_order ? `Min. ${details.minimum_order} pcs` : null],
  ].filter(([, value]) => value);
  const specList = specs.length ? `<ul class="detail-specs-list">${specs.map(([label, value]) =>
    `<li><span class="spec-label">${escape(label)}</span><span class="spec-val">${escape(value)}</span></li>`).join('')}</ul>` : '';
  const message = details?.whatsapp_message || `Halo Totebag Malang, saya ingin bertanya tentang ${title}.`;
  const whatsapp = new URL('https://wa.me/6282131087971');
  whatsapp.searchParams.set('text', message);
  const cta = details?.whatsapp_enabled ? `<div class="detail-cta-action">
    <a class="btn btn-warm btn-wa-detail" href="${escape(whatsapp.href)}" target="_blank" rel="noopener">Pesan via WhatsApp</a>
  </div>` : '';

  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escape(title)} | ${escape(site.name)}</title>
  <meta name="description" content="${escape(summary || title)}">
  <link rel="canonical" href="${escape(canonical)}">
  <link rel="icon" href="/favicon.ico">
  ${stylesheets}
  ${styles}
</head>
<body>
  <a class="visually-hidden-focusable skip" href="#konten">Lewati ke konten</a>
  ${navbar}
  <div class="site-breadcrumb"><div class="container"><nav aria-label="Breadcrumb"><ol class="breadcrumb">
    <li class="breadcrumb-item"><a href="/">Beranda</a></li>
    <li class="breadcrumb-item"><a href="/produk">Portofolio Produk</a></li>
    <li class="breadcrumb-item active" aria-current="page">${escape(title)}</li>
  </ol></nav></div></div>
  <main id="konten">
    <section class="product-detail-hero">
      <div class="container">
        <div class="mb-3"><a href="/produk" class="text-decoration-none d-inline-flex align-items-center gap-2 fw-semibold text-muted small">
          <span aria-hidden="true">?</span> Kembali ke Katalog Produk
        </a></div>
        <div class="row g-4 g-lg-5 align-items-start">
          ${photo}
          <div class="${photos.length ? 'col-lg-7' : 'col-lg-8'}">
            <div class="detail-content-clean">
              <h1 class="product-main-title">${escape(title)}</h1>
              ${specList}
              ${price}
              <div class="detail-simple-desc" style="white-space:pre-wrap;overflow-wrap:anywhere">${body}</div>
              ${cta}
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>
  ${footer}
  ${bootstrap}
</body>
</html>\n`;
}

function renderGallery(photos) {
  if (photos.length === 1) {
    return `<div class="detail-gallery-img-wrap">${photos[0]}</div>`;
  }
  const slides = photos.map((photo, index) => `<div class="carousel-item${index === 0 ? ' active' : ''}">
    <div class="detail-gallery-img-wrap">${photo}</div></div>`).join('');
  const buttons = [['prev', 'Foto sebelumnya'], ['next', 'Foto berikutnya']].map(([side, label]) =>
    `<button class="carousel-control-${side} carousel-dark" type="button" data-bs-target="#product-gallery" data-bs-slide="${side}" aria-label="${label}">
      <span class="carousel-control-${side}-icon" aria-hidden="true"></span>
    </button>`).join('');
  const indicators = photos.map((_, index) => `<button type="button" data-bs-target="#product-gallery" data-bs-slide-to="${index}" ${index === 0 ? 'class="active" aria-current="true"' : ''} aria-label="Foto ${index + 1}"></button>`).join('');
  return `<div id="product-gallery" class="carousel slide carousel-dark" role="region" aria-label="Galeri foto produk">
    <div class="carousel-indicators">${indicators}</div><div class="carousel-inner">${slides}</div>${buttons}
  </div>`;
}

module.exports = { renderProduct };
