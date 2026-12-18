// Agenda › Preventivi › Preventivo per un'agenzia: la richiesta arrivata per email diventa un PDF con il dettaglio dei costi.
import { html, raw } from '../html.js';
import { LANGS, LANG_META } from '../langs.js';
import { HOUR_STEP, MAX_HOURS, SERVICES } from '../rates.js';
import { MAX_EXTRAS, MAX_ROWS, quoteNo } from '../guideQuote.js';
import { gqComputed, gqData, gqExpired, gqNumber, gqState, gqTab } from '../guideQuoteStore.js';
import { formatMoney } from '../util.js';
import { fmtDate, nowRome } from '../time.js';
import { adminLayout } from './admin.js';

const SERVICE_NAME = { guide: 'Guida', assistant: 'Assistente in loco', leader: 'Tour leader', meetgreet: 'Meet & greet' };
const when = (iso) => (iso ? new Date(iso).toLocaleString('it-IT', { timeZone: 'Europe/Rome', dateStyle: 'short', timeStyle: 'short' }) : '');
const eur = (c) => formatMoney(c, 'it');
const sel = (c) => (c ? raw('selected') : '');
const HOURS = Array.from({ length: MAX_HOURS / HOUR_STEP }, (_, i) => (i + 1) * HOUR_STEP);
const hoursText = (h) => String(h).replace('.', ',');

/**
 * @param {object} o agencies (elenco), values (i campi del modulo già puliti), computed (risultato di computeQuote o null), errors, rowsShown
 */
