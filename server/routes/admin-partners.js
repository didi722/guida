// Partner B2B nel pannello: elenco, approvazione, condizioni, listino dedicato e politica di annullo.
import express from 'express';
import { accountBlockers, deleteAccount } from '../accountDelete.js';
import { activeOptionCount } from '../bookings.js';
import { sendPartnerApproved } from '../emails.js';
import { send } from '../http.js';
import { makeT } from '../i18n.js';
import { billingProblem, readBilling } from '../billing.js';
import { MAX_HOURS, MAX_TIERS, validateTiers } from '../policy.js';
import { accountPrices } from '../pricing.js';
import { BRACKETS, SERVICES } from '../rates.js';
import { listMembers, removeMember } from '../team.js';
import { cleanText, parseEuros } from '../util.js';
import { partnerDetailPage, partnersPage } from '../views/admin-partners.js';
import { referralsOf, referrerOf } from '../referral.js';
import { leadFromAccount, leadOfAccount } from '../leads.js';

const FLASH = {
  partner: 'Condizioni aggiornate.',
  approved: 'Partner approvato: gli ho inviato un’email.',
  prices: 'Listino aggiornato.',
  hourly: 'Tariffe a ore salvate.',
  policy: 'Politica di annullo aggiornata.',
  copied: 'Copiato.',
  options: 'Opzioni aggiornate.',
  vat: 'Partita IVA controllata: l’esito è qui sotto.',
  teamRemoved: 'Accesso tolto: quel collaboratore non può più entrare.',
  billing: 'Dati di fatturazione salvati.',
  deleted: 'Agenzia eliminata.',
};
const ERR = {
  price: 'Un prezzo non è valido: scrivi un importo in euro, per esempio 24,50 (lascia vuoto per usare la tariffa standard).',
  hours: `Controlla le ore: numeri interi da 0 a ${MAX_HOURS} (con «giorni» ×24), e il rimborso va indicato per ogni riga.`,
  refund: 'Il rimborso è una percentuale intera da 0 a 100.',
  duplicate: 'Due scaglioni hanno lo stesso preavviso.',
  order: 'Il rimborso non può aumentare avvicinandosi al servizio: più si è vicini, meno si rimborsa.',
  count: `Al massimo ${MAX_TIERS} scaglioni.`,
  copy: 'Scegli il partner da cui copiare.',
  transfer: 'Giorni di attesa del bonifico: scrivi un numero intero da 1 a 14 oppure lascia vuoto.',
  hasHistory: 'Questa agenzia ha prenotazioni attive o pagate, fatture o programmi accettati: non si può eliminare. Mettila su «Sospesa».',
  options: 'Durata e numero di opzioni: scrivi numeri interi (durata da 1 a 90 giorni, opzioni da 0 a 100) oppure lascia vuoto.',
  ...Object.fromEntries(['country', 'address', 'zip', 'city', 'province', 'taxCode', 'pec', 'sdi'].map((k) => [`billing-${k}`, `Dati di fatturazione non salvati: ${makeT('it')(`err.${k}`)}`])),
};

