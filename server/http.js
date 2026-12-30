import { clearCookie, parseCookies, rateLimiter, setCookie, signToken, verifyToken } from './auth.js';
import { isLang, makeT } from './i18n.js';
import { actorOf } from './team.js';

export const send = (res, view, status = 200) => res.status(status).type('html').send(String(view));

/** Risposta con un PDF (aperto nel browser, mai in cache: contiene dati personali). */
/** `download`: il file si scarica e basta (serve a chi lo chiede con un modulo POST: il lettore PDF del browser lo richiederebbe di nuovo con un GET e fallirebbe). */
/** `download`: il file si scarica e basta (serve a chi lo chiede con un modulo POST: il lettore PDF del browser lo richiederebbe di nuovo con un GET e fallirebbe). */
export function sendPdf(res, buffer, filename, { download = false } = {}) {
  res.status(200).set({ 'Content-Type': 'application/pdf', 'Content-Disposition': `${download ? 'attachment' : 'inline'}; filename="${String(filename).replace(/[^A-Za-z0-9._-]/g, '_')}"`, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' }).send(buffer);
}

const WEEK = 7 * 24 * 3600;

/** Limitatori di richieste: uno per applicazione (così i test non si influenzano a vicenda). */
export function createLimits() {
  return {
    booking: rateLimiter({ windowMs: 10 * 60_000, max: 12 }),
    contact: rateLimiter({ windowMs: 60 * 60_000, max: 6 }),
    login: rateLimiter({ windowMs: 10 * 60_000, max: 10 }),
    register: rateLimiter({ windowMs: 60 * 60_000, max: 6 }),
    forgot: rateLimiter({ windowMs: 60 * 60_000, max: 5 }), // richieste di nuova password
    team: rateLimiter({ windowMs: 60 * 60_000, max: 20 }), // inviti ai collaboratori (per agenzia)
    quote: rateLimiter({ windowMs: 60 * 60_000, max: 30 }), // preventivi preparati (per agenzia)
    quoteMail: rateLimiter({ windowMs: 60 * 60_000, max: 20 }), // preventivi mandati per email (per agenzia)
    quoteTo: rateLimiter({ windowMs: 24 * 60 * 60_000, max: 3 }), // e a uno stesso indirizzo, da chiunque, in un giorno
    quotePublic: rateLimiter({ windowMs: 10 * 60_000, max: 60 }), // la pagina del cliente, il suo PDF e la sua risposta (per indirizzo IP)
    api: rateLimiter({ windowMs: 60_000, max: 150 }),
    codes: rateLimiter({ windowMs: 10 * 60_000, max: 30 }), // tentativi con codici sconto / buoni regalo
    docs: rateLimiter({ windowMs: 10 * 60_000, max: 40 }), // preventivi PDF e caricamento del logo delle agenzie
  };
}

export function tooMany(res) {
  return res.status(429).type('text/plain').send('Too many requests / Troppe richieste. Riprova tra poco.');
}

/** Carica sessione B2B e admin dai cookie. */
export function sessionMiddleware(app) {
  const { cfg, db } = app;
  return (req, res, next) => {
    const c = parseCookies(req.headers.cookie);
    const gs = verifyToken(cfg.sessionSecret, c.gs);
    // req.acct è sempre l'agenzia; req.actor è chi sta lavorando (il titolare o un collaboratore: la sessione di un collaboratore porta anche `u`)
    req.acct = null;
    req.actor = null;
    if (gs?.k === 'b2b') {
      const acct = db.prepare('SELECT * FROM accounts WHERE id = ?').get(gs.id) ?? null;
      if (acct && !gs.u) {
        req.acct = acct;
        req.actor = actorOf(acct);
      } else if (acct && Number.isSafeInteger(Number(gs.u))) {
        const user = db.prepare('SELECT * FROM account_users WHERE id = ? AND account_id = ? AND password_hash IS NOT NULL').get(Number(gs.u), acct.id); // tolto dal titolare: la sessione smette di valere subito
        if (user) {
          req.acct = acct;
          req.actor = actorOf(acct, user);
        }
      }
    }
    const ga = verifyToken(cfg.sessionSecret, c.ga);
    // il cookie vale finché porta il «segno» di adesso: «esci da tutti i dispositivi», l'attivazione dei due passaggi e il cambio di password lo rendono vecchio
    req.isAdmin = ga?.k === 'admin' && ga.e === app.adminSecurity.sessionTag();
    next();
  };
}

export const loginPartner = (res, cfg, id, userId = null) => setCookie(res, cfg, 'gs', signToken(cfg.sessionSecret, { k: 'b2b', id, ...(userId ? { u: userId } : {}), exp: Date.now() + WEEK * 1000 }), { maxAgeSec: WEEK });
export const logoutPartner = (res, cfg) => clearCookie(res, cfg, 'gs');
export const loginAdmin = (res, cfg, tag) => setCookie(res, cfg, 'ga', signToken(cfg.sessionSecret, { k: 'admin', e: tag, exp: Date.now() + WEEK * 1000 }), { maxAgeSec: WEEK });
export const logoutAdmin = (res, cfg) => {
  clearCookie(res, cfg, 'ga');
  clearCookie(res, cfg, 'gp');
};

/** Tra la password e il codice del secondo passaggio: un cookie breve che vale solo per scrivere il codice, non apre il pannello. */
const PRE_MS = 10 * 60_000;
export const startSecondStep = (res, app) => setCookie(res, app.cfg, 'gp', signToken(app.cfg.sessionSecret, { k: 'admin-pre', e: app.adminSecurity.sessionTag(), exp: Date.now() + PRE_MS }), { maxAgeSec: PRE_MS / 1000 });
export const inSecondStep = (req, app) => {
  const p = verifyToken(app.cfg.sessionSecret, parseCookies(req.headers.cookie).gp);
  return p?.k === 'admin-pre' && p.e === app.adminSecurity.sessionTag();
};

/** Contesto di rendering per le pagine pubbliche. */
export function makeCtx(app, req, lang) {
  return { app, req, lang, t: makeT(lang), u: (p) => `/${lang}${p}`, acct: req.acct, actor: req.actor, scripts: '' };
}

export function langMiddleware(app, lang) {
  return (req, res, next) => {
    req.lang = lang;
    res.locals.ctx = makeCtx(app, req, lang);
    next();
  };
}

export function preferredLang(req) {
  const h = String(req.get('accept-language') ?? '');
  for (const part of h.split(',')) {
    const l = part.trim().slice(0, 2).toLowerCase();
    if (isLang(l)) return l;
  }
  return 'en';
}

/** Blocca POST provenienti da altri siti (oltre al SameSite=Lax sui cookie). */
export function sameOrigin(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.get('origin');
  const site = req.get('sec-fetch-site');
  if (origin) {
    try {
      if (new URL(origin).host !== req.get('host')) return res.status(403).type('text/plain').send('Forbidden');
    } catch {
      return res.status(403).type('text/plain').send('Forbidden');
    }
  } else if (site && !['same-origin', 'none'].includes(site)) {
    return res.status(403).type('text/plain').send('Forbidden');
  }
  next();
}

/** Archivi di immagini libere raggiungibili dal browser nelle pagine del pannello con la ricerca (immagini, tour, articoli, schede PDF). */
export const STOCK_HOSTS = {
  images: 'https://upload.wikimedia.org https://thumb.wikimedia.org https://images.metmuseum.org https://images2.metmuseum.org https://www.artic.edu',
  connect: 'https://commons.wikimedia.org https://upload.wikimedia.org https://thumb.wikimedia.org https://collectionapi.metmuseum.org https://images2.metmuseum.org https://api.artic.edu https://www.artic.edu',
};
export const STOCK_PAGES = /^\/admin\/(media|tours|blog|sheets)(\/|$)/;

export function securityHeaders(app) {
  const { cfg } = app;
  let umami = '';
  try {
    if (cfg.analytics.umamiId) umami = new URL(cfg.analytics.umamiSrc).origin;
  } catch {
    /* ignore */
  }
  const csp = [
    "default-src 'self'",
    `script-src 'self' ${umami}`.trim(),
    "style-src 'self'",
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src 'self' ${umami}`.trim(),
    "form-action 'self' https://checkout.stripe.com",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "object-src 'none'",
  ].join('; ');
  // «Cerca immagini libere» (pannello): la ricerca parte dal browser di chi la usa, come in qualsiasi sito, perché gli archivi
  // trattano da robot le richieste che partono da un server. Gli indirizzi si aprono solo nelle pagine che hanno la ricerca.
  const stockCsp = csp
    .replace("img-src 'self' data:", `img-src 'self' data: ${STOCK_HOSTS.images}`)
    .replace(/connect-src 'self'/, `connect-src 'self' ${STOCK_HOSTS.connect}`);
  return (req, res, next) => {
    res.set({
      'Content-Security-Policy': STOCK_PAGES.test(req.path) ? stockCsp : csp,
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(self)',
      ...(cfg.baseUrl.startsWith('https://') ? { 'Strict-Transport-Security': 'max-age=31536000' } : {}),
    });
    if (cfg.site.hideFromSearch) res.set('X-Robots-Tag', 'noindex, nofollow'); // vale anche per PDF e immagini (si legge a ogni richiesta: l'interruttore è nel pannello)
    next();
  };
}

export const noStore = (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
};