export function guideQuotePage(ctx, { agencies, values, computed = null, errors = [], blocked = null, published = null, accepted = null, conflicts = {}, created = null }) {
  const v = values;
  const rows = Array.from({ length: MAX_ROWS }, (_, i) => v.rows[i] ?? { date: '', start: '', service: 'guide', hours: '', desc: '', price: '' });
  const extras = Array.from({ length: MAX_EXTRAS }, (_, i) => v.extras[i] ?? { desc: '', price: '' });
  const shown = Math.max(3, v.rows.length + (computed ? 1 : 0));
  const result = (i) => computed?.rows.find((r) => r.no === i + 1 && r.ok);
  const body = html`
<p class="back-link"><a href="/admin/programs">← Programmi</a></p>
<p class="muted">Una richiesta arrivata per email: scegli i servizi, il sito calcola il prezzo dal tuo listino agenzie (festivi, notturno e auricolari compresi) poi premi <strong>Rivedi preventivo</strong> per il riepilogo e <strong>Crea preventivo</strong> per scaricare il PDF con il dettaglio dei costi, da allegare alla tua risposta. Solo quando lo crei si bloccano le ore e il preventivo compare all’agenzia (se hai messo le spunte).</p>
${errors.length ? html`<div class="notice notice-error" role="alert"><ul class="plain">${errors.map((e) => html`<li>${e}</li>`)}</ul></div>` : ''}
${created ? html`<div class="notice notice-ok" role="status" id="creato"><strong>Preventivo <a href="/admin/quotes/${v.blockSeries}">${quoteNo(v.blockSeries) || ''}</a> creato.</strong> Il PDF si scarica da solo: se non parte, <a download="${created.file}" href="data:application/pdf;base64,${created.b64}" data-auto-download>scaricalo qui</a>.</div>` : ''}
${Object.keys(conflicts).length ? html`<div class="notice notice-err" role="alert"><strong>Attenzione: alcune ore sono già occupate nella tua agenda.</strong><ul class="plain">${Object.entries(conflicts).map(([no, list]) => html`<li>Riga ${no}: ${list.join('; ')}</li>`)}</ul></div>` : ''}
${accepted ? html`<div class="notice notice-ok" role="status">Preventivo accettato: ${accepted.created.length ? html`${accepted.group ? html`creato il pacchetto <strong>${accepted.group.ref}</strong> con ${accepted.created.length} servizi` : 'creata 1 prenotazione'} per l’agenzia (${accepted.created.map((b) => html`<a href="/admin/bookings/${b.id}">${b.ref}</a>`).reduce((a, x) => (a === null ? x : html`${a}, ${x}`), null)})` : 'le prenotazioni c’erano già'}, confermate e visibili nella sua area. Valgono le condizioni di annullo di sempre.</div>` : ''}
${published ? html`<div class="notice ${published.kept || published.notBookable?.length ? 'notice-err' : 'notice-ok'}" role="status">${published.kept ? html`Il preventivo è già stato ${published.status === 'declined' ? 'rifiutato' : published.status === 'closed' ? 'chiuso' : 'accettato'} da ${published.company}: non l’ho modificato.` : html`Il preventivo <a href="/admin/quotes/${values.blockSeries}">${quoteNo(values.blockSeries)}</a> è visibile a ${published.company} nella sua area partner, tra le cose da fare, con i pulsanti per accettarlo o rifiutarlo. ${published.mailed ? html`<strong>Le ho mandato l’email</strong> con il link per rispondere.` : published.alreadyMailed ? html`L’avevo già avvisata per email: non la rimando.` : published.mailFailed ? html`<strong>L’email non è partita</strong> (controlla le impostazioni SMTP): rifai il preventivo con la spunta «Avvisa l’agenzia».` : html`Non le ho mandato nessuna email (rifai il preventivo con la spunta «Avvisa l’agenzia»).`} Due giorni prima della scadenza le arriva un promemoria, se era stata avvisata.${published.notBookable?.length ? html`<br><strong>Attenzione:</strong> l’agenzia lo vede ma <strong>non potrà accettarlo online</strong> finché non sistemi questo e rifai il preventivo: ${published.notBookable.join(' ')}` : ''}`}</div>` : ''}
${blocked ? html`<div class="notice ${blocked.over ? 'notice-err' : 'notice-ok'}" role="status">${blocked.days} ${blocked.days === 1 ? 'servizio bloccato' : 'servizi bloccati'} nelle tue disponibilità${blocked.until ? ` fino al ${blocked.until.split('-').reverse().join('/')}: dopo quella data si liberano da soli` : ''} (in Agenda li trovi come «Preventivo»; da «Preventivi creati» puoi mostrarli o toglierli quando vuoi).${blocked.over ? ' Attenzione: in alcuni di questi orari hai già prenotazioni.' : ''}</div>` : ''}
<form method="post" action="/admin/quote#riepilogo" class="card pad form" data-quote-form>
  <input type="hidden" name="blockSeries" data-series value="${v.blockSeries ?? ''}">
  <h2>A chi</h2>
  ${quoteNo(v.blockSeries) ? html`<p class="small muted">Preventivo n. <strong>${quoteNo(v.blockSeries)}</strong> (generato dal sito: compare nel PDF e nelle prenotazioni)</p>` : ''}
  <div class="form-grid">
    <label class="field"><span class="label">Azienda cliente <em>(agenzia registrata come partner: usa le sue tariffe)</em></span><select name="agency" data-agency><option value="">— nessuna —</option>${agencies.map((a) => html`<option value="${a.id}" data-company="${a.company}" data-contact="${a.contact_name ?? ''}" data-lang="${a.lang ?? ''}" ${sel(String(v.agency ?? '') === String(a.id))}>${a.company}${a.discount_percent > 0 || a.has_own_rates ? ' · tariffe dedicate' : ''}</option>`)}</select></label>
    <label class="field"><span class="label">Intestato a</span><input name="name" maxlength="160" value="${v.name}" placeholder="Nome dell’agenzia o del cliente"></label>
    <label class="field"><span class="label">Referente</span><input name="contact" maxlength="120" value="${v.contact}"></label>
    <label class="field"><span class="label">Lingua del PDF</span><select name="lang">${LANGS.map((l) => html`<option value="${l}" ${sel(v.lang === l)}>${LANG_META[l].name}</option>`)}</select></label>
    <label class="field"><span class="label">Persone <em>(servono per gli auricolari)</em></span><input name="pax" inputmode="numeric" maxlength="3" value="${v.pax || ''}"></label>
    <label class="field"><span class="label">Valido fino al</span><input type="date" name="validUntil" value="${v.validUntil}"></label>
    <label class="field"><span class="label">Riferimento pratica dell’agenzia <em>(facoltativo, lo scrive lei: il numero del preventivo e quello della prenotazione li genera il sito)</em></span><input name="clientRef" maxlength="120" value="${v.clientRef}"></label>
  </div>
  <h2>Servizi</h2>
  <p class="small muted">Ogni riga è un servizio. L’<strong>orario di inizio</strong> serve solo per il supplemento notturno. Con un <strong>prezzo concordato</strong> il listino non si usa per quella riga.</p>
  <label class="check"><input type="checkbox" name="waiveAll" value="1" data-waive-all ${v.waiveAll ? raw('checked') : ''}> <span><strong>Abbuona tutti i sovrapprezzi</strong> (festivo e notturno) <em class="muted">— per esempio in un programma di più giorni. Puoi anche abbuonare una singola voce nella riga.</em></span></label>
  ${rows.map((r, i) => html`<div class="card pad quote-row" data-row="${i}" data-waive="${(r.waive ?? []).join(',')}" ${i >= shown ? raw('data-extra hidden') : ''}>
    <div class="form-grid">
      <label class="field"><span class="label">Data</span><input type="date" name="r_date" value="${r.date}"></label>
      <label class="field"><span class="label">Inizio</span><input type="time" name="r_start" value="${r.start}"></label>
      <label class="field"><span class="label">Servizio</span><select name="r_service">${SERVICES.map((s) => html`<option value="${s}" ${sel(r.service === s)}>${SERVICE_NAME[s]}</option>`)}</select></label>
      <label class="field"><span class="label">Lingua del servizio</span><select name="r_tlang"><option value="">come il PDF</option>${LANGS.map((l) => html`<option value="${l}" ${sel(r.tlang === l)}>${LANG_META[l].name}</option>`)}</select></label>
      <label class="field"><span class="label">Ore</span><select name="r_hours"><option value="">—</option>${HOURS.map((h) => html`<option value="${hoursText(h)}" ${sel(hoursText(h) === String(r.hours).replace('.', ','))}>${hoursText(h)}</option>`)}</select></label>
      <label class="field field-wide"><span class="label">Descrizione <em>(compare nel PDF)</em></span><input name="r_desc" maxlength="300" value="${r.desc}"></label>
      <label class="field"><span class="label">Prezzo concordato (€) <em>(facoltativo)</em></span><input name="r_price" inputmode="decimal" value="${r.price}"></label>
    </div>
    <p class="btn-row"><button class="btn btn-link-danger btn-sm" type="button" data-remove-row>Rimuovi questo servizio</button></p>
    <div class="quote-live" data-live aria-live="polite">${conflicts[i + 1] ? html`<p class="small field-error">⚠ Già occupato: ${conflicts[i + 1].join('; ')}</p>` : ''}${result(i) ? html`<p class="small"><strong>${eur(result(i).totalCents)}</strong>${result(i).lines.length > 1 ? html` · ${result(i).lines.map((l) => `${l.label}: ${l.waived ? 'abbuonato' : eur(l.cents)}`).join(' · ')}` : ''}${result(i).listCents != null && result(i).listCents !== result(i).totalCents ? html` <span class="muted">(da listino: ${eur(result(i).listCents)})</span>` : ''}</p>` : ''}</div>
  </div>`)}
  <p class="btn-row"><button class="btn btn-outline btn-sm" type="button" data-add-row hidden>+ Aggiungi un servizio</button></p>
  <h2>Altre voci <em class="muted small">(facoltative: un importo qualsiasi, per esempio auricolari o biglietti)</em></h2>
  <div class="form-grid">${extras.map((x) => html`<label class="field field-wide"><span class="label">Descrizione</span><input name="x_desc" maxlength="200" value="${x.desc}"></label><label class="field"><span class="label">Importo (€)</span><input name="x_price" inputmode="decimal" value="${x.price}"></label>`)}</div>
  <label class="field"><span class="label">Note nel PDF <em>(cosa non è incluso, condizioni… «{data}» diventa la data di «Valido fino al»)</em></span><textarea name="notes" rows="4" maxlength="1500">${v.notesRaw ?? v.notes}</textarea></label>
  <label class="check"><input type="checkbox" name="publish" value="1" ${v.publish ? raw('checked') : ''}> <span><strong>Mostra il preventivo all’agenzia come proposta</strong></span></label>
  <label class="check"><input type="checkbox" name="notifyAgency" value="1" ${v.notifyAgency ? raw('checked') : ''}> <span><strong>Avvisa l’agenzia per email</strong></span></label>
  <label class="check"><input type="checkbox" name="block" value="1" ${v.block ? raw('checked') : ''}> <span><strong>Blocca queste ore nelle mie disponibilità</strong></span></label>
  <div class="card pad quote-total"><span class="label">Totale</span> <strong class="num" data-total>${computed ? eur(computed.totalCents) : '—'}</strong></div>
  ${computed ? summary(v, computed, conflicts) : ''}
  <div class="btn-row"><button class="btn ${computed ? 'btn-outline' : 'btn-gold'}" type="submit" name="action" value="review">Rivedi preventivo</button>${computed ? html`<button class="btn btn-gold" type="submit" name="action" value="create" data-create>Crea preventivo</button>` : ''}</div>
  <div class="card pad quote-accept">
    <p class="small muted"><strong>L’agenzia ha accettato il preventivo</strong> (al telefono, per email…)? Ogni servizio diventa una <strong>prenotazione dell’agenzia</strong>, confermata, con il prezzo del preventivo e le <strong>condizioni di annullo di sempre</strong>; la trova nella sua area, in Prenotazioni. Serve l’azienda cliente e l’orario di inizio di ogni riga. Le «altre voci» si sommano alla prima prenotazione. Il blocco delle ore e la proposta all’agenzia, se c’erano, non servono più e si tolgono.</p>
    <label class="check"><input type="checkbox" name="sendMail" value="1"> Manda all’agenzia la conferma per email</label>
    <button class="btn btn-outline" type="submit" name="action" value="accept" data-confirm-button="Segnare il preventivo come accettato e creare le prenotazioni dell’agenzia?">Segna come accettato → crea le prenotazioni</button>
  </div>
</form>`;
  return adminLayout(ctx, { title: 'Preventivo per un’agenzia', active: '/admin/quotes', body, scripts: `<script src="/js/admin-quote.js?v=${ctx.app.assetVersion}" defer></script>` });
}


