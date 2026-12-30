// Ricerca di immagini libere (archivi senza chiave) da aggiungere alla libreria, con il credito già pronto.
// Archivi: Wikimedia Commons, The Met (pubblico dominio, CC0), Art Institute of Chicago (pubblico dominio, CC0).
// Le richieste partono dal server (il pannello ha una CSP che non permette al browser di parlare con altri siti), e le immagini
// si scaricano solo da un elenco chiuso di indirizzi: mai un indirizzo qualsiasi scelto da chi chiama.
// Ogni risultato: { id, thumb, fulls: [url…], title, author, license, cite, credit, creditUrl, site }.
import { detectImage } from './media.js';

export const SOURCES = { commons: 'Wikimedia Commons', met: 'The Met', artic: 'Art Institute of Chicago' };
export const ALLOWED_HOSTS = new Set(['upload.wikimedia.org', 'images.metmuseum.org', 'images2.metmuseum.org', 'www.artic.edu']);
export const MAX_THUMB_BYTES = 1024 * 1024;
export const MAX_FULL_BYTES = 12 * 1024 * 1024;
const TIMEOUT_MS = 20000;

export class StockError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.status = status;
  }
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#39': "'", '#039': "'" };
/** I dati di Commons sono HTML scritto da altri: se ne tiene solo il testo. */
export const plain = (h) => String(h ?? '')
  .replace(/<br\s*\/?>|<\/(?:p|div|li)>/gi, ' ')
  .replace(/<[^>]*>/g, '')
  .replace(/&(#?\w+);/g, (m, e) => ENTITIES[e] ?? m)
  .replace(/\s+/g, ' ')
  .trim();
const short = (t, n) => (t.length > n ? `${t.slice(0, n - 1).trim()}…` : t);
const PUBLIC_DOMAIN = /public domain|^pd\b|cc0|pubblico dominio/i;

const withCredit = (o) => ({
  credit: [o.title && `«${o.title}»`, o.author, o.site, o.license].filter(Boolean).join(', '),
  ...o,
});

export function createStock({ fetchImpl = fetch, userAgent = 'guida-site-image-search/1.0' } = {}) {
  const headers = { 'User-Agent': userAgent, Accept: 'application/json' };
  const json = async (url) => {
    let res;
    try {
      res = await fetchImpl(url, { headers, signal: AbortSignal.timeout(TIMEOUT_MS) });
    } catch {
      throw new StockError('L’archivio non risponde: riprova fra poco.');
    }
    if (res.status === 429) throw new StockError('L’archivio ha chiesto di rallentare: riprova fra qualche minuto.');
    if (!res.ok) throw new StockError(`L’archivio ha risposto con un errore (${res.status}).`);
    return res.json();
  };

  const commonsUrl = (p) => `https://commons.wikimedia.org/w/api.php?${new URLSearchParams({ action: 'query', format: 'json', prop: 'imageinfo', iiprop: 'url|size|extmetadata', iiextmetadatafilter: 'ObjectName|Artist|LicenseShortName', ...p })}`;

  async function commons(q, page) {
    const d = await json(commonsUrl({ generator: 'search', gsrnamespace: '6', gsrsearch: `filetype:bitmap ${q}`, gsrlimit: '20', gsroffset: String(page * 20), iiurlwidth: '330' }));
    if (d.error) {
      console.error('[stock] commons:', d.error.code, d.error.info);
      throw new StockError(`Wikimedia non ha accettato la ricerca (${d.error.code ?? 'errore'}).`);
    }
    const items = Object.values(d.query?.pages ?? {}).sort((a, b) => a.index - b.index).flatMap((p) => {
      const i = p.imageinfo?.[0];
      if (!i?.thumburl) return [];
      const m = i.extmetadata ?? {};
      const license = plain(m.LicenseShortName?.value) || 'licenza sulla pagina';
      // la copia da 1280 px basta per il sito ed è molto più leggera dell'originale; se l'originale è più piccolo si usa quello
      const mid = i.width > 1280 ? i.thumburl.replace(/\/330px-/, '/1280px-') : i.url;
      return [withCredit({
        id: p.title, thumb: i.thumburl, fulls: [mid], site: 'Wikimedia Commons', license,
        title: short(plain(m.ObjectName?.value) || p.title.replace(/^File:|\.\w+$/g, ''), 90),
        author: short(plain(m.Artist?.value), 60),
        cite: !PUBLIC_DOMAIN.test(license),
        creditUrl: `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g, '_')).replace(/%3A/g, ':')}`,
      })];
    });
    return { items, more: !!d.continue };
  }

  const MET = 'https://collectionapi.metmuseum.org/public/collection/';
  async function met(q, page) {
    const s = await json(`${MET}v1.1/search?${new URLSearchParams({ q, hasImages: 'true', isPublicDomain: 'true', limit: '12', offset: String(page * 12) })}`);
    const all = await Promise.all((s.objectIDs ?? []).slice(page * 12, page * 12 + 12).map((id) => json(`${MET}v1/objects/${id}`).catch(() => null)));
    const items = all.filter((o) => o?.isPublicDomain && o.primaryImageSmall).map((o) => withCredit({
      id: String(o.objectID), thumb: o.primaryImageSmall, fulls: [o.primaryImage, o.primaryImageSmall].filter(Boolean),
      site: 'The Met', license: 'CC0', cite: false, title: short(o.title ?? '', 90), author: short(o.artistDisplayName ?? '', 60),
      creditUrl: o.objectURL || null,
    }));
    return { items, more: (page + 1) * 12 < (s.total ?? 0) };
  }

  async function artic(q, page) {
    const d = await json(`https://api.artic.edu/api/v1/artworks/search?${new URLSearchParams({ q, 'query[term][is_public_domain]': 'true', limit: '20', page: String(page + 1), fields: 'id,title,image_id,artist_title' })}`);
    const items = (d.data ?? []).filter((o) => o.image_id).map((o) => {
      const at = (w) => `https://www.artic.edu/iiif/2/${o.image_id}/full/${w},/0/default.jpg`;
      return withCredit({
        id: String(o.id), thumb: at(200), fulls: [at(1686), at(843)], site: 'Art Institute of Chicago', license: 'CC0', cite: false,
        title: short(o.title ?? '', 90), author: short(o.artist_title ?? '', 60), creditUrl: `https://www.artic.edu/artworks/${o.id}`,
      });
    });
    return { items, more: (d.pagination?.current_page ?? 1) < (d.pagination?.total_pages ?? 1) };
  }

  const searchers = { commons, met, artic };

  return {
    /** @returns {Promise<{items: object[], more: boolean}>} */
    async search(source, query, page = 0) {
      const fn = searchers[source];
      const q = String(query ?? '').replace(/\s+/g, ' ').trim().slice(0, 100);
      if (!fn) throw new StockError('Archivio non valido.', 400);
      if (q.length < 2) throw new StockError('Scrivi almeno due lettere da cercare.', 400);
      return fn(q, Math.min(50, Math.max(0, Math.floor(Number(page)) || 0)));
    },

    /** Scarica un'immagine da un indirizzo https di un archivio ammesso; controlla che sia davvero un'immagine e non troppo pesante. */
    async image(rawUrl, { maxBytes = MAX_FULL_BYTES } = {}) {
      let url;
      try {
        url = new URL(String(rawUrl ?? ''));
      } catch {
        throw new StockError('Indirizzo non valido.', 400);
      }
      const allowed = (u) => u.protocol === 'https:' && !u.username && !u.password && !u.port && ALLOWED_HOSTS.has(u.hostname);
      if (!allowed(url)) throw new StockError('Indirizzo non ammesso.', 400);
      let res;
      // gli archivi spesso rimandano ad altri loro server (il Met passa da images a images2): si segue il rimando a mano,
      // ma solo se anche la nuova destinazione è fra gli indirizzi ammessi
      for (let hop = 0; ; hop += 1) {
        try {
          res = await fetchImpl(url, { headers: { 'User-Agent': userAgent, Accept: 'image/*' }, redirect: 'manual', signal: AbortSignal.timeout(TIMEOUT_MS) });
        } catch {
          throw new StockError('L’archivio non risponde: riprova fra poco.');
        }
        if (res.status < 300 || res.status >= 400) break;
        let next;
        try {
          next = new URL(res.headers.get('location') ?? '', url);
        } catch {
          throw new StockError('Immagine non disponibile (rimando non valido).');
        }
        if (hop >= 3 || !allowed(next)) throw new StockError('Immagine non disponibile (rimando non ammesso).');
        url = next;
      }
      if (res.status === 429) throw new StockError('L’archivio ha chiesto di rallentare: riprova fra qualche minuto.');
      if (!res.ok) throw new StockError(`Immagine non disponibile (${res.status}).`);
      const declared = Number(res.headers.get('content-length')) || 0;
      if (declared > maxBytes) throw new StockError('Immagine troppo pesante.', 413);
      const chunks = [];
      let got = 0;
      for await (const c of res.body) {
        got += c.length;
        if (got > maxBytes) throw new StockError('Immagine troppo pesante.', 413);
        chunks.push(c);
      }
      const buffer = Buffer.concat(chunks);
      const kind = detectImage(buffer);
      if (!kind) throw new StockError('Il file non è un’immagine JPEG, PNG o WebP.', 415);
      return { buffer, mime: kind.mime };
    },
  };
}
