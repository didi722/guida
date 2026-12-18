// Il numero con cui si chiama un preventivo della guida (PV-XXXXXX, dai primi sei caratteri del suo gruppo) e, per l'agenzia, la proposta che ne nasce.
// Modulo a parte, senza dipendenze: lo usano anche le email e le pagine.
export const quoteNo = (series) => (/^[0-9a-f]{12}$/.test(String(series ?? '')) ? `PV-${String(series).slice(0, 6).toUpperCase()}` : '');

/** Il codice con cui l'agenzia e la guida chiamano un programma: PV-… se nasce da un preventivo, altrimenti il suo PR-… */
export const programNo = (p) => (p?.quote_series ? quoteNo(p.quote_series) || p.ref : (p?.ref ?? ''));
