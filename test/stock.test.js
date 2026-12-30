// Immagini libere (Wikimedia Commons, Met, Art Institute): la ricerca parte dal browser; qui si provano la CSP, i crediti e le schede PDF.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createApp } from '../server/app.js';
import { createConfig, ROOT } from '../server/config.js';
import { openDb } from '../server/db.js';
import { renderSheetPdf } from '../server/pdf-sheet.js';
import { HAS_PDFTOTEXT, pdfText } from './helpers.js';

process.env.GUIDA_QUIET = '1';
const tmp = path.join(ROOT, 'data', 'test-stock-' + crypto.randomBytes(3).toString('hex'));
after(() => fs.rmSync(tmp, { recursive: true, force: true }));

const JPEG = Buffer.from('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgMCAgMDAwMEAwMEBQgFBQQEBQoHBwYIDAoMDAsKCwsNDhIQDQ4RDgsLEBYQERMUFRUVDA8XGBYUGBIUFRT/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACv/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==', 'base64');
const du = `data:image/jpeg;base64,${JPEG.toString('base64')}`;
const form = (obj) => ({ method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(Object.entries(obj)).toString() });
const loc = (res) => res.headers.get('location');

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

test('pannello: la ricerca è nelle pagine giuste, con la CSP aperta solo lì; il credito resta con la foto', async () => {
  const s = await start();
  try {
    // la ricerca ora parte dal browser: il server non fa più da tramite
    assert.equal((await s.admin('/admin/media/stock/search?src=commons&q=rialto')).status, 404);
    assert.equal((await s.admin('/admin/media/stock/img?u=https://evil.example/x.jpg')).status, 404);

    // CSP: gli archivi sono raggiungibili solo dalle pagine del pannello che hanno la ricerca
    const csp = async (url, jar = s.admin) => (await jar(url)).headers.get('content-security-policy') ?? '';
    for (const url of ['/admin/media', '/admin/tours/new', '/admin/blog/new', '/admin/sheets']) {
      const c = await csp(url);
      assert.match(c, /img-src [^;]*https:\/\/upload\.wikimedia\.org[^;]*https:\/\/thumb\.wikimedia\.org[^;]*https:\/\/images\.metmuseum\.org[^;]*https:\/\/www\.artic\.edu/, url);
      assert.match(c, /connect-src [^;]*https:\/\/commons\.wikimedia\.org[^;]*https:\/\/thumb\.wikimedia\.org[^;]*https:\/\/collectionapi\.metmuseum\.org[^;]*https:\/\/api\.artic\.edu/, url);
    }
    for (const url of ['/admin', '/admin/partners', '/it/faq']) {
      assert.doesNotMatch(await csp(url), /wikimedia|metmuseum|artic\.edu/, url);
    }
    assert.match(await csp('/admin/media'), /script-src 'self'/, 'gli script restano solo del sito');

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
