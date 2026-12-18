import crypto from 'node:crypto';
import express from 'express';
import { ProgramError, createProgramRequest, dayConflicts, getProgram, programDays, saveProposal, setProgramStatus } from '../programs.js';
import { programUrl } from '../emails.js';
import { toMin } from '../time.js';
import { cleanText, parseEuros } from '../util.js';
import { invoiceForSource } from '../invoices.js';
import { send, sendPdf } from '../http.js';
import { optionalPhone } from '../countries.js';
import { renderProposalPdf } from '../pdf.js';
import { sendBookingConfirmed, sendProposalEmail } from '../emails.js';
import { programDetailPage, programsAdminPage } from '../views/admin-programs.js';
import { resolveNotes, computeQuote, defaultValidUntil, parseQuoteForm, quoteBlocks, renderGuideQuotePdf } from '../guideQuote.js';
import { acceptQuoteAsBookings, planQuote, sendQuoteAcceptedMails } from '../guideQuoteBookings.js';
import { gqApplyBlocks, gqBySeries, gqClearBlocks, gqComputed, gqData, gqExpired, gqList, gqNumber, gqProgram, gqResult, gqSave, gqSetAgenda } from '../guideQuoteStore.js';
import { publishQuoteAsProgram, rowConflicts, withdrawQuoteProgram } from '../guideQuoteProgram.js';
import { LIVE_BOOKING_SQL } from '../availability.js';
import { guideQuoteDetailPage, guideQuotePage, guideQuotesListPage } from '../views/admin-quote.js';
import { nowRome } from '../time.js';

const FLASH = {
  created: 'Programma creato: prepara la proposta qui sotto.',
  saved: 'Proposta salvata (non ancora inviata al cliente).',
  sent: 'Proposta inviata al cliente.',
  accepted: 'Accettazione registrata e cliente avvisato.',
  confirmed: 'Programma confermato e cliente avvisato.',
  deposit: 'Acconto registrato: il programma è confermato e il cliente è stato avvisato.',
  cancelled: 'Programma annullato: le date sono di nuovo libere.',
  status: 'Stato aggiornato.',
  notes: 'Note salvate.',
  quoteBooked: 'Preventivo accettato: i servizi sono diventati prenotazioni dell’agenzia (le trovi in Prenotazioni).',
};
const ERR = {
  state: 'Questa operazione non è possibile nello stato attuale del programma.',
  conflict: 'Ci sono sovrapposizioni in calendario: controlla i ⚠ oppure registra l’accettazione ignorandole.',
  mailfail: 'La proposta è salvata e segnata come inviata, ma l’email non è partita (controlla le impostazioni SMTP). Scrivi tu al cliente con il link della pagina qui sotto.',
  refund: 'Il rimborso dell’acconto non è riuscito: fallo a mano dalla dashboard di Stripe (è scritto anche nelle note).',
  create: 'Compila nome, email e numero di persone; controlla le date.',
  agency: 'L’azienda scelta non è tra i partner approvati: aggiorna la pagina e riprova.',
  phone: 'Il telefono va scritto con il prefisso del paese (per esempio +39 333 1234567).',
};

const arr = (v) => [].concat(v ?? []).map(String);

/** Righe del modulo → giornate. Le righe senza titolo, descrizione e prezzo sono vuote e vengono ignorate. */
export function parseProposalForm(body) {
  const col = (k) => arr(body[k]);
  const dates = col('d_date');
  const starts = col('d_start');
  const ends = col('d_end');
  const titles = col('d_title');
  const descs = col('d_desc');
  const prices = col('d_price');
  const n = Math.max(dates.length, titles.length);
  const rows = [];
  const days = [];
  for (let i = 0; i < n; i++) {
    const row = { date: dates[i] ?? '', start: starts[i] ?? '', end: ends[i] ?? '', title: (titles[i] ?? '').trim(), description: (descs[i] ?? '').trim(), price: (prices[i] ?? '').trim() };
    rows.push(row);
    if (!row.title && !row.description && !row.price) continue;
    days.push({ ...row, rowNo: i + 1, priceCents: row.price === '' ? 0 : (parseEuros(row.price) ?? Number.NaN) });
  }
  return { rows, days };
}

