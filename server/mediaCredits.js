// Quali immagini della libreria sono in uso sul sito e quali portano un credito da mostrare (pagina «Crediti fotografici»).
// «In uso» = copertine e immagini scelte nel pannello, più ogni foto richiamata nei testi (articoli, pagine, tour).
const NAME = /([a-f0-9]{24})(?:-s)?\.(jpg|png|webp)\b/g;

export function createMediaCredits({ db, content, siteImages, media }) {
  let cache = null;
  const TTL = 30_000;

  const scanJson = (sql) => {
    const found = new Set();
    for (const { v } of db.prepare(sql).all()) for (const m of String(v ?? '').matchAll(NAME)) found.add(`${m[1]}.${m[2]}`);
    return found;
  };

  const api = {
    /** Nomi dei file in uso (a risoluzione piena). */
    usedNames() {
      const used = new Set([...(content?.usedImages?.() ?? []), ...(siteImages?.used?.() ?? [])]);
      for (const sql of ['SELECT data_json AS v FROM content_tours', 'SELECT data_json AS v FROM content_posts', 'SELECT data_json AS v FROM content_pages', 'SELECT value AS v FROM content_texts']) {
        for (const n of scanJson(sql)) used.add(n);
      }
      return used;
    },
    /** Le foto in uso che hanno un credito: { name, small, credit, creditUrl, required }. */
    list(nowMs = Date.now()) {
      if (cache && nowMs - cache.at < TTL) return cache.rows;
      const used = api.usedNames();
      const rows = media.list().filter((m) => m.credit && used.has(m.name)).map((m) => ({ name: m.name, small: m.small_name ?? m.name, credit: m.credit, creditUrl: m.credit_url, required: !!m.credit_required }));
      cache = { at: nowMs, rows };
      return rows;
    },
    invalidate() {
      cache = null;
    },
  };
  return api;
}
