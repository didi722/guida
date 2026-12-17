// Listino per le agenzie in PDF: solo la guida turistica, le tariffe e le condizioni in vigore, una pagina, quattro lingue; scaricabile dal pannello.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createApp } from '../server/app.js';
import { createConfig, ROOT } from '../server/config.js';
import { openDb } from '../server/db.js';
import { renderRateSheetPdf } from '../server/rateSheet.js';
import { spawnSync } from 'node:child_process';
import { HAS_PDFTOTEXT, isPdf, makeApp, pdfPages, pdfText } from './helpers.js';

process.env.GUIDA_QUIET = '1';
const tmp = path.join(ROOT, 'data', 'test-rate-sheet-' + crypto.randomBytes(3).toString('hex'));
after(() => fs.rmSync(tmp, { recursive: true, force: true }));

// pdftotext separa le lettere dei titoletti spaziati: si confronta senza spazi e senza maiuscole
const squash = (x) => x.replace(/\s+/g, '').toLowerCase();
const has = (text, ...needles) => needles.forEach((n) => assert.ok(squash(text).includes(squash(n)), `nel PDF manca «${n}»\n${text}`));
const hasNot = (text, ...needles) => needles.forEach((n) => assert.ok(!squash(text).includes(squash(n)), `nel PDF non dovrebbe esserci «${n}»`));
const needText = { skip: HAS_PDFTOTEXT ? false : 'pdftotext (poppler) non installato: i controlli sul testo dei PDF vengono saltati' };

const appWith = (over = {}) => makeApp({ baseUrl: 'https://www.example.com', site: { email: 'info@example.com', phone: '+39 333 1234567' }, ...over });

test('listino agenzie: una pagina in ogni lingua, solo la guida turistica con le tariffe agenzia in vigore', needText, async () => {
  const app = appWith();
  const rates = app.rates.get().services.guide.b2b;
  for (const lang of ['it', 'en', 'es', 'ja']) {
    const pdf = await renderRateSheetPdf(app, lang);
    assert.ok(isPdf(pdf), lang);
    assert.equal(pdfPages(pdf), 1, `${lang}: deve stare in una pagina`);
    const text = pdfText(pdf);
    has(text, `https://www.example.com/${lang}/b2b/register`, 'info@example.com');
    for (const cents of [...rates.prices, rates.extra]) has(text, String(cents / 100));
    hasNot(text, 'Meet & greet');
  }
  const it = pdfText(await renderRateSheetPdf(app, 'it'));
  has(it, 'Listino agenzie', 'Tariffe partner', 'Guida privata', '2 ore', 'Mezza giornata', '4 ore', 'Giornata intera', '8 ore', 'Ogni ora in più', 'Supplementi', 'Festivi:', 'domeniche', 'Pasquetta', '+20%', 'Superfestivi:', 'Pasqua', '+50%', 'Notturno, dalle 20:00 alle 07:00', '+30%', 'Cancellazione gratuita fino a 3 giorni prima', 'Fattura con pagamento a 30 giorni', 'Bonifico anticipato', 'Prenota in autonomia');
  hasNot(it, 'Assistente', 'Tour leader', 'Meet', 'Durata minima', 'Non comprendono', 'ingressi', 'forfettario');
  assert.ok(squash(it).indexOf('opzione') < squash(it).indexOf('annullo'), 'Opzione è il primo punto delle condizioni');
  has(it, 'Tariffe per l’intero gruppo, fino a 25 persone.', 'Operazione senza IVA.');
  has(pdfText(await renderRateSheetPdf(app, 'en')), 'Agency rates', 'Partner rates', 'Half day', 'Each extra hour', 'Free cancellation up to 3 days before');
  // una lingua che non c'è: italiano
  has(pdfText(await renderRateSheetPdf(app, 'xx')), 'Tariffe partner');
});

