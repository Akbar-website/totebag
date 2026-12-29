'use strict';

const fs = require('node:fs');
const path = require('node:path');

function renderProduct(root, site, { title, summary, canonical, image, price, body }, escape) {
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

  const photo = image ? `<div class="col-lg-6"><div class="detail-gallery-card"><div class="detail-gallery-img-wrap">${image}</div></div></div>` : '';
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
      <div class="container py-4 py-lg-5">
        <div class="row g-4 g-lg-5 align-items-start">
          ${photo}
          <div class="${image ? 'col-lg-6' : 'col-lg-8'}">
            <div class="detail-content-clean">
              <h1 class="product-main-title">${escape(title)}</h1>
              ${price}
              <div class="detail-simple-desc" style="white-space:pre-wrap;overflow-wrap:anywhere">${body}</div>
              <a href="/produk" class="btn btn-outline-primary mt-3">Kembali ke Portofolio Produk</a>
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

module.exports = { renderProduct };
