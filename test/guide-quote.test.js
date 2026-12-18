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
    const bad = await post({ ...BODY, r_date: ['', '', ''], action: 'create' });
    assert.equal(bad.status, 400, 'con errori non si scarica nulla');
    // «Rivedi»: solo il riepilogo, nessun effetto; «Crea»: riepilogo + PDF incorporato per il download
    const review = await post({ ...BODY, action: 'review' });
    assert.equal(review.status, 200);
    const reviewHtml = await review.text();
    assert.match(reviewHtml, /id="riepilogo"/);
    assert.match(reviewHtml, /data-create/);
    assert.doesNotMatch(reviewHtml, /data-auto-download/);
    const first = await (await fetch(s.base + '/admin/quote', { headers: { cookie: s.cookie } })).text();
    assert.doesNotMatch(first, /data-create/, 'prima del riepilogo non si può creare');
    const made = await post({ ...BODY, action: 'create' });
    assert.equal(made.status, 200);
    const madeHtml = await made.text();
    const m = madeHtml.match(/download="(preventivo-agenzia-cinzia\.pdf)" href="data:application\/pdf;base64,([A-Za-z0-9+/=]+)"/);
    assert.ok(m, 'il PDF è nella pagina');
    assert.ok(isPdf(Buffer.from(m[2], 'base64')));
  } finally {
    s.close();
  }
});

test('preventivo: la spunta «blocca» toglie le ore dalle disponibilità (tutto il giorno senza orario), senza doppioni', async () => {
  const s = await start();
  try {
    const post = (body) => fetch(s.base + '/admin/quote', { method: 'POST', headers: { cookie: s.cookie, 'content-type': 'application/x-www-form-urlencoded' }, body: encode(body) });
    const list = () => s.app.db.prepare("SELECT date, start_time, end_time, title, kind, series FROM blocks ORDER BY date").all();
    const body = { ...BODY, r_start: ['14:00', '', '09:30'], action: 'create' };
    // senza spunta non si blocca nulla
    await post(body);
    assert.equal(list().length, 0);
    const page = await (await fetch(s.base + '/admin/quote', { headers: { cookie: s.cookie } })).text();
    const series = page.match(/name="blockSeries" data-series value="([0-9a-f]{12})"/)?.[1];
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
    assert.equal((await post({ ...body, block: '1', blockSeries: series, action: 'create', r_hours: ['2', '5', '4'] })).status, 200);
    assert.deepEqual(list().map((b) => b.end_time), ['16:00', '23:59', '13:30']);
    // tolta la spunta → il blocco sparisce; un impegno privato diverso resta
    s.app.db.prepare("INSERT INTO blocks(date, start_time, end_time, note, kind, series, created_at) VALUES('2027-07-03','10:00','11:00','Dentista','private',?, 'x')").run(series);
    await post({ ...body, blockSeries: series });
    assert.deepEqual(list().map((b) => b.start_time), ['10:00']);
  } finally {
    s.close();
  }
});