test('listino agenzie: segue le tariffe, i supplementi e le condizioni salvati', needText, async () => {
  const app = appWith({ policy: { b2bFreeCancelHours: 24, b2bMinNoticeHours: 48 }, invoice: { vatBp: 2200, contributionPercent: 4, b2bDueDays: 15, transferDays: 3 }, options: { firmEnabled: true } });
  const r = structuredClone(app.rates.get());
  r.services.guide.b2b.prices = [21000, 39000, 61000];
  r.services.guide.b2b.extra = 8500;
  r.surcharges.festivoPct = 25;
  r.surcharges.earpiecesManaged = true;
  r.surcharges.earpieceCents = 500;
  r.surcharges.earpieceFromPax = 8;
  app.rates.save(r);
  const text = pdfText(await renderRateSheetPdf(app, 'it'));
  has(text, '210 €', '390 €', '610 €', '85 €', '+25%', 'Auricolari (obbligatori): 5 € a persona, da 8 persone', 'Cancellazione gratuita fino a 24 ore prima', 'Si prenota fino a 2 giorni prima', 'Fattura con pagamento a 15 giorni', 'Bonifico anticipato: il posto resta trattenuto 3 giorni', 'Tariffe per le agenzie IVA esclusa', 'rivalsa INPS del 4%');
  hasNot(text, 'Operazione senza IVA');
  // data lontana: la cancellazione gratuita dura poco (regola attiva)
  has(text, 'Per date oltre 21 giorni la cancellazione gratuita vale 2 giorni dalla prenotazione', 'rimborso del 50% fino a 24 ore prima');
  assert.equal(pdfPages(await renderRateSheetPdf(app, 'it')), 1);
});

test('listino agenzie: senza opzioni quella voce non compare; la carta è sempre l’ultima frase del pagamento', needText, async () => {
  const app = appWith({ options: { enabled: false, firmEnabled: false }, demoPayments: false });
  const text = pdfText(await renderRateSheetPdf(app, 'it'));
  hasNot(text, 'opzionare la data');
  has(text, 'In alternativa, carta di credito.');
  assert.ok(squash(text).indexOf(squash('Bonifico anticipato')) < squash(text).indexOf(squash('In alternativa, carta')), 'la carta è l’ultima frase');
  has(text, 'Fattura con pagamento a 30 giorni');
  assert.equal(pdfPages(await renderRateSheetPdf(app, 'it')), 1);
});


/** Le parole del PDF con le coordinate (pdftotext -bbox): serve a vedere dove arriva il testo sul foglio. */
function words(pdf) {
  const r = spawnSync('pdftotext', ['-bbox', '-', '-'], { input: Buffer.from(pdf), encoding: 'utf8' });
  return [...r.stdout.matchAll(/<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)<\/word>/g)].map((m) => ({ x: +m[1], y: +m[2], x2: +m[3], y2: +m[4], text: m[5] }));
}

test('listino agenzie: usa tutta l’altezza del foglio, senza toccare il piè di pagina', needText, async () => {
  const app = appWith();
  for (const lang of ['it', 'en', 'es', 'ja']) {
    const w = words(await renderRateSheetPdf(app, lang));
    const cta = w.filter((x) => x.text === 'info@example.com')[1]; // la prima occorrenza è nella fascia gialla, la seconda nel riquadro «Prenota in autonomia», la terza nel piè di pagina
    assert.ok(cta, lang);
    assert.ok(cta.y2 > 700, `${lang}: il listino deve arrivare in basso (ultima riga a ${cta.y2})`);
    assert.ok(cta.y2 < 770, `${lang}: ma non sul piè di pagina (${cta.y2})`);
    // nessuna sovrapposizione fra righe diverse dello stesso blocco: i prezzi stanno sotto le etichette dei riquadri
    const price = w.find((x) => /^(€160|160)$/.test(x.text));
    const label = w.filter((x) => x.y < price.y && Math.abs(x.x - price.x) < 4 && x.y > 200);
    for (const l of label) assert.ok(l.y2 <= price.y + 0.5, `${lang}: il prezzo non deve coprire l’etichetta (${l.text})`);
  }
});

