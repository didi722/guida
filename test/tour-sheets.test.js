// Schede tour in PDF: pulizia dei dati, scheda da un tour, archivio, PDF in formato presentazione e pagine del pannello.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createApp } from '../server/app.js';
import { createConfig, ROOT } from '../server/config.js';
import { openDb } from '../server/db.js';
import { isPdf } from './helpers.js';
import { blankSheet, htmlToText, normalizeSheet, sheetFromTour, LAYOUTS, MAX_PAGES } from '../server/tourSheets.js';
import { blocksOf, renderSheetPdf, runsOf } from '../server/pdf-sheet.js';

process.env.GUIDA_QUIET = '1';
const tmp = path.join(ROOT, 'data', 'test-tour-sheets-' + crypto.randomBytes(3).toString('hex'));
after(() => fs.rmSync(tmp, { recursive: true, force: true }));

const form = (obj) => ({ method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(Object.entries(obj)).toString() });
const loc = (res) => res.headers.get('location');
const day = (n) => addDays(nowRome().date, n);
const text = async (res) => (await res.text()).replace(/ /g, ' ');
const SHARED = 'cannaregio-ghetto-agenzie';

async function start(over = {}) {
  const cfg = createConfig({ __skipDotEnv: true, dataDir: path.join(tmp, crypto.randomBytes(3).toString('hex')), adminPassword: 'segreto-admin', baseUrl: 'http://localhost', demoPayments: true, mail: { notifyTo: 'guida@example.com' }, policy: { allowPayOnSite: true }, ...over });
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
  return { app, cfg, admin, anon: jar(), close: () => { app.close(); http.close(); fs.rmSync(cfg.dataDir, { recursive: true, force: true }); } };
}


const du = () => 'data:image/jpeg;base64,' + Buffer.from('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgMCAgMDAwMEAwMEBQgFBQQEBQoHBwYIDAoMDAsKCwsNDhIQDQ4RDgsLEBYQERMUFRUVDA8XGBYUGBIUFRT/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACv/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==', 'base64').toString('base64');

test('scheda: pulizia di ciò che arriva dal browser, elenchi e testo dei tour', async () => {
  const s = await start();
  try {
    const media = s.app.media;
    const img = media.save({ large: du(), small: du() }).name;
    const clean = normalizeSheet({ title: '  <b>Prova</b>  ', lang: 'xx', pages: [
      { layout: 'inventato', title: 'T'.repeat(500), text: 'a\r\nb', images: ['../../etc/passwd'] },
      { layout: 'gallery', title: 'G', images: [img, 'ffffffffffffffffffffffff.jpg', img, img] },
      ...Array.from({ length: 60 }, () => ({ layout: 'text', title: 'x' })),
    ] }, media);
    assert.equal(clean.lang, 'it');
    assert.equal(clean.pages.length, MAX_PAGES);
    assert.equal(clean.pages[0].layout, 'text-image', 'disposizione sconosciuta → quella di base');
    assert.equal(clean.pages[0].title.length, 120);
    assert.deepEqual(clean.pages[0].images, [null], 'solo immagini della libreria');
    assert.deepEqual(clean.pages[1].images, [img, null, img], 'tre immagini, quella che non esiste diventa vuota');
    assert.equal(normalizeSheet({}, media).pages.length, 1, 'almeno una pagina');
    assert.deepEqual(blocksOf('Intro\nseconda riga\n\n- uno\n- due\n\nFine'), [{ type: 'p', text: 'Intro seconda riga' }, { type: 'li', text: 'uno' }, { type: 'li', text: 'due' }, { type: 'p', text: 'Fine' }]);
    assert.deepEqual(runsOf('a **b c** d *e* f * g ** h *i'), [{ t: 'a ' }, { t: 'b c', b: true }, { t: ' d ' }, { t: 'e', i: true }, { t: ' f * g ** h *i' }], 'grassetto, corsivo e asterischi spaiati');
    assert.equal(htmlToText('<p>Uno &amp; due</p><ul><li>a</li><li>b</li></ul>'), 'Uno & due\n\n- a\n- b');
    const tour = s.app.content.tours.find((t) => t.audience === 'b2c');
    const fromTour = sheetFromTour(tour, 'it');
    assert.equal(fromTour.pages[0].layout, 'cover');
    assert.equal(fromTour.pages[0].title, tour.i18n.it.title);
    assert.ok(fromTour.pages.every((p) => LAYOUTS[p.layout]));
  } finally {
    s.close();
  }
});