test('preventivo: «blocca» con scadenza (si libera dopo la validità) e «mostra all’agenzia» come proposta di programma con trattenuta', async () => {
  const { hashPassword } = await import('../server/auth.js');
  const { loadAvailabilityContext } = await import('../server/availability.js');
  const { addDays, nowRome } = await import('../server/time.js');
  const s = await start();
  try {
    const today = nowRome().date;
    const valid = addDays(today, 10);
    const admin = (body) => fetch(s.base + '/admin/quote', { method: 'POST', headers: { cookie: s.cookie, 'content-type': 'application/x-www-form-urlencoded' }, body: encode(body) });
    const blocksOn = (date) => loadAvailabilityContext(s.app.db, s.app.cfg, date, date, Date.now()).blocks.get(date) ?? [];
    // 1. solo blocco (nessuna agenzia): impegni privati che finiscono alla data di validità
    const solo = { ...BODY, validUntil: valid, r_start: ['14:00', '', '09:30'], action: 'create', block: '1', blockSeries: '111111111111' };
    await admin(solo);
    assert.deepEqual(s.app.db.prepare('SELECT DISTINCT until FROM blocks').all().map((r) => r.until), [valid]);
    assert.equal(blocksOn('2027-07-03').length, 1);
    s.app.db.prepare('UPDATE blocks SET until = ?').run(addDays(today, -1)); // validità passata → le ore tornano libere
    assert.equal(blocksOn('2027-07-03').length, 0, 'dopo la validità il blocco non conta più');
    s.app.db.prepare('DELETE FROM blocks').run();

    // 2. proposta all'agenzia
    const agency = addAccount(s.app.db, { email: 'cinzia@toptours.example', password_hash: await hashPassword('prova-prova-1'), company: 'Top Tours Srl', contact_name: 'Cinzia' });
    const body = { ...BODY, validUntil: valid, agency: String(agency.id), action: 'create', publish: '1', block: '1', blockSeries: '222222222222' };
    assert.equal((await admin({ ...body, agency: '' })).status, 400, 'serve l’azienda cliente');
    assert.equal((await admin({ ...body, validUntil: '' })).status, 400, 'serve la validità');
    const ok = await admin(body);
    assert.equal(ok.status, 200);
    assert.match(await ok.text(), /visibile a Top Tours Srl/);
    await admin({ ...body, r_hours: ['2', '5', '4'] }); // rifatto: si aggiorna
    const progs = s.app.db.prepare('SELECT * FROM programs').all();
    assert.equal(progs.length, 1);
    const p = progs[0];
    assert.equal(p.status, 'quoted');
    assert.equal(p.account_id, agency.id);
    assert.equal(p.valid_until, valid);
    assert.equal(p.hold_dates, 0, 'a bloccare le ore sono gli impegni del preventivo, visibili in agenda');
    assert.equal(s.app.db.prepare("SELECT COUNT(*) n FROM blocks WHERE series = '222222222222' AND until = ?").get(valid).n, 3);
    assert.equal(s.app.db.prepare('SELECT COUNT(*) n FROM program_days WHERE program_id = ?').get(p.id).n, 3);
    assert.equal(p.total_cents, 8000 + 44400 + 11000 + 4800, 'totale = servizi + voci libere');
    assert.equal(blocksOn('2027-07-04').length, 1, 'il 4 occupa le sue ore finché la proposta è valida');

    // l'agenzia la vede tra le cose da fare
    const login = await fetch(s.base + '/it/b2b/login', { method: 'POST', redirect: 'manual', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: encode({ email: agency.email, password: 'prova-prova-1' }) });
    const ck = login.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
    const home = await (await fetch(s.base + '/it/b2b/account', { headers: { cookie: ck } })).text();
    assert.match(home, /Proposta di programma pronta/);
    assert.ok(home.includes(p.ref));

    // scaduta la validità, le ore si liberano
    s.app.db.prepare('UPDATE blocks SET until = ?').run(addDays(today, -1));
    assert.equal(blocksOn('2027-07-04').length, 0);
    s.app.db.prepare('UPDATE blocks SET until = ?').run(valid);

    // togliendo la spunta la proposta sparisce dalle cose da fare e le date si liberano
    await admin({ ...body, publish: '', block: '' });
    assert.equal(s.app.db.prepare('SELECT status FROM programs').get().status, 'closed');
    assert.equal(blocksOn('2027-07-04').length, 0);

    // se l'agenzia ha già accettato, rifare il preventivo non lo cambia
    s.app.db.prepare("UPDATE programs SET status = 'confirmed' WHERE id = ?").run(p.id);
    assert.match(await (await admin(body)).text(), /già stata accettata/);
  } finally {
    s.close();
  }
});

