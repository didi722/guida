// Immagini libere (Wikimedia Commons, Met, Art Institute): ricerca, scaricamento sicuro, crediti sul sito e nelle schede PDF.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createApp } from '../server/app.js';
import { createConfig, ROOT } from '../server/config.js';
import { openDb } from '../server/db.js';
import { createStock, plain, StockError } from '../server/stock.js';
import { renderSheetPdf } from '../server/pdf-sheet.js';
import { HAS_PDFTOTEXT, pdfText } from './helpers.js';

process.env.GUIDA_QUIET = '1';
const tmp = path.join(ROOT, 'data', 'test-stock-' + crypto.randomBytes(3).toString('hex'));
after(() => fs.rmSync(tmp, { recursive: true, force: true }));

const JPEG = Buffer.from('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgMCAgMDAwMEAwMEBQgFBQQEBQoHBwYIDAoMDAsKCwsNDhIQDQ4RDgsLEBYQERMUFRUVDA8XGBYUGBIUFRT/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACv/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==', 'base64');
const du = `data:image/jpeg;base64,${JPEG.toString('base64')}`;
const form = (obj) => ({ method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(Object.entries(obj)).toString() });
const loc = (res) => res.headers.get('location');

const COMMONS = { query: { pages: {
  1: { title: 'File:Rialto Bridge.jpg', index: 1, imageinfo: [{ url: 'https://upload.wikimedia.org/wikipedia/commons/a/ab/Rialto_Bridge.jpg', width: 4000, thumburl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Rialto_Bridge.jpg/330px-Rialto_Bridge.jpg', extmetadata: { ObjectName: { value: 'Rialto <i>Bridge</i>' }, Artist: { value: '<a href="//x">Mario &amp; Rossi</a>' }, LicenseShortName: { value: 'CC BY-SA 4.0' } } }] },
  2: { title: 'File:Old map.jpg', index: 2, imageinfo: [{ url: 'https://upload.wikimedia.org/wikipedia/commons/c/cd/Old_map.jpg', width: 900, thumburl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Old_map.jpg/330px-Old_map.jpg', extmetadata: { LicenseShortName: { value: 'Public domain' } } }] },
} }, continue: { gsroffset: 20 } };
const MET_SEARCH = { total: 30, objectIDs: [11, 12] };
const MET_OBJ = { 11: { objectID: 11, isPublicDomain: true, title: 'Venice, Grand Canal', artistDisplayName: 'Canaletto', primaryImage: 'https://images.metmuseum.org/CRDImages/ep/original/a.jpg', primaryImageSmall: 'https://images.metmuseum.org/CRDImages/ep/web-large/a.jpg', objectURL: 'https://www.metmuseum.org/art/collection/search/11' }, 12: { objectID: 12, isPublicDomain: true, title: 'Senza foto', primaryImageSmall: '' } };
const ARTIC = { pagination: { current_page: 1, total_pages: 2 }, data: [{ id: 9, title: 'Interior of St. Mark’s', artist_title: 'David Neal', image_id: 'abc-123' }, { id: 10, title: 'Senza immagine', image_id: null }] };

/** Un «internet» finto: risponde alle sole richieste attese e tiene il conto di quelle fatte. */
function fakeNet() {
  const seen = [];
  const bytes = { 'https://upload.wikimedia.org/x.jpg': JPEG, 'https://www.artic.edu/big.bin': Buffer.alloc(2048), 'https://upload.wikimedia.org/page.html': Buffer.from('<html>no</html>') };
  const impl = async (url, init = {}) => {
    const u = String(url);
    seen.push({ u, headers: init.headers, redirect: init.redirect });
    const j = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json' } });
    if (u.startsWith('https://commons.wikimedia.org/w/api.php')) return /rate/.test(u) ? new Response('slow down', { status: 429 }) : j(COMMONS);
    if (u.startsWith('https://collectionapi.metmuseum.org/public/collection/v1.1/search')) return j(MET_SEARCH);
    const m = /v1\/objects\/(\d+)$/.exec(u);
    if (m) return j(MET_OBJ[m[1]]);
    if (u.startsWith('https://api.artic.edu/api/v1/artworks/search')) return j(ARTIC);
    if (bytes[u]) return new Response(bytes[u], { status: 200 });
    return new Response('nope', { status: 404 });
  };
  return { impl, seen };
}

test('ricerca: tre archivi, risultati con credito e licenza, testo ripulito', async () => {
  const net = fakeNet();
  const stock = createStock({ fetchImpl: net.impl, userAgent: 'prova/1.0 (https://esempio.example)' });
  const c = await stock.search('commons', 'rialto', 0);
  assert.equal(c.items.length, 2);
  assert.equal(c.more, true);
  const [a, b] = c.items;
  assert.equal(a.title, 'Rialto Bridge', 'niente HTML nei titoli');
  assert.equal(a.author, 'Mario & Rossi');
  assert.equal(a.cite, true, 'CC BY-SA: l’autore va citato');
  assert.equal(a.credit, '«Rialto Bridge», Mario & Rossi, Wikimedia Commons, CC BY-SA 4.0');
  assert.equal(a.creditUrl, 'https://commons.wikimedia.org/wiki/File:Rialto_Bridge.jpg');
  assert.match(a.fulls[0], /\/1280px-Rialto_Bridge\.jpg$/, 'originale grande: copia da 1280 px');
  assert.equal(b.cite, false, 'pubblico dominio: nessun obbligo');
  assert.match(b.fulls[0], /Old_map\.jpg$/);
  assert.ok(!/thumb/.test(b.fulls[0]), 'originale piccolo: si usa quello');
  assert.equal(net.seen[0].headers['User-Agent'], 'prova/1.0 (https://esempio.example)', 'Wikimedia chiede un User-Agent che dica chi siamo');

  const m = await stock.search('met', 'venice', 0);
  assert.equal(m.items.length, 1, 'senza immagine non si propone');
  assert.deepEqual([m.items[0].license, m.items[0].cite, m.items[0].fulls.length], ['CC0', false, 2]);
  assert.match(m.items[0].credit, /Venice, Grand Canal.*Canaletto.*The Met.*CC0/);

  const t = await stock.search('artic', 'venice', 0);
  assert.equal(t.items.length, 1);
  assert.equal(t.more, true);
  assert.match(t.items[0].fulls[0], /iiif\/2\/abc-123\/full\/1686,\/0\/default\.jpg$/);

  await assert.rejects(stock.search('flickr', 'rialto'), (e) => e instanceof StockError && e.status === 400);
  await assert.rejects(stock.search('commons', 'a'), (e) => e instanceof StockError && e.status === 400);
  await assert.rejects(stock.search('commons', 'rate limit'), /rallentare/);
  assert.equal(plain('a&nbsp;&lt;b&gt; <i>x</i>c<br>d'), 'a <b> xc d');
});

test('scaricamento: solo https da archivi ammessi, solo immagini, mai troppo pesanti', async () => {
  const net = fakeNet();
  const stock = createStock({ fetchImpl: net.impl });
  const ok = await stock.image('https://upload.wikimedia.org/x.jpg');
  assert.equal(ok.mime, 'image/jpeg');
  assert.equal(net.seen.at(-1).redirect, 'manual', 'i rimandi si seguono a mano, controllando la destinazione');
  for (const bad of ['http://upload.wikimedia.org/x.jpg', 'https://evil.example/x.jpg', 'https://upload.wikimedia.org.evil.example/x.jpg', 'https://user:pw@upload.wikimedia.org/x.jpg', 'https://upload.wikimedia.org:8443/x.jpg', 'file:///etc/passwd', 'boh', '']) {
    await assert.rejects(stock.image(bad), (e) => e instanceof StockError && e.status === 400, bad);
  }
  const before = net.seen.length;
  await assert.rejects(stock.image('https://evil.example/x.jpg'), StockError);
  assert.equal(net.seen.length, before, 'un indirizzo non ammesso non parte nemmeno');
  // rimando dell'archivio verso un suo altro server (succede con il Met): si segue; verso un sito qualsiasi no
  const hops = createStock({ fetchImpl: async (url) => {
    const u = String(url);
    if (u === 'https://images.metmuseum.org/a.jpg') return new Response(null, { status: 302, headers: { location: 'https://images2.metmuseum.org/a.jpg' } });
    if (u === 'https://images2.metmuseum.org/a.jpg') return new Response(JPEG, { status: 200 });
    if (u === 'https://images.metmuseum.org/evil.jpg') return new Response(null, { status: 302, headers: { location: 'https://evil.example/x.jpg' } });
    if (u === 'https://images.metmuseum.org/loop.jpg') return new Response(null, { status: 302, headers: { location: 'https://images.metmuseum.org/loop.jpg' } });
    return new Response('nope', { status: 404 });
  } });
  assert.equal((await hops.image('https://images.metmuseum.org/a.jpg')).mime, 'image/jpeg');
  await assert.rejects(hops.image('https://images.metmuseum.org/evil.jpg'), /rimando non ammesso/);
  await assert.rejects(hops.image('https://images.metmuseum.org/loop.jpg'), /rimando non ammesso/);
  await assert.rejects(stock.image('https://upload.wikimedia.org/page.html'), (e) => e.status === 415, 'non è un’immagine');
  await assert.rejects(stock.image('https://www.artic.edu/big.bin', { maxBytes: 1000 }), (e) => e.status === 413);
  await assert.rejects(stock.image('https://upload.wikimedia.org/manca.jpg'), /non disponibile/);
});

async function start() {
  const cfg = createConfig({ __skipDotEnv: true, dataDir: path.join(tmp, crypto.randomBytes(3).toString('hex')), adminPassword: 'segreto-admin', baseUrl: 'http://localhost', demoPayments: true, mail: { notifyTo: 'guida@example.com' }, policy: { allowPayOnSite: true } });
  const { app, server } = createApp({ cfg, db: openDb(':memory:') });
  const http = await new Promise((resolve) => { const s = server.listen(0, () => resolve(s)); });
  const base = `http://127.0.0.1:${http.address().port}`;
  const jar = () => {
    const cookies = new Map();
    return async (p, init = {}) => {
      const headers = { ...(init.headers ?? {}) };
      if (cookies.size) headers.cookie = [...cookies].map(([k, v]) => `${k}=${v}`).join('; ');
      const res = await fetch(base + p, { redirect: 'manual', ...init, headers });
      for (const c of res.headers.getSetCookie?.() ?? []) {
        const [kv] = c.split(';');
        const i = kv.indexOf('=');
        const val = kv.slice(i + 1);
        if (/Max-Age=0/i.test(c) || !val) cookies.delete(kv.slice(0, i));
        else cookies.set(kv.slice(0, i), val);
      }
      return res;
    };
  };
  const admin = jar();
  assert.equal((await admin('/admin/login', form({ password: 'segreto-admin' }))).status, 303);
  return { app, admin, anon: jar(), close: () => { app.close(); http.close(); fs.rmSync(cfg.dataDir, { recursive: true, force: true }); } };
}

test('pannello: ricerca, miniature e scaricamento passano dal server; il credito resta con la foto', async () => {
  const s = await start();
  try {
    const net = fakeNet();
    s.app.stock = createStock({ fetchImpl: net.impl });
    // serve il login
    assert.equal(loc(await s.anon('/admin/media/stock/search?src=commons&q=rialto')), '/admin/login');
    assert.equal(loc(await s.anon('/admin/media/stock/img?u=https://upload.wikimedia.org/x.jpg')), '/admin/login');

    const res = await s.admin('/admin/media/stock/search?src=commons&q=rialto');
    assert.equal(res.status, 200);
    const j = await res.json();
    assert.equal(j.ok, true);
    assert.equal(j.items[0].title, 'Rialto Bridge');
    const bad = await s.admin('/admin/media/stock/search?src=boh&q=rialto');
    assert.deepEqual([bad.status, (await bad.json()).ok], [400, false]);
    const slow = await s.admin('/admin/media/stock/search?src=commons&q=rate');
    assert.equal(slow.status, 502);

    const img = await s.admin(`/admin/media/stock/img?big=1&u=${encodeURIComponent('https://upload.wikimedia.org/x.jpg')}`);
    assert.deepEqual([img.status, img.headers.get('content-type')], [200, 'image/jpeg']);
    assert.equal(Buffer.from(await img.arrayBuffer()).equals(JPEG), true);
    assert.equal((await s.admin(`/admin/media/stock/img?u=${encodeURIComponent('https://evil.example/x.jpg')}`)).status, 400);

    // la pagina Immagini ha il pannello di ricerca
    const page = await (await s.admin('/admin/media')).text();
    assert.match(page, /Cerca immagini libere/);
    assert.match(page, /admin-stock\.js/);

    // aggiunta con credito (come fa il browser dopo aver ridimensionato)
    const up = await s.admin('/admin/media', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ large: du, small: du, width: 1, height: 1, credit: '«Rialto Bridge», Mario Rossi, Wikimedia Commons, CC BY-SA 4.0', creditUrl: 'https://commons.wikimedia.org/wiki/File:Rialto_Bridge.jpg', creditRequired: true }) });
    const added = await up.json();
    assert.equal(added.ok, true);
    const row = s.app.media.get(added.name);
    assert.deepEqual([row.credit, row.credit_url, row.credit_required], ['«Rialto Bridge», Mario Rossi, Wikimedia Commons, CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Rialto_Bridge.jpg', 1]);
    // un indirizzo non https non si salva
    s.app.media.setCredit(added.name, { credit: 'x', creditUrl: 'javascript:alert(1)', creditRequired: true });
    assert.equal(s.app.media.get(added.name).credit_url, null);
    s.app.media.setCredit(added.name, { credit: row.credit, creditUrl: row.credit_url, creditRequired: true });

    // credito a mano
    const id = row.id;
    assert.equal(loc(await s.admin(`/admin/media/${id}/credit`, form({ credit: 'Foto di Anna, uso concesso', creditUrl: '', required: '1' }))), '/admin/media?ok=credit');
    assert.equal(s.app.media.get(added.name).credit, 'Foto di Anna, uso concesso');
    assert.match(await (await s.admin('/admin/media?ok=credit')).text(), /Credito salvato/);
    // senza credito, «da citare» non ha senso
    await s.admin(`/admin/media/${id}/credit`, form({ credit: '', required: '1' }));
    assert.deepEqual([s.app.media.get(added.name).credit, s.app.media.get(added.name).credit_required], [null, 0]);
    s.app.media.setCredit(added.name, { credit: '«Rialto Bridge», Mario Rossi, Wikimedia Commons, CC BY-SA 4.0', creditUrl: 'https://commons.wikimedia.org/wiki/File:Rialto_Bridge.jpg', creditRequired: true });

    // il pannello di ricerca c'è anche negli editor di tour e articoli
    assert.match(await (await s.admin('/admin/tours/new')).text(), /data-stock/);
    assert.match(await (await s.admin('/admin/blog/new')).text(), /data-stock/);
  } finally {
    s.close();
  }
});

test('crediti fotografici: la pagina e il link nel footer compaiono da soli solo per le foto in uso', async () => {
  const s = await start();
  try {
    const credit = '«Rialto Bridge», Mario Rossi, Wikimedia Commons, CC BY-SA 4.0';
    const row = s.app.media.save({ large: du, small: du, credit, creditUrl: 'https://commons.wikimedia.org/wiki/File:Rialto_Bridge.jpg', creditRequired: true });
    const plainRow = s.app.media.save({ large: `data:image/png;base64,${Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(40)]).toString('base64')}`, small: `data:image/png;base64,${Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(40)]).toString('base64')}` });
    assert.equal(plainRow.credit, null);

    // non in uso: né pagina né link
    assert.equal((await s.anon('/it/photo-credits')).status, 404);
    assert.doesNotMatch(await (await s.anon('/it/faq')).text(), /photo-credits/);

    // in uso come foto della home: compaiono
    s.app.siteImages.set('home', row.name);
    s.app.mediaCredits.invalidate();
    const faq = await (await s.anon('/it/faq')).text();
    assert.match(faq, /href="\/it\/photo-credits"[^>]*>Crediti foto</);
    const page = await s.anon('/it/photo-credits');
    assert.equal(page.status, 200);
    const html = await page.text();
    assert.match(html, /Crediti fotografici/);
    assert.match(html, /«Rialto Bridge», Mario Rossi, Wikimedia Commons, CC BY-SA 4\.0/);
    assert.match(html, /href="https:\/\/commons\.wikimedia\.org\/wiki\/File:Rialto_Bridge\.jpg" rel="noopener nofollow"/);
    assert.match(html, new RegExp(`/media/${row.small_name}`));
    assert.doesNotMatch(html, new RegExp(plainRow.name), 'le foto senza credito non compaiono');
    assert.match(await (await s.anon('/en/photo-credits')).text(), /Photo credits/);

    // una foto richiamata solo dentro il testo di un articolo conta come «in uso» (e non si può eliminare)
    s.app.siteImages.set('home', null);
    s.app.mediaCredits.invalidate();
    assert.equal((await s.anon('/it/photo-credits')).status, 404);
    s.app.db.prepare("INSERT OR REPLACE INTO content_pages(name, data_json, updated_at) VALUES('about', ?, '2027-01-01')").run(JSON.stringify({ it: { body: `Ecco ![ponte](/media/${row.name})` } }));
    s.app.mediaCredits.invalidate();
    assert.equal((await s.anon('/it/photo-credits')).status, 200, 'foto nel testo di una pagina');
    assert.equal(loc(await s.admin(`/admin/media/${row.id}/delete`, form({}))), '/admin/media?err=used');
  } finally {
    s.close();
  }
});

test('schede PDF: sotto la pagina compare il credito delle foto la cui licenza lo chiede', async (t) => {
  const s = await start();
  try {
    const cited = s.app.media.save({ large: du, small: du, credit: '«Rialto Bridge», Mario Rossi, Wikimedia Commons, CC BY-SA 4.0', creditRequired: true });
    const sheet = { title: 'Prova', lang: 'it', pages: [{ layout: 'text-image', title: 'Rialto', text: 'Ciao', images: [cited.name] }, { layout: 'text', title: 'Senza foto', text: 'Ciao', images: [] }] };
    const { buffer } = await renderSheetPdf(s.app, sheet);
    if (!HAS_PDFTOTEXT) return t.skip('pdftotext non disponibile');
    const text = pdfText(buffer);
    assert.equal((text.match(/Foto: «Rialto Bridge»/g) ?? []).length, 1, 'solo nella pagina che ha la foto');
    assert.match(text, /Mario Rossi, Wikimedia Commons, CC BY-SA 4\.0/);
    // credito non obbligatorio (pubblico dominio): niente riga
    const free = s.app.media.save({ large: `data:image/png;base64,${Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(40)]).toString('base64')}`, small: `data:image/png;base64,${Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(40)]).toString('base64')}`, credit: 'Opera, The Met, CC0', creditRequired: false });
    const { buffer: b2 } = await renderSheetPdf(s.app, { ...sheet, pages: [{ layout: 'text-image', title: 'x', text: 'y', images: [free.name] }] });
    assert.doesNotMatch(pdfText(b2), /Foto:/);
  } finally {
    s.close();
  }
});
