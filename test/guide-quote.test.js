// Preventivo della guida per un'agenzia: prezzi dal listino (festivo, notturno, auricolari, condizioni del partner), prezzo concordato, PDF col dettaglio.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createApp } from '../server/app.js';
import { createConfig, ROOT } from '../server/config.js';
import { openDb } from '../server/db.js';
import { computeQuote, parseQuoteForm, renderGuideQuotePdf } from '../server/guideQuote.js';
import { HAS_PDFTOTEXT, addAccount, isPdf, makeApp, pdfPages, pdfText } from './helpers.js';

process.env.GUIDA_QUIET = '1';
const tmp = path.join(ROOT, 'data', 'test-guide-quote-' + crypto.randomBytes(3).toString('hex'));
after(() => fs.rmSync(tmp, { recursive: true, force: true }));
const needText = { skip: HAS_PDFTOTEXT ? false : 'pdftotext (poppler) non installato' };
const squash = (x) => x.replace(/\s+/g, '').toLowerCase();

const BODY = {
  name: 'Agenzia Cinzia', contact: 'Cinzia', lang: 'it', pax: '12', validUntil: '2027-01-15', notes: 'Non inclusi: taxi acqueo, bus, ingressi.',
  r_date: ['2027-07-03', '2027-07-04', '2027-07-05'], r_start: ['14:00', '09:00', '09:30'], r_service: ['assistant', 'guide', 'assistant'], r_hours: ['2', '5', '6'],
  r_desc: ['Transfer in taxi acqueo', 'Visita guidata di Venezia', 'Hotel → Tronchetto → Ravenna'], r_price: ['', '', ''],
  x_desc: ['Auricolari'], x_price: ['48'],
};

test('preventivo: i prezzi vengono dal listino agenzie, con il festivo della domenica, e le voci libere si sommano', () => {
  const app = makeApp();
  const c = computeQuote(app, parseQuoteForm(BODY), null);
  assert.deepEqual(c.errors, []);
  assert.deepEqual(c.rows.map((r) => r.totalCents), [8000, 44400, 17400], 'assistente 2 h, guida 5 h + 20% festivo, assistente 6 h');
  assert.deepEqual(c.rows[1].lines.map((l) => l.key), ['base', 'festivo']);
  assert.equal(c.totalCents, 8000 + 44400 + 17400 + 4800);
});

test('preventivo: prezzo concordato al posto del listino; condizioni del partner; errori chiari', () => {
  const app = makeApp();
  const forced = computeQuote(app, parseQuoteForm({ ...BODY, r_price: ['', '400', ''] }), null);
  assert.equal(forced.rows[1].totalCents, 40000);
  assert.equal(forced.rows[1].listCents, 44400, 'il prezzo di listino resta come confronto');
  // sconto del partner: la tariffa agenzie scende (arrotondata ai 5 €)
  const acct = addAccount(app.db, { discount_percent: 10 });
  const disc = computeQuote(app, parseQuoteForm(BODY), app.db.prepare('SELECT * FROM accounts WHERE id = ?').get(acct.id ?? acct));
  assert.ok(disc.rows[1].totalCents < 44400);
  // errori
  const bad = computeQuote(app, parseQuoteForm({ ...BODY, r_date: ['', '2027-07-04', '2027-07-05'], r_hours: ['2', '99', '6'], x_price: ['abc'] }), null);
  assert.match(bad.errors.join(' '), /Riga 1: scrivi la data/);
  assert.match(bad.errors.join(' '), /Riga 2/);
  assert.match(bad.errors.join(' '), /Voce libera 1/);
  assert.match(computeQuote(app, parseQuoteForm({}), null).errors.join(' '), /almeno un servizio/);
});

test('preventivo: PDF con il dettaglio dei costi, in tutte le lingue, una pagina', needText, async () => {
  const app = makeApp({ site: { email: 'info@example.com' } });
  for (const lang of ['it', 'en', 'es', 'ja']) {
    const data = parseQuoteForm({ ...BODY, lang });
    const pdf = await renderGuideQuotePdf(app, data, computeQuote(app, data, null));
    assert.ok(isPdf(pdf));
    assert.equal(pdfPages(pdf), 1, lang);
    const text = squash(pdfText(pdf));
    for (const needle of ['746', '444', 'AgenziaCinzia'.slice(0, 7)]) assert.ok(text.includes(squash(needle)), `${lang}: manca «${needle}»`);
  }
  const it = squash(pdfText(await renderGuideQuotePdf(app, parseQuoteForm(BODY), computeQuote(app, parseQuoteForm(BODY), null))));
  for (const needle of ['Supplemento festivo (20%)', 'Non inclusi: taxi acqueo', 'Operazione senza IVA', 'Valido fino al']) assert.ok(it.includes(squash(needle)), `manca «${needle}»`);
});

async function start() {
  const cfg = createConfig({ __skipDotEnv: true, dataDir: path.join(tmp, crypto.randomBytes(3).toString('hex')), adminPassword: 'segreto-admin', baseUrl: 'http://localhost', demoPayments: true, mail: { notifyTo: 'guida@example.com' } });
  const { app, server } = createApp({ cfg, db: openDb(':memory:') });
  const http = await new Promise((resolve) => { const s = server.listen(0, () => resolve(s)); });
  const base = `http://127.0.0.1:${http.address().port}`;
  const login = await fetch(base + '/admin/login', { method: 'POST', redirect: 'manual', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'password=segreto-admin' });
  const cookie = login.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
  return { app, base, cookie, close: () => { app.close(); http.close(); fs.rmSync(cfg.dataDir, { recursive: true, force: true }); } };
}
const encode = (o) => new URLSearchParams(Object.entries(o).flatMap(([k, v]) => [].concat(v).map((x) => [k, x]))).toString();

test('Pannello: pagina del preventivo (solo da loggati), calcolo e scarico del PDF', async () => {
  const s = await start();
  try {
    assert.equal((await fetch(s.base + '/admin/quote', { redirect: 'manual' })).status, 302);
    const page = await (await fetch(s.base + '/admin/quote', { headers: { cookie: s.cookie } })).text();
    assert.match(page, /Preventivo per un’agenzia/);
    assert.match(page, /name="r_date"/);
    assert.match(await (await fetch(s.base + '/admin/programs', { headers: { cookie: s.cookie } })).text(), /href="\/admin\/quote"/);
    const post = (body) => fetch(s.base + '/admin/quote', { method: 'POST', headers: { cookie: s.cookie, 'content-type': 'application/x-www-form-urlencoded' }, body: encode(body) });
    const calc = await post({ ...BODY, action: 'calc' });
    assert.equal(calc.status, 200);
    assert.match(await calc.text(), /746/);
    const bad = await post({ ...BODY, r_date: ['', '', ''], action: 'pdf' });
    assert.equal(bad.status, 400, 'con errori non si scarica nulla');
    const pdf = await post({ ...BODY, action: 'pdf' });
    assert.equal(pdf.status, 200);
    assert.equal(pdf.headers.get('content-type'), 'application/pdf');
    assert.match(pdf.headers.get('content-disposition'), /preventivo-agenzia-cinzia\.pdf/);
    assert.ok(isPdf(Buffer.from(await pdf.arrayBuffer())));
  } finally {
    s.close();
  }
});