test('scheda: archivio e PDF in formato presentazione, con avvisi per testo lungo e immagini mancanti', async () => {
  const s = await start();
  try {
    const { app } = s;
    const img = app.media.save({ large: du(), small: du() }).name;
    const sheet = app.sheets.create({ ...blankSheet(), title: 'Venezia e la laguna' });
    assert.equal(app.sheets.list().length, 1);
    const saved = app.sheets.save(sheet.id, { title: 'Venezia e la laguna', lang: 'it', pages: [
      { layout: 'cover', title: 'Venezia e la laguna', subtitle: 'Tre ore', images: [img] },
      { layout: 'gallery', title: 'Il percorso', text: 'parola '.repeat(2000).slice(0, 3000), images: [img, null, null] },
    ] });
    const { buffer, warnings } = await renderSheetPdf(app, saved);
    assert.ok(isPdf(buffer));
    assert.equal(buffer.toString('latin1').match(/\/Type \/Page\b/g).length, 2, 'una pagina del PDF per pagina della scheda');
    assert.match(buffer.toString('latin1'), /\/MediaBox \[0 0 960 540\]/);
    assert.deepEqual(warnings, ['Pagina 2: il testo è troppo lungo e viene tagliato: accorcialo o spostalo in un\'altra pagina.', 'Pagina 2: mancano 2 immagini.']);
    // grassetto, corsivo e testo giapponese si impaginano senza errori né pagine in più
    const rich = app.sheets.save(sheet.id, { title: 'Ricca', lang: 'ja', pages: [{ layout: 'text', title: 'ヴェネツィア', text: '**太字**と*斜体*の文章です。' + 'ラグーナを歩きます。'.repeat(20) + '\n\n- **ひとつ**\n- *ふたつ*' }] });
    const richPdf = await renderSheetPdf(app, rich);
    assert.deepEqual(richPdf.warnings, []);
    assert.equal(richPdf.buffer.toString('latin1').match(/\/Type \/Page\b/g).length, 1);
    const copy = app.sheets.duplicate(sheet.id);
    assert.equal(copy.title, 'Ricca (copia)');
    assert.equal(app.sheets.remove(copy.id), true);
    assert.equal(app.sheets.get(copy.id), null);
  } finally {
    s.close();
  }
});

test('scheda: pagine del pannello (solo la guida), salvataggio, PDF e eliminazione', async () => {
  const s = await start();
  try {
    const { admin, anon, app } = s;
    assert.equal((await anon('/admin/sheets')).status, 302);
    assert.equal((await anon('/admin/sheets/1.pdf')).status, 302);
    assert.match(await text(await admin('/admin/sheets')), /<h2>Nuova scheda<\/h2>/);
    const tour = app.content.tours.find((t) => t.audience === 'b2c');
    const made = await admin('/admin/sheets', form({ tour: tour.slug, lang: 'it' }));
    assert.equal(loc(made), '/admin/sheets/1');
    const page = await text(await admin('/admin/sheets/1'));
    assert.match(page, /data-slide/);
    assert.match(page, /id="sheet-data"/);
    const save = await admin('/admin/sheets/1', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ title: 'Per Lagoon Travel', lang: 'en', pages: [{ layout: 'text', title: 'Ciao', text: '- uno\n- due' }] }) });
    const j = await save.json();
    assert.equal(j.ok, true);
    assert.deepEqual(j.warnings, []);
    assert.equal(app.sheets.get(1).title, 'Per Lagoon Travel');
    const pdf = await admin('/admin/sheets/1.pdf');
    assert.equal(pdf.status, 200);
    assert.match(pdf.headers.get('content-disposition'), /attachment; filename="scheda-per-lagoon-travel\.pdf"/);
    assert.ok(isPdf(Buffer.from(await pdf.arrayBuffer())));
    assert.match((await admin('/admin/sheets/1.pdf?inline=1')).headers.get('content-disposition') ?? 'inline', /^(?!attachment)/);
    assert.equal((await admin('/admin/sheets/99')).status, 404);
    assert.equal(loc(await admin('/admin/sheets/1/delete', form({}))), '/admin/sheets?ok=deleted');
    assert.equal(app.sheets.list().length, 0);
  } finally {
    s.close();
  }
});
