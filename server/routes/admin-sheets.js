// Pannello › Commerciale › Schede PDF: l'elenco, l'editor di una scheda (pagine con testi e immagini) e il PDF.
import express from 'express';
import { send, sendPdf } from '../http.js';
import { renderSheetPdf } from '../pdf-sheet.js';
import { blankSheet, sheetFromTour } from '../tourSheets.js';
import { LANGS } from '../langs.js';
import { sheetEditorPage, sheetsPage } from '../views/admin-sheets.js';

const FLASH = { deleted: 'Scheda eliminata.', copied: 'Scheda duplicata: questa è la copia.' };

export function adminSheetsRouter(app) {
  const r = express.Router();
  const json = express.json({ limit: '300kb' });
  const form = express.urlencoded({ extended: false, limit: '10kb' });
  const ctxOf = (req) => ({ app, req });
  const tours = () => app.content.tours.filter((t) => t.active !== false);

  r.get('/sheets', (req, res) => {
    send(res, sheetsPage(ctxOf(req), { sheets: app.sheets.list(), tours: tours(), flash: FLASH[String(req.query.ok ?? '')] ?? '' }));
  });

  // nuova scheda: vuota, oppure ricavata da un tour del sito
  r.post('/sheets', form, (req, res) => {
    const tour = req.body.tour ? app.content.tours.find((t) => t.slug === String(req.body.tour)) : null;
    const lang = LANGS.includes(req.body.lang) ? req.body.lang : 'it';
    const sheet = app.sheets.create(tour ? sheetFromTour(tour, lang) : blankSheet());
    res.redirect(303, `/admin/sheets/${sheet.id}`);
  });

  r.get('/sheets/:id.pdf', async (req, res, next) => {
    const sheet = app.sheets.get(req.params.id);
    if (!sheet) return next();
    const { buffer } = await renderSheetPdf(app, sheet);
    const name = sheet.title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'scheda';
    sendPdf(res, buffer, `scheda-${name}.pdf`, { download: !req.query.inline });
  });

  r.get('/sheets/:id', (req, res, next) => {
    const sheet = app.sheets.get(req.params.id);
    if (!sheet) return next();
    send(res, sheetEditorPage(ctxOf(req), { sheet, media: app.media.list() }));
  });

  // salva (il browser invia tutta la scheda) e dice subito se qualche pagina ha un testo troppo lungo o un'immagine mancante
  r.post('/sheets/:id', json, async (req, res, next) => {
    const sheet = app.sheets.save(req.params.id, req.body ?? {});
    if (!sheet) return next();
    const { warnings } = await renderSheetPdf(app, sheet);
    res.json({ ok: true, warnings, updatedAt: sheet.updated_at, sheet });
  });

  r.post('/sheets/:id/duplicate', form, (req, res, next) => {
    const copy = app.sheets.duplicate(req.params.id);
    if (!copy) return next();
    res.redirect(303, `/admin/sheets/${copy.id}?ok=copied`);
  });

  r.post('/sheets/:id/delete', form, (req, res) => {
    app.sheets.remove(req.params.id);
    res.redirect(303, '/admin/sheets?ok=deleted');
  });

  return r;
}