/** Il riepilogo prima di creare il preventivo: servizi, prezzi, note e cosa succede quando lo crei. */
export function summary(v, computed, conflicts = {}, { effects: showEffects = true } = {}) {
  const rows = computed.rows.filter((r) => r.ok);
  const effects = [
    'si scarica il PDF',
    v.publish ? html`compare all’agenzia come proposta da accettare o rifiutare` : '',
    v.publish && v.notifyAgency ? 'l’agenzia riceve l’email (una volta sola)' : '',
    v.block ? html`le ore dei servizi si bloccano nelle tue disponibilità${v.validUntil ? ` fino al ${fmtDate(v.validUntil, 'it', 'date')}` : ''}` : '',
  ].filter(Boolean);
  return html`<section class="card pad quote-summary" id="riepilogo">
    <h2>Riepilogo${quoteNo(v.blockSeries) ? html` <span class="muted small">· ${quoteNo(v.blockSeries)}</span>` : ''}</h2>
    <p class="small muted">${v.name || 'Senza intestatario'}${v.contact ? ` · ${v.contact}` : ''}${v.clientRef ? ` · ${v.clientRef}` : ''}${v.validUntil ? ` · valido fino al ${fmtDate(v.validUntil, 'it', 'date')}` : ''}</p>
    <ul class="plain quote-summary-list">
      ${rows.map((r) => html`<li><div><strong>${fmtDate(r.date, 'it', 'short')} · ${r.start ? r.start : 'tutto il giorno'} · ${SERVICE_NAME[r.service]}, ${hoursText(r.hoursNum)} h · ${LANG_META[r.tlang || 'it']?.name ?? ''}</strong>${r.desc ? html`<br><span class="small">${r.desc}</span>` : ''}${r.lines.length > 1 ? html`<br><span class="small muted">${r.lines.map((l) => `${l.label}: ${l.waived ? 'abbuonato' : eur(l.cents)}`).join(' · ')}</span>` : ''}${conflicts[r.no] ? html`<br><span class="small field-error">⚠ Già occupato: ${conflicts[r.no].join('; ')}</span>` : ''}</div><strong class="num">${eur(r.totalCents)}</strong></li>`)}
      ${computed.extras.filter((x) => x.ok).map((x) => html`<li><div>${x.desc}</div><strong class="num">${eur(x.cents)}</strong></li>`)}
    </ul>
    <p class="quote-summary-total"><span class="label">Totale</span> <strong class="num">${eur(computed.totalCents)}</strong></p>
    ${v.notes ? html`<p class="small muted" style="white-space:pre-line">${v.notes}</p>` : ''}
    ${showEffects ? html`<p class="small"><strong>Premendo «Crea preventivo»:</strong> ${effects.map((e, i) => html`${i ? '; ' : ''}${e}`)}.</p>` : ''}
  </section>`;
}