export function adminPartnersRouter(app) {
  const r = express.Router();
  const { db, content } = app;
  const form = express.urlencoded({ extended: false, limit: '50kb' });
  const ctxOf = (req) => ({ app, req });
  const get = (id) => db.prepare('SELECT * FROM accounts WHERE id = ?').get(Number(id));
  const here = (id, k, v) => `/admin/partners/${id}?${k}=${v}`;

  r.get('/partners', (req, res) => {
    const f = ['all', 'pending', 'approved'].includes(req.query.f) ? req.query.f : 'all';
    const items = db.prepare(`SELECT a.*, (SELECT COUNT(*) FROM bookings b WHERE b.account_id = a.id AND b.status = 'confirmed') AS bookings, (SELECT r.company FROM accounts r WHERE r.id = a.referred_by) AS referrer FROM accounts a ${f === 'all' ? '' : 'WHERE a.status = ?'} ORDER BY a.status = 'pending' DESC, a.created_at DESC`).all(...(f === 'all' ? [] : [f]));
    send(res, partnersPage(ctxOf(req), { items, filter: f, flash: FLASH[String(req.query.ok ?? '')] ?? '' }));
  });

  r.get('/partners/:id', (req, res, next) => {
    const a = get(req.params.id);
    if (!a) return next();
    const bookings = db.prepare('SELECT * FROM bookings WHERE account_id = ? ORDER BY date DESC LIMIT 100').all(a.id);
    const others = db.prepare('SELECT id, company FROM accounts WHERE id != ? ORDER BY company').all(a.id);
    const openOptions = activeOptionCount(db, a.id);
    send(res, partnerDetailPage(ctxOf(req), a, { bookings, others, team: listMembers(db, a.id), openOptions, referrer: referrerOf(db, a), referred: referralsOf(db, a.id), lead: leadOfAccount(db, a.id), blockers: accountBlockers(db, a.id), flash: FLASH[String(req.query.ok ?? '')] ?? '', error: ERR[String(req.query.err ?? '')] ?? '' }));
  });

  // porta l'agenzia tra i contatti commerciali (se non c'è già) e apre la sua scheda lì
  r.post('/partners/:id/lead', form, (req, res, next) => {
    const a = get(req.params.id);
    if (!a) return next();
    const out = leadFromAccount(db, a.id);
    res.redirect(303, `/admin/leads/${out.lead.id}`);
  });

  // stato, sconto, pagamento a fattura, note
  r.post('/partners/:id', form, async (req, res, next) => {
    const a = get(req.params.id);
    if (!a) return next();
    const status = ['pending', 'approved', 'rejected', 'suspended'].includes(req.body.status) ? req.body.status : a.status;
    const discount = Math.min(60, Math.max(0, Number(String(req.body.discount_percent ?? '').replace(',', '.')) || 0));
    const justApproved = status === 'approved' && a.status !== 'approved';
    // attesa del bonifico anticipato: vuoto = quella del sito; altrimenti da 1 a 14 giorni
    const rawDays = String(req.body.transfer_days ?? '').trim();
    const transferDays = rawDays === '' ? null : Number(rawDays.replace(',', '.'));
    if (transferDays !== null && !(Number.isInteger(transferDays) && transferDays >= 1 && transferDays <= 14)) return res.redirect(303, here(a.id, 'err', 'transfer'));
    db.prepare(`UPDATE accounts SET status = ?, discount_percent = ?, allow_invoice = ?, transfer_enabled = ?, transfer_days = ?, admin_notes = ?, approved_at = CASE WHEN ? THEN ? ELSE approved_at END WHERE id = ?`).run(
      status, discount, req.body.allow_invoice ? 1 : 0, req.body.transfer_enabled ? 1 : 0, transferDays, cleanText(req.body.admin_notes, 2000) || null, justApproved ? 1 : 0, new Date().toISOString(), a.id,
    );
    if (justApproved) await sendPartnerApproved(app, get(a.id));
    res.redirect(303, here(a.id, 'ok', justApproved ? 'approved' : 'partner'));
  });

  // elimina un'agenzia di prova (solo se non ha prenotazioni, fatture o programmi)
  r.post('/partners/:id/delete', form, (req, res, next) => {
    const a = get(req.params.id);
    if (!a) return next();
    if (!deleteAccount(db, a.id)) return res.redirect(303, here(a.id, 'err', 'hasHistory'));
    res.redirect(303, '/admin/partners?ok=deleted');
  });

  // toglie l'accesso a un collaboratore dell'agenzia (le sue prenotazioni restano)
  r.post('/partners/:id/team/:uid/remove', form, (req, res, next) => {
    const a = get(req.params.id);
    if (!a) return next();
    removeMember(db, a.id, Number(req.params.uid));
    res.redirect(303, `${here(a.id, 'ok', 'teamRemoved')}#team`);
  });

  // dati di fatturazione (gli stessi che il partner vede nella sua area): si salvano solo se sono completi e validi
  r.post('/partners/:id/billing', form, (req, res, next) => {
    const a = get(req.params.id);
    if (!a) return next();
    const v = readBilling(req.body);
    if (v.country !== 'IT') Object.assign(v, { tax_code: '', province: '', sdi_code: '' });
    const problem = billingProblem(v);
    if (problem) return res.redirect(303, `${here(a.id, 'err', `billing-${problem}`)}#fatturazione`);
    db.prepare('UPDATE accounts SET country = ?, tax_code = ?, address = ?, zip = ?, city = ?, province = ?, sdi_code = ?, pec = ? WHERE id = ?')
      .run(v.country, v.tax_code || null, v.address, v.zip, v.city, v.province || null, v.sdi_code || null, v.pec || null, a.id);
    res.redirect(303, `${here(a.id, 'ok', 'billing')}#fatturazione`);
  });

  // controlla la partita IVA adesso (formato e VIES)
  r.post('/partners/:id/vat', form, async (req, res, next) => {
    const a = get(req.params.id);
    if (!a) return next();
    await app.vat.verify(a.id);
    res.redirect(303, here(a.id, 'ok', 'vat'));
  });

  // listino dedicato
  r.post('/partners/:id/prices', form, (req, res, next) => {
    const a = get(req.params.id);
    if (!a) return next();
    if (req.body.action === 'copy') {
      const from = get(req.body.copy_from);
      if (!from) return res.redirect(303, here(a.id, 'err', 'copy'));
      db.prepare('UPDATE accounts SET prices_json = ?, hourly_prices_json = ? WHERE id = ?').run(from.prices_json, from.hourly_prices_json, a.id);
      return res.redirect(303, here(a.id, 'ok', 'copied'));
    }
    const list = {};
    for (const t of content.tours.filter((x) => x.pricing !== 'hourly' && x.audience === 'b2b')) {
      const raw = String(req.body[`price_${t.slug}`] ?? '').trim();
      if (!raw) continue;
      const cents = parseEuros(raw);
      if (cents == null || cents < 0 || cents > 10_000_000) return res.redirect(303, here(a.id, 'err', 'price'));
      list[t.slug] = cents;
    }
    // i prezzi di tour nascosti non compaiono nella tabella: restano com'erano
    for (const [slug, cents] of Object.entries(accountPrices(a))) if (!content.tours.some((t) => t.slug === slug) && content.tour(slug)) list[slug] = cents;
    db.prepare('UPDATE accounts SET prices_json = ? WHERE id = ?').run(Object.keys(list).length ? JSON.stringify(list) : null, a.id);
    res.redirect(303, here(a.id, 'ok', 'prices'));
  });

  // tariffe a ore dedicate: una cifra per scaglione e per l'ora in più (vuoto = tariffa agenzie meno lo sconto)
  r.post('/partners/:id/hourly-prices', form, (req, res, next) => {
    const a = get(req.params.id);
    if (!a) return next();
    const list = {};
    for (const s of SERVICES.filter((x) => app.rates.has(x, 'b2b'))) {
      const read = (key) => {
        const raw = String(req.body[key] ?? '').trim();
        if (!raw) return { ok: true, cents: null };
        const cents = parseEuros(raw);
        return cents != null && cents > 0 && cents <= 10_000_000 ? { ok: true, cents } : { ok: false };
      };
      const prices = BRACKETS[s].map((_, i) => read(`hp_${s}_${i}`));
      const extra = read(`hp_${s}_extra`);
      if (!extra.ok || prices.some((p) => !p.ok)) return res.redirect(303, `${here(a.id, 'err', 'price')}#tariffe-ore`);
      if (extra.cents != null || prices.some((p) => p.cents != null)) list[s] = { prices: prices.map((p) => p.cents), extra: extra.cents };
    }
    db.prepare('UPDATE accounts SET hourly_prices_json = ? WHERE id = ?').run(Object.keys(list).length ? JSON.stringify(list) : null, a.id);
    res.redirect(303, `${here(a.id, 'ok', 'hourly')}#tariffe-ore`);
  });

  // opzioni: può opzionare, durata fissa, massimo di opzioni aperte
  r.post('/partners/:id/options', form, (req, res, next) => {
    const a = get(req.params.id);
    if (!a) return next();
    const int = (v, min, max) => {
      const raw = String(v ?? '').trim();
      if (raw === '') return { ok: true, value: null };
      const n = Number(raw.replace(',', '.'));
      return Number.isInteger(n) && n >= min && n <= max ? { ok: true, value: n } : { ok: false };
    };
    const days = int(req.body.option_days, 1, 90);
    const max = int(req.body.option_max, 0, 100);
    if (!days.ok || !max.ok) return res.redirect(303, here(a.id, 'err', 'options'));
    db.prepare('UPDATE accounts SET options_enabled = ?, option_days = ?, option_max = ? WHERE id = ?').run(req.body.options_enabled ? 1 : 0, days.value, max.value, a.id);
    res.redirect(303, here(a.id, 'ok', 'options'));
  });

  // politica di annullo a scaglioni
  r.post('/partners/:id/policy', form, (req, res, next) => {
    const a = get(req.params.id);
    if (!a) return next();
    if (req.body.action === 'copy') {
      const from = get(req.body.copy_from);
      if (!from) return res.redirect(303, here(a.id, 'err', 'copy'));
      db.prepare('UPDATE accounts SET cancel_policy_json = ?, cancel_hours = ? WHERE id = ?').run(from.cancel_policy_json, from.cancel_hours, a.id);
      return res.redirect(303, here(a.id, 'ok', 'copied'));
    }
    const rows = Array.from({ length: MAX_TIERS }, (_, i) => {
      const n = i + 1;
      const h = String(req.body[`h${n}`] ?? '').trim();
      return { hours: h === '' ? '' : Number(h.replace(',', '.')) * (req.body[`u${n}`] === 'd' ? 24 : 1), refund: String(req.body[`r${n}`] ?? '').trim() };
    });
    const { tiers, error } = validateTiers(rows);
    if (error) return res.redirect(303, here(a.id, 'err', error));
    db.prepare('UPDATE accounts SET cancel_policy_json = ?, cancel_hours = NULL WHERE id = ?').run(tiers ? JSON.stringify(tiers) : null, a.id);
    res.redirect(303, here(a.id, 'ok', 'policy'));
  });

  return r;
}
