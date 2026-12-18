// Schede tour in PDF (formato presentazione): le pagine si scrivono nel pannello (Commerciale › Schede PDF) e si scaricano come PDF.
// Qui c'è l'archivio, la pulizia di ciò che arriva dal browser e le schede di partenza (vuota, o ricavata da un tour del sito).
import { MEDIA_NAME } from './media.js';
import { LANGS } from './langs.js';

export const MAX_PAGES = 30;

/**
 * Le disposizioni disponibili. `fields`: i campi di testo della pagina; `images`: quante immagini; `label`: come si chiama nel pannello.
 * Il disegno (posizioni e misure) sta in pdf-sheet.js e nel pannello (public/js/admin-sheet.js): le due devono restare uguali.
 */
export const LAYOUTS = {
  cover: { label: 'Copertina', fields: ['title', 'subtitle'], images: 1 },
  'text-image': { label: 'Testo e immagine a destra', fields: ['title', 'text'], images: 1 },
  'image-text': { label: 'Immagine a sinistra e testo', fields: ['title', 'text'], images: 1 },
  text: { label: 'Solo testo', fields: ['title', 'text'], images: 0 },
  gallery: { label: 'Tre immagini e testo', fields: ['title', 'text'], images: 3 },
  'two-columns': { label: 'Due colonne di testo', fields: ['title', 'head1', 'text', 'head2', 'text2'], images: 0 },
};
const LIMITS = { title: 120, subtitle: 200, text: 3000, text2: 3000, head1: 80, head2: 80 };
const clean = (v, max) => String(v ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').slice(0, max).replace(/[ \t]+\n/g, '\n').trim();

/** Pulisce una pagina: disposizione ammessa, testi tagliati, immagini solo se sono nella libreria. */
export function normalizePage(raw, media) {
  const layout = Object.hasOwn(LAYOUTS, raw?.layout) ? raw.layout : 'text-image';
  const spec = LAYOUTS[layout];
  const page = { layout, title: clean(raw?.title, LIMITS.title) };
  for (const f of spec.fields) if (f !== 'title') page[f] = clean(raw?.[f], LIMITS[f]);
  const imgs = Array.isArray(raw?.images) ? raw.images : [];
  page.images = Array.from({ length: spec.images }, (_, i) => {
    const n = imgs[i];
    return typeof n === 'string' && MEDIA_NAME.test(n) && media?.get(n) ? n : null;
  });
  return page;
}

export function normalizeSheet(raw, media) {
  const pages = (Array.isArray(raw?.pages) ? raw.pages : []).slice(0, MAX_PAGES).map((p) => normalizePage(p, media));
  return { title: clean(raw?.title, 120) || 'Scheda senza titolo', lang: LANGS.includes(raw?.lang) ? raw.lang : 'it', pages: pages.length ? pages : [normalizePage({ layout: 'cover' }, media)] };
}

// ───────────── schede di partenza ─────────────
export const blankSheet = () => ({
  title: 'Nuova scheda',
  lang: 'it',
  pages: [
    { layout: 'cover', title: 'Titolo del tour', subtitle: 'Una riga che lo racconta', images: [null] },
    { layout: 'text-image', title: 'Il percorso', text: '', images: [null] },
    { layout: 'two-columns', title: 'Informazioni pratiche', head1: 'Incluso', text: '', head2: 'Non incluso', text2: '', images: [] },
  ],
});

/** HTML dei testi dei tour (Markdown già reso) → testo semplice: paragrafi separati da una riga vuota, elenchi con «- ». */
export function htmlToText(html) {
  return String(html ?? '')
    .replace(/<li[^>]*>/gi, '\n- ')
    .replace(/<\/(p|ul|ol|h[1-6])>/gi, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, '’').replace(/&nbsp;/g, ' ')
    .replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}
const bullets = (list) => (list ?? []).map((x) => `- ${x}`).join('\n');

/** Una scheda ricavata da un tour del sito: copertina, descrizione, punti salienti, in pratica, incluso/non incluso. Si completa e si corregge a mano. */
export function sheetFromTour(tour, lang = 'it') {
  const l = LANGS.includes(lang) ? lang : 'it';
  const t = tour.i18n[l] ?? tour.i18n.it;
  const hours = tour.durationMin ? (tour.durationMin % 60 ? `${Math.floor(tour.durationMin / 60)} h ${tour.durationMin % 60} min` : `${tour.durationMin / 60} h`) : '';
  const practical = [
    hours && `Durata: ${hours}${tour.flexible || tour.pricing === 'hourly' ? ' (adattabile)' : ''}`,
    tour.maxParticipants && `Gruppo: fino a ${tour.maxParticipants} persone`,
    tour.languages?.length && `Lingue: ${tour.languages.map((x) => ({ it: 'italiano', en: 'inglese', es: 'spagnolo', ja: 'giapponese' }[x] ?? x)).join(', ')}`,
    t.meetingPoint && `Punto d’incontro: ${t.meetingPoint}`,
    'Tariffa: ',
    t.notes && t.notes,
  ].filter(Boolean).join('\n');
  const pages = [
    { layout: 'cover', title: t.title, subtitle: t.subtitle || t.summary || '', images: [tour.image ?? null] },
    { layout: 'text-image', title: 'Il tour', text: [t.summary, htmlToText(t.descriptionHtml)].filter(Boolean).join('\n\n'), images: [null] },
  ];
  if (t.highlights?.length) pages.push({ layout: 'text', title: 'Punti salienti', text: bullets(t.highlights), images: [] });
  pages.push({ layout: 'text', title: 'In pratica', text: practical, images: [] });
  if (t.includes?.length || t.excludes?.length) pages.push({ layout: 'two-columns', title: 'Cosa è compreso', head1: 'Incluso', text: bullets(t.includes), head2: 'Non incluso', text2: bullets(t.excludes), images: [] });
  return { title: t.title, lang: l, pages };
}

// ───────────── archivio ─────────────
const nowIso = () => new Date().toISOString();
const row = (r) => (r ? { id: r.id, title: r.title, lang: r.lang, pages: JSON.parse(r.data_json).pages ?? [], created_at: r.created_at, updated_at: r.updated_at } : null);

export function createSheetStore({ db, media }) {
  const store = {
    list: () => db.prepare('SELECT id, title, lang, data_json, created_at, updated_at FROM tour_sheets ORDER BY updated_at DESC, id DESC').all().map(row),
    get: (id) => row(db.prepare('SELECT * FROM tour_sheets WHERE id = ?').get(Number(id))),
    create(raw) {
      const s = normalizeSheet(raw, media);
      const at = nowIso();
      const r = db.prepare('INSERT INTO tour_sheets(title, lang, data_json, created_at, updated_at) VALUES(?,?,?,?,?)').run(s.title, s.lang, JSON.stringify({ pages: s.pages }), at, at);
      return store.get(Number(r.lastInsertRowid));
    },
    save(id, raw) {
      const s = normalizeSheet(raw, media);
      const changes = db.prepare('UPDATE tour_sheets SET title = ?, lang = ?, data_json = ?, updated_at = ? WHERE id = ?').run(s.title, s.lang, JSON.stringify({ pages: s.pages }), nowIso(), Number(id)).changes;
      return changes ? store.get(id) : null;
    },
    duplicate(id) {
      const s = store.get(id);
      return s ? store.create({ ...s, title: `${s.title} (copia)` }) : null;
    },
    remove: (id) => db.prepare('DELETE FROM tour_sheets WHERE id = ?').run(Number(id)).changes === 1,
  };
  return store;
}