/** «Preventivi creati»: l'elenco, per riaprirli. */
export function guideQuotesListPage(ctx, { quotes, tab = 'open', programRequests = 0, flash = '' }) {
  const today = nowRome().date;
  const all = quotes.map((q) => ({ q, st: gqState(q, q.pstatus ? { status: q.pstatus } : null, today) }));
  const counts = { open: 0, accepted: 0, archive: 0 };
  for (const x of all) counts[gqTab(x.st)]++;
  const shown = all.filter((x) => gqTab(x.st) === tab);
  const tabs = [['open', 'Da gestire'], ['accepted', 'Accettati'], ['archive', 'Archivio']];
  const body = html`
<p class="btn-row"><a class="btn btn-gold btn-sm" href="/admin/quote">Prepara un preventivo (PDF)</a></p>
${flash ? html`<div class="notice notice-ok" role="status">${flash}</div>` : ''}
<div class="tabs">${tabs.map(([k, l]) => html`<a href="/admin/quotes?tab=${k}" ${tab === k ? raw('aria-current="page"') : ''}>${l}${counts[k] ? ` (${counts[k]})` : ''}</a>`)}<a href="/admin/programs">Richieste di programma${programRequests ? ` (${programRequests})` : ''}</a></div>
${shown.length ? html`<div class="table-wrap card"><table class="table"><thead><tr><th>Numero</th><th>Per</th><th>Stato</th><th>Valido fino al</th><th class="num">Totale</th><th>In agenda</th><th></th></tr></thead><tbody>
${shown.map(({ q, st }) => {
    return html`<tr><td><a href="/admin/quotes/${q.series}">${gqNumber(q)}</a>${q.client_ref ? html`<br><small class="muted">${q.client_ref}</small>` : ''}</td><td>${q.company || q.name || '—'}</td><td><span class="chip ${st.chip}">${st.label}</span></td><td>${q.valid_until ? fmtDate(q.valid_until, 'it', 'date') : '—'}${gqExpired(q) && st.key !== 'accepted' ? html` <small class="field-error">scaduto</small>` : ''}</td><td class="num">${eur(q.total_cents)}</td><td>${q.show_in_agenda && !gqExpired(q) ? 'sì' : 'no'}</td><td><a class="btn btn-outline btn-sm" href="/admin/quotes/${q.series}">Apri</a></td></tr>`;
  })}
</tbody></table></div>` : html`<div class="card pad"><p>Nessun preventivo in questa sezione.</p></div>`}`;
  return adminLayout(ctx, { title: 'Preventivi', active: '/admin/quotes', body });
}