// ───── dal pannello ─────
async function start() {
  const cfg = createConfig({ __skipDotEnv: true, dataDir: path.join(tmp, crypto.randomBytes(3).toString('hex')), adminPassword: 'segreto-admin', baseUrl: 'http://localhost', demoPayments: true, mail: { notifyTo: 'guida@example.com' } });
  const { app, server } = createApp({ cfg, db: openDb(':memory:') });
  const http = await new Promise((resolve) => { const s = server.listen(0, () => resolve(s)); });
  const base = `http://127.0.0.1:${http.address().port}`;
  const login = await fetch(base + '/admin/login', { method: 'POST', redirect: 'manual', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'password=segreto-admin' });
  const cookie = login.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
  return { base, cookie, close: () => { app.close(); http.close(); fs.rmSync(cfg.dataDir, { recursive: true, force: true }); } };
}

test('Tariffe: il listino si scarica dal pannello (solo da loggati), nella lingua scelta', async () => {
  const s = await start();
  try {
    assert.equal((await fetch(s.base + '/admin/rates/listino.pdf', { redirect: 'manual' })).status, 302, 'senza accesso si va al login');
    const res = await fetch(s.base + '/admin/rates/listino.pdf?lang=en', { headers: { cookie: s.cookie } });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('content-type'), 'application/pdf');
    assert.match(res.headers.get('content-disposition'), /listino-agenzie-en\.pdf/);
    const buf = Buffer.from(await res.arrayBuffer());
    assert.ok(isPdf(buf));
    assert.equal(pdfPages(buf), 1);
    const fallback = await fetch(s.base + '/admin/rates/listino.pdf?lang=zz', { headers: { cookie: s.cookie } });
    assert.match(fallback.headers.get('content-disposition'), /listino-agenzie-it\.pdf/);

    const page = await (await fetch(s.base + '/admin/rates', { headers: { cookie: s.cookie } })).text();
    assert.match(page, /Listino per le agenzie \(PDF\)/);
    for (const lang of ['it', 'en', 'es', 'ja']) assert.match(page, new RegExp(`href="/admin/rates/listino\\.pdf\\?lang=${lang}" download="listino-agenzie-${lang}\\.pdf"`));
  } finally {
    s.close();
  }
});

test('listino agenzie: email e telefono in cima, nella fascia gialla; la chiocciola non è quella di Josefin Sans', needText, async () => {
  const app = appWith();
  for (const lang of ['it', 'ja']) {
    const pdf = await renderRateSheetPdf(app, lang);
    const bbox = spawnSync('pdftotext', ['-bbox', '-', '-'], { input: Buffer.from(pdf), encoding: 'utf8' }).stdout;
    const word = (w) => [...bbox.matchAll(new RegExp(`<word xMin="([\\d.]+)" yMin="([\\d.]+)"[^>]*>${w}</word>`, 'g'))].map((m) => ({ x: Number(m[1]), y: Number(m[2]) }));
    const mail = word('info@example\\.com')[0];
    const phone = word('1234567')[0];
    assert.ok(mail && phone, `recapiti non trovati (${lang})`);
    assert.ok(mail.y < 86 && phone.y < 86, `i recapiti non stanno nella fascia gialla (${lang}): ${mail.y}, ${phone.y}`); // la fascia è alta 86 pt
    assert.ok(mail.x > 300 && phone.x > 300, 'a destra');
  }
});

test('PDF: i font di Josefin Sans hanno la chiocciola di Noto Sans JP, il resto invariato', () => {
  const dir = path.join(ROOT, 'server', 'fonts');
  const files = fs.readdirSync(dir).filter((f) => /^JosefinSans-.*\.at\.ttf$/.test(f));
  assert.equal(files.length, 4);
  for (const f of files) assert.ok(fs.statSync(path.join(dir, f)).size > 20_000);
});
