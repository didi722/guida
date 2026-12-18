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

test('preventivo: i sovrapprezzi si possono abbuonare (una voce o tutti) e nel PDF risultano abbuonati', needText, async () => {
  const app = makeApp();
  const one = computeQuote(app, parseQuoteForm({ ...BODY, w_1: ['festivo'] }), null);
  assert.equal(one.rows[1].totalCents, 37000, 'senza il +20% della domenica');
  assert.equal(one.rows[1].lines.find((l) => l.key === 'festivo').waived, true);
  assert.equal(one.rows[1].lines.find((l) => l.key === 'festivo').cents, 7400, 'l’importo resta per mostrarlo');
  assert.equal(one.totalCents, 8000 + 37000 + 17400 + 4800);
  const all = computeQuote(app, parseQuoteForm({ ...BODY, waiveAll: '1' }), null);
  assert.equal(all.rows[1].totalCents, 37000);
  const data = parseQuoteForm({ ...BODY, waiveAll: '1' });
  const text = squash(pdfText(await renderGuideQuotePdf(app, data, computeQuote(app, data, null))));
  assert.ok(text.includes('abbuonato'), 'il PDF dice che il supplemento è abbuonato');
  assert.ok(text.includes('67'), 'totale senza supplemento: 8000+37000+17400+4800 = 67.200');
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
    assert.match(page, /data-remove-row/);
    assert.match(await (await fetch(s.base + '/admin/programs', { headers: { cookie: s.cookie } })).text(), /href="\/admin\/quote"/);
    const post = (body) => fetch(s.base + '/admin/quote', { method: 'POST', headers: { cookie: s.cookie, 'content-type': 'application/x-www-form-urlencoded' }, body: encode(body) });
    const calc = await post({ ...BODY, action: 'calc' });
    assert.equal(calc.status, 200);
    assert.match(await calc.text(), /746/);
    // il prezzo mentre si scrive
    const row = (o) => fetch(s.base + '/admin/quote/row', { method: 'POST', headers: { cookie: s.cookie, 'content-type': 'application/x-www-form-urlencoded' }, body: encode({ date: '2027-07-04', start: '', service: 'guide', hours: '5', pax: '12', ...o }) }).then((r) => r.json());
    const live = await row({});
    assert.equal(live.ok, true, JSON.stringify(live));
    assert.equal(live.totalCents, 44400);
    assert.deepEqual(live.lines.map((l) => [l.key, l.waivable, l.waived]), [['base', false, false], ['festivo', true, false]]);
    assert.equal((await row({ w: 'festivo' })).totalCents, 37000);
    assert.equal((await row({ waiveAll: '1' })).totalCents, 37000);
    assert.equal((await row({ price: '400' })).totalCents, 40000);
    assert.deepEqual(await row({ date: '' }), { ok: false }, 'riga incompleta: nessun prezzo, nessun errore');
    assert.match(await (await post({ ...BODY, action: 'calc', waiveAll: '1' })).text(), /abbuonato/);
    const bad = await post({ ...BODY, r_date: ['', '', ''], action: 'pdf' });
    assert.equal(bad.status, 400, 'con errori non si scarica nulla');
    const pdf = await post({ ...BODY, action: 'pdf' });
    assert.equal(pdf.status, 200);
    assert.equal(pdf.headers.get('content-type'), 'application/pdf');
    assert.match(pdf.headers.get('content-disposition'), /^attachment; filename="preventivo-agenzia-cinzia\.pdf"/, 'si scarica direttamente: un lettore PDF nel browser rifarebbe la richiesta con un GET');
    assert.ok(isPdf(Buffer.from(await pdf.arrayBuffer())));
  } finally {
    s.close();
  }
});

test('preventivo: la spunta «blocca» toglie le ore dalle disponibilità (tutto il giorno senza orario), senza doppioni', async () => {
  const s = await start();
  try {
    const post = (body) => fetch(s.base + '/admin/quote', { method: 'POST', headers: { cookie: s.cookie, 'content-type': 'application/x-www-form-urlencoded' }, body: encode(body) });
    const list = () => s.app.db.prepare("SELECT date, start_time, end_time, title, kind, series FROM blocks ORDER BY date").all();
    const body = { ...BODY, r_start: ['14:00', '', '09:30'], action: 'calc' };
    // senza spunta non si blocca nulla
    await post(body);
    assert.equal(list().length, 0);
    const page = await (await fetch(s.base + '/admin/quote', { headers: { cookie: s.cookie } })).text();
    const series = page.match(/name="blockSeries" value="([0-9a-f]{12})"/)?.[1];
    assert.ok(series, 'il modulo porta il gruppo del blocco');
    const res = await post({ ...body, block: '1', blockSeries: series });
    assert.match(await res.text(), /3 servizi bloccati/);
    assert.deepEqual(list().map((b) => [b.date, b.start_time, b.end_time, b.kind]), [
      ['2027-07-03', '14:00', '16:00', 'private'],
      ['2027-07-04', '00:00', '23:59', 'private'],
      ['2027-07-05', '09:30', '15:30', 'private'],
    ]);
    assert.match(list()[0].title, /Preventivo · Agenzia Cinzia/);
    // di nuovo (anche col PDF) → sempre tre, non sei; con ore cambiate si aggiorna
    assert.equal((await post({ ...body, block: '1', blockSeries: series, action: 'pdf', r_hours: ['2', '5', '4'] })).status, 200);
    assert.deepEqual(list().map((b) => b.end_time), ['16:00', '23:59', '13:30']);
    // tolta la spunta → il blocco sparisce; un impegno privato diverso resta
    s.app.db.prepare("INSERT INTO blocks(date, start_time, end_time, note, kind, series, created_at) VALUES('2027-07-03','10:00','11:00','Dentista','private',?, 'x')").run(series);
    await post({ ...body, blockSeries: series });
    assert.deepEqual(list().map((b) => b.start_time), ['10:00']);
  } finally {
    s.close();
  }
});