test('preventivo: le note di partenza dicono che non è vincolante e fino a quando vale; «{data}» segue «Valido fino al»', async () => {
  const { resolveNotes } = await import('../server/guideQuote.js');
  assert.equal(resolveNotes('Valido fino a {data}.', '2027-01-15'), 'Valido fino a 15 gennaio 2027.');
  assert.equal(resolveNotes('Non vincolante.\nValido fino a {data}.\nAltro.', ''), 'Non vincolante.\nAltro.', 'senza data la riga sparisce');
  const s = await start();
  try {
    const page = await (await fetch(s.base + '/admin/quote', { headers: { cookie: s.cookie } })).text();
    assert.match(page, /Il preventivo non ha valore vincolante ed è valido per i servizi indicati fino a \{data\}\./);
    const post = await fetch(s.base + '/admin/quote', { method: 'POST', headers: { cookie: s.cookie, 'content-type': 'application/x-www-form-urlencoded' }, body: encode({ ...BODY, validUntil: '2030-03-05', notes: 'Valido fino a {data}.', action: 'calc' }) });
    assert.match(await post.text(), /Valido fino a \{data\}\./, 'il modulo conserva il segnaposto per seguire la data');
    const row = computeQuote(makeApp(), parseQuoteForm({ ...BODY, validUntil: '2030-03-05', notes: 'Valido fino a {data}.' }), null);
    assert.deepEqual(row.errors, []);
    assert.equal(parseQuoteForm({ ...BODY, validUntil: '2030-03-05', notes: 'Valido fino a {data}.' }).notes, 'Valido fino a 5 marzo 2030.');
  } finally {
    s.close();
  }
});

test('preventivo accettato: ogni servizio diventa una prenotazione confermata dell’agenzia (annullo di sempre), senza doppioni e togliendo blocco e proposta', async () => {
  const { addDays, nowRome } = await import('../server/time.js');
  const s = await start();
  try {
    const hourly = (svc) => s.app.content.tours.find((t) => t.active && t.audience === 'b2b' && t.pricing === 'hourly' && t.service === svc);
    if (!hourly('guide') || !hourly('assistant')) assert.fail('mancano i servizi a ore nel contenuto di prova');
    const agency = addAccount(s.app.db, { email: 'cinzia@toptours.example', company: 'Top Tours Srl', contact_name: 'Cinzia' });
    const valid = addDays(nowRome().date, 10);
    const admin = (body) => fetch(s.base + '/admin/quote', { method: 'POST', headers: { cookie: s.cookie, 'content-type': 'application/x-www-form-urlencoded' }, body: encode(body) });
    const body = { ...BODY, validUntil: valid, agency: String(agency.id), r_start: ['14:00', '09:00', '09:30'], blockSeries: '333333333333', publish: '1', block: '1', action: 'create' };
    await admin(body);
    assert.equal(s.app.db.prepare("SELECT status FROM programs").get().status, 'quoted');
    // senza orario non si può prenotare
    const noTime = await admin({ ...body, r_start: ['14:00', '', '09:30'], action: 'accept' });
    assert.equal(noTime.status, 400);
    assert.match(await noTime.text(), /orario di inizio/);
    assert.equal(s.app.db.prepare('SELECT COUNT(*) n FROM bookings').get().n, 0);
    const ok = await admin({ ...body, action: 'accept' });
    assert.equal(ok.status, 200, (await ok.text()).slice(0, 300));
    const bs = s.app.db.prepare('SELECT * FROM bookings ORDER BY date').all();
    assert.equal(bs.length, 3);
    assert.ok(bs.every((b) => b.account_id === agency.id && b.status === 'confirmed' && b.channel === 'b2b'));
    assert.deepEqual(bs.map((b) => b.total_cents), [8000 + 4800, 44400, 17400], 'prezzi del preventivo; le voci libere sulla prima');
    assert.equal(s.app.db.prepare("SELECT status FROM programs").get().status, 'closed', 'la proposta non serve più');
    assert.equal(s.app.db.prepare('SELECT COUNT(*) n FROM blocks').get().n, 0);
    // rifarlo non duplica
    await admin({ ...body, action: 'accept' });
    assert.equal(s.app.db.prepare('SELECT COUNT(*) n FROM bookings').get().n, 3);
  } finally {
    s.close();
  }
});