export function adminProgramsRouter(app) {
  const r = express.Router();
  const { db } = app;
  const form = express.urlencoded({ extended: false, limit: '200kb', parameterLimit: 500 });
  const ctxOf = (req) => ({ app, req });
  const flash = (req) => FLASH[String(req.query.ok ?? '')] ?? '';
  const errOf = (req) => ERR[String(req.query.err ?? '')] ?? '';
  const go = (res, id, k, v) => res.redirect(303, `/admin/programs/${id}?${k}=${v}`);

  /** Con cosa si sovrappone ogni giornata (calendario, prenotazioni, altri programmi, righe dello stesso programma). */
  function conflictsFor(p, days) {
    return days.map((d, i) => {
      const list = dayConflicts(app, d, { ignoreProgramId: p.id });
      days.forEach((o, j) => {
        if (j !== i && o.date === d.date && toMin(d.start_time) < toMin(o.end_time) && toMin(o.start_time) < toMin(d.end_time)) list.push(`si sovrappone alla riga ${j + 1} di questo programma`);
      });
      return list;
    });
  }

  r.get('/programs', (req, res) => {
    const tab = ['open', 'confirmed', 'archive'].includes(req.query.tab) ? req.query.tab : 'open';
    // i preventivi (PV-…) non sono programmi: stanno in «Preventivi creati», con il loro stato
    const where = { open: `quote_series IS NULL AND status IN ('new','quoted','accepted')`, confirmed: `quote_series IS NULL AND status = 'confirmed'`, archive: `quote_series IS NULL AND status IN ('declined','closed')` };
    const counts = Object.fromEntries(Object.entries(where).map(([k, w]) => [k, db.prepare(`SELECT COUNT(*) n FROM programs WHERE ${w}`).get().n]));
    const items = db.prepare(`SELECT * FROM programs WHERE ${where[tab]} ORDER BY ${tab === 'archive' ? 'updated_at DESC' : "COALESCE(date_from, '9999') ASC, created_at DESC"} LIMIT 300`).all();
    const agencies = db.prepare("SELECT id, company, contact_name, email, phone, lang FROM accounts WHERE status = 'approved' ORDER BY company COLLATE NOCASE").all();
    send(res, programsAdminPage(ctxOf(req), { tab, items, counts, agencies, flash: flash(req), error: errOf(req) }));
  });

  // ───── preventivo per un'agenzia (richiesta arrivata per email): calcolo dal listino e PDF col dettaglio ─────
  const agenciesForQuote = () => db.prepare("SELECT id, company, contact_name, lang, discount_percent, (hourly_prices_json IS NOT NULL AND hourly_prices_json != '') AS has_own_rates FROM accounts WHERE status = 'approved' ORDER BY company COLLATE NOCASE").all();
  r.get('/quote', (req, res) => {
    const values = parseQuoteForm({});
    values.validUntil = defaultValidUntil(nowRome().date);
    values.blockSeries = crypto.randomBytes(6).toString('hex');
    values.notesRaw = 'Il preventivo non ha valore vincolante ed è valido per i servizi indicati fino a {data}.';
    values.notes = resolveNotes(values.notesRaw, values.validUntil);
    send(res, guideQuotePage(ctxOf(req), { agencies: agenciesForQuote(), values }));
  });
  // il prezzo di una riga mentre la si scrive (in italiano, per il pannello): righe incomplete = nessun messaggio, solo «non ancora»
  r.post('/quote/row', form, (req, res) => {
    const b = req.body;
    const body = { agency: b.agency, pax: b.pax, lang: 'it', waiveAll: b.waiveAll, r_date: [b.date ?? ''], r_start: [b.start ?? ''], r_service: [b.service ?? 'guide'], r_hours: [b.hours ?? ''], r_desc: [''], r_price: [b.price ?? ''], w_0: b.w };
    const values = parseQuoteForm(body);
    const account = values.agency ? db.prepare("SELECT * FROM accounts WHERE id = ? AND status = 'approved'").get(values.agency) : null;
    if (!values.rows.length || !values.rows[0].date || !values.rows[0].hours) return res.json({ ok: false });
    const c = computeQuote(app, values, account);
    const row = c.rows[0];
    if (!row?.ok) return res.json({ ok: false, error: c.errors[0]?.replace(/^Riga 1: /, '') ?? '' });
    res.json({ ok: true, conflicts: rowConflicts(app, row, /^[0-9a-f]{12}$/.test(String(b.series ?? '')) ? String(b.series) : '').slice(0, 4), totalCents: row.totalCents, listCents: row.listCents ?? null, lines: row.lines.map((l) => ({ key: l.key, label: l.label, cents: l.cents, waivable: !!l.waivable, waived: !!l.waived })) });
  });
  // i preventivi creati: si riaprono, e «mostra in agenda» si accende e si spegne senza rifare il preventivo né scrivere all'agenzia
  const quoteFlash = { agendaOn: 'Ore bloccate nella tua agenda.', agendaOff: 'Ore liberate nella tua agenda.', accepted: 'Preventivo accettato: i servizi sono diventati prenotazioni dell’agenzia.', acceptedMail: 'Preventivo accettato: prenotazioni create e conferma mandata all’agenzia.' };
  const quoteDetail = (req, res, q, extra = {}, status = 200) => send(res, guideQuoteDetailPage(ctxOf(req), { q, program: gqProgram(db, q.series), result: gqResult(db, q), flash: quoteFlash[String(req.query.ok ?? '')] ?? '', over: Number(req.query.over) || 0, ...extra }), status);
  r.get('/quotes', (req, res) => send(res, guideQuotesListPage(ctxOf(req), { quotes: gqList(db), programRequests: db.prepare("SELECT COUNT(*) n FROM programs WHERE quote_series IS NULL AND status IN ('new','quoted','accepted')").get().n, tab: ['open', 'accepted', 'archive'].includes(req.query.tab) ? req.query.tab : 'open' })));
  r.get('/quotes/:series', (req, res, next) => {
    const q = gqBySeries(db, req.params.series);
    if (!q) return next();
    quoteDetail(req, res, q);
  });
  // «L'agenzia ha accettato» da un preventivo già creato (al telefono, per email…): servizi → prenotazioni, con l'annullo di sempre
  r.post('/quotes/:series/accept', form, async (req, res, next) => {
    const q = gqBySeries(db, req.params.series);
    if (!q) return next();
    if (q.accepted_ref) return res.redirect(303, `/admin/quotes/${q.series}`);
    const account = q.account_id ? db.prepare("SELECT * FROM accounts WHERE id = ? AND status = 'approved'").get(q.account_id) : null;
    const out = acceptQuoteAsBookings(app, { series: q.series, account, data: gqData(q), computed: gqComputed(q) });
    if (!out.ok) return quoteDetail(req, res, q, { error: out.errors.join(' ') }, 400);
    const mail = req.body.sendMail === '1';
    if (mail) await sendQuoteAcceptedMails(app, out);
    res.redirect(303, `/admin/quotes/${q.series}?ok=${mail ? 'acceptedMail' : 'accepted'}`);
  });
  r.post('/quotes/:series/agenda', form, (req, res, next) => {
    const q = gqBySeries(db, req.params.series);
    if (!q) return next();
    const on = req.body.show === '1' && !gqExpired(q);
    const out = gqSetAgenda(db, q, on, { liveBookingSql: LIVE_BOOKING_SQL });
    res.redirect(303, `/admin/quotes/${q.series}?ok=${on ? 'agendaOn' : 'agendaOff'}${out.over ? `&over=${out.over}` : ''}`);
  });
  r.get('/quotes/:series/quote.pdf', async (req, res, next) => {
    const q = gqBySeries(db, req.params.series);
    if (!q) return next();
    sendPdf(res, await renderGuideQuotePdf(app, gqData(q), gqComputed(q)), `preventivo-${gqNumber(q)}.pdf`, { download: true });
  });
  r.post('/quote', form, async (req, res) => {
    const values = parseQuoteForm(req.body);
    const account = values.agency ? db.prepare("SELECT * FROM accounts WHERE id = ? AND status = 'approved'").get(values.agency) : null;
    const computed = computeQuote(app, values, account);
    if (values.agency && !account) computed.errors.unshift('L’azienda scelta non è tra i partner approvati.');
    if (values.publish && !account && !computed.errors.length) computed.errors.unshift('Per mostrare il preventivo all’agenzia scegli l’azienda cliente tra i partner registrati.');
    if (values.publish && !values.validUntil && !computed.errors.length) computed.errors.unshift('Per mostrarlo all’agenzia scrivi fino a quando il preventivo è valido.');
    if (values.publish && values.validUntil && values.validUntil < nowRome().date && !computed.errors.length) computed.errors.unshift('La data di validità è già passata.');
    // le ore già occupate in agenda: avviso per ogni servizio (non blocca nulla)
    const conflicts = {};
    if (!computed.errors.length) for (const rw of computed.rows) if (rw.ok) { const c = rowConflicts(app, rw, values.blockSeries); if (c.length) conflicts[rw.no] = c; }
    // il gruppo (series) del modulo permette di rifare blocco e proposta senza doppioni e di toglierli se togli la spunta
    if (!values.blockSeries) values.blockSeries = crypto.randomBytes(6).toString('hex');
    let blocked = null;
    let published = null;
    const action = String(req.body.action ?? '');
    // «Rivedi preventivo» mostra solo il riepilogo; è «Crea preventivo» a bloccare le ore, mostrare la proposta all'agenzia, avvisarla e scaricare il PDF
    if (!computed.errors.length && action === 'create') {
      // «mostra all'agenzia»: il preventivo diventa una proposta di programma nella sua area (Da fare), da accettare o rifiutare
      if (values.publish) {
        const out = publishQuoteAsProgram(app, { series: values.blockSeries, account, data: values, computed });
        published = { ref: out.program.ref, id: out.program.id, kept: out.kept, status: out.program.status, company: account.company, mailed: false, alreadyMailed: !!out.program.quote_mailed_at, notBookable: planQuote(app, { account, data: values, computed }).errors };
        // «avvisa l'agenzia»: l'email con la proposta parte una volta sola (rifare il preventivo non la rimanda)
        if (values.notifyAgency && !out.kept && !out.program.quote_mailed_at) {
          try {
            published.mailed = !!(await sendProposalEmail(app, out.program));
          } catch (err) {
            console.error('[preventivo] email all’agenzia non inviata:', err.message);
          }
          if (published.mailed) db.prepare('UPDATE programs SET quote_mailed_at = ? WHERE id = ?').run(new Date().toISOString(), out.program.id);
          else published.mailFailed = true;
        }
              } else withdrawQuoteProgram(db, values.blockSeries);
      // «blocca nelle mie disponibilità»: le ore diventano impegni privati in agenda (visibili), che si liberano da soli alla data di validità.
      // Il preventivo si conserva: da «Preventivi creati» puoi riaprirlo e accendere o spegnere questo blocco quando vuoi, senza rifarlo né riscrivere all'agenzia.
      const rec = gqSave(db, { series: values.blockSeries, accountId: account?.id ?? null, data: values, computed, showInAgenda: values.block });
      if (values.block) {
        const out = gqApplyBlocks(db, { series: rec.series, data: values, computed }, { liveBookingSql: LIVE_BOOKING_SQL });
        blocked = { days: out.days, over: out.over, until: values.validUntil };
      } else gqClearBlocks(db, rec.series);
    }
    // «L'agenzia ha accettato»: i servizi diventano prenotazioni dell'agenzia (confermate, con le condizioni di annullo di sempre)
    let accepted = null;
    if (action === 'accept' && !computed.errors.length) {
      if (account) gqSave(db, { series: values.blockSeries, accountId: account.id, data: values, computed, showInAgenda: false }); // così resta tra i preventivi creati, come accettato
      accepted = acceptQuoteAsBookings(app, { series: values.blockSeries, account, data: values, computed });
      if (!accepted.ok) return send(res, guideQuotePage(ctxOf(req), { agencies: agenciesForQuote(), values, computed, errors: accepted.errors, blocked, published }), 400);
      if (values.sendMail) await sendQuoteAcceptedMails(app, accepted);
      published = null;
      blocked = null;
    }
    // il PDF resta nella pagina del riepilogo (con il pulsante per scaricarlo): così vedi anche cosa è successo (ore bloccate, proposta, email)
    let created = null;
    if (action === 'create' && !computed.errors.length) {
      const name = (values.name || 'agenzia').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'agenzia';
      created = { file: `preventivo-${name}.pdf`, b64: Buffer.from(await renderGuideQuotePdf(app, values, computed)).toString('base64') };
    }
    send(res, guideQuotePage(ctxOf(req), { agencies: agenciesForQuote(), values, computed: computed.errors.length ? null : computed, errors: computed.errors, blocked, published, accepted, conflicts, created }), computed.errors.length ? 400 : 200);
  });

  r.post('/programs', form, (req, res) => {
    const b = req.body;
    const phone = optionalPhone(b);
    if (phone.error) return res.redirect(303, '/admin/programs?err=phone');
    // un'azienda cliente scelta dall'elenco (agenzia registrata): il programma è suo (area agenzia, fattura), i dati lasciati vuoti si prendono da lei
    const account = b.agency ? db.prepare("SELECT * FROM accounts WHERE id = ? AND status = 'approved'").get(Number(b.agency)) : null;
    if (b.agency && !account) return res.redirect(303, '/admin/programs?err=agency');
    try {
      const p = createProgramRequest(app, {
        name: b.name || account?.contact_name, email: b.email || account?.email, phone: phone.value || account?.phone, company: account ? account.company : b.company,
        dateFrom: b.dateFrom, dateTo: b.dateTo, participants: b.participants,
        channel: account || b.channel === 'b2b' ? 'b2b' : 'b2c', account, lang: b.lang || account?.lang, message: b.message, flexibleDates: !b.dateFrom,
      });
      go(res, p.id, 'ok', 'created');
    } catch (err) {
      if (!(err instanceof ProgramError)) throw err;
      res.redirect(303, '/admin/programs?err=create');
    }
  });

  function render(req, res, p, { formState = null, error = '', status = 200 } = {}) {
    const days = programDays(db, p.id);
    send(res, programDetailPage(ctxOf(req), p, { days, conflicts: conflictsFor(p, days), form: formState, flash: flash(req), error: error || errOf(req), publicUrl: programUrl(app, p), invoice: invoiceForSource(db, 'program', p.id) }), status);
  }

  r.get('/programs/:id', (req, res, next) => {
    const p = getProgram(db, Number(req.params.id));
    if (!p) return next();
    render(req, res, p);
  });

  r.get('/programs/:id/proposal.pdf', async (req, res, next) => {
    const p = getProgram(db, Number(req.params.id));
    if (!p || !programDays(db, p.id).length) return next();
    sendPdf(res, await renderProposalPdf(app, p, p.lang), `proposta-${p.ref}.pdf`);
  });

  r.post('/programs/:id/proposal', form, async (req, res, next) => {
    const p = getProgram(db, Number(req.params.id));
    if (!p) return next();
    const b = req.body;
    const { rows, days } = parseProposalForm(b);
    const totalRaw = String(b.total ?? '').trim();
    const total = totalRaw === '' ? null : parseEuros(totalRaw);
    const sending = b.action === 'send';
    const formState = {
      title: cleanText(b.title, 160), intro: cleanText(b.intro, 3000), notes: cleanText(b.notes, 3000), depositPercent: b.deposit_percent, validUntil: String(b.valid_until ?? ''), holdDates: !!b.hold_dates, total: String(b.total ?? ''), rows,
    };
    const fail = (message) => render(req, res, p, { formState, error: message, status: 400 });
    if (totalRaw !== '' && (total === null || total < 0)) return fail('Il totale concordato non è valido.');
    try {
      saveProposal(app, p.id, {
        title: b.title, intro: b.intro, notes: b.notes, depositPercent: Number.parseInt(b.deposit_percent, 10) || 0, validUntil: String(b.valid_until ?? '') || null, holdDates: !!b.hold_dates, totalCents: total,
        days: days.map((d) => ({ date: d.date, start: d.start, end: d.end, title: d.title, description: d.description, priceCents: d.priceCents })),
      }, { strict: sending });
    } catch (err) {
      if (!(err instanceof ProgramError)) throw err;
      const rowNo = typeof err.detail === 'number' ? days[err.detail]?.rowNo : null;
      return fail({
        rows: rowNo ? `Controlla la riga ${rowNo}: servono data, orario di inizio prima di quello di fine, un titolo e un prezzo valido.` : 'Controlla le righe della proposta.',
        total: 'Il totale concordato deve essere positivo prima di inviare la proposta.',
        deposit: 'L’acconto deve essere una percentuale tra 0 e 100.',
        validity: sending ? 'Per inviare la proposta indica fino a quando è valida (una data futura).' : 'La data di validità non è corretta.',
        locked: 'La proposta è già stata accettata: non si può modificare.',
      }[err.code] ?? 'Impossibile salvare la proposta.');
    }
    if (!sending) return go(res, p.id, 'ok', 'saved');
    if (days.length === 0) return fail('Aggiungi almeno una giornata prima di inviare la proposta.');
    let mailed;
    try {
      ({ mailed } = await app.programs.send(p.id));
    } catch (err) {
      if (!(err instanceof ProgramError)) throw err;
      return fail('La proposta non può essere inviata in questo stato.');
    }
    go(res, p.id, mailed ? 'ok' : 'err', mailed ? 'sent' : 'mailfail');
  });

  // un programma nato da un preventivo: l'agenzia ha accettato al telefono o per email → i servizi diventano sue prenotazioni
  r.post('/programs/:id/quote-accept', form, async (req, res, next) => {
    const p = getProgram(db, Number(req.params.id));
    if (!p || !p.quote_json) return next();
    if (!['new', 'quoted'].includes(p.status)) return go(res, p.id, 'err', 'state');
    const { data, computed } = JSON.parse(p.quote_json);
    const account = p.account_id ? db.prepare("SELECT * FROM accounts WHERE id = ? AND status = 'approved'").get(p.account_id) : null;
    const out = acceptQuoteAsBookings(app, { series: p.quote_series, account, data, computed });
    if (!out.ok) return render(req, res, p, { error: out.errors.join(' '), status: 400 });
    if (req.body.sendMail === '1') await sendQuoteAcceptedMails(app, out);
    go(res, p.id, 'ok', 'quoteBooked');
  });

  r.post('/programs/:id/accept', form, async (req, res, next) => {
    const p = getProgram(db, Number(req.params.id));
    if (!p) return next();
    if (p.status === 'new') return go(res, p.id, 'err', 'state'); // prima la proposta va inviata
    const out = await app.programs.accept(p.id, p.lang, Date.now(), { override: !!req.body.force, checkout: false });
    if (out.outcome === 'conflict') return go(res, p.id, 'err', 'conflict');
    if (out.outcome === 'state' || out.outcome === 'expired') return go(res, p.id, 'err', 'state');
    go(res, p.id, 'ok', out.outcome === 'confirmed' ? 'confirmed' : 'accepted');
  });

  r.post('/programs/:id/deposit', form, async (req, res, next) => {
    const p = getProgram(db, Number(req.params.id));
    if (!p) return next();
    if (!['quoted', 'accepted'].includes(p.status)) return go(res, p.id, 'err', 'state');
    await app.programs.handleDepositPaid(p.id, null, Date.now(), { notifyGuide: false });
    go(res, p.id, 'ok', 'deposit');
  });

  r.post('/programs/:id/cancel', form, async (req, res, next) => {
    const p = getProgram(db, Number(req.params.id));
    if (!p) return next();
    const out = await app.programs.cancel(p.id, { refundDeposit: !!req.body.refund });
    if (out.outcome === 'state') return go(res, p.id, 'err', 'state');
    go(res, p.id, out.outcome === 'refund_failed' ? 'err' : 'ok', out.outcome === 'refund_failed' ? 'refund' : 'cancelled');
  });

  r.post('/programs/:id/status', form, async (req, res, next) => {
    const p = getProgram(db, Number(req.params.id));
    if (!p) return next();
    const status = String(req.body.status);
    const allowed = { new: ['declined', 'closed'], quoted: ['declined', 'closed'], declined: ['new'], closed: ['new'] };
    if (!allowed[p.status]?.includes(status)) return go(res, p.id, 'err', 'state');
    setProgramStatus(db, p.id, status);
    go(res, p.id, 'ok', 'status');
  });

  r.post('/programs/:id/notes', form, (req, res, next) => {
    const p = getProgram(db, Number(req.params.id));
    if (!p) return next();
    db.prepare('UPDATE programs SET admin_notes = ?, updated_at = ? WHERE id = ?').run(cleanText(req.body.admin_notes, 2000) || null, new Date().toISOString(), p.id);
    go(res, p.id, 'ok', 'notes');
  });

  return r;
}