/** Un preventivo creato: riepilogo, PDF e «mostra in agenda» (solo la tua agenda: non ricrea il preventivo né scrive all'agenzia). */
export function guideQuoteDetailPage(ctx, { q, program = null, result = null, flash = '', error = '', over = 0 }) {
  const data = gqData(q);
  const computed = gqComputed(q);
  const expired = gqExpired(q);
  const on = !!q.show_in_agenda && !expired;
  const st = gqState(q, program);
  const agencyUrl = program && st.key !== 'withdrawn' ? `/it/programs/${program.ref}?t=${program.token}` : '';
  const body = html`
<p class="back-link"><a href="/admin/quotes">← Preventivi</a></p>
${flash ? html`<div class="notice ${over ? 'notice-err' : 'notice-ok'}" role="status">${flash}${over ? ' Attenzione: in alcuni di quegli orari hai già prenotazioni.' : ''}</div>` : ''}
${error ? html`<div class="notice notice-err" role="alert">${error}</div>` : ''}
<div class="card pad quote-accept">
  <p><strong>Con l’agenzia${q.company ? html` (${q.company})` : ''}:</strong> <span class="chip ${st.chip}">${st.label}</span>
  ${program?.quote_mailed_at ? html` <small class="muted">· avvisata per email il ${when(program.quote_mailed_at)}</small>` : st.key === 'sent' ? html` <small class="muted">· nessuna email di avviso: la trova nella sua area</small>` : ''}</p>
  ${agencyUrl ? html`<p class="small"><a href="${agencyUrl}" target="_blank" rel="noopener">Apri la pagina che vede l’agenzia</a></p>` : ''}
  ${st.key === 'declined' ? html`<p class="small muted">Le ore che bloccava sono tornate libere.</p>` : ''}
  ${result ? html`<p>Prenotazioni create il ${when(q.accepted_at)}: ${result.href ? html`<a href="${result.href}"><strong>${result.ref}</strong></a>` : html`<strong>${result.ref}</strong>`} ${result.package ? '(pacchetto con tutti i servizi)' : ''}</p>` : ''}
</div>
${summary({ ...data, blockSeries: q.series }, computed, {}, { effects: false })}
${!q.accepted_ref
    ? html`<form method="post" action="/admin/quotes/${q.series}/accept" class="card pad form quote-accept">
  <p><strong>L’agenzia ha accettato</strong> (al telefono, per email…)? ${q.account_id ? 'I servizi diventano prenotazioni confermate nella sua area, con le condizioni di annullo di sempre.' : 'Per segnarlo come accettato il preventivo deve essere intestato a un’agenzia registrata.'}</p>
  <label class="check"><input type="checkbox" name="sendMail" value="1" checked> <span><strong>Manda all’agenzia la conferma per email</strong></span></label>
  <div class="btn-row"><button class="btn btn-gold btn-sm" type="submit" ${q.account_id ? '' : raw('disabled')} data-confirm-button="Segnare il preventivo come accettato e creare le prenotazioni dell’agenzia?">Segna come accettato → crea le prenotazioni</button></div>
</form>`
    : ''}
<form method="post" action="/admin/quotes/${q.series}/agenda" class="card pad form quote-accept">
  <label class="check"><input type="checkbox" name="show" value="1" ${on ? raw('checked') : ''} ${expired || q.accepted_ref ? raw('disabled') : ''}> <span><strong>Mostra in agenda (blocca le ore)</strong>${expired ? html` — il preventivo è scaduto: le ore sono già libere` : q.accepted_ref ? html` — accettato: le ore sono ora prenotazioni` : ''}</span></label>
  <p class="small muted">Vale solo per la tua agenda: non cambia il preventivo e non scrive all’agenzia. ${data.validUntil ? html`Si libera da solo il ${fmtDate(data.validUntil, 'it', 'date')}.` : ''}</p>
  <div class="btn-row"><button class="btn btn-gold btn-sm" type="submit" ${expired || q.accepted_ref ? raw('disabled') : ''}>Salva</button><a class="btn btn-outline btn-sm" href="/admin/quotes/${q.series}/quote.pdf">Scarica il PDF</a></div>
</form>`;
  return adminLayout(ctx, { title: `Preventivo ${gqNumber(q)}`, active: '/admin/quotes', body });
}
