// Pannello › Commerciale › Schede PDF: elenco delle schede e editor (una pagina in formato presentazione da riempire).
import { html, raw } from '../html.js';
import { LANGS, LANG_META } from '../langs.js';
import { LAYOUTS, MAX_PAGES } from '../tourSheets.js';
import { SLIDE, boxesOf } from '../pdf-sheet.js';
import { adminLayout } from './admin.js';
import { stockSearch } from './admin-media.js';

const when = (iso) => new Date(iso).toLocaleString('it-IT', { timeZone: 'Europe/Rome', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export function sheetsPage(ctx, { sheets, tours, flash = '' }) {
  const body = html`
<p class="muted">Piccoli PDF in formato presentazione per descrivere un tour: intestazione tua, titolo, testi e foto. Puoi partire da una scheda vuota, da uno dei tuoi tour, oppure da un tour pensato apposta per un’agenzia.</p>
<form class="card pad form" method="post" action="/admin/sheets">
  <h2>Nuova scheda</h2>
  <div class="form-grid">
    <label class="field"><span class="label">Da dove parti</span><select name="tour"><option value="">Scheda vuota</option>${tours.map((t) => html`<option value="${t.slug}">Dal tour: ${t.i18n.it.title}${t.audience === 'b2b' ? ' (agenzie)' : ''}</option>`)}</select></label>
    <label class="field"><span class="label">Lingua</span><select name="lang">${LANGS.map((l) => html`<option value="${l}">${LANG_META[l].name}</option>`)}</select></label>
  </div>
  <div class="btn-row"><button class="btn btn-gold" type="submit">Crea e apri</button></div>
</form>
<section class="card pad lead-card"><h2>Le tue schede</h2>
${sheets.length
  ? html`<div class="table-wrap"><table class="table"><thead><tr><th>Titolo</th><th>Pagine</th><th>Lingua</th><th>Modificata</th><th aria-label="Azioni"></th></tr></thead><tbody>
  ${sheets.map((s) => html`<tr><td><a href="/admin/sheets/${s.id}"><strong>${s.title}</strong></a></td><td>${s.pages.length}</td><td>${LANG_META[s.lang].name}</td><td>${when(s.updated_at)}</td>
    <td class="actions"><a class="btn btn-sm btn-gold" href="/admin/sheets/${s.id}">Apri</a> <a class="btn btn-sm btn-outline" href="/admin/sheets/${s.id}.pdf">PDF</a>
      <form method="post" action="/admin/sheets/${s.id}/duplicate" class="inline-form"><button class="btn btn-sm btn-outline" type="submit">Duplica</button></form>
      <form method="post" action="/admin/sheets/${s.id}/delete" class="inline-form" data-confirm="Eliminare la scheda «${s.title}»? Non si può annullare."><button class="btn btn-sm btn-link-danger" type="submit">Elimina</button></form></td></tr>`)}
  </tbody></table></div>`
  : html`<p class="muted">Nessuna scheda ancora.</p>`}</section>`;
  return adminLayout(ctx, { title: 'Schede PDF', active: '/admin/sheets', body, flash });
}

/** I dati per il browser: la scheda, le disposizioni (con le posizioni, in percentuale della pagina), la libreria foto e i dati dell'intestazione. */
const slidePct = (box) => box.map((v, i) => +((v / (i % 2 === 0 ? SLIDE.w : SLIDE.h)) * 100).toFixed(3));
const layoutsFor = () => Object.fromEntries(Object.entries(LAYOUTS).map(([k, l]) => {
  const b = boxesOf(k);
  return [k, { label: l.label, fields: l.fields, images: l.images, boxes: Object.fromEntries(Object.entries(b).map(([f, v]) => [f, f === 'images' ? v.map(slidePct) : slidePct(v)])) }];
}));

export function sheetEditorPage(ctx, { sheet, media, flash = '' }) {
  const { site } = ctx.app.cfg;
  const data = {
    id: sheet.id, title: sheet.title, lang: sheet.lang, pages: sheet.pages, layouts: layoutsFor(), maxPages: MAX_PAGES,
    media: media.map((m) => ({ name: m.name, small: m.small_name ?? m.name })),
    brand: { name: site.name, tagline: Object.fromEntries(LANGS.map((l) => [l, (site.tagline?.[l] ?? site.tagline?.it ?? '')])), contact: [site.email, site.phone].filter(Boolean), line: [site.legalName || site.name, site.vatNumber ? `P.IVA ${site.vatNumber}` : '', site.guideLicense, site.address].filter(Boolean).join('  ·  ') },
    header: SLIDE.header / SLIDE.h * 100, footer: SLIDE.footer / SLIDE.h * 100,
  };
  const json = JSON.stringify(data).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, '');
  const body = html`
<p class="back-link"><a href="/admin/sheets">← Schede PDF</a></p>
<div class="sheet-app" data-id="${sheet.id}">
  <div class="card pad sheet-bar">
    <label class="field sheet-title"><span class="label">Nome della scheda <em>(è anche il nome del file)</em></span><input data-sheet-title maxlength="120" autocomplete="off"></label>
    <label class="field"><span class="label">Lingua del PDF</span><select data-sheet-lang>${LANGS.map((l) => html`<option value="${l}">${LANG_META[l].name}</option>`)}</select></label>
    <div class="btn-row"><button class="btn btn-gold" type="button" data-save>Salva</button><button class="btn btn-outline" type="button" data-preview>Anteprima PDF</button><button class="btn btn-outline" type="button" data-download>Scarica il PDF</button></div>
    <p class="small muted sheet-status" data-status role="status"></p>
  </div>
  <div class="sheet-warnings notice notice-err" data-warnings role="status" hidden></div>
  <div class="sheet-main">
    <aside class="sheet-pages" aria-label="Pagine"><ol data-pages></ol>
      <div class="sheet-add"><label class="field"><span class="label">Aggiungi una pagina</span><select data-add-layout>${Object.entries(LAYOUTS).map(([k, l]) => html`<option value="${k}" ${k === 'text-image' ? raw('selected') : ''}>${l.label}</option>`)}</select></label><button class="btn btn-outline btn-sm" type="button" data-add>Aggiungi</button></div></aside>
    <section class="sheet-stage">
      <div class="sheet-tools"><label class="field"><span class="label">Disposizione di questa pagina</span><select data-layout>${Object.entries(LAYOUTS).map(([k, l]) => html`<option value="${k}">${l.label}</option>`)}</select></label>
        <div class="btn-row"><button class="btn btn-sm btn-outline" type="button" data-up>↑ Su</button><button class="btn btn-sm btn-outline" type="button" data-down>↓ Giù</button><button class="btn btn-sm btn-outline" type="button" data-dup>Duplica</button><button class="btn btn-sm btn-link-danger" type="button" data-del>Elimina</button></div></div>
      <div class="sheet-fmt" role="toolbar" aria-label="Formato del testo"><button class="btn btn-sm btn-outline" type="button" data-fmt="**" title="Grassetto: seleziona il testo e premi (scrive **così**)"><strong>G</strong> Grassetto</button><button class="btn btn-sm btn-outline" type="button" data-fmt="*" title="Corsivo: seleziona il testo e premi (scrive *così*)"><em>C</em> Corsivo</button><span class="small muted">Seleziona una parte del testo e premi il pulsante.</span></div>
      <div class="sheet-slide" data-slide></div>
      <p class="small muted">Scrivi direttamente nelle caselle. Negli elenchi, comincia la riga con «- ». Grassetto e corsivo si vedono solo nel PDF: qui compaiono gli asterischi (**così** o *così*). Una riga vuota separa i paragrafi. Se un testo è troppo lungo, nel PDF diventa più piccolo; se non basta, viene tagliato: dopo il salvataggio te lo segnalo. Il disegno qui è indicativo: guarda l’<strong>Anteprima PDF</strong>.</p>
    </section>
  </div>
  <dialog class="sheet-picker" data-picker>
    <h2>Scegli una foto</h2>
    <div class="media-picker sheet-picker-grid" data-picker-grid></div>
    <p data-picker-status class="small muted"></p>
    ${stockSearch()}
    <div class="btn-row"><label class="btn btn-gold btn-sm upload-btn">Carica una nuova foto<input type="file" accept="image/*" hidden data-picker-file></label><button class="btn btn-outline btn-sm" type="button" data-picker-none>Nessuna immagine</button><button class="btn btn-outline btn-sm" type="button" data-picker-close>Chiudi</button></div>
  </dialog>
  <script type="application/json" id="sheet-data">${raw(json)}</script>
</div>`;
  return adminLayout(ctx, { title: 'Scheda PDF', active: '/admin/sheets', body, flash, scripts: `<script src="/js/admin-sheet.js?v=${ctx.app.assetVersion}" defer></script><script src="/js/admin-stock.js?v=${ctx.app.assetVersion}" defer></script>` });
}