test('preventivo: numero PV- nel PDF; più servizi accettati = un pacchetto PT-; avviso all’agenzia una volta sola e promemoria due giorni prima della scadenza', async () => {
  const { addDays, nowRome } = await import('../server/time.js');
  const { quoteNo } = await import('../server/guideQuote.js');
  assert.equal(quoteNo('abcdef012345'), 'PV-ABCDEF');
  const s = await start();
  try {
    const agency = addAccount(s.app.db, { email: 'cinzia@toptours.example', company: 'Top Tours Srl', contact_name: 'Cinzia' });
    const valid = addDays(nowRome().date, 2);
    const admin = (body) => fetch(s.base + '/admin/quote', { method: 'POST', headers: { cookie: s.cookie, 'content-type': 'application/x-www-form-urlencoded' }, body: encode(body) });
    const body = { ...BODY, validUntil: valid, agency: String(agency.id), r_start: ['14:00', '09:00', '09:30'], blockSeries: 'abcdef012345', publish: '1', action: 'create' };
    // senza la spunta dell'avviso non parte nulla, e senza avviso nemmeno il promemoria
    await admin(body);
    assert.equal(s.app.mail.sent.filter((m) => m.to === agency.email).length, 0);
    assert.equal(await s.app.programs.sweepExpiring(), 0);
    // con la spunta: una email sola, anche rifacendo il preventivo
    assert.match(await (await admin({ ...body, notifyAgency: '1' })).text(), /Le ho mandato l’email/);
    await admin({ ...body, notifyAgency: '1' });
    assert.equal(s.app.mail.sent.filter((m) => m.to === agency.email && /proposta/i.test(m.subject)).length, 1);
    // promemoria: scade tra due giorni → parte, una volta sola
    assert.equal(await s.app.programs.sweepExpiring(), 1);
    assert.equal(await s.app.programs.sweepExpiring(), 0);
    assert.ok(s.app.mail.sent.some((m) => m.to === agency.email && /Promemoria/.test(m.subject)));
    // accettato: un pacchetto con i tre servizi
    const ok = await admin({ ...body, action: 'accept' });
    assert.equal(ok.status, 200);
    assert.match(await ok.text(), /creato il pacchetto/);
    const groups = s.app.db.prepare('SELECT * FROM booking_groups').all();
    assert.equal(groups.length, 1);
    assert.match(groups[0].ref, /^PT-/);
    assert.equal(s.app.db.prepare('SELECT COUNT(*) n FROM bookings WHERE group_id = ?').get(groups[0].id).n, 3);
    await admin({ ...body, action: 'accept' });
    assert.equal(s.app.db.prepare('SELECT COUNT(*) n FROM booking_groups').get().n, 1, 'niente doppioni');
    assert.equal(s.app.db.prepare('SELECT COUNT(*) n FROM bookings').get().n, 3);
    // un servizio solo: prenotazione singola
    const one = await admin({ ...body, blockSeries: 'fedcba987654', r_date: ['2027-07-03'], r_start: ['14:00'], r_service: ['assistant'], r_hours: ['2'], r_desc: ['x'], r_price: [''], x_desc: [''], x_price: [''], publish: '', action: 'accept' });
    assert.equal(one.status, 200, (await one.text()).slice(0, 200));
    assert.equal(s.app.db.prepare('SELECT COUNT(*) n FROM booking_groups').get().n, 1);
    assert.equal(s.app.db.prepare('SELECT COUNT(*) n FROM bookings').get().n, 4);
  } finally {
    s.close();
  }
});

test('preventivo: avviso se le ore sono già occupate in agenda (ma non per i blocchi del preventivo stesso); il riferimento pratica sta nell’intestazione del PDF', async () => {
  const s = await start();
  try {
    const post = (body) => fetch(s.base + '/admin/quote', { method: 'POST', headers: { cookie: s.cookie, 'content-type': 'application/x-www-form-urlencoded' }, body: encode(body) });
    const body = { ...BODY, r_start: ['14:00', '', '09:30'], clientRef: 'Gruppo Sadot', blockSeries: '444444444444', action: 'create' };
    assert.doesNotMatch(await (await post(body)).text(), /già occupate/);
    // un impegno privato il 3 luglio 15:00–16:00 e uno tutto il giorno il 4
    s.app.db.prepare("INSERT INTO blocks(date, start_time, end_time, note, kind, created_at) VALUES('2027-07-03','15:00','16:00','Dentista','private','x')").run();
    s.app.db.prepare("INSERT INTO blocks(date, start_time, end_time, note, kind, created_at) VALUES('2027-07-05','20:00','21:00','Cena','private','x')").run();
    const page = await (await post(body)).text();
    assert.match(page, /alcune ore sono già occupate/);
    assert.match(page, /Riga 1: impegno già in calendario 15:00–16:00/);
    assert.doesNotMatch(page, /Riga 3/, 'il 5 luglio l’impegno è di sera: non si sovrappone');
    // i blocchi del preventivo stesso non contano come occupato
    await post({ ...body, block: '1' });
    s.app.db.prepare("DELETE FROM blocks WHERE note = 'Dentista'").run();
    assert.doesNotMatch(await (await post({ ...body, block: '1' })).text(), /già occupate/);
    // mentre scrivi: l'avviso arriva anche con il prezzo di una riga
    s.app.db.prepare("INSERT INTO blocks(date, start_time, end_time, note, kind, created_at) VALUES('2027-07-03','15:00','16:00','Dentista','private','x')").run();
    const row = await fetch(s.base + '/admin/quote/row', { method: 'POST', headers: { cookie: s.cookie, 'content-type': 'application/x-www-form-urlencoded' }, body: encode({ date: '2027-07-03', start: '14:00', service: 'assistant', hours: '2', pax: '12', series: '444444444444' }) }).then((r) => r.json());
    assert.equal(row.ok, true);
    assert.equal(row.conflicts.length, 1);
    // PDF: il riferimento pratica in alto, sotto il titolo
    if (HAS_PDFTOTEXT) {
      const app = makeApp();
      const d = parseQuoteForm({ ...BODY, clientRef: 'Gruppo Sadot' });
      const txt = pdfText(await renderGuideQuotePdf(app, d, computeQuote(app, d, null)));
      assert.ok(txt.indexOf('Gruppo Sadot') < txt.indexOf('Cinzia'), 'il riferimento è sopra il referente, nell’intestazione');
    }
  } finally {
    s.close();
  }
});

test('preventivo: «Rivedi» non cambia nulla (né blocchi né proposta); solo «Crea» lo fa', async () => {
  const { addDays, nowRome } = await import('../server/time.js');
  const s = await start();
  try {
    const agency = addAccount(s.app.db, { email: 'a@x.example', company: 'Agenzia A' });
    const body = { ...BODY, validUntil: addDays(nowRome().date, 9), agency: String(agency.id), publish: '1', notifyAgency: '1', block: '1', blockSeries: '555555555555' };
    const post = (o) => fetch(s.base + '/admin/quote', { method: 'POST', headers: { cookie: s.cookie, 'content-type': 'application/x-www-form-urlencoded' }, body: encode({ ...body, ...o }) });
    const page = await (await post({ action: 'review' })).text();
    assert.match(page, /Premendo «Crea preventivo»:<\/strong> si scarica il PDF; compare all’agenzia/);
    assert.equal(s.app.db.prepare('SELECT COUNT(*) n FROM blocks').get().n + s.app.db.prepare('SELECT COUNT(*) n FROM programs').get().n, 0);
    assert.equal(s.app.mail.sent.filter((m) => m.to === agency.email).length, 0);
    await post({ action: 'create' });
    assert.equal(s.app.db.prepare('SELECT COUNT(*) n FROM programs').get().n, 1);
    assert.equal(s.app.mail.sent.filter((m) => m.to === agency.email).length, 1);
  } finally {
    s.close();
  }
});

test('preventivi creati: si riaprono e «mostra in agenda» si accende/spegne solo per la tua agenda, senza ricreare né riscrivere all’agenzia; l’agenzia può accettare senza scontrarsi con i blocchi del preventivo', async () => {
  const { addDays, nowRome } = await import('../server/time.js');
  const s = await start();
  try {
    const agency = addAccount(s.app.db, { email: 'a@x.example', company: 'Agenzia A' });
    const valid = addDays(nowRome().date, 9);
    const form = (o) => ({ method: 'POST', headers: { cookie: s.cookie, 'content-type': 'application/x-www-form-urlencoded' }, body: encode(o) });
    const body = { ...BODY, validUntil: valid, agency: String(agency.id), r_start: ['14:00', '09:00', '09:30'], publish: '1', notifyAgency: '1', blockSeries: '666666666666', action: 'create' };
    // creato senza la spunta: niente in agenda, ma il preventivo si conserva
    await fetch(s.base + '/admin/quote', form(body));
    const mails = s.app.mail.sent.filter((m) => m.to === agency.email).length;
    const programs = s.app.db.prepare('SELECT COUNT(*) n FROM programs').get().n;
    assert.equal(s.app.db.prepare('SELECT COUNT(*) n FROM blocks').get().n, 0);
    assert.match(await (await fetch(s.base + '/admin/quotes', { headers: { cookie: s.cookie } })).text(), /PV-666666/);
    const detail = await (await fetch(s.base + '/admin/quotes/666666666666', { headers: { cookie: s.cookie } })).text();
    assert.match(detail, /Mostra in agenda/);
    // accendo: le ore compaiono in agenda
    const on = await fetch(s.base + '/admin/quotes/666666666666/agenda', { ...form({ show: '1' }), redirect: 'manual' });
    assert.equal(on.status, 303);
    assert.equal(s.app.db.prepare("SELECT COUNT(*) n FROM blocks WHERE series = '666666666666'").get().n, 3);
    // l'agenzia accetta la proposta mentre le ore sono bloccate: nessuno scontro con i blocchi del preventivo
    const pr = s.app.db.prepare('SELECT * FROM programs').get();
    const out = await s.app.programs.accept(pr.id, 'it', Date.now(), { checkout: false });
    assert.ok(['confirmed', 'accepted'].includes(out.outcome), out.outcome);
    const mailsBefore = s.app.mail.sent.length;
    // spengo: sparisce, senza toccare né il preventivo né l'agenzia
    await fetch(s.base + '/admin/quotes/666666666666/agenda', { ...form({}), redirect: 'manual' });
    assert.equal(s.app.db.prepare('SELECT COUNT(*) n FROM blocks').get().n, 0);
    assert.equal(s.app.mail.sent.length, mailsBefore, 'accendere e spegnere non scrive a nessuno');
    assert.ok(mails >= 1);
    assert.equal(s.app.db.prepare('SELECT COUNT(*) n FROM programs').get().n, programs, 'il preventivo non si ricrea');
    const pdf = await fetch(s.base + '/admin/quotes/666666666666/quote.pdf', { headers: { cookie: s.cookie } });
    assert.equal(pdf.status, 200);
    assert.equal((await fetch(s.base + '/admin/quotes/000000000000', { headers: { cookie: s.cookie } })).status, 404);
  } finally {
    s.close();
  }
});
