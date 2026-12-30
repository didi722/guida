# Guida all'uso del sito

Questa guida è per te, che gestisci il sito: spiega **come fare ogni cosa dal pannello**, passo per passo, senza toccare il codice. È pensata per essere letta anche dal telefono: nel pannello la trovi in **Aiuto › Guida**.

Le indicazioni di percorso si leggono così: **Sito › Tour B2C** vuol dire «tocca *Sito* nel menu in alto, poi la scheda *Tour B2C*».

> **Fisco e testi legali.** Il sito non sostituisce il commercialista: regime, IVA, bollo, ritenuta, trattamento dei buoni regalo e testi di privacy e condizioni vanno **confermati da lui** prima di usarli (vedi [Fatture](#13-fatture) e [Pagine](#7-pagine-chi-sono-privacy-condizioni-cookie)).

## Indice

1. [Come funziona, in cinque righe](#1-come-funziona-in-cinque-righe)
2. [Entrare nel pannello](#2-entrare-nel-pannello)
3. [Voglio… → vado in…](#3-voglio-vado-in)
4. [Ogni giorno: cinque minuti](#4-ogni-giorno-cinque-minuti)
5. [Tour e servizi](#5-tour-e-servizi)
6. [Prezzi, tariffe a ore, sconti e buoni regalo](#6-prezzi-tariffe-a-ore-sconti-e-buoni-regalo)
7. [Pagine: Chi sono, privacy, condizioni, cookie](#7-pagine-chi-sono-privacy-condizioni-cookie)
8. [Blog](#8-blog)
9. [Testi del sito](#9-testi-del-sito)
10. [Immagini](#10-immagini)
11. [Disponibilità, chiusure e calendario](#11-disponibilità-chiusure-e-calendario)
12. [Prenotazioni, annulli e programmi di più giorni](#12-prenotazioni-annulli-e-programmi-di-più-giorni)
13. [Fatture](#13-fatture)
14. [Partner (agenzie, DMC, tour operator)](#14-partner-agenzie-dmc-tour-operator)
15. [Statistiche](#15-statistiche)
16. [Impostazioni](#16-impostazioni)
17. [Backup e ripristino](#17-backup-e-ripristino)
18. [Online, aggiornamenti e cosa non si cambia dal pannello](#18-online-aggiornamenti-e-cosa-non-si-cambia-dal-pannello)
19. [Quando qualcosa non va](#19-quando-qualcosa-non-va)
20. [Da fare prima del lancio e a gennaio](#20-da-fare-prima-del-lancio-e-a-gennaio)
21. [Commerciale: cercare agenzie e tour operator](#21-commerciale-cercare-agenzie-e-tour-operator)
22. [Appendice: formattare un testo](#22-appendice-formattare-un-testo)

---

## 1. Come funziona, in cinque righe

- **Quasi tutto si cambia dal pannello e vale subito**: tour, prezzi, articoli, pagine, testi, foto, impostazioni. Non c'è nulla da «pubblicare» né da caricare altrove.
- Questi contenuti stanno **nel database del sito, sul server** (la cartella dei dati). Per questo vanno salvati con una [copia di sicurezza](#17-backup-e-ripristino) e la cartella dei dati deve stare su un **disco persistente**.
- I file della cartella `content/` nel codice sono **solo il contenuto iniziale**: vengono importati **una volta**, la prima volta che il sito parte con un database vuoto. Dopo, modificarli non cambia più nulla: si lavora dal pannello.
- Il **codice** (come funziona il sito, per esempio un nuovo tipo di pagina) cambia solo con un aggiornamento fatto da te o da un programmatore: vedi [sezione 18](#18-online-aggiornamenti-e-cosa-non-si-cambia-dal-pannello). Un aggiornamento del codice **non tocca** i tuoi contenuti.
- Le prenotazioni già fatte **conservano le condizioni di quando sono state fatte**: se cambi un prezzo o una regola, valgono per le prenotazioni nuove.

## 2. Entrare nel pannello

1. Apri `https://tuodominio.it/admin` (dal telefono va benissimo: puoi aggiungerlo alla schermata Home).
2. Scrivi la **password del pannello** e tocca **Entra**. Se non riesci a entrare, vai a [Quando qualcosa non va](#19-quando-qualcosa-non-va).
3. Per uscire: **Esci**, in alto a destra. Chiude la sessione e ti riporta alla **home del sito**.

**Il menu** ha cinque voci; ciascuna ha delle schede sotto il titolo:

| Voce | Schede |
|---|---|
| **Agenda** | Agenda · Prenotazioni · Programmi · Disponibilità |
| **Clienti** | Partner · Sconti · Feedback |
| **Conti** | Fatture · Statistiche |
| **Sito** | Tour B2C · Tour B2B · Listino · Tariffe a ore · Blog · Pagine · Testi · Immagini · Periodi · Impostazioni |
| **Aiuto** | Guida · Backup · Sicurezza · Posta inviata |

**Cambiare la password del pannello.** La password non si cambia dal pannello (per sicurezza): sta nella configurazione del server, nella variabile `ADMIN_PASSWORD`. Cambiala nel pannello del tuo hosting (sezione *Environment* / *Variables*), scrivila **senza virgolette** e riavvia il servizio. Usa una password lunga e unica.

### Sicurezza del pannello: due passaggi e dispositivi
Il pannello contiene i dati dei clienti e le fatture: oltre alla password puoi chiedere un **codice a tempo** che solo il tuo telefono sa produrre (accesso a due passaggi). Si gestisce in **Aiuto › Sicurezza**.

**Attivarlo** (due minuti, serve il telefono):
1. **Aiuto › Sicurezza › Attiva i due passaggi**.
2. Installa sul telefono un'**app di autenticazione** (Google Authenticator, Microsoft Authenticator, Authy, 1Password, Bitwarden…), tocca *+* e **inquadra il codice QR**. Se non riesci, scrivi a mano la chiave sotto il codice (tipo *basata sul tempo*) oppure, **dal telefono stesso**, tocca *apri direttamente nell'app*.
3. Scrivi il **codice di 6 cifre** che l'app mostra e tocca **Conferma e attiva**.
4. Il sito ti mostra **10 codici di emergenza**: **scrivili o stampali subito** (c'è il pulsante *Stampa*) e conservali in un posto sicuro, non solo nel telefono. Non si possono rivedere.

**Entrare dopo l'attivazione.** Scrivi la password, poi il **codice di 6 cifre** dell'app: cambia ogni 30 secondi e ognuno vale **una volta sola**. Se non viene accettato, controlla che l'**ora del telefono sia impostata in automatico**. Se non hai il telefono, apri *Non hai il telefono?* e scrivi un **codice di emergenza** (vale una volta; ti avvisiamo per email).

**Cosa fa il sito per proteggerti**
- Dopo **5 codici sbagliati di fila** il secondo passaggio si **blocca** per 15 minuti (poi 30, 60… fino a 6 ore) e **nemmeno il codice giusto passa** finché dura il blocco: così chi conosce la password non può indovinare i numeri. Un codice scritto a metà (meno di 6 cifre) non conta come tentativo.
- All'indirizzo che riceve le notifiche arriva una **email** quando i due passaggi vengono accesi o spenti, quando si generano nuovi codici di emergenza, quando se ne usa uno e quando scatta un blocco.
- La chiave **resta sul server**: non c'è nelle **copie di sicurezza** che scarichi e un **ripristino** non la tocca (e non spegne la protezione).

**Dispositivi collegati.** Dopo l'accesso il pannello resta aperto **7 giorni** su quel browser. **Esci da tutti gli altri dispositivi** (stessa pagina) chiude le sessioni altrove e lascia aperta questa. Succede lo stesso quando **attivi** i due passaggi (gli altri devono rientrare con il codice) e quando **cambi la password** del pannello: in quel caso devono rientrare tutti, anche questo browser.

**Nuovi codici di emergenza e spegnimento.** Nella stessa pagina: **Genera nuovi codici** (i vecchi smettono di valere) e **Disattiva**. In entrambi i casi devi scrivere un codice valido (dell'app o di emergenza): così una sessione lasciata aperta non basta a togliere la protezione.

**Se perdi il telefono e anche i codici di emergenza.** Serve il server: dal terminale, nella cartella del sito, `npm run admin:2fa-off` (con Docker: `docker exec <contenitore> npm run admin:2fa-off`). Spegne i due passaggi e chiude tutte le sessioni; poi entri con la sola password e li riattivi con il telefono nuovo. Chi non ha accesso al server non può farlo: per questo i codici di emergenza vanno conservati.

## 3. Voglio… → vado in…

| Voglio… | Vado in… |
|---|---|
| **Cambiare il prezzo** di un tour a prezzo fisso | **Sito › Listino** (tutti insieme) oppure il tour in **Sito › Tour B2C** / **Sito › Tour B2B** |
| Cambiare le **tariffe a ore** (mezza giornata, giornata, ora extra), i **supplementi** (festivo, notturno, auricolari) o i **giorni festivi** | **Sito › Tariffe a ore** |
| Offrire alle agenzie **assistente, tour leader o meet & greet** | **Sito › Tariffe a ore** (le cifre) e **Sito › Tour B2B** (i servizi) |
| Avere un **PDF del listino da mandare alle agenzie** (tariffe partner della guida, supplementi, annullo, pagamenti) | **Sito › Tariffe a ore › Listino per le agenzie (PDF)**, oppure il collegamento nella pagina *Scrivi* del **Commerciale** |
| **Aggiungere un tour** per i privati o per le agenzie | **Sito › Tour B2C › Nuovo tour B2C** oppure **Sito › Tour B2B › Nuovo tour B2B** |
| Cambiare orari, durata, capienza, prezzo o testi di un tour | **Sito › Tour B2C** o **Sito › Tour B2B** › tocca il tour |
| **Nascondere** un tour (pausa, stagione) | **Sito › Tour B2C** o **Tour B2B** › **Nascondi** |
| **Scrivere un articolo** | **Sito › Blog › Nuovo articolo** |
| Cambiare la **foto** di un tour o di un articolo | nel tour o nell'articolo: **Immagine di copertina** |
| Cambiare la foto della **home**, il **mio ritratto**, l'anteprima sui social | **Sito › Immagini › Immagini del sito** |
| Modificare **Chi sono**, privacy, condizioni, cookie | **Sito › Pagine** |
| Cambiare un **testo** del sito (titolo della home, pulsanti, domande frequenti…) | **Sito › Testi** |
| Cambiare **telefono, WhatsApp, Partita IVA**, indirizzo | **Sito › Impostazioni › Attività e contatti** |
| Cambiare **ore di cancellazione, preavviso**, pausa fra i servizi | **Sito › Impostazioni › Regole di prenotazione** |
| Inserire i **dati per fatturare** | **Sito › Impostazioni › Fatturazione elettronica** |
| **Cercare nuove agenzie** e tenere traccia di chi ho contattato, con chi ho parlato e quando richiamare | **Commerciale › Contatti** ([come funziona](#21-commerciale-cercare-agenzie-e-tour-operator)) |
| Sapere **chi richiamare oggi** e che appuntamenti ho con le agenzie | **Commerciale › Oggi** |
| **Importare un elenco** di agenzie da un foglio di calcolo | **Commerciale › Contatti › Importa** ([come funziona](#aggiungere-contatti)) |
| Mandare **l'email di presentazione** a un'agenzia, o a molte insieme, con il **sollecito automatico** | **Commerciale › Contatti** › tocca il contatto › **Scrivi un'email**; per più agenzie, selezionale e **Scrivi la presentazione ai selezionati** (o **Scrivi il sollecito ai selezionati**) ([come funziona](#le-email-di-presentazione)) |
| Cambiare i **testi delle email** commerciali (o le lingue) | **Commerciale › Modelli** |
| Vedere cosa è **in coda**, **mettere in pausa** l'invio o cambiare il **tetto giornaliero** | **Commerciale › Coda email** (tetto: **Modelli › Impostazioni**) |
| Fissare una **visita in azienda** o una **videochiamata** con un'agenzia (e farla comparire in agenda) | **Commerciale › Oggi › Fissa un appuntamento**, oppure dalla scheda del contatto, oppure dall'**Agenda** ([come funziona](#appuntamenti-e-agenda)) |
| **Invitare** un'agenzia sul sito, o **creare subito il suo profilo** B2B | **Commerciale › Contatti** › tocca il contatto › **Profilo B2B sul sito** ([come funziona](#dal-contatto-allarea-b2b)) |
| Far vedere a un'agenzia, in videochiamata, **come funziona l'area agenzie** (prenotazioni e fatture di prova) | **Commerciale › Demo** ([come funziona](#la-demo-per-le-agenzie)) |
| **Approvare** un'agenzia, dare **sconti, prezzi e cancellazione** dedicati | **Clienti › Partner** › tocca l'agenzia |
| **Eliminare** un'agenzia creata per prova (solo se non ha prenotazioni attive o pagate, fatture o programmi accettati; opzioni rilasciate e annullate senza pagamento si cancellano con lei; altrimenti mettila su *Sospesa*) | **Clienti › Partner** › tocca l'agenzia › in fondo, *Elimina questa agenzia* |
| Preparare un **PDF di presentazione di un tour** (anche uno pensato per un'agenzia), con titolo, testi e foto | **Commerciale › Schede PDF** ([come funziona](#schede-pdf-dei-tour)) |
| **Invitare un'agenzia** che conosci con un collegamento personale (account già approvato) | **Clienti › Partner › Inviti** ([come funziona](#invitare-unagenzia)) |
| Capire cosa succede quando il cliente di un'agenzia **accetta un preventivo online** | Ti arriva un'email; l'agenzia deve poi prenotare ([come funziona](#preventivi-online-delle-agenzie)) |
| Far lavorare **più persone** di un'agenzia, ognuna con il suo accesso, o **togliere** l'accesso a una di loro | Il titolare: **Team** nella sua area; tu: **Clienti › Partner** › tocca l'agenzia › **Team** ([come funziona](#più-persone-per-agenzia-team)) |
| Sapere se la **Partita IVA** di un'agenzia è valida | **Clienti › Partner** › tocca l'agenzia › **Verifica P.IVA** ([come funziona](#controllo-della-partita-iva-vies)) |
| **Riordinare** i tour nell'elenco del sito (o dell'area agenzie) | **Sito › Tour B2C** (o **Tour B2B**): trascina le righe dalla maniglia ⠿ |
| In **alta stagione** (Carnevale, Natale, estate…) rendere le opzioni **più brevi o toglierle**, o chiedere **più preavviso** | **Sito › Periodi** ([come funziona](#periodi-con-regole-particolari-alta-stagione)) |
| Decidere **quanto dura un'opzione** per le agenzie (e quante ne possono tenere) | **Sito › Impostazioni › Opzioni per le agenzie**; per una sola agenzia **Clienti › Partner › Opzioni** |
| **Prolungare o rilasciare** l'opzione di un'agenzia | **Agenda › Prenotazioni › Opzioni** › tocca l'opzione |
| Rispondere a una **richiesta di proroga** di un'opzione | **Agenda** (avviso in alto) › **Prenotazioni › Opzioni** › tocca l'opzione: **Approva** o **Non concedere**; vedi [Cambiare persone, data o ore](#cambiare-persone-data-o-ore-da-soli-e-chiedere-una-proroga) |
| Capire un **pacchetto** (più servizi di un'agenzia insieme) | **Agenda › Prenotazioni** › tocca un servizio: il riquadro **Pacchetto** elenca gli altri e ha **Segna incassato tutto il pacchetto**; vedi [Pacchetti](#pacchetti-più-servizi-nella-stessa-pratica) |
| Vedere **cosa aspetta me** oggi (proroghe, fatture, partner, incassi…) | **Agenda › Da fare** |
| Preparare **il giorno dopo**: orari, punti d'incontro, contatti, cosa incassare | **Agenda › Scheda del giorno** (arriva anche per email la sera prima) |
| Vedere **quali agenzie aspettano una data occupata** e chi la tiene, o **far passare avanti** un'agenzia | **Agenda › Lista d'attesa**: trascina le righe ([come funziona](#nuova-prenotazione-e-lista-dattesa)) |
| Capire come si prezzano **bambini e infanti** (50% e gratis) | [sezione 6](#adulti-bambini-e-infanti) |
| Cambiare le **condizioni di annullo** di un periodo (Natale, Carnevale…) | **Sito › Periodi** › il periodo › *Condizioni di annullo* ([come funziona](#periodi-con-regole-particolari-alta-stagione)) |
| Completare o correggere i **dati di fatturazione** di un'agenzia | **Clienti › Partner** › tocca l'agenzia › *Dati di fatturazione* ([come funziona](#dati-di-fatturazione-delle-agenzie)) |
| Fatturare un **cliente privato che non l'aveva chiesta** | **Conti › Fatture › Da fatturare** › *Privati senza richiesta di fattura* ([come funziona](#13-fatture)) |
| Mostrare ad altri come si presenta l'area agenzie **la prima volta**, o rivedere il **tutorial** e le **domande frequenti** | l'agenzia di prova *Serenissima Travel* nella sandbox ([SIMULAZIONI](SIMULAZIONI.md)); per le agenzie: **Guida e FAQ** ([come funziona](#guida-e-faq-per-le-agenzie)) |
| **Prendere prenotazioni prima di aprire la Partita IVA**, senza incassare | **Sito › Impostazioni › Regole di prenotazione › Incassi dal** ([sezione 20](#20-da-fare-prima-del-lancio-e-a-gennaio)) |
| Creare un **codice sconto** o un **buono regalo** | **Clienti › Sconti** |
| **Chiudere un giorno**, ferie, orari speciali, collegare **Google Calendar** | **Agenda › Disponibilità** |
| **Annullare** una prenotazione, rimborsare, segnare un pagamento incassato | **Agenda › Prenotazioni** › tocca la prenotazione |
| Segnare che un **bonifico di un'agenzia è arrivato**, **sollecitare** una fattura scaduta | **Conti › Fatture › Emesse** › la fattura › **Incasso e solleciti** ([come funziona](#pagamento-delle-fatture-iban-carta-e-solleciti)) |
| Segnare **tanti bonifici insieme**, caricando l'estratto conto della banca | **Conti › Fatture › Incassi dalla banca** ([come funziona](#incassi-dalla-banca-lestratto-conto-in-csv)) |
| Preparare un **preventivo** per un'agenzia, o rispondere a una richiesta di programma di più giorni | **Agenda › Preventivi** (le richieste del sito: scheda *Richieste di programma*) |
| **Emettere una fattura** | **Conti › Fatture** |
| Vedere **quanto ho incassato**, quale tour rende di più, lo scontrino medio | **Conti › Statistiche** |
| Chiedere anche il **codice del telefono** per entrare nel pannello, o **chiudere le sessioni** aperte su altri dispositivi | **Aiuto › Sicurezza** ([come funziona](#sicurezza-del-pannello-due-passaggi-e-dispositivi)) |
| Scaricare una **copia di sicurezza** | **Aiuto › Backup** |
| **Rimettere il sito com'era** in una copia scaricata (o tornare indietro dopo un errore) | **Aiuto › Backup › Ripristina da una copia** |
| Leggere le **email** mandate dal sito | **Aiuto › Posta inviata** |
| Far **tradurre i commenti** dei clienti nella lingua di chi guarda, o offrire **«Aggiungi al wallet»** | chiavi sul server: [sezione 18](#18-online-aggiornamenti-e-cosa-non-si-cambia-dal-pannello) |

## 4. Ogni giorno: cinque minuti

0. **Un tour preso fuori dal sito?** In fondo all'**Agenda**, *Un tour preso fuori dal sito?*: scrivi cosa è (per esempio «Tour privato, famiglia Rossi»), il giorno (o da—a se dura più giorni), *tutto il giorno* oppure le ore, e le note (contatto, punto d'incontro). Quelle ore **spariscono subito dalle disponibilità del sito**. Compare in agenda (calendario ed elenco) con la scritta *Non prenotabile*; se si sovrappone a una prenotazione già presente il sito te lo dice. Se hai sbagliato qualcosa, **Modifica** apre una pagina con titolo, giorno, orari e note già compilati (con la spunta *Applica … anche agli altri giorni* cambi tutta una serie di giorni; il giorno si cambia solo per quello che stai modificando). Per toglierlo, **Elimina** (quel giorno) o **Elimina tutti i giorni**.
0. **Una prenotazione presa da un'agenzia fuori dal sito?** In fondo all'**Agenda**, sotto *Un tour preso fuori dal sito?*, premi **Registra una prenotazione di un'agenzia**. Scegli l'**agenzia** (c'è una barra di ricerca nell'elenco; se non è registrata scegli **＋ Nuova agenzia** e scrivi nome, referente ed email: il sito crea il suo account e ti mostra **una sola volta** una **password provvisoria** da comunicarle (l'agenzia può poi cambiarla da sola con **Password dimenticata?** nella pagina di accesso, che le manda un collegamento per email valido un'ora)), il **servizio**, data, ora, persone (e le ore, nei servizi a ore a scelta) e il **prezzo di vendita concordato** (se lo lasci vuoto vale la sua tariffa). Puoi segnarla **già pagata** e inviarle la **conferma con il voucher**. La prenotazione compare nell'agenda, nella sezione **Prenotazioni dell'agenzia** (con la pratica che scrivi) e tra le fatture da emettere, come se l'avesse fatta online. **Non controlla le disponibilità**: se per quelle ore avevi già messo un impegno in agenda, toglilo.
1. **Da fare** (in **Agenda › Da fare**, il numero accanto al nome conta le cose urgenti): una pagina sola con tutto ciò che aspetta te, per sezione e con il collegamento alla pagina giusta. *Da decidere*: richieste di proroga, partner da approvare, programmi da preparare. *Soldi e fatture*: rimborsi non riusciti, fatture scadute e non incassate, voci da fatturare oltre i 12 giorni, fatture emesse da trasmettere a SdI, fatture scartate, servizi svolti con pagamento sul posto ancora da incassare, bozze. *Da controllare*: calendari collegati che non si aggiornano. *In arrivo* (non contano nel numero): i servizi di oggi e di domani (con cosa incassare sul posto), le opzioni che scadono entro 48 ore, le agenzie in lista d'attesa. Se non c'è nulla, la pagina dice *Tutto a posto*.
2. **Scheda del giorno** (**Agenda › Scheda del giorno**; senza una data apre *domani*): per ogni servizio, in ordine d'orario, tutto ciò che serve per farlo: persone e lingua, **punto d'incontro** (con la mappa), tema scelto, **contatti** del cliente o — per le agenzie — dell'agenzia e del suo referente, note del cliente, **le tue note**, come ha pagato e **quanto incassare sul posto**; più le giornate dei programmi di più giorni e gli impegni fuori dal sito, e in alto il riepilogo (servizi, persone, da incassare). In cima ci sono *giorno prima/dopo*, *Oggi*, *Domani*, **Stampa**, **PDF** (da tenere sul telefono) e **Invia a me**. La **sera prima** (alle 18, regolabile in **Sito › Impostazioni › Regole di prenotazione › Ora della scheda del giorno dopo**) la scheda di domani **arriva da sola per email** all'indirizzo delle notifiche, con il PDF in allegato; non parte se domani non c'è nessun servizio, e si spegne con *Scheda del giorno dopo, per te*.
3. **Agenda** (la prima schermata): in alto vedi quanti servizi hai oggi, i programmi da preparare, i partner da approvare, le **opzioni** aperte e i pagamenti in corso. Sotto c'è l'agenda: si apre come **Calendario** del mese (tocca un giorno per vederlo qui sotto; le opzioni delle agenzie sono tratteggiate) e con **Elenco, 14 giorni** passi all'elenco dei prossimi 14 giorni con tutte le prenotazioni e le giornate dei programmi; il pannello ricorda la tua scelta. Se c'è un avviso rosso (calendario che non si sincronizza, voci da fatturare oltre i 12 giorni) toccalo: ti porta dove risolvere.
4. **Commerciale › Oggi** (il numero accanto a *Oggi* conta le agenzie da richiamare, scadute o per oggi; lo trovi anche in **Agenda › Da fare**): chi richiamare, gli appuntamenti con le agenzie, le email in coda. Ogni volta che senti un'agenzia, **registralo** con la data del prossimo richiamo ([sezione 21](#21-commerciale-cercare-agenzie-e-tour-operator)).
5. **Partner da approvare**: se c'è un numero, apri **Clienti › Partner** e rispondi (vedi [sezione 14](#14-partner-agenzie-dmc-tour-operator)). Il partner è avvisato per email.
6. **Programmi da preparare**: richieste di più giorni in attesa di una tua proposta ([sezione 12](#12-prenotazioni-annulli-e-programmi-di-più-giorni)).
7. **Fatture** (una o due volte a settimana): le prenotazioni svolte o pagate finiscono in *Da fatturare*; il termine consigliato per emettere è **12 giorni** ([sezione 13](#13-fatture)).
8. I clienti privati **e le agenzie** ricevono da soli un **promemoria la sera prima del tour** (alle 18:00, con orario, punto d'incontro, mappa e come contattarti): non devi fare nulla. Alle **agenzie** arriva anche, una sola volta, il promemoria **«tra poco la cancellazione non è più gratuita»** (24 ore prima della fine del periodo gratuito, solo se la prenotazione esisteva già a quel momento) e, per le opzioni, quello di **scadenza dell'opzione**; e si spegne o si sposta in **Sito › Impostazioni › Regole di prenotazione**.
9. Ogni nuova prenotazione, annullo o richiesta ti arriva **per email** all'indirizzo delle notifiche (si cambia in **Sito › Impostazioni › Attività e contatti**). Se le email non arrivano, guarda **Aiuto › Posta inviata**: lì il sito elenca quelle che ha tentato di inviare. Fra le altre ti arrivano: *Nuova richiesta partner* (con l'esito della Partita IVA) o *Agenzia invitata registrata* (qualcuno ha usato un tuo [invito](#invitare-unagenzia)), *Preventivo accettato* (il cliente di un'agenzia ha detto sì: [nessuna data è trattenuta](#preventivi-online-delle-agenzie), l'agenzia sta per prenotare), l'avviso di una **copia automatica non riuscita** e gli avvisi di sicurezza dei due passaggi (attivati o disattivati, codice di emergenza usato, accesso bloccato dopo troppi codici sbagliati).

**Calendario sul telefono.** In fondo all'Agenda trovi un indirizzo privato da aggiungere come *calendario in abbonamento* a Google Calendar, Apple Calendar o Outlook: vedrai le prenotazioni confermate accanto ai tuoi impegni. Non condividerlo con nessuno. Nel calendario ci sono le prenotazioni confermate, le opzioni, le giornate dei programmi di più giorni, i tour presi fuori dal sito e gli appuntamenti commerciali. Se l'indirizzo parte da «localhost» il sito te lo segnala: manca `BASE_URL`.

**Gli impegni dei calendari collegati si vedono in Agenda** (elenco e calendario del mese, in verde-acqua, con il nome del calendario e «ore non prenotabili»): sono solo da vedere, si modificano nel calendario d'origine. Non contano tra i servizi del giorno.

**Tornare all'elenco.** Dalla scheda di un contatto la freccia **← Tutti i contatti** ti riporta all'ultimo elenco che avevi aperto, con gli stessi filtri e la stessa pagina (per esempio solo i *Potenziale*).

**Gli impegni di Google in «Oggi».** In *Commerciale › Oggi*, sotto *Appuntamenti*, compare anche *Dal tuo calendario*: gli impegni dei prossimi 7 giorni letti dai calendari collegati (per esempio un invito Google Meet), solo da vedere. Entrano anche nel numero «Appuntamenti». Per seguirne l'esito e il richiamo, fissa l'appuntamento nel Commerciale e spunta *Già nel mio calendario*.

**Pausa prima e dopo ogni impegno.** Il sito lascia sempre la *Pausa tra due servizi* (*Impostazioni › Prenotazioni*, di base 30 minuti) sia **prima** sia **dopo** un impegno che toglie ore dalle disponibilità: una videochiamata dalle 10 alle 11:45 non lascia prenotare un tour prima delle 12:15. Vale per gli appuntamenti del Commerciale, i tour fuori dal sito e gli impegni dei calendari collegati (Google, Outlook).

**Un invito che hai già nel calendario.** Quando fissi un appuntamento commerciale che è un invito Google Meet o Teams già accettato, spunta **«Già nel mio calendario»**: l'appuntamento resta nel Commerciale (registro, «com'è andata?», richiamo) ma non si ripete nel calendario in abbonamento, così non lo vedi due volte.

**Anche Outlook verso il sito.** Il collegamento nell'altra direzione c'è già: in *Disponibilità › Calendari collegati* incolla l'indirizzo iCal del tuo calendario (per Outlook.com: *Impostazioni › Calendario › Calendari condivisi › Pubblica un calendario*, permessi «Può vedere tutti i dettagli», formato ICS). Gli eventi segnati «Occupato» (anche gli inviti alle videochiamate che hai accettato) bloccano da soli quegli orari sul sito; quelli «Libero» o cancellati no.

## 5. Tour e servizi

Ogni tour è **dei clienti privati (B2C)** oppure **delle agenzie (B2B)**, mai dei due insieme, con **un solo prezzo**. Per questo il pannello ha due sezioni separate, così vedi subito quali sono gli uni e quali gli altri:

- **Sito › Tour B2C**: i tour che vede e prenota il pubblico, con il **prezzo al pubblico**. Le agenzie non li vedono.
- **Sito › Tour B2B**: i tour che vedono e prenotano solo le **agenzie approvate** (nella loro area riservata), con la **tariffa agenzie**. I privati non li vedono. Lo **sconto %** di un partner si toglie da questa tariffa.

Ogni elenco mostra il prezzo (o il rimando alle tariffe a ore) e lo stato (*visibile* / *nascosto*). Il sito mostra solo i tour visibili. Se vuoi offrire lo stesso servizio ai due pubblici, apri il tour e tocca **Duplica come tour B2B** (o **Duplica come tour B2C**): ottieni una copia nell'altra sezione, da ritoccare (soprattutto il prezzo).

**Dopo l'aggiornamento.** I tour che avevi con due tariffe sono diventati tour B2C (con il prezzo al pubblico) e per ciascuno è nata la copia **B2B «…-agenzie»** con la vecchia tariffa partner: le agenzie trovano gli stessi servizi agli stessi prezzi. Assistente, tour leader e meet & greet, nati solo per le agenzie, sono tour B2B. Il listino dedicato di un partner è passato alle copie B2B. Cancella le copie che non ti servono.

### Aggiungere un tour nuovo

1. **Sito › Tour B2C › Nuovo tour B2C** (o **Sito › Tour B2B › Nuovo tour B2B**). (Per partire da un tour simile apri quello esistente e tocca **Duplica**, oppure **Duplica come tour B2B/B2C**: ottieni una copia da ritoccare.)
2. **Informazioni generali**
   - **Indirizzo web (slug)**: come compare nell'indirizzo, per esempio `gondola-al-tramonto` → `…/tours/gondola-al-tramonto`. Solo lettere minuscole, numeri e trattini; **dopo la creazione non si cambia**.
   - **Ordine nell'elenco**: non c'è nessun numero da scrivere. Un tour nuovo va **in fondo**; per spostarlo apri la sua sezione (**Sito › Tour B2C** o **Tour B2B**) e **trascinalo** dalla maniglia ⠿ a sinistra (con il dito o il mouse; con la tastiera o le frecce ▲ ▼ se preferisci). L'ordine si salva da solo e vale subito anche sul sito.
   - **A chi è rivolto**: *Clienti privati (B2C)* oppure *Agenzie (B2B)*. Un tour è dell'uno o dell'altro, con un solo prezzo; cambiarlo lo sposta nell'altra sezione.
   - **Visibile sul sito e prenotabile**: se lo togli il tour sparisce dal sito (per un tour B2B: dall'area delle agenzie); le prenotazioni già fatte restano.
   - **In evidenza**: la home ha due schede, *Guida privata* e *Tour di gruppo*; per ciascuna mostra la foto del tour «in evidenza» (se ce ne sono più d'uno, il primo; se nessuno, il primo dell'elenco).
   - **Tipo di servizio**:
     - *Partenze fisse, prezzo a persona*: tour in piccolo gruppo con orari stabiliti (per esempio 09:30 e 14:30). Più clienti possono prenotare la stessa partenza fino alla **capienza massima**. **La lingua del primo che prenota vincola la partenza**: se il primo sceglie *English*, quella partenza si può prenotare solo in inglese (nell'elenco si legge «in English»), così nel gruppo non finiscono persone che parlano lingue diverse. Se tutti annullano, la partenza torna libera per qualunque lingua. Una partenza diversa dello stesso tour può avere un'altra lingua.
     - *Servizio privato, prezzo a gruppo*: il cliente prenota tutta la fascia. Con **Orario libero** sceglie lui quando iniziare (ogni 30 minuti, nei tuoi orari di lavoro).
   - **Orari di partenza**: solo per le partenze fisse, separati da virgola: `09:30, 14:30`.
   - **Giorni in cui si svolge**: spunta i giorni della settimana.
   - **Durata** (ore e minuti) e **Persone al massimo**.
3. **Prezzi e regole**
   - **Prezzo**: *Prezzo fisso* (lo scrivi qui sotto) oppure **A ore**, per i servizi privati: il prezzo viene allora da **Sito › Tariffe a ore** ([sezione 6](#6-prezzi-tariffe-a-ore-sconti-e-buoni-regalo)) e non c'è nulla da scrivere in questa scheda.
   - **Prezzo al pubblico** (tour B2C) o **Tariffa agenzie** (tour B2B): a persona o a gruppo, secondo il tipo. Scrivi `35` o `35,50`. Il prezzo è **uno solo**. Per un tour B2B, i prezzi **dedicati a un singolo partner** si impostano nella sua scheda ([sezione 14](#14-partner-agenzie-dmc-tour-operator)).
   - **Cancellazione gratuita (ore prima)**: vale solo per questo tour; vuoto = la regola generale (**Sito › Impostazioni › Regole di prenotazione**).
   - **Si può pagare sul posto**: conta solo se il pagamento sul posto è consentito nelle Impostazioni (di default non lo è).
   - **Lingue in cui offri questo servizio**: compaiono nella scheda del tour e sono quelle tra cui il cliente sceglie la **lingua del tour** (nel calendario del tour e al pagamento, per i privati come per le agenzie). La *lingua della conferma* (quella delle email) è un'altra scelta: si può prenotare un tour in inglese e ricevere le email in italiano.
4. **Immagine di copertina**: scegli una foto già caricata o caricane una ([sezione 10](#10-immagini)). Senza foto il sito usa un'illustrazione.
5. **Testi** (una scheda per lingua: Italiano, English, Español, 日本語)
   - **Titolo**, **Sottotitolo**, **Riassunto** (una o due frasi: compare negli elenchi e su Google), **Punto d'incontro**, **Link alla mappa** (indirizzo Google Maps).
   - **Descrizione**: testo lungo; puoi formattarlo con i pulsanti *Grassetto, Corsivo, Titolo, Elenco, Link, Foto* ([appendice](#22-appendice-formattare-un-testo)) e controllare il risultato con **Anteprima**.
   - **Punti salienti**, **Incluso**, **Non incluso**: **uno per riga**. **Note utili**: testo libero.
   - **Domande frequenti** (facoltative): compaiono sulla pagina del tour come domande a tendina. Scrivi **una domanda per blocco**: la prima riga è la domanda, le righe sotto sono la risposta (puoi usare il grassetto e i link), e **lascia una riga vuota** tra una domanda e la successiva. Esempio:

     ```
     Si entra nella Basilica?
     Il tour la vede dall'esterno: l'ingresso non è incluso, ti aiuto a prenotarlo.

     Quanto si cammina?
     Circa 3 km, a ritmo rilassato.
     ```

     Se per una lingua non scrivi nulla, il sito mostra quelle dell'inglese (per spagnolo e giapponese) o dell'italiano. Idee: cosa si visita dentro e fuori, quanto si cammina, accessibilità, cosa portare, cosa succede se piove, se si può prenotare per una persona sola.
   - L'**italiano** è obbligatorio. Se una traduzione manca, il sito mostra al suo posto l'inglese (per spagnolo e giapponese) oppure l'italiano: nell'elenco dei tour vedi un avviso con le lingue che mancano.
6. Tocca **Crea il tour**. Apri **Vedi sul sito** per controllare come appare.

### Modificare, nascondere, duplicare, eliminare

- **Modificare**: tocca il tour, cambia, **Salva le modifiche**. Cambiano subito il sito e le **nuove** prenotazioni; quelle già fatte non cambiano (prezzo, orario e regole restano quelli della prenotazione).
- **Nascondere / Mostrare**: pulsante nell'elenco dei tour. È il modo giusto di «mettere in pausa» un tour: lo storico e le statistiche restano.
- **Duplicare**: dal tour, **Duplica**.
- **Eliminare**: in fondo alla scheda del tour. **Non si può** se esistono prenotazioni o codici sconto che lo citano: in quel caso **nascondilo**.

> Se cambi **orari o giorni** di un tour, controlla in **Agenda** le prenotazioni dei giorni futuri: le prenotazioni già fatte restano dov'erano.

## 6. Prezzi, tariffe a ore, sconti e buoni regalo

### Il listino: tutti i prezzi in una pagina
**Sito › Listino** mostra tutti i tour a prezzo fisso in due tabelle, **Tour B2C** (prezzo al pubblico) e **Tour B2B** (tariffa agenzie), con un solo importo modificabile per tour. Cambia gli importi e tocca **Salva i prezzi**. Vale per le **nuove** prenotazioni.

### Tariffe a ore: guida, assistente, tour leader, meet & greet

Il servizio privato **non ha un prezzo fisso**: il cliente (o l'agenzia) sceglie **data, orario, ore e numero di persone** e il sito calcola il totale dalle tue tariffe. Le cifre stanno in **Sito › Tariffe a ore** e valgono per le **nuove** prenotazioni: ogni prenotazione conserva il suo conto, riga per riga.

**I quattro servizi**

| Servizio | Chi lo vede all'inizio | Scaglioni |
|---|---|---|
| **Guida privata** | pubblico e agenzie | 2 ore · mezza giornata (4 ore) · giornata intera (8 ore) |
| **Assistente in loco** | solo agenzie | 2 · 4 · 8 ore |
| **Tour leader** | solo agenzie | mezza giornata (4 ore) · giornata intera (8 ore) |
| **Meet & greet** | solo agenzie | fino a 1 ora |

Per ogni servizio scrivi, per il **Pubblico** e per le **Agenzie**, il prezzo di ogni scaglione e quanto costa **Ogni ora in più**: sono euro **per l'intero gruppo**. Se lasci vuota la colonna *Pubblico*, quel servizio non è offerto ai privati.

**Come si calcola.** Il prezzo di *N* ore è quello dello scaglione più grande che non supera *N*, più le ore in più × «Ogni ora in più», senza mai superare lo scaglione successivo. Si prenota a mezz'ore, fino a 8 ore (una giornata). Con le cifre iniziali: 5 ore di guida per un'agenzia = 300 € (4 ore) + 70 € = **370 €**; 3 ore al pubblico = 200 € + 90 € = **290 €**.

**Supplementi.** Si sommano al prezzo base e li calcola il sito dalla data e dall'orario scelti:
- **Festivo** (+20%) per domeniche e festività; **Superfestivo** (+50%) lo sostituisce a Natale, Capodanno e Pasqua. I giorni si elencano in *Quali giorni sono festivi* (giorno e mese, per esempio `25-04 01-05`; «pasqua» e «pasquetta» si calcolano da sole).
- **Notturno** (+30%) solo per le ore che cadono nella fascia (all'inizio dalle 20:00 alle 07:00), in proporzione. Per offrire orari serali o all'alba allarga gli orari in **Agenda › Disponibilità**.
- **Ore extra per le agenzie**: su un servizio a durata fissa l'agenzia può aggiungere ore extra, pagate alla tariffa «ora in più» e sempre sotto lo scaglione successivo: da 2 ore si può aggiungere **1** ora; da 4 ore **1, 2 o 3**; da 8 ore **nessuna**. Si sceglie nel preventivo e al pagamento (*Ore extra*); gli orari liberi e il totale seguono la durata scelta. I privati non le hanno.
- **Auricolari** (4 € a persona, solo servizio guida): **di partenza non si addebitano**. Il sito parte dall'idea che, per i gruppi grandi, se ne occupi **un'agenzia esterna che li noleggia** e che sia il tour operator ad arrangiarsi. Chi prenota con **più di 10 persone** (la soglia è *Auricolari necessari: da quante persone*, di partenza **11**) vede un **avviso** nella pagina *Prenota*, nel pagamento e nella tabella dei supplementi: gli auricolari **non sono compresi** e, se preferisce che li gestisca tu, **lo scrive nelle note** della prenotazione (a te arriva con le note). Se invece spunti **«Auricolari gestiti da me»** in *Tariffe a ore*, l'avviso sparisce e da quel numero di persone gli auricolari **si sommano da soli al totale** (non è una scelta del cliente). Solo adulti e bambini li usano: gli infanti non contano. Vale per tutti i servizi guidati; assistente, tour leader e meet & greet non hanno auricolari.

Le percentuali dei supplementi si calcolano sul prezzo base (già scontato, per un'agenzia con sconto) e si arrotondano all'euro. In fondo alla pagina, **Prova il calcolatore** apre quello che vedono i clienti.

**Le cifre iniziali** sono un punto di partenza, non una verità: guardano le tariffe di altre guide e associazioni di Venezia (singole guide intorno a 80–85 € l'ora; un'associazione 125 € l'ora, ora extra 150 €, festivi +20%, auricolari 4 € da 8 persone (qui, di partenza, non si addebitano: vedi sopra); un coordinatore: meet & greet 55 €, 4 ore 120 €, 8 ore 220 €, notturno +30%). Il listino per le agenzie sta un po' sotto le guide già avviate, quello al pubblico circa il 25% sopra.

| | Pubblico | Agenzie |
|---|---|---|
| **Guida**: 2 ore · 4 ore · 8 ore · ora extra | 200 · 380 · 700 · 90 € | 160 · 300 · 560 · 70 € |
| **Assistente**: 2 · 4 · 8 ore · ora extra | — | 80 · 110 · 200 · 32 € |
| **Tour leader**: 4 · 8 ore · ora extra | — | 140 · 250 · 36 € |
| **Meet & greet**: 1 ora · ora extra | — | 50 · 30 € |

**Il listino per le agenzie (PDF).** In cima a **Sito › Tariffe a ore** c'è la scheda **Listino per le agenzie (PDF)**, con un pulsante per lingua (italiano, inglese, spagnolo, giapponese). Il file è **una sola pagina**, con lo stile del sito, da **scaricare e allegare** alle email che mandi alle agenzie. **Email e telefono** (da Sito › Impostazioni) stanno in alto, nella fascia gialla, così si vedono subito. In tutti i PDF del sito la **chiocciola «@»** è disegnata con il font Noto Sans JP invece di Josefin Sans (alcuni lettori di PDF disegnano male quella di Josefin); il resto del testo non cambia. Contiene:
- le **tariffe partner standard della sola guida turistica** (2 ore, mezza giornata, giornata intera, ora in più): sono le cifre della colonna *Agenzie*, **senza sconti dedicati** a un singolo partner; assistente, tour leader e meet & greet **non compaiono**;
- una riga di note (tariffa per l'intero gruppo, fino a 25 persone; IVA e, se la usi, rivalsa INPS) e i **supplementi** (festivi con l'elenco dei giorni, superfestivi, notturno, auricolari);
- le **condizioni** (l’opzione è il primo punto): annullo (la politica predefinita per le agenzie, più la regola delle date lontane se è attiva), preavviso minimo di prenotazione, opzione della data (se attiva), pagamento (fattura a *N* giorni, bonifico anticipato e, come ultima frase, «In alternativa, carta di credito»);
- il riquadro **Prenota in autonomia** con il collegamento per **richiedere l'accesso partner** (`/<lingua>/b2b/register`, quindi serve che `BASE_URL` sia l'indirizzo pubblico del sito) e il tuo recapito.

L'impaginazione si adatta da sola: lo spazio fra i blocchi si distribuisce in modo che la pagina sia **piena e ariosa** in tutte le lingue (se i testi sono lunghi, come in giapponese, si stringe quanto basta per restare in una pagina). Il collegamento per richiedere l'accesso è un normale link del PDF: **il lettore decide dove aprirlo** (il formato PDF non permette di imporre una nuova scheda; con *Ctrl/Cmd + clic* si apre in una scheda a parte).

Il PDF **si rifà ogni volta** con le cifre e le impostazioni **salvate** in quel momento (tariffe, giorni festivi, politica di annullo, opzioni, fatture): se le cambi, salva e riscarica. Lo stesso scaricamento è raggiungibile dalla pagina *Scrivi* di un contatto del **Commerciale**, accanto al modello dell'email.

**Chi vede cosa**
- Il pubblico vede i **tour B2C**: per i servizi a ore, solo il servizio guida con la colonna *Pubblico*, nella pagina **guida privata** (voce *Guida a ore* del menu) con il calcolatore.
- Le tariffe **Agenzie** non sono mai pubbliche: la pagina *Per agenzie* non le mostra (la vedono tutti, anche i clienti privati). Le agenzie le vedono **solo nella loro area riservata, dopo l'approvazione**: sono la **prima cosa** che compare nella home dell'area (vedi la [sezione 14](#14-partner-agenzie-dmc-tour-operator)), e prenotano solo i **tour B2B**.
- Lo **sconto %** del partner (**Clienti › Partner**) si toglie dalle **tariffe Agenzie** (le tariffe a ore e i tour B2B) e il prezzo scontato si **arrotonda sempre al multiplo di 5 € successivo** (per eccesso), senza mai superare la tariffa senza sconto. Esempi con il 15%: guida 2 ore 160 € → 136 € → **140 €**; 4 ore 300 € → **255 €**; 8 ore 560 € → 476 € → **480 €**. Lo sconto non si applica ai privati. Il [listino dedicato](#prezzi-dedicati-a-un-partner) per singolo tour non riguarda i servizi a ore.

**La home è corta di proposito**: presentazione, le due schede (guida privata e tour di gruppo), le recensioni (se ci sono), il riquadro per le agenzie, **un articolo del blog alla volta** (gli altri si scorrono con le **frecce** sotto la fila, con due dita sul trackpad, con il dito sul telefono o con le frecce della tastiera; nessuna barra di scorrimento) e l'invito a prenotare. Le **domande frequenti** stanno in una pagina a parte (`/faq`, voce *Domande frequenti* nel piè di pagina) e i **buoni regalo** nella loro pagina *Regala*, sempre dal piè di pagina.

**Come lo vede il cliente.** Dalla home, le due schede *guida privata* e *Tour di gruppo* aprono **l'elenco dei tour** di quel tipo (solo i privati, oppure solo i condivisi). Il cliente sceglie un tour e nella sua pagina trova il calendario: indica le **persone** (e, nei tour a ore, le **ore**), sceglie il giorno e vede gli **orari liberi con il prezzo** (festivo e notturno già compresi). Per offrire più tour tematici basta creare più tour (per esempio «Venezia classica» e «Angoli nascosti», ciascuno a ore con la sua durata, oppure con la durata a scelta).

**Un tour su misura per i privati** (il cliente sceglie giorno, ora di inizio e quante ore; il prezzo si calcola da solo). Si fa con gli strumenti che hai: **Sito › Tour B2C › Nuovo tour B2C** (o *Duplica* la «Guida privata»), *Servizio privato*, **A ore**, servizio *Guida privata*, e spunta **Il cliente sceglie quante ore**. Poi:
- **Si paga a ore intere**: con questa spunta 2,5 ore costano come 3 (4,5 come 5); il servizio dura comunque 2,5 ore nel calendario. Senza la spunta le mezze ore sono proporzionali.
- **Festivi e notturno** scattano da soli dalla data e dall'orario (*Sito › Tariffe a ore*); non c'è nulla da impostare nel tour.
- **Scelta tematica**: nei testi di ogni lingua, *Scelta tematica del cliente*, una voce per riga (per esempio *Classici imperdibili (must-see)* e *Angoli nascosti (hidden gems)*; stesso numero e stesso ordine in ogni lingua). Spunta **Tra le scelte tematiche c'è anche «Altro»** per dare al cliente un campo di testo libero. Il cliente la sceglie al pagamento (è obbligatoria) e tu la leggi nell'email di avviso, nella scheda della prenotazione e sul voucher. La «Guida privata» iniziale ha già tutto questo.
- **Punto d'incontro scelto dal cliente**: spunta *Il cliente indica il punto d'incontro* (di base è già attiva nei tour il cui punto d'incontro dice «Concordato con te…»). Al pagamento il cliente scrive il nome del suo hotel o un altro punto; se lascia vuoto vale il punto standard, **Campo San Luca**. Lo vedi nell'email di avviso e nella scheda della prenotazione; il cliente lo trova nella pagina della prenotazione, nell'email, nel voucher e nel calendario.
- Il cliente indica la durata e l'orario di inizio (la fine si vede nel riepilogo: inizio + durata).

**Tariffe e tour sono la stessa cosa.** Ogni tour *A ore* prende il prezzo **dalla tabella**, sempre: se cambi la guida di 2 ore da 200 a 180 €, il tour di 2 ore (e il preventivo, e il prezzo che vede il cliente) passa a 180 € da solo. Per questo conviene creare i servizi privati come tour *A ore*: con **durata fissa** (per esempio 2 ore, o 3 per un itinerario) è un «pacchetto» a prezzo sempre allineato; con **«Il cliente sceglie quante ore»** è il calcolatore, con ore in più e supplementi. Il pannello ti fa vedere il prezzo di oggi accanto a ogni tour a ore (elenco e scheda) e, in **Sito › Tariffe a ore**, sotto ogni servizio, *quali tour lo usano*. Un servizio privato a **prezzo fisso** invece non segue la tabella: il pannello lo segnala (nell'elenco, nella scheda e in cima alle tariffe) perché è l'unico modo di avere due prezzi diversi per lo stesso servizio.

**I servizi sono «tour» a ore.** In **Sito › Tour B2C** o **Tour B2B**, nel campo *Prezzo* scegli *Prezzo fisso* oppure *A ore*; per quelli a ore indichi il servizio (guida, assistente…), se *Il cliente sceglie quante ore* (altrimenti la durata è fissa, come per un itinerario di tre ore) e *A chi è rivolto* (B2C: i privati con le tariffe *Pubblico*; B2B: le agenzie con le tariffe *Agenzie*). Un servizio a ore per i privati e uno per le agenzie sono due tour distinti: usa **Duplica come tour B2B**. Un itinerario a durata fissa usa le tariffe della guida per quella durata.

**Dopo la prenotazione.** Il calendario blocca la fascia (le ore più la pausa); email, voucher, fattura e scheda della prenotazione riportano ore e supplementi (per esempio «4 ore, festivo +20%, auricolari»). Per i servizi lunghi conviene una **politica di annullo** dedicata alle agenzie (**Clienti › Partner › Politica di annullo**): un blocco di otto ore è difficile da riempire all'ultimo minuto.

> **Quanto resta in tasca? (indicativo: lo confermi col commercialista).** Pensa ai prezzi *al netto* di imposte e contributi. Con la Partita IVA in **regime forfettario** da gennaio 2027:
> - **Imposta sostitutiva**: **5%** per i primi cinque anni di una nuova attività (se negli ultimi tre anni non hai avuto altre attività e i ricavi restano sotto gli 85.000 € l'anno), poi **15%**. L'età non dà altri vantaggi.
> - **Base di calcolo**: l'imposta si applica a una percentuale degli incassi (**coefficiente di redditività**). Per le guide è il **67%**, legato al vecchio codice ATECO 79.90.20; il nuovo codice è **79.90.01** e finché non esce la nuova tabella si usa il vecchio abbinamento (alcune guide online riportano il 78%: chiedi quale vale per te nel 2027). Le spese vere **non** si deducono.
> - **Contributi INPS (Gestione Separata)**: circa il **26%** del reddito imponibile (26,07% nel 2026). Se vuoi, in fattura puoi addebitare la **rivalsa del 4%** (Impostazioni › Fatturazione elettronica).
> - **Bollo** da 2 € sulle fatture sopra 77,47 €.
> - **Esempio**: su 100 € incassati restano circa **80 €** con l'imposta al 5% e circa **75 €** al 15% (con il 78%: circa 77 € e 71 €), prima delle spese che sostieni tu (auricolari, trasporti, assicurazione, telefono, quote). Quindi **85 € l'ora lordi sono circa 68 € netti** con il 5%.
> - Oltre gli 85.000 € l'anno si esce dal forfettario l'anno dopo (oltre 100.000 € subito). Se hai anche un lavoro dipendente c'è un limite sul reddito da lavoro dipendente: chiedi.

### Adulti, bambini e infanti
In ogni modulo che chiede le persone (la scheda del tour, il pagamento, la modifica di una prenotazione, la prenotazione che registri tu per un'agenzia) ci sono **tre contatori**: **Adulti** (da 13 anni), **Bambini** (da 4 a 12 anni) e **Infanti** (da 0 a 3 anni). Serve **almeno un adulto**.

- **Prezzo**: nei servizi **a persona** (i tour condivisi) gli adulti pagano il prezzo intero, i bambini il **50%** (arrotondato al centesimo) e gli infanti **niente**. Vale per i **privati** e per le **agenzie** (il 50% si calcola sulla tariffa che quell'agenzia paga: sconto o prezzo dedicato compresi). Il pagamento mostra il conto per età (*2 adulti 70 € · 1 bambino 17,50 € · 1 infante gratis*) e si aggiorna da solo quando cambiano i contatori. I **servizi a gruppo** (visite private) e **a ore** hanno un prezzo che non dipende dall'età: la composizione ti serve per organizzarti, e lo dice una nota sotto i contatori. Fa eccezione solo il supplemento **auricolari** dei servizi a ore: lo contano adulti e bambini, **gli infanti no** (la soglia delle 9 persone conta chi li usa davvero).
- **Posti**: **tutti occupano un posto** nel gruppo, infanti compresi: una partenza da 10 posti con 2 adulti, 2 bambini e 1 infante ne ha 5 occupati. Se vuoi che gli infanti non contino, dillo: è un cambiamento da fare nel codice (`server/party.js`).
- **Dove si vede**: l'email di conferma («4 partecipanti (2 adulti, 1 bambino, 1 infante)»), la pagina della prenotazione, il calendario, il **voucher**, il wallet, il preventivo, la **Scheda del giorno** (pagina, PDF ed email della sera prima), la riga della **fattura**, l'agenda, gli elenchi e le esportazioni **CSV** (due colonne in più: *Bambini* e *Infanti*; le statistiche contano le persone in tutto).
- **Le prenotazioni di prima** sono tutte di adulti (nessun conto cambia). Un vecchio collegamento con il solo numero di persone vale ancora, come adulti.
- **Modifiche**: se l'agenzia cambia la composizione da sola, il prezzo si ricalcola; **dopo il periodo gratuito** può solo aumentare e **il conto non può scendere** (quindi non può trasformare un adulto in bambino all'ultimo momento). Dal pannello decidi tu.
- **Dove non c'è**: la pagina **Nuova prenotazione** (calendario compreso) e la **lista d'attesa** chiedono solo il **numero di persone** (servono per i posti); la divisione tra adulti, bambini e infanti si fa nel pagamento, dove si vede il prezzo. Non c'è nelle richieste di **programma di più giorni** (hanno un prezzo scritto da te). Un servizio a ore scelto dalla pagina *Calcola il prezzo* conta gli auricolari su tutte le persone finché non si arriva al pagamento, dove i bambini piccoli (infanti) si tolgono dal conto.
- Le età (12 e 3) e la percentuale (50%) stanno nel file `server/party.js`; i testi dei contatori in **Sito › Testi** (chiavi `party.*`).

### Prezzi dedicati a un partner
**Clienti › Partner** › il partner › **Listino dedicato**: per ogni tour puoi scrivere il prezzo che **solo quel partner** paga. Lascia vuoto per applicare la tariffa del tour meno lo sconto percentuale del partner, se c'è. Qui compaiono solo i **tour B2B**; per i servizi a ore c'è **Tariffe a ore dedicate**, sotto (vedi [Listino dedicato](#listino-dedicato)). Puoi **copiare il listino da un altro partner** (copia anche le tariffe a ore).

**Quale prezzo vale per un partner?** In quest'ordine: 1) il **prezzo dedicato** per quel tour B2B (così com'è scritto); 2) altrimenti la **tariffa** del tour B2B meno lo **sconto %** del partner (se c'è), arrotondato al multiplo di 5 € successivo e mai oltre la tariffa. Nella colonna *Applicato* vedi sempre il prezzo che il partner vedrà.

### Codici sconto e buoni regalo
**Clienti › Sconti**:
- **Invita un amico** (si decide **per ogni tour condiviso**, nella scheda del tour: la spunta *Chi prenota può invitare un amico* e lo *Sconto per l'amico (%)*; vuoto = lo sconto generale di **Sito › Impostazioni › Invita un amico**): i clienti privati che hanno prenotato un **tour condiviso a posti** vedono, nella pagina della prenotazione (e in un invito nell'email di conferma), il riquadro *Invita un amico*, finché la partenza non è iniziata e c'è ancora posto. Ogni invito è un **codice sconto tutto suo** (tipo `AMICO-7K2XQ9`), valido **una sola volta**, solo per **quel tour e quel giorno**, e non vale per chi lo ha mandato. Se il cliente scrive l'email dell'amico, la spedisce il sito (nella lingua del tour, con il collegamento che porta dritto a quella partenza con il codice già inserito); altrimenti copia il collegamento o lo manda su WhatsApp. L'amico si unisce nella stessa lingua del gruppo. Lo sconto, il numero di inviti per prenotazione e l'interruttore sono in **Sito › Impostazioni › Invita un amico**; i codici sono automatici e in questo elenco compare solo il conteggio. **Contro gli abusi** (invitare sé stessi e poi annullare il posto a prezzo pieno): se chi ha invitato annulla dopo che un amico ha già prenotato col suo invito, dal suo rimborso si trattiene **lo sconto dell'amico** (se non ha ancora pagato, quella somma resta dovuta come penale). Lo vede prima di annullare. Gli inviti non ancora usati si spengono con l'annullo. Se vuoi essere gentile, dall'admin puoi annullare con *rimborso completo*.
- **Nuovo codice sconto**: percentuale o importo fisso, periodo di validità, tour a cui si applica, importo minimo, numero massimo di usi. Il cliente lo scrive al pagamento (*Hai un codice sconto o un buono regalo?*). Puoi anche mandare un link del tipo `…/book/checkout?…&promo=CODICE`.
- **Nuovo buono regalo**: per un buono venduto di persona o in omaggio. Quelli acquistati online compaiono da soli. Dalla scheda del buono: **PDF del buono**, **Reinvia** all'acquirente o al destinatario, **Rettifica il saldo**, **Cambia** la scadenza, **Annulla buono**, e l'elenco dei **Movimenti**.
- Durata dei buoni e importo minimo/massimo: **Sito › Impostazioni › Buoni regalo, programmi e recensioni**.

## 7. Pagine: Chi sono, privacy, condizioni, cookie

**Sito › Pagine** elenca le quattro pagine fisse. Tocca **Modifica**, scrivi per lingua (titolo, descrizione per Google, testo) e **Salva la pagina**.

- Nel testo puoi usare dei **segnaposto** tra doppie graffe, che il sito sostituisce con i tuoi dati: `{{name}}` (nome), `{{legalName}}`, `{{email}}`, `{{phone}}`, `{{vat}}` (Partita IVA), `{{address}}`, `{{license}}` (abilitazione), `{{giftMonths}}` (mesi di validità dei buoni), `{{payMethods}}`, `{{b2cHours}}` e `{{b2bHours}}` (ore di cancellazione gratuita). Così, se cambi un dato in **Impostazioni**, le pagine si aggiornano da sole.
- **Privacy, Condizioni e Cookie sono bozze**: fai rivedere il testo dal tuo commercialista o consulente prima del lancio (buoni regalo, acconti dei programmi, recensioni, conservazione delle fatture).
- **Chi sono**: sopra il testo compare il tuo **ritratto**, se lo scegli in **Sito › Immagini › Immagini del sito**.

## 8. Blog

**Sito › Blog** elenca gli articoli (con data, lingue e stato *pubblicato* / *bozza*).

### Scrivere un articolo
1. **Sito › Blog › Nuovo articolo**.
2. In alto: **Indirizzo web (slug)** (vuoto = lo ricava dal titolo), **Data di pubblicazione** (è quella che il sito mostra), **Pubblicato** (se lo togli diventa una **bozza**, invisibile sul sito) e, se vuoi, i **Tour collegati**, che compaiono in fondo all'articolo.
3. **Immagine di copertina**: una foto della libreria (o una nuova) oppure un'illustrazione. Compare nell'elenco, in cima all'articolo e come anteprima quando il link viene condiviso.
4. Per ogni lingua che vuoi offrire: **Titolo**, **Riassunto** (una o due frasi: elenco articoli e Google), **Etichette** (separate da virgola) e **Testo**.
5. Nel testo usa i pulsanti **Grassetto, Corsivo, Titolo, Elenco, Link, Foto** e **Anteprima** per vedere il risultato ([appendice](#22-appendice-formattare-un-testo)).
6. **Crea l'articolo**.

**Lingue.** Un articolo compare **solo nelle lingue in cui hai scritto il titolo**: se scrivi solo l'italiano, in inglese e spagnolo non si vede (e non è nemmeno nelle mappe del sito per quelle lingue).

**Foto dentro il testo.** Tocca **Foto** sopra il campo di testo, scegli una foto della libreria: nel testo compare una riga come `![Descrizione della foto](/media/…)`. **Sostituisci «Descrizione della foto»** con una frase che descriva l'immagine (serve a chi non la vede e a Google). Le foto nuove si caricano prima da **Sito › Immagini**.

**Modificare o togliere.** Tocca l'articolo, cambia e **Salva le modifiche**. Per toglierlo dal sito senza perderlo: togli la spunta da *Pubblicato*. **Elimina l'articolo** lo cancella per sempre.

## 9. Testi del sito

I testi dell'interfaccia — titolo e frasi della home, pulsanti, messaggi, domande frequenti, testi dei PDF, ecc. — si cambiano in **Sito › Testi**, **per ogni lingua**.

1. Trova il testo: cerca una parola (*Cerca*) oppure scegli la sezione (Home, Menu, Prenota, Domande frequenti…).
2. Cambia il testo nella lingua che vuoi (Italiano, English, Español, 日本語).
3. **Salva i testi di questa pagina**.

Regole:
- **Non toccare le parti tra graffe** (per esempio `{amount}` o `{date}`): sono dati che il sito inserisce da solo. Se le cancelli, il sito non salva e te lo dice.
- **Per tornare al testo originale**, svuota il campo e salva.
- I testi lunghi di **tour, articoli e pagine** non stanno qui: si modificano nelle loro sezioni.
- I testi delle **email automatiche** (conferme, promemoria, fatture) **non si cambiano dal pannello**: stanno nel codice; per modificarli serve un aggiornamento (vedi sezione 18).
- Una frase mancante in una lingua usa un'altra lingua al suo posto (spagnolo → inglese → italiano).

## 10. Immagini

**Sito › Immagini** è la libreria di tutte le foto del sito.

**Caricare.** Tocca **Carica una foto** e scegli una o più foto (dal rullino del telefono o dal computer). Il browser le **ridimensiona** (massimo 1600 pixel) e le **ottimizza** prima di inviarle, e i dati di posizione (GPS) **non vengono conservati**. Vanno bene le foto normali (JPEG, PNG, WebP); un file che pesa ancora più di 4 MB dopo il ridimensionamento viene rifiutato.

**Cercare immagini libere.** Sotto **Carica una foto** (e anche nella copertina di tour e articoli e nella scelta delle foto delle schede PDF) c'è **Cerca immagini libere**: scegli l'archivio — **Wikimedia Commons** (foto di tutto il mondo, quasi sempre con licenza che chiede di citare l'autore), **The Met** o **Art Institute of Chicago** (opere in pubblico dominio, senza obblighi) — scrivi cosa cerchi (su Wikimedia in inglese ne trovi di più), tocca **Cerca** e poi l'immagine che ti piace: va nella libreria **già con il suo credito** (titolo, autore, archivio, licenza e link alla pagina originale). Non serve nessuna chiave o registrazione.
- **Crediti automatici.** Il sito crea da solo la pagina **Crediti fotografici** (`/it/photo-credits`, e nelle altre lingue) con le foto che hanno un credito **e sono davvero in uso** (copertine, foto del sito, foto dentro articoli e pagine), e mette il link **Crediti foto** nel fondo del sito. Se nessuna foto con credito è in uso, né la pagina né il link ci sono. Nelle **schede PDF**, sotto la pagina compare una riga «Foto: …» per le foto la cui licenza chiede di citare l'autore.
- **Credito a mano.** Su ogni foto della libreria, **Credito** (o **Aggiungi un credito**) apre un modulo: scrivi autore, fonte e licenza, l'indirizzo della pagina originale se c'è, e spunta **La licenza chiede di citare l'autore** se serve (così compare anche nelle schede PDF). Va bene anche per foto prese altrove o fatte da un collega.
- **Da sapere.** Le foto di Wikimedia hanno licenze diverse (CC BY, CC BY-SA, pubblico dominio…): il credito che compare rispetta l'obbligo di citazione, ma controlla sulla pagina originale (link nel credito) se la foto ritrae persone riconoscibili o marchi. Se l'archivio non risponde, o dice di rallentare (Wikimedia a volte è molto occupato), riprova fra qualche minuto. La ricerca parte dal **tuo browser**, come se aprissi tu il sito dell'archivio: le parole cercate vanno solo all'archivio che scegli, e solo quando tocchi **Cerca**.

**Consigli per scegliere le foto**
- **Orizzontali** (paesaggio) per copertine e home; il sito le ritaglia a misura e sui telefoni mostra la parte centrale, quindi tieni il soggetto al centro.
- Per l'**anteprima sui social** (WhatsApp, Facebook…) meglio orizzontale, circa 1200×630.
- Foto tue o con diritti d'uso chiari.

**Dove si usano le foto**
- **Copertina di un tour o di un articolo**: nella scheda del tour o dell'articolo, *Immagine di copertina*.
- **Foto del sito**: in **Immagini › Immagini del sito** vedi i posti fissi — **Home**, le due schede della home **Home · scheda «Guida privata»** e **Home · scheda «Tour di gruppo»** (se le lasci vuote usano la foto del tour in evidenza della categoria, o del primo), **Chi sono** (il tuo ritratto), **Pagina agenzie**, **Buono regalo**, **Anteprima social** (la foto che compare quando qualcuno condivide un link del sito; se la lasci vuota si usa quella della home). Per sceglierla: nella libreria, sulla foto che vuoi, scegli dove usarla dal menu e tocca **Usa qui**. **Togli la foto** riporta l'illustrazione.
- **Dentro un articolo o una pagina**: pulsante **Foto** sopra il testo.

**Eliminare.** Una foto **in uso** (copertina, foto del sito) non si può eliminare: toglila prima da dove la usi. Le altre hanno il pulsante **Elimina**.

## 11. Disponibilità, chiusure e calendario

**Agenda › Disponibilità**:

- **Orari di lavoro abituali**: per ogni giorno, aperto/chiuso e fascia oraria. Fuori da queste fasce il sito non offre orari. **Salva orari**.
- **Giorni di chiusura e orari speciali**: è un calendario del mese. **Tocca un giorno per chiuderlo** (ferie, festivi) e toccalo di nuovo per **riaprirlo**; con le frecce cambi mese. I colori ti dicono se il giorno è chiuso, non lavorativo, con orario speciale o con impegni dal calendario collegato; il numero piccolo è quante prenotazioni ci sono. Sotto, **Orario speciale per un giorno**: scegli la data e la fascia e tocca **Imposta**; in **Prossime eccezioni** vedi l'elenco.
- **Impegni esterni**: da qui non si inseriscono più. Per bloccare delle ore (visita medica, un altro lavoro, un tour preso fuori dal sito) usa **Agenda › «Un tour preso fuori dal sito?»**: un solo punto, con titolo, dettagli, più giorni o tutto il giorno. Quelli già inseriti restano e li elimini dall'Agenda.
- **Calendari collegati (Google Calendar e simili)**: il sito legge il tuo calendario personale e **blocca da solo** gli orari degli eventi segnati «Occupato». Su Google Calendar: *Impostazioni → il tuo calendario → Integra calendario → «Indirizzo segreto in formato iCal»*; copialo, **Collega un calendario** → **Collega**. Il sito lo rilegge ogni 10 minuti e subito prima di confermare una prenotazione. **Sincronizza ora** forza la lettura; **Disattiva** lo mette in pausa; **Scollega** lo toglie. Se la lettura fallisce per più di un'ora, l'Agenda ti avvisa.

**Come il sito evita le sovrapposizioni.** Sei una sola guida: un servizio occupa la sua fascia **più una pausa** (30 minuti, regolabile in Impostazioni); i tour a persona con la stessa partenza si **sommano** fino alla capienza; i servizi privati e le giornate dei programmi **bloccano** la fascia. Mentre un cliente paga con carta lo slot resta **trattenuto 35 minuti**.

## 12. Prenotazioni, annulli e programmi di più giorni

### Prenotazioni
**Agenda › Prenotazioni**: schede *Prossime*, *Opzioni*, *Passate*, *Annullate*, *Tutte* e ricerca per nome, email o codice. Tocca una prenotazione per vedere tutto:

- **Prenotazione**: tour, data, orario, persone, prezzo, **metodo e stato del pagamento**, politica di annullo e, per i privati, il **Promemoria al cliente** (parte da solo la sera prima; non serve se la prenotazione è stata fatta meno di 24 ore prima) e la **richiesta di recensione** (il giorno dopo il tour). Per entrambi puoi **Invia ora** o **Non inviare**.
- **Apri come la vede il cliente**: la pagina privata del cliente (da lì si prova anche l'annullo).
- **Voucher PDF**, dati del **Cliente** (telefono, WhatsApp), **Note del cliente**, riferimento pratica e dati fattura.
- **Note interne**: solo per te. **Salva note**.
- **Segna come incassata**: per le prenotazioni a fattura o con pagamento sul posto, quando i soldi arrivano.
- **Modifica persone, data, ore o prezzo**: cambia la prenotazione come decidi tu, con anteprima, email al cliente e storico ([sotto](#modificare-una-prenotazione-persone-data-orario-ore-prezzo)).
- **Opzione** (solo per le agenzie): la scheda ha **Prolunga la scadenza** e **Rilascia la data**: vedi [Opzioni](#opzioni-tenere-una-data-senza-pagare).

### Modificare una prenotazione (persone, data, orario, ore, prezzo)
Un cliente chiama: «siamo in sei invece di quattro», «possiamo spostare al pomeriggio?». Nella scheda di una prenotazione confermata o di un'opzione tocca **Modifica persone, data, ore o prezzo**. Qui **decidi tu**: non valgono il preavviso minimo né i limiti delle modifiche che l'agenzia fa da sola (vedi [sotto](#cambiare-persone-data-o-ore-da-soli-e-chiedere-una-proroga)).

- **Cosa puoi cambiare**: **persone** (con la loro composizione: adulti, bambini, infanti, [sezione 6](#adulti-bambini-e-infanti)), **data**, **orario**, **durata** (servizi a ore) e **prezzo**. Cambia solo ciò che ti serve: il resto resta com'è.
- **Anteprima, poi applica**: **Anteprima** non scrive nulla e mostra prima e dopo (persone, data, orario, totale), la differenza e cosa succede ai soldi; se qualcosa non va dice perché. **Applica la modifica** la fa.
- **Il prezzo**: *Dal listino* lo ricalcola con le stesse tariffe di una prenotazione nuova quando cambiano persone, ore o orario (se non cambia nulla che conti, resta quello di adesso). Con *Prezzo concordato* scrivi tu l'importo: da quel momento **non si ricalcola più da solo** (anche cambiando le persone) finché non scegli di nuovo *Dal listino*. Le righe del preventivo di un servizio a ore (ore, festivo, notturno) restano. Con un **codice sconto** il prezzo non si ricalcola da solo: scrivi tu il nuovo importo.
- **La disponibilità**: se sposti o aggiungi persone, il sito controlla che ci sia posto (senza contare il gruppo stesso). Spuntando **Non controllare la disponibilità** salti il controllo, per quando hai già deciso tu (come per le prenotazioni registrate a mano).
- **Le scadenze di annullo**: spostando la data **ripartono dalla nuova data** (le stesse condizioni, contate dal nuovo giorno), così un cliente che sposti tu non perde la cancellazione gratuita. Con **mantieni le scadenze di annullo di prima** restano quelle di prima. In un'**opzione** la scadenza non si allunga mai spostando la data (per allungarla c'è *Prolunga*); in un pacchetto in opzione scadono tutti i servizi insieme.
- **I soldi**: a **fattura** o **sul posto** (non ancora incassata) si aggiorna l'importo e basta. **Pagata con carta**: se costa **meno** la differenza **torna in automatico sulla carta**; se costerebbe **di più** non si può (la differenza non si incassa da qui: lascia il prezzo o abbassalo, e incassa il resto a parte). Se il rimborso sulla carta non parte, la modifica resta e compare **Rimborso da fare** in *Da fare* e nella scheda: rimborsa da Stripe e premi *Fatto, l'ho rimborsato*. **Già incassata** in altro modo, o pagata con **buoni regalo**: il prezzo non si cambia (data e orario sì).
- **Cosa non si può cambiare**: una prenotazione **già in una fattura** (anche solo in bozza: prima elimina la bozza, oppure emetti una nota di credito), annullata, scaduta o in attesa di pagamento. A **servizio iniziato** puoi ancora **correggere persone, ore e prezzo** (per fatturare il vero), non la data.
- **L'email**: con la spunta **Avvisa il cliente / l'agenzia** (accesa di base) parte un'email con i dati nuovi, il **voucher** e il **calendario** aggiornati, il tuo messaggio facoltativo e, se c'è, la riga sul rimborso. Il calendario in abbonamento dell'agenzia e la sua area si aggiornano da soli; se la data torna libera, la lista d'attesa fa il suo lavoro.
- **Lo storico**: in fondo alla scheda, *Storico modifiche* elenca ogni cambiamento (dalla guida o dall'agenzia) con ora, ciò che è cambiato e il tuo messaggio.

### Annullare una prenotazione
Nella scheda: **Annulla prenotazione**. Scegli **Rimborso e penale**:
1. *Secondo la politica* (preselezionato): il sito calcola da solo rimborso e penale in base alla politica della prenotazione e a quanto manca all'inizio;
2. *Rimborsa tutto* (nessuna penale);
3. *Nessun rimborso* (si trattiene tutto) / *Penale totale*.

Aggiungi un motivo (facoltativo) e **Annulla e avvisa il cliente**: il cliente riceve un'email. I pagamenti con carta vengono **rimborsati in automatico** sulla carta; per chi paga a fattura, la **penale** finisce in **Conti › Fatture › Da fatturare**. I buoni regalo usati tornano disponibili solo con rimborso totale.

Il **cliente privato** può annullare da solo con il link nell'email **finché c'è un rimborso**; oltre il termine il sito non glielo offre.

### Feedback dei clienti e commenti sul sito
Il giorno dopo il tour i clienti privati ricevono **una sola email**: i link per recensire su Google e Tripadvisor (uguali per tutti, mai solo per chi è soddisfatto) e un link per lasciare **un voto e un commento privati**. Quelli privati li leggi in **Clienti › Feedback** (con voto medio, numero di feedback e richieste inviate).

**Mostrare un commento sul sito.** Un cliente può spuntare «Puoi citare le mie parole sul sito, con il mio nome di battesimo (senza cognome)». Solo per quei commenti, in **Clienti › Feedback**, trovi il pulsante **Mostra sul sito** (e **Togli**). Il commento compare **così com'è scritto**, con il solo nome di battesimo, il tour e il mese:
- in **home**, nella sezione *Cosa dicono i clienti*, una fila che scorre (gli ultimi **otto** scelti: avanza da sola, si ferma al passaggio del mouse, al tocco e con il pulsante di pausa);
- nella **pagina del tour** a cui si riferisce (*Dicono di questo tour*).

Se non scegli nulla, la sezione non compare. Se hai almeno **5 feedback**, sotto i commenti compare anche la **media di tutti i voti** ricevuti (non solo di quelli mostrati): è una scelta di correttezza, tienila così. Non scegliere solo i commenti da cinque stelle: sono commenti veri di clienti veri, anche quelli sinceri e misurati. Se vuoi rimandare alle recensioni pubbliche, metti l'indirizzo del tuo profilo Google o Tripadvisor in **Sito › Impostazioni › Buoni regalo, programmi e recensioni › Pagina con tutte le recensioni**: compare come *Leggi tutte le recensioni*. **Tradotti nella lingua di chi guarda.** Se hai attivato la traduzione automatica ([sezione 18](#18-online-aggiornamenti-e-cosa-non-si-cambia-dal-pannello)), chi guarda il sito in inglese, spagnolo, giapponese o italiano legge ogni commento **nella sua lingua**, con la dicitura *Tradotto automaticamente* e il pulsante **Vedi originale**, che mostra il testo come l'ha scritto il cliente. La traduzione parte da sola, una volta per commento, **solo per i commenti che hai scelto di mostrare** (il feedback privato non esce mai dal sito); se il cliente cambia il commento, si rifà. In **Clienti › Feedback** una riga ti dice se la traduzione è attiva e l'eventuale ultimo errore. Senza chiave il sito mostra i commenti com'erano.

In Europa chi mostra recensioni deve poter dire che vengono da clienti reali: il sito lo dichiara (*commenti di clienti che hanno fatto il tour, pubblicati con il loro permesso*); per il resto chiedi al tuo consulente.

### Programmi di più giorni
**Agenda › Preventivi**: i preventivi per le agenzie (schede *Da gestire*, *Accettati*, *Archivio*) e, nella scheda *Richieste di programma*, le richieste di clienti e partner per soggiorni lunghi.
**Un preventivo da mandare per email** (un'agenzia ti scrive e vuole un prezzo con il dettaglio): in **Agenda › Preventivi** premi **Prepara un preventivo (PDF)**. Scegli l'**azienda cliente** (se è un partner registrato usa le sue tariffe e il suo sconto) oppure scrivi a chi è intestato, poi aggiungi una riga per **ogni servizio**: data, orario di inizio (serve solo per il supplemento notturno), servizio (guida, assistente, tour leader, meet & greet), **lingua del servizio** (di partenza *come il PDF*: compare nel PDF, nella proposta e diventa la lingua del tour della prenotazione), ore e una descrizione che compare nel PDF. Il sito calcola il prezzo dal **listino agenzie** (festivi, notturno e auricolari compresi); se scrivi un **prezzo concordato** vale quello. Ci sono anche **altre voci** libere (descrizione e importo) e le **note**, di partenza: *Il preventivo non ha valore vincolante ed è valido per i servizi indicati fino a {data}*. Mentre scrivi (data, ore, servizio, persone, prezzo concordato) **sotto ogni riga compare il prezzo**, voce per voce (tariffa, supplemento festivo, notturno, auricolari), e in fondo il **totale**, che si aggiorna da solo. Ogni **sovrapprezzo** ha una casella **da spuntare per abbuonarlo** (per esempio il festivo in un programma di più giorni): resta scritto nel PDF come *abbuonato* e non entra nel totale; **Abbuona tutti i sovrapprezzi** (festivo e notturno) lo fa per tutte le righe insieme. Ogni riga ha **Rimuovi questo servizio** (la riga sparisce e il totale si aggiorna; con **Aggiungi un servizio** la riaggiungi). **Rivedi preventivo** mostra il **riepilogo** dei servizi (con prezzi, note, avvisi di ore occupate e l'elenco di cosa succede dopo) senza cambiare nulla; da lì **Crea preventivo** scarica il PDF (se cambi qualcosa dopo il riepilogo, va rivisto) e dà il preventivo con il **dettaglio dei costi** per servizio (tariffa, supplemento festivo, notturno), il totale, la validità, la nota sull'IVA (regime forfettario) e la riga *Servizi svolti da…*: lo allegheresti alla tua risposta. Il PDF è in italiano, inglese, spagnolo o giapponese. **Non invia nulla** e non conserva il preventivo, salvo le due caselle in fondo (valgono solo quando premi *Crea preventivo*, non con *Rivedi preventivo*; rifacendo il preventivo si aggiornano senza doppioni, togliendo la spunta spariscono): **Mostra il preventivo all'agenzia come proposta** (serve l'azienda cliente scelta tra i partner e la data *Valido fino al*) lo mostra all'agenzia nella sua area come **preventivo** (con il suo numero *PV-…*, tra le *cose da fare*), con il dettaglio dei costi di ogni servizio, il PDF e i pulsanti per **accettarlo o rifiutarlo**. Non è un programma: lo trovi in **Agenda › Preventivi** (le richieste di soggiorni dal sito stanno nella scheda *Richieste di programma*), con il suo stato (*Solo PDF*, *Inviato · in attesa*, *Scaduto*, *Rifiutato dall'agenzia*, *Accettato*) e il collegamento alla pagina che vede l'agenzia. Non parte nessuna email senza la casella *Avvisa l'agenzia*. Se l'agenzia ha già risposto, rifare il preventivo non la cambia. **Blocca queste ore nelle mie disponibilità** toglie dalle disponibilità le ore di ogni servizio (dall'**orario di inizio per la durata**; se non scrivi l'orario, **tutto il giorno**) **fino alla data di validità**: dopo quella data le ore si liberano da sole. Sono sempre impegni privati in Agenda (*Preventivo · nome*), con scadenza. Se in quegli orari hai già prenotazioni il pannello te lo dice. Mentre scrivi, sotto ogni riga compare un **avviso ⚠ se quelle ore sono già occupate nella tua agenda** (prenotazioni, impegni, altri programmi, calendari collegati; senza orario di inizio si controlla tutto il giorno): non blocca nulla, serve a non promettere ore che non hai; i blocchi e la proposta dello stesso preventivo non contano. Il **riferimento pratica** che scrivi è il titolo del PDF (grande, in nero), con *Servizi a Venezia* sotto in oro. Il calendario di ogni nuovo servizio si apre nel mese del servizio precedente. Ogni preventivo creato si conserva: lo riapri da **Agenda › Preventivi** (in tre schede: *Da gestire* = inviati in attesa o solo PDF ancora validi, *Accettati*, *Archivio* = rifiutati, scaduti o ritirati; riepilogo, PDF) e lì la casella **Mostra in agenda (blocca le ore)** si accende e si spegne quando vuoi, **solo per la tua agenda**: non rifà il preventivo e non scrive all'agenzia. Le ore bloccate le vedi in Agenda come *Preventivo · nome* e si liberano da sole alla data di validità; se l'agenzia accetta il preventivo le ore diventano prenotazioni e il blocco sparisce; se lo rifiuta, le ore tornano libere. **Avvisa l'agenzia per email** (casella accanto alla proposta): le arriva il preventivo (con il PDF allegato) e il link per accettarlo o rifiutarlo, una volta sola anche se rifai il preventivo; se l'hai avvisata, **due giorni prima della scadenza** le arriva anche un **promemoria** (una volta sola; lo stesso vale per ogni proposta di programma di un'agenzia). Ogni preventivo ha un **numero automatico** (*PV-…*, scritto nel PDF); il *riferimento pratica* invece lo scrive l'agenzia. **Se l'agenzia accetta online** (pulsante *Accetta il preventivo* nella sua area, o dal link dell'email): le prenotazioni nascono da sole, esattamente come qui sotto (più servizi = un pacchetto *PT-…*, uno solo = una prenotazione; confermate, da fatturare, con le condizioni di annullo di sempre). All'agenzia arriva l'email di conferma (una sola per il pacchetto) e vede la pagina del preventivo *accettato* con il collegamento al pacchetto; a te arriva un'email *Preventivo accettato* con il numero *PV-…*; le ore bloccate si tolgono (ora sono prenotazioni) e in *Preventivi creati* il preventivo risulta *Accettato* con il codice. Se un servizio non ha l'orario di inizio (o manca il servizio a ore attivo) l'agenzia **non può accettare online**: il pannello te lo dice già quando crei il preventivo, e se ci prova ricevi comunque un'email. **Se accetta al telefono o per email**: in fondo al preventivatore premi **Segna come accettato → crea le prenotazioni**, oppure, da un preventivo già creato, lo stesso pulsante nella sua pagina in **Agenda › Preventivi**. Con **più servizi** nasce un **pacchetto** dell'agenzia (un solo codice *PT-…*, fatturato tutto insieme); con **un servizio solo**, una prenotazione. Ogni servizio è **confermato e da fatturare**, con il prezzo del preventivo e le **condizioni di annullo di sempre**: la trova nella sua area, in *Prenotazioni*, e la vedi nell'agenda. Servono l'azienda cliente e l'**orario di inizio** di ogni riga; le *altre voci* si sommano alla prima prenotazione e restano scritte nelle note. Puoi mandarle la conferma per email (casella; con un pacchetto è una sola email con tutti i servizi). Il blocco delle ore e la proposta, se c'erano, si tolgono; segnarlo due volte non crea doppioni. Le **note** di partenza del PDF dicono che il preventivo *non ha valore vincolante ed è valido per i servizi indicati fino a* la data di *Valido fino al* (nel testo, *{data}* diventa quella data). Per un cliente che accetta, registra poi le prenotazioni (**Agenda › Registra una prenotazione di un'agenzia**) o un programma.
**Una richiesta arrivata fuori dal sito** (telefono, email): il modulo **Nuovo programma** è nascosto, perché per le agenzie si usa il [preventivo](#programmi-di-più-giorni) (*Prepara un preventivo*); per riaverlo basta togliere l'attributo `hidden` dal modulo in `server/views/admin-programs.js`, oppure chiedere di rimetterlo in vista. In cima puoi **cercare e scegliere l'azienda cliente** (un'agenzia registrata come partner): il programma diventa suo, lo vede nella sua area, vale la sua tariffa e la fattura va a lei; nome, email e lingua del referente si riempiono da soli (puoi cambiarli) e, se lasci vuoto il telefono, si usa il suo. Se l'azienda non è registrata lasci la scelta vuota e scrivi tu i dati.
1. Apri la richiesta e tocca **Crea e prepara la proposta**.
2. Compila **Titolo del programma**, **Valida fino al**, **Presentazione** (la vede il cliente), le **giornate** (**+ Aggiungi una giornata**: data, orari, titolo, descrizione, prezzo), il **Totale concordato** (vuoto = somma delle righe), l'**Acconto (%)** (0 = nessun acconto) e il testo con cosa è incluso, condizioni e cancellazione. Con la spunta *Tieni occupate le date in calendario* le giornate bloccano il calendario finché la proposta è valida; il sito segnala le **sovrapposizioni** con altri impegni.
3. **Salva bozza** per tornarci dopo, oppure **Salva e invia al cliente**: il cliente riceve un'email con il link alla proposta e un **PDF**. (**Apri come la vede il cliente** e **PDF della proposta** per un controllo.)
4. Il cliente **accetta online** e paga l'acconto, oppure tu registri l'accettazione (**Il cliente ha accettato**, per telefono o email). Puoi anche **Annullare il programma**, **Segnare come rifiutata**, **Archiviare**, **Riaprire come bozza**.

## 13. Fatture

**Conti › Fatture** (la parte fiscale va concordata con il commercialista).

**Prima di cominciare** compila i dati fiscali in **Sito › Impostazioni › Fatturazione elettronica** (e la Partita IVA in *Attività e contatti*). Finché mancano dati, la pagina te lo dice e **non si può emettere**. Imposta anche la **Prima data fatturabile** (per esempio il giorno di apertura della Partita IVA): senza, ogni prenotazione passata finisce in *Da fatturare*.

**Il giro, da fare ogni settimana**
1. **Da fatturare**: elenco di servizi pagati o svolti, buoni regalo venduti, programmi conclusi e penali, raggruppati per cliente. La data *entro il* è il termine consigliato (**12 giorni**); in rosso quelle scadute.
   Ci sono **solo le voci di chi la fattura la vuole**: le agenzie (hanno sempre una Partita IVA) e i privati che l'hanno **chiesta** nel pagamento. Un cliente privato che prenota senza chiederla **non compare**: non puoi sapere il codice fiscale di ognuno. Se uno poi te la chiede, la sua prenotazione è nel riquadro **Privati senza richiesta di fattura** (chiuso di base) sotto l'elenco: la spunti e la prepari come le altre, compilando tu i dati dell'intestatario.
2. Spunta le voci di uno stesso cliente → **Prepara la fattura con le voci scelte**. Per un'agenzia **intestatario, indirizzo, CAP, città, provincia, codice fiscale e SDI o PEC arrivano già compilati** dai [dati di fatturazione](#dati-di-fatturazione-delle-agenzie) che ha dato registrandosi; se li correggi qui prima di emettere, la correzione resta anche nella sua scheda.
3. **Bozze**: controlla intestatario (nome, codice fiscale o Partita IVA, indirizzo, codice destinatario o PEC), righe, importi e data. **Salva bozza** per tornarci, oppure **Emetti la fattura**: il sito assegna il **numero progressivo dell'anno** (`1/2027`, `2/2027`…, senza buchi) e genera il file **XML FatturaPA** più una **copia PDF** per il cliente. Una bozza si può **eliminare** (le voci tornano da fatturare).
4. **Invio a SdI**: o scarichi l'XML e lo carichi su **Fatture e Corrispettivi** (Agenzia delle Entrate, gratuito), oppure — se hai impostato la PEC sul server — **Invia a SdI via PEC**. Gli esiti (consegnata, scartata…) arrivano alla tua casella: **registrali a mano** nella scheda della fattura. Entro **12 giorni** dall'operazione.
5. **Emesse**: elenco per anno, con il pulsante **Registro CSV** per il commercialista.

**Errori.** Una fattura **emessa non si modifica**: se sbagli si emette una **nota di credito**. Una fattura **scartata** da SdI si corregge (**Correggi e riemetti**) e si riemette con lo stesso numero. Per fatture fuori dal sito (un servizio reso di persona) usa **Nuova fattura a mano**.

**Limiti da sapere.** Il sito non legge in automatico le ricevute di SdI, non fa la conservazione sostitutiva (la offre l'Agenzia delle Entrate o il tuo intermediario) e non è stato provato con un account reale di SdI: l'XML è controllato contro lo schema ufficiale, i controlli di merito li fa SdI. Il trattamento dei **clienti privati e stranieri**, dei **buoni regalo** (monouso o multiuso) e delle **penali di annullo** va deciso con il commercialista.

### Incassi dalla banca: l'estratto conto in CSV
Invece di segnare i bonifici uno a uno, **Conti › Fatture › Incassi dalla banca** legge l'estratto conto e ti propone quali fatture risultano pagate. Il sito **non è collegato alla banca**: tu scarichi il file, quando vuoi, e lo carichi qui.

1. Dal sito o dall'app della tua banca scarica i **movimenti in CSV** (bastano quelli dall'ultima volta). Si riconoscono i formati più comuni: separatore `;`, `,` o tabulazione; colonne *Data / Importo / Descrizione* (anche più colonne di testo, come *Operazione* e *Dettagli*) oppure *Dare / Avere*; importi all'italiana (`1.234,56`) o all'inglese (`1,234.56`); file con le lettere accentate di Windows. Funziona anche con l'**«Export completo (CSV)» di Qonto** (colonne in inglese: *Total amount (incl. VAT)*, *Reference*, *Counterparty name*…): i movimenti con *Status* in corso, rifiutati o annullati vengono ignorati. Se non riconosce le colonne te lo dice, e puoi incollare il testo a mano.
2. **Scegli il file** (si legge nel tuo browser) oppure **incolla il contenuto**, poi **Controlla i bonifici**. Il file **non viene conservato** e **nulla cambia finché non confermi**.
3. Il sito guarda solo gli **accrediti** (le uscite sono ignorate), cerca nella descrizione il **numero di una fattura** («Fattura 12/2027», la causale che l'agenzia trova nella pagina di pagamento e sul PDF) e confronta l'importo con ciò che **resta da pagare**. I bonifici sono raggruppati in ordine di sicurezza:
   - **Da segnare come incassate** (già spuntate): numero e importo coincidono, anche quando **un solo bonifico paga più fatture** (la somma torna).
   - **Probabili**: manca il numero, ma l'importo coincide con **una sola** fattura e nel testo c'è il nome dell'agenzia. Spunti tu.
   - **Da controllare**: il numero c'è ma l'importo è diverso (un acconto, una differenza, commissioni): segnala incassata solo se è saldata davvero.
   - **Solo l'importo**: nessun numero né nome, coincide soltanto la cifra: guarda chi ha pagato prima di spuntare.
   - **Più fatture con lo stesso importo**: scegli, con il pulsante, a quale appartiene il bonifico.
   - **Già incassate**: la fattura citata è già a posto, non serve fare nulla. In fondo, chiusi, gli **accrediti senza fattura** (incassi con carta di Stripe, rimborsi, altro).
4. Controlla le spunte, lascia o togli **Avvisa le agenzie che il pagamento è arrivato** (è la stessa ricevuta per email di quando segni un incasso a mano) e tocca **Segna come incassate le fatture selezionate**. Ogni fattura risulta *Incassata* con bonifico **alla data in cui il denaro è arrivato** (mai nel futuro), le sue prenotazioni risultano pagate e l'estratto conto dell'agenzia lo vede. Una fattura già incassata, stornata o non trovata viene saltata, e il messaggio finale ti dice quante. Se ti sei sbagliato: **Annulla l'incasso registrato** nella scheda della fattura.

Il sito non spunta mai da solo un caso dubbio, e una stessa fattura non si incassa due volte, nemmeno ricaricando lo stesso estratto. Il file può avere al massimo circa **due milioni di caratteri**, più che sufficienti per un anno di movimenti.

## 14. Partner (agenzie, DMC, tour operator)

**Clienti › Partner** elenca le aziende registrate (*Tutti* · *Da approvare* · *Approvati*); la scheda *Inviti* è per le agenzie che inviti tu. Le agenzie si registrano da `…/b2b` → *Richiedi accesso partner*, oppure da un [tuo invito](#invitare-unagenzia).

### Dati di fatturazione delle agenzie
Chi chiede l'accesso (dal modulo o da un tuo invito) deve scrivere **tutto ciò che serve per fatturargli**: ragione sociale, Partita IVA, **paese**, **indirizzo**, **CAP**, **città** e, per le aziende italiane, **provincia**, **codice fiscale** (può essere uguale alla Partita IVA) e **codice SDI oppure PEC**; il **telefono** va scritto con il prefisso del paese. Così in fattura è tutto già precompilato e non devi chiedere nulla all'agenzia.

- **Il paese** si sceglie da un **elenco in ordine alfabetico** (nella lingua della pagina) con **ricerca**: basta scrivere un pezzo del nome, in qualsiasi lingua, o la sigla. Per i paesi fuori dall'Italia codice fiscale, provincia e SDI non servono e non compaiono.
- **Le agenzie già registrate** senza questi dati vedono un avviso nella *Panoramica* (*Mancano dei dati di fatturazione…*) e in **La tua agenzia** una pagina **Dati di fatturazione** dove li completano (**solo il titolare**; ragione sociale e Partita IVA non si cambiano da lì: se sono cambiate ti scrivono). In **Agenda › Da fare** una riga ti dice quante agenzie hanno dati incompleti.
- **Da te**: nella scheda del partner (**Clienti › Partner**) c'è la sezione **Dati di fatturazione** con gli stessi campi, per completarli o correggerli tu.

### Approvare un partner
1. Apri la richiesta: vedi dati aziendali (Partita IVA, indirizzo, SDI/PEC), referente e messaggio, e sotto la Partita IVA l'**esito del controllo** ([sotto](#controllo-della-partita-iva-vies)).
2. In **Stato e pagamento** scegli **Stato**: *Approvato*, *Rifiutato* o *Sospeso*; imposta lo **Sconto su tutto il listino (%)** (vale per i tour senza prezzo dedicato) e se **può pagare a fattura** e **con bonifico alla conferma** (con i suoi giorni di attesa); aggiungi **Note interne**. **Salva**.
3. Il partner riceve un'email e può entrare nella sua area (vedi sotto). Se scegli **Sconto %**, lo sconto si toglie dalle **tariffe agenzie** (tour B2B e tariffe a ore) e il prezzo scontato si **arrotonda sempre al multiplo di 5 € successivo** (mai oltre la tariffa).

### Controllo della Partita IVA (VIES)
Quando un'agenzia si registra, il sito controlla la sua Partita IVA e ti scrive l'esito nell'email *Nuova richiesta partner* (riga **P.IVA**):

- **Subito, nel modulo.** Il numero si può scrivere come capita (`IT 012.345.678-97`, con o senza il prefisso del paese) e il sito lo salva in forma ordinata (`IT01234567897`; nelle fatture elettroniche il prefisso viene tolto dal numero, perché nel file sta in un campo a parte). Una Partita IVA **italiana** con la **cifra di controllo sbagliata** (o fatta di soli zeri) **non passa**: l'agenzia vede un messaggio e corregge, perché la fattura elettronica non la accetterebbe. Per gli **altri paesi** il formato non blocca nessuno (le regole cambiano da paese a paese e non vuoi perdere un'agenzia vera per un trattino): lo vedi tu, nell'email e nella scheda.
- **Entro un minuto, su VIES.** Il sito interroga **VIES**, il servizio gratuito della Commissione europea che dice se il numero è **attivo** e, per molti paesi (l'Italia sì), anche **a quale società e indirizzo** appartiene. L'esito sta nella scheda del partner, alla riga **Verifica P.IVA**:
  - *Valida su VIES*, con il nome che c'è nel registro e un avviso se **sembra diverso** da quello che l'agenzia ha scritto (oppure *corrisponde*);
  - *Non risulta valida su VIES*;
  - *Formato non valido* (il numero non ha la forma di una Partita IVA del suo paese);
  - *Fuori dall'UE*: VIES non copre quei paesi (Svizzera, Regno Unito, Stati Uniti…), serve un controllo a mano;
  - *Non verificata*: il servizio, o quello del paese dell'agenzia, non ha risposto (capita, soprattutto la sera). Il sito **riprova da solo dopo un'ora**; se non vuoi aspettare tocca **Verifica ora**.
- **Dove lo vedi.** Nell'elenco, accanto al nome, una piccola etichetta (*P.IVA ✓*, *P.IVA non valida*, *P.IVA: formato*); in **Agenda › Da fare**, la riga dei partner da approvare dice quanti hanno una Partita IVA da controllare.
- **Approvazione automatica.** Se la Partita IVA risulta **valida su VIES** e il **nome coincide** con quello del registro (o il registro non lo dà), l'agenzia **entra da sola**, entro un minuto dal controllo: vede le tariffe base e prenota **pagando con la carta**. **Pagamento a fattura e sconto restano spenti**: li accendi tu dalla sua scheda (*Clienti › Partner*). Ricevi l'email *Agenzia approvata in automatico*. Restano da approvare a mano le agenzie **fuori dall'UE**, con la Partita IVA **non valida o non verificata**, con un **nome diverso** da quello del registro, e quelle **già approvate una volta e rimesse in attesa** da te. Si accende e si spegne in **Sito › Impostazioni › Nuove agenzie** (*Approva da sola le agenzie con partita IVA verificata*; di partenza è **accesa**): spenta, ogni nuova agenzia aspetta te. L'email di verifica dell'agenzia non viene controllata: se vuoi essere prudente, spegnila.
- **Approva con un clic.** Ogni email *Nuova richiesta partner* ha la riga **Approva con un clic**: il collegamento (firmato, vale 30 giorni, solo per quell'agenzia) apre una pagina con i suoi dati e l'esito su VIES, la spunta **Consenti il pagamento a fattura e bonifico** (di partenza spenta) e lo **sconto** (di partenza 0); il pulsante **Approva l'agenzia** approva (solo il clic sul pulsante: aprire il collegamento, o l'anteprima dell'email, non approva nulla) e scrive all'agenzia. Se l'agenzia è già stata approvata o rifiutata la pagina lo dice e non cambia niente.
- **Chi aspetta vede le tariffe.** Un'agenzia in attesa, entrando, vede lo stato della richiesta e **le tariffe base**, solo da guardare (*Le tariffe per le agenzie*: servizi a ore, supplementi e tour a prezzo fisso): prenotare si può dopo l'approvazione, e solo allora vede le condizioni riservate a lei.
- **È un aiuto, non un blocco** (se non la accendi). L'esito non approva né rifiuta nessuno. Una Partita IVA «non valida» può essere un errore di battitura o un'azienda aperta da pochi giorni (VIES si aggiorna con un po' di ritardo): scrivi all'agenzia prima di decidere.

> Il collegamento con VIES segue la documentazione pubblica del servizio ed è stato provato con risposte simulate, **non con il servizio vero**: fai la prova indicata nella [lista di controllo](#20-da-fare-prima-del-lancio-e-a-gennaio) con una Partita IVA reale.

### Invitare un'agenzia
Per portare in squadra un'agenzia che conosci (un contatto di una fiera, un'agenzia con cui lavori già): **Clienti › Partner › Inviti**.

1. Scrivi l'**email** dell'agenzia e scegli la **lingua** dell'invito (italiano, inglese, spagnolo o giapponese). Facoltativi: il **nome dell'agenzia** e del **referente** (compaiono già scritti nel modulo e nel saluto dell'email) e un **messaggio** per lei. Tocca **Invia l'invito**.
2. L'agenzia riceve un'email con un **collegamento personale**. Aprendolo trova il modulo di registrazione con l'indirizzo già fissato; appena lo compila **l'account è già approvato** e lei entra subito nella sua area, senza aspettare te. Di base ha la tariffa standard e può pagare a fattura: per sconto, prezzi o annullo dedicati apri la sua scheda, come per ogni partner. A te arriva un'email con i suoi dati e l'esito del controllo della Partita IVA.
3. Il collegamento vale **14 giorni** e **una volta sola**. L'elenco sotto il modulo dice per ogni invito se è **In attesa**, **Registrata** (con il collegamento alla scheda), **Scaduto** o **Annullato**.

Quando serve:
- **Copia link** (sugli inviti *In attesa*): copia **lo stesso collegamento già mandato**, per rimandarlo da un'altra casella (la tua posta personale, WhatsApp…). Non cambia nulla: il collegamento resta valido, con la stessa scadenza. Il sito ne conserva una **copia cifrata** (senza il segreto del sito il database da solo non basta) che sparisce quando l'invito è usato o annullato. Gli inviti **creati prima di questa funzione** non l'hanno: per loro c'è **Nuovo link**.
- **Dalla scheda di un contatto del Commerciale** (sezione *Profilo B2B sul sito*) ci sono due pulsanti: **Invia l'invito** (parte l'email) e **Copia il link, senza inviare** (il sito non manda nulla: ti mostra il collegamento già pronto, con il pulsante *Copia*, da incollare in un'email tua). È **lo stesso collegamento** in entrambi i casi: se lo copi e poi tocchi *Invia l'invito*, nell'email c'è proprio quello (cambiano solo i dati e la scadenza, che riparte da oggi), e quello che avevi già incollato continua a funzionare. Il collegamento resta visibile nella scheda finché l'invito è valido (14 giorni, una volta sola). Se il sito non ha `BASE_URL` pubblico, il collegamento punta a `localhost` e la scheda te lo segnala.
- **Nuovo link**: crea un collegamento **nuovo senza mandare nessuna email** e te lo mostra da copiare; quello di prima smette di valere (sugli inviti in attesa il sito chiede conferma). Serve anche per un invito **scaduto**, se vuoi mandarlo tu.
- **Rinvia**: l'email non è arrivata o l'invito è scaduto. Si crea un collegamento **nuovo**, il sito **rimanda l'email** e il vecchio smette di valere. Se l'email non è partita il sito te lo scrive, e puoi copiarlo e mandarlo tu, per esempio su WhatsApp.
- **Annulla**: hai sbagliato indirizzo o hai cambiato idea; il collegamento non funziona più. L'indirizzo di un invito non si cambia: annulla e invita quello giusto.
- Invitare di nuovo **lo stesso indirizzo** mentre l'invito è ancora aperto lo rinnova (non ne nasce un secondo). Se l'agenzia ha **già un account**, il sito te lo dice: non serve invitarla.
- Se l'agenzia si registra **da sola** prima di usare l'invito, entra come ogni altra richiesta (da approvare) e l'invito non crea un secondo account.

### L'area riservata dell'agenzia
L'agenzia entra da **Login agenzie** (il pulsante in alto, accanto a *Prenota*; sul telefono è l'icona della persona): da lì può anche **chiedere la registrazione**. Una volta dentro trova un'area **pulita**, pensata per lavorare in fretta: niente blog, *Chi sono*, tour o prezzi al pubblico.

- **Il tariffario, per primo**: la home dell'area apre con le **sue tariffe a ore** (con il suo sconto già applicato): mezza giornata e giornata intera per guida, assistente, tour leader e meet & greet, **ore supplementari**, **supplemento festivo** e **auricolari**. Sono solo i prezzi delle disponibilità orarie, in evidenza; sotto, le sue condizioni (sconto, annullo, opzioni).
- **Le tre cose da fare**, in cima alla home, una per scheda: **Prenota o opziona** (il pulsante *Nuova prenotazione*: una pagina sola con servizio, persone, calendario e orari, [sotto](#nuova-prenotazione-e-lista-dattesa)), **Le tue prenotazioni** (quante sono in arrivo e quante opzioni sono aperte) e **Fatture e pagamenti** (quanto resta da saldare, in rosso se è scaduto). Sotto, tre collegamenti piccoli: **Preventivi**, **La tua agenzia** (team, **Logo e documenti** — [sotto](#documenti-per-il-cliente-finale-logo-voucher-e-preventivo) — e **Dati di fatturazione**, tutto in un posto) e **Guida e FAQ**. Il calcolatore dei servizi a ore (**Calcola il prezzo**) sta in *Tariffe e condizioni*.
- **La conferma, corta**: nel riepilogo prima di prenotare l'agenzia trova **in vista** solo quello che cambia da una pratica all'altra — il **riferimento pratica / gruppo** (se arriva da *Prenota di nuovo* è già scritto), la **lingua del tour** e le **note** — e poi il pagamento. Il **referente** (nome, email, telefono, lingua della conferma) è già compilato con i dati di chi prenota: sta in una riga con **Modifica** e si apre da solo se manca qualcosa o se c'è un errore. Il consenso alle condizioni resta.
- **Da fare**: se c'è qualcosa che aspetta l'agenzia, in cima alla *Panoramica* compare il riquadro **Da fare**, con il pulsante che risolve ogni voce: un'**opzione che scade entro 48 ore** (*Conferma o rilascia*; un pacchetto conta una volta), un **servizio dei prossimi due giorni senza il telefono del referente** (*Aggiungi*: apre la scheda già sul modulo, perché alla guida serve per trovare il gruppo), una **data della lista d'attesa che si è liberata** (*Vedi gli orari*) e un **preventivo** (*Apri il preventivo*) o una **proposta di programma** (*Apri la proposta*) pronti. Senza nulla da fare il riquadro non c'è.
- **Programmi su misura**: tra i collegamenti piccoli della *Panoramica* c'è **Programmi su misura**, la pagina con le **richieste dell'agenzia** (non quelle di altri) e i **preventivi** che le hai mandato (con il numero *PV-…* e l'etichetta *Preventivo*), ognuno con date, persone, **stato** (*Richiesta ricevuta*, *Proposta pronta*, *Programma confermato*…; per i preventivi *Preventivo pronto*, *Preventivo accettato*, *Preventivo rifiutato*), totale e il pulsante per aprirlo — con una proposta o un preventivo pronti il pulsante è in evidenza. Un preventivo accettato porta direttamente al **pacchetto o alla prenotazione** che ne è nata; uno che hai ritirato non compare più. **Richiedi un programma** apre il modulo dentro l'area, già compilato con i dati dell'agenzia e con il **riferimento pratica**; la pagina della proposta si apre anch'essa dentro l'area (con il ritorno all'elenco), e resta valido anche il link dell'email.
- **Pacchetto**: per prenotare **più servizi insieme** (una sola opzione, un solo pagamento, una sola fattura) c'è **Aggiungi al pacchetto** nel riepilogo di ogni servizio; vedi [Pacchetti](#pacchetti-più-servizi-nella-stessa-pratica).
- **Elenco o Calendario**: sopra le prenotazioni due pulsanti, *Elenco* (predefinito) e *Calendario*: il calendario mostra il mese con le pratiche di ogni giorno (le opzioni tratteggiate; si tocca un giorno per vederlo sotto) e la scelta si ricorda.
- **Estratto conto**: in **Fatture › Estratto conto** l'agenzia vede mese per mese saldo, fatture, note di credito, incassi, ciò che resta da pagare e i servizi, con **PDF**, **Excel (.xlsx)** e CSV; può riceverlo anche per email a inizio mese ([sotto](#estratto-conto-mensile)).
- **Calendario sul telefono**: in fondo alla pagina *Prenotazioni* c'è un **indirizzo privato** da aggiungere come *calendario in abbonamento*: le opzioni (con la scadenza) e le prenotazioni confermate dell'agenzia compaiono accanto ai suoi impegni e si aggiornano da sole ([sotto](#calendario-sul-telefono-per-le-agenzie)).
- **Guida e FAQ**: il pulsante **Guida e FAQ** della *Panoramica* (e la voce nel piè di pagina) porta alla pagina con i **passi del giro** scritti per intero, le **domande frequenti** per argomento e il pulsante **Rivedi il giro dell'area** (il giro interattivo) ([sotto](#guida-e-faq-per-le-agenzie)).
- **L'elenco delle prenotazioni** (*In arrivo · Opzioni · Passate · Annullate · Tutte*): per ogni pratica il **nome della pratica** (il riferimento che l'agenzia ha scritto), il nominativo, il tour, la data di partenza e quella in cui è stata prenotata, lo stato e il totale. C'è la **ricerca** per nome del cliente, pratica o codice, e il filtro **per data di partenza e per data di prenotazione** (*Filtra per data*). Per una prenotazione confermata **con la data già passata** non compare *Confermata* ma **Servizio effettuato** (nell'elenco, nel calendario, nella scheda e nell'esportazione), così si capisce al volo che è già stata fatta; le **annullate**, le **opzioni** e quelle in arrivo mantengono il loro stato. Ogni riga ha **Apri**, **Voucher**, **Fattura** (quando è stata emessa) e, per le opzioni, **Conferma** e **Rilascia**. **Scarica l'elenco (CSV)** esporta quello che si vede, per la contabilità dell'agenzia.
- **La scheda della pratica**, corta: subito sotto il codice ci sono le azioni di ogni giorno — **Scarica il voucher (PDF)**, **Aggiungi al calendario**, la **fattura** e **Prenota di nuovo** — poi il riepilogo; il **preventivo** e **Nominativo e note** sono due riquadri che si aprono dal titolo (si aprono da soli se il salvataggio ha dato un errore). **Prenota di nuovo** (anche su ogni riga dell'elenco, per le pratiche confermate o annullate) porta alla pagina *Nuova prenotazione* con **servizio, persone, durata e lingua** della pratica già scelti: l'agenzia sceglie solo la nuova data e il **riferimento pratica** arriva già scritto fino alla conferma. Nella scheda trovi: voucher **senza prezzi** (PDF) da girare al cliente finale, **con il logo dell'agenzia** ([sotto](#documenti-per-il-cliente-finale-logo-voucher-e-preventivo)), un **preventivo PDF** per il suo cliente, fattura, annullo e, finché il servizio non è iniziato, la possibilità di **cambiare nominativo, riferimento pratica, telefono e note**: l'agenzia spesso prenota prima di conoscere il nome del cliente finale. Se su una prenotazione già confermata cambia nominativo, telefono o note **ricevi un'email** (se cambia solo il riferimento pratica, no).
- **Tariffe e condizioni**: soltanto le **sue** tariffe (mai quelle al pubblico), lo sconto, le condizioni di annullo e le regole delle opzioni. **Fatture**: le fatture e le note di credito emesse al suo account, in PDF, con l'importo ancora da saldare.
- **Esci**: chiude la sessione e porta alla **home del sito**. Anche mentre prenota (ricerca, preventivo, pagamento) l'agenzia resta in questa barra semplice.
- Nella **ricerca di disponibilità** l'agenzia ha due spunte: **Tour privati** (accesa) e **Tour condivisi** (spenta).

### Più persone per agenzia (team)
Di base un'agenzia ha **un solo accesso**: quello di chi l'ha registrata, il **titolare**. Se in agenzia lavorano più persone, il titolare le aggiunge dalla pagina **Team** della sua area (**La tua agenzia › Team**): ogni **collaboratore** entra con la **sua email e la sua password** e lavora sulle prenotazioni **dell'agenzia** — le stesse pratiche, le stesse tariffe e condizioni, le stesse fatture — senza condividere una password.

- **Come si aggiunge.** Il titolare scrive nome ed email del collega e sceglie la lingua dell'invito; il collega riceve un'email con un **collegamento personale** (vale 7 giorni e una volta sola) per scegliere la password ed entrare: finché non lo fa non può accedere. Fino a **10 collaboratori** per agenzia. Il titolare può **rinviare** l'invito (collegamento nuovo: il vecchio smette di valere) e **rimuovere** un collaboratore (da quel momento non entra più, anche se aveva una sessione aperta; le sue prenotazioni restano). L'email di un collaboratore non può essere quella di un'altra agenzia né di un altro collaboratore.
- **Cosa fa il collaboratore.** Tutto quello che fa il titolare sulle prenotazioni — cerca, prenota, opziona, modifica, scarica voucher e preventivi, vede fatture ed estratti conto — **tranne** gestire il team. Ha la **sua** password (*Password dimenticata* manda il collegamento a lui) e il **suo** pacchetto in preparazione; nei moduli di prenotazione trova già il suo nome e la sua email, e **la conferma arriva a lui**; gli avvisi *«avvisami se si libera»* arrivano a chi li ha chiesti. Logo, recapiti e ricarico dei documenti sono dell'agenzia: li può cambiare chiunque abbia un accesso.
- **Chi ha prenotato.** Ogni prenotazione e ogni pacchetto portano il nome di chi li ha fatti. Il titolare lo vede nell'elenco (la riga *Prenotata da…*), nella scheda e nell'esportazione CSV, e può filtrare **Solo le mie** / **Tutto il team** (l'agenzia con il solo titolare non vede nulla di tutto questo). Tu lo vedi nella scheda della prenotazione (**Agenda › Prenotazioni**, riga *Prenotata da*) e nell'email *Nuova prenotazione*. Le prenotazioni che registri tu dal pannello, e quelle fatte prima di questa funzione, non hanno un nome.
- **Da te**: in **Clienti › Partner** › tocca l'agenzia › **Team** vedi chi ha un accesso (attivo, invito mandato, invito scaduto, ultimo accesso) e puoi **Togliere l'accesso** a un collaboratore, per esempio se è andato via e il titolare non risponde. Il titolare resta uno solo: per cambiarlo serve un nuovo account.

### Opzioni: tenere una data senza pagare
Un tour operator prima **quota il pacchetto al suo cliente finale**, che lo approva e paga, e solo dopo conferma i servizi. Per questo, oltre a prenotare, l'agenzia può **opzionare**: la data resta **trattenuta**, senza pagare e senza impegno, fino a una **scadenza**. Se l'agenzia non conferma, la data **si libera da sola** (e prima le arriva un promemoria): non resti con una data bloccata da un preventivo rifiutato.

- **Quanto dura** dipende da quanto manca al tour (più è lontano, più l'opzione dura). La tabella iniziale: tour fra almeno **120 giorni** → 28 giorni di opzione; **90** → 21; **60** → 14; **30** → 10; **14** → 5; **7** → 3; **3** → 1. Per un tour più vicino di 3 giorni non si opziona: si prenota direttamente. La tabella si cambia in **Sito › Impostazioni › Opzioni per le agenzie**.
- **Mai troppo tardi**: l'opzione scade sempre almeno **48 ore prima** del servizio (regolabile), così hai ancora il tempo di rivendere la data. Per esempio, con una durata fissa di 7 giorni e un tour fra 5 giorni, l'opzione dura 3 giorni (scade 48 ore prima).
- **Limite**: ogni agenzia può tenere aperte al massimo **5** opzioni insieme (regolabile; 0 = nessun limite), per non bloccarti l'agenda.
- **Per una sola agenzia** (**Clienti › Partner › Opzioni**): una **durata fissa** (per esempio 7 giorni per tutti i tour), un numero massimo diverso, oppure **togliere le opzioni**. Lasciando vuoto valgono le regole del sito.
- **Cosa fa l'agenzia**: al momento di pagare sceglie **Opziona senza pagare**. La pratica compare nell'elenco come *Opzione*, con la scadenza; da lì può **Confermare** (a fattura o bonifico → subito confermata; con carta → passa dal pagamento) o **Rilasciare**. Riceve un'email quando la data è trattenuta, un **promemoria** (di default 24 ore prima della scadenza, non per le opzioni brevissime) e un'email alla scadenza.
- **Cosa vedi tu**: l'opzione blocca lo slot (nessun altro lo può prenotare) e nell'**Agenda** è **tratteggiata** (nel calendario sul telefono compare come *OPZIONE*). **Agenda › Prenotazioni › Opzioni** le elenca. Nella scheda puoi **Prolungare** (da 1 a 14 giorni, mai oltre un'ora prima del servizio; l'agenzia è avvisata) o **Rilasciare la data**. Una opzione scaduta o rilasciata **non è un annullo**: nessuna penale e non entra nelle statistiche degli annulli. Ricevi un'email quando un'opzione nasce, scade o viene rilasciata.

> **Perché l'opzione e non «si paga quando non è più rimborsabile»?** Far pagare l'agenzia solo quando il tour diventa non rimborsabile significherebbe **addebitare la sua carta giorni dopo**, quando non c'è e non può rimediare: se la carta è scaduta o senza fondi ti ritroveresti con una data venduta e non pagata. L'opzione invece **non muove denaro** (niente rimborsi né storni) e non può fallire. Per chi paga a fattura non c'è nessun addebito automatico: la fattura parte dopo il servizio.

### Periodi con regole particolari (alta stagione)
In certi periodi — il Carnevale, Natale, l'estate, una grande mostra — non vuoi che un'agenzia tenga una data per dieci giorni: la rivenderesti volentieri. In **Sito › Periodi** scrivi un **periodo** (un nome e due date) e dici cosa cambia **per i servizi di quelle date**:

- **Opzioni**: *Come sempre* (valgono le regole del sito), *Più brevi* oppure *Niente opzioni*.
  - **Più brevi**: indichi la **durata massima** (per esempio 3 giorni) e/o la **scadenza prima del servizio** (per esempio 96 ore invece delle 48 del sito: vale il maggiore dei due). Una opzione che di solito durerebbe 10 giorni dura 3; una che dura già meno non si allunga.
  - **Niente opzioni**: per quelle date le agenzie **prenotano direttamente**.
- **Preavviso minimo** per prenotare, **per i privati e per le agenzie** (lasciato vuoto vale quello del sito; **0** vuol dire nessun preavviso). Per esempio 72 ore a Carnevale, o prenotazioni last minute libere in un periodo tranquillo.
- **Condizioni di annullo**: per i servizi di quelle date puoi scrivere **condizioni diverse**, una per i **privati** e una per le **agenzie**, con gli stessi scaglioni della politica di un partner (fino a 3 righe: «fino a *N giorni/ore* prima: rimborso *X*%»; il rimborso non può aumentare avvicinandosi al servizio; usa i **Modelli** per partire da uno schema). **Righe vuote = come il solito.** Per esempio a Natale: privati 100% fino a 10 giorni prima, agenzie 100% fino a 14 giorni e 50% fino a 7. Le agenzie che hanno una **politica propria** la tengono anche nel periodo, a meno che tu spunti **Valgono anche per le agenzie che hanno condizioni di annullo proprie**. Vale la **data del servizio**; chi prenota vede le condizioni del periodo nel pagamento (con una nota: *Per queste date valgono condizioni di annullo particolari*, per le agenzie con il nome del periodo) e la prenotazione **le conserva**. Le prenotazioni già fatte non cambiano.

Come si leggono le regole:
- Vale la **data del servizio**, non quella in cui si prenota: se il tour è dentro il periodo valgono le regole del periodo, anche se si prenota mesi prima. Il primo e l'ultimo giorno sono compresi, e si conta l'ora di Venezia.
- **Un giorno sta in un solo periodo**: se provi a sovrapporne due il sito te lo dice e ti indica con quale. Due periodi che si toccano (uno finisce il 16, l'altro comincia il 17) vanno bene.
- Vale per tutte le **opzioni nuove**, per i **pacchetti** (una sola scadenza: la più corta) e quando un'agenzia **sposta la data** di un'opzione dentro il periodo (se non c'è più l'opzione, il sito glielo dice e le propone di scegliere un'altra data o prenotare). Anche quando **sposti tu** la data dal pannello. La **durata fissa** concordata con un singolo partner vale fuori dai periodi; **dentro, il limite del periodo vale per tutti**.
- Le opzioni e le prenotazioni **già fatte non cambiano**. **Prolungare** un'opzione dalla scheda resta una tua scelta e non è limitato dal periodo.
- Le agenzie **lo vedono**: nelle loro condizioni (*Tariffe e condizioni*) compare l'elenco dei periodi in arrivo con le date e le regole, e nel pagamento una riga spiega perché l'opzione è più breve o non c'è. Un periodo che cambia solo il preavviso dei privati non compare tra quelli delle agenzie.
- Un periodo **non cambia i prezzi**: per le variazioni di prezzo di una giornata ci sono i supplementi e i giorni festivi delle tariffe a ore ([sezione 6](#6-prezzi-tariffe-a-ore-sconti-e-buoni-regalo)). Cambia l'annullo solo se scrivi tu le righe di *Condizioni di annullo*.

### Pacchetti: più servizi nella stessa pratica
Un tour operator di rado compra un servizio solo: per un gruppo servono, per esempio, una **guida** al mattino, un **meet & greet** all'arrivo e un **tour leader** per il resto. Con il **pacchetto** li prenota **insieme**, con **una sola opzione, una sola scadenza, un solo pagamento e una sola fattura**.
- **Come si fa (l'agenzia)**: nel riepilogo prima di prenotare, accanto a *Conferma prenotazione*, c'è **Aggiungi al pacchetto**. Il servizio entra nel pacchetto (**non blocca ancora nulla**) e l'agenzia torna alla pagina **Pacchetto** (in alto, accanto a *Nuova prenotazione*, compare un tasto con il numero dei servizi). Da lì aggiunge altri servizi (**Aggiungi un altro servizio**), toglie quelli che non servono e, quando è pronta, scrive i dati della pratica (referente, riferimento pratica, note, lingua) e sceglie: **Opziona il pacchetto senza pagare**, oppure **prenota** (a fattura o con carta). Un pacchetto può avere fino a **12 servizi**.
- **Tutti o nessuno**: i servizi si prenotano in un colpo solo. Se uno non è più libero, **non resta nulla a metà** e l'agenzia vede quale togliere. Due servizi dello stesso giorno non si possono sovrapporre (la guida è una sola, con la sua pausa tra l'uno e l'altro).
- **Un'opzione sola**: tutti i servizi scadono **insieme**, alla scadenza **più vicina** tra le loro (per esempio un servizio fra 47 giorni e uno fra 16: l'opzione dura 5 giorni). Il pacchetto conta come **una sola opzione** nel limite delle opzioni aperte. Si **conferma** o si **rilascia** dalla pagina del pacchetto (tutto insieme); se il cliente rinuncia a una sola data, quella si può **rilasciare da sola** dalla scheda del servizio, e le altre restano.
- **Un solo pagamento**: con la carta l'agenzia paga **una volta** la somma di tutti i servizi (una sola pagina di Stripe); se uno dei servizi non è più disponibile quando il pagamento arriva in ritardo, il pacchetto **non si conferma a metà** e si rimborsa l'intero importo. A fattura i servizi sono subito confermati.
- **Una sola email e un solo avviso**: l'agenzia riceve **un'unica email** con l'elenco dei servizi, **un voucher PDF per ciascuno** e **un solo file** per il calendario con tutti gli appuntamenti; anche promemoria di scadenza, scadenza, proroga e annullo sono **un solo messaggio per pacchetto**. Anche **tu** ricevi un solo avviso (*Nuovo pacchetto*, *Pacchetto in opzione scaduto*…).
- **Annullare**: dalla pagina del pacchetto l'agenzia annulla in una volta i servizi ancora rimborsabili (ognuno con la **sua** politica di annullo: rimborso, penale); quelli oltre il termine restano e si scrive a te. Il riepilogo arriva in un'unica email.
- **Togliere un servizio, o tutto**: nel pacchetto in preparazione ogni servizio ha **Togli** e, con due o più servizi, compare **Svuota il pacchetto** (non prenota nulla e non tocca i preventivi già fatti). Nella pagina di un pacchetto già prenotato, ogni servizio ha il suo pulsante: **Togli** se è in opzione (la sua data si libera, gli altri restano) e **Annulla** se è confermato e ancora annullabile (con la sua politica di annullo). In fondo restano **Conferma il pacchetto** e **Rilascia le date** per tutto insieme, e l'annullo di tutti i servizi rimborsabili.
- **Cosa vedi tu**: ogni servizio resta una **prenotazione normale** (agenda, voucher, fattura, annullo funzionano come sempre), con il codice del pacchetto (*PT-…*) nella scheda, nell'elenco e in **Fatture › Da fatturare**: scegli le voci dello stesso pacchetto e **una sola fattura** le raccoglie. La proroga dell'opzione (**Prolunga la scadenza**) vale per **tutti i servizi del pacchetto**. Quando arriva un bonifico per un pacchetto, nella scheda di un servizio c'è **Segna incassato tutto il pacchetto**.

### Cambiare persone, data o ore (da soli) e chiedere una proroga
Il gruppo di un'agenzia cambia: due persone in più, un altro giorno, mezza giornata che diventa giornata. Per non farti scrivere ogni volta, l'agenzia può **cambiare da sola** persone, data od ore dalla scheda della sua pratica (**Cambia persone, data o ore**): sceglie, vede **gli orari liberi con il prezzo di ciascuno e la differenza**, conferma, e il **prezzo si ricalcola da solo** (stesse tariffe e stesso sconto di una prenotazione nuova). Riceve un'email con il riepilogo (e, se confermata, il **nuovo voucher** e il calendario aggiornato); tu ricevi un avviso con **prima e dopo**.
- **Un'opzione** si cambia liberamente, ma **spostare la data non allunga mai la scadenza** (se la nuova data è più vicina, la scadenza si accorcia; se è troppo vicina per un'opzione, non si può).
- **Una prenotazione a fattura** (non ancora incassata né fatturata) si cambia liberamente **fino alla fine del periodo gratuito**. Dopo si può solo **aumentare** (più persone o più ore) **sullo stesso orario**, se c'è posto: ridurre o spostare lo si chiede a te. Così non si aggira il termine di annullo con una riduzione all'ultimo momento.
- **Spostare la data non regala tempo di annullo**: le scadenze restano quelle assolute di quando si è prenotato (più avanti non si allungano; più vicino si avvicinano), e nell'elenco degli orari l'agenzia vede se con quella data l'annullo gratuito non varrebbe più.
- **Non si cambia da soli** (si scrive a te): prenotazioni **pagate con carta** (cambiare l'importo vuol dire rimborsare o incassare), **già pagate** a bonifico, con **fattura già preparata** (anche in bozza), con **prezzo concordato a mano** (quelle che registri tu dall'agenda con un prezzo) e servizi **già iniziati**. L'agenzia vede il motivo nella scheda.
- Ogni modifica resta registrata (prima/dopo) e i **promemoria** (la sera prima, fine annullo gratuito) **ripartono** per la nuova data.

**Proroga dell'opzione.** Se il cliente dell'agenzia ha bisogno di più tempo, nell'opzione (e nel pacchetto) c'è **Ti serve più tempo?**: l'agenzia sceglie quanti giorni (1–7) e può scrivere perché. **Tu** ricevi un'email e, nell'**Agenda**, un avviso (*N richieste di proroga da decidere*); nella scheda dell'opzione scegli **Approva** (anche con **giorni diversi** da quelli chiesti: l'agenzia riceve l'email *Opzione prorogata*) oppure **Non concedere** (l'agenzia riceve un'email e la scadenza resta quella). Una richiesta alla volta per opzione o pacchetto; se prolunghi di tua iniziativa, la richiesta aperta si chiude da sola. Per un pacchetto la proroga vale per **tutte** le sue date.

### Nuova prenotazione e lista d'attesa
Prenotare è **una pagina sola**, pensata per fare in pochi tocchi quello che un'agenzia fa ogni giorno. Prima c'erano due schede (*Cerca per data* e *Date libere*) e, per i servizi a ore, un'altra pagina ancora: ora l'agenzia sceglie il **servizio** (di partenza quello dell'**ultima prenotazione**), le **persone** e, se vuole, una **data**, e **sotto compaiono subito gli orari liberi del primo giorno disponibile** (col segno *Primo giorno libero*) **con il prezzo della sua tariffa**: un tocco sull'orario porta al pagamento. Se il mese in corso è tutto occupato si apre da solo il primo mese che ha un giorno libero. Scelto un servizio la cui **durata decide il cliente** (la guida a ore, per esempio), compare il menu **Durata**: gli orari e il prezzo sono quelli per le ore scelte (di base il minimo del servizio). Sotto gli orari c'è la riga **Lo stesso giorno, altri servizi** (con quanti orari hanno): se il servizio scelto è occupato, l'agenzia vede subito dove andare. I vecchi indirizzi (*Date libere*, la ricerca per data, i collegamenti delle email) portano alla stessa pagina; la panoramica non ha un pulsante a parte.

- **Il calendario del mese**: l'agenzia sceglie il **servizio**, le **persone** (e, dove serve, la **durata** per i servizi a ore e la **lingua** per i tour condivisi) e vede il mese giorno per giorno: **libero** (con quanti orari), **in opzione** (la data è tenuta da un altro operatore, o c'è un pagamento in corso), **completo**, **tua pratica** (la occupa una sua prenotazione). I giorni senza servizio (chiusi, passati, troppo vicini per il preavviso) restano spenti. Toccando un giorno compaiono gli **orari liberi**, che portano direttamente al pagamento (o all'opzione), e il numero di persone scelto viene portato avanti. Il calendario usa le stesse regole delle prenotazioni: orari di lavoro, chiusure, impegni privati e calendari collegati, pause tra un servizio e l'altro, posti rimasti e lingua della partenza. **Non rivela mai chi tiene una data.**
- **«Avvisami se si libera»**: se il giorno è *in opzione* o *completo*, l'agenzia lo segue: per **qualsiasi orario** o per **una partenza precisa**, per il suo numero di persone. Al massimo **10 avvisi attivi** per agenzia, senza doppioni. Ogni minuto il sito controlla: appena la data torna prenotabile per il suo gruppo (l'opzione di un altro è scaduta o rilasciata, una prenotazione è stata annullata…) l'agenzia riceve **un'email** con gli orari liberi e il collegamento per prenotare. **Nessuno la tiene da parte**: la ottiene chi prenota per primo (anche chi non è in lista). Se qualcun altro è più veloce, dalla sua lista può premere **Avvisami ancora**: torna **in fondo alla coda**.
- **La coda: chi è prima in lista è avvisata per prima.** Se più agenzie aspettano lo stesso servizio nello stesso giorno (e orari compatibili: un orario preciso e «qualsiasi orario» si contendono la stessa partenza), vengono avvisate **nell'ordine in cui si sono iscritte**: la prima riceve l'email con un **vantaggio di 24 ore** (*Sei stata avvisata per prima: hai tempo fino al…*), poi tocca alla successiva, e così via. La data **non viene bloccata** per nessuno: serve solo a non far partire la corsa di tutte nello stesso minuto, premiando chi ha chiesto per prima. Il vantaggio si salta (le agenzie partono insieme) quando: il **posto basta per più agenzie** (per i tour a posti: due gruppi da 2 e 3 persone in 10 posti), il **servizio è vicino** (meno di 72 ore: non c'è tempo di aspettare il proprio turno), oppure l'agenzia davanti **toglie l'avviso o prenota** (il turno passa subito alla successiva). Un servizio privato lo può prendere una sola agenzia alla volta: lì la coda è sempre in fila. Si regola in **Sito › Impostazioni › Lista d'attesa delle agenzie**: *Vantaggio per chi è prima in lista* (ore; **0 = gli avvisi partono a tutte insieme**, come prima) e *Servizio vicino: avviso a tutte insieme* (ore). Ogni agenzia vede in lista se è la prima (*Sei la prima in lista: sarai avvisata per prima*) o quante ne ha davanti, e fino a quando dura il suo vantaggio; tu in **Agenda › Lista d'attesa** vedi l'ordine (*prima in lista*, *dopo Lagoon DMC*) e chi ha il vantaggio in corso.
- **L'ordine lo decidi tu.** Di base la coda segue l'**ordine di iscrizione**, ma in **Agenda › Lista d'attesa** le agenzie che aspettano lo **stesso servizio nello stesso giorno** sono in una tabella che puoi **riordinare**: trascina una riga dalla maniglia ⠿ (oppure usa le frecce ▲ ▼, anche da tastiera) per far passare **avanti** un'agenzia, per esempio per fare un favore a una con cui hai un rapporto particolare. Il nuovo ordine si salva da solo (*Ordine salvato*) e vale **subito**: quando la data si libera, per prima è avvisata chi sta in cima (con il suo vantaggio), le altre a seguire; anche il numero davanti a ciascuna che le agenzie vedono nella loro lista cambia di conseguenza. Nessuna riceve un'email per lo spostamento. Il gruppo che hai riordinato porta il segno **ordine deciso da te** e il pulsante **Riporta all'ordine di arrivo**; chi si iscrive **dopo** il riordino va **in fondo**, e chi si rimette in lista con *Avvisami ancora* ricomincia dalla fine. Le agenzie già avvisate restano sopra, ferme.
- **La sua lista d'attesa** (in fondo alla pagina *Nuova prenotazione*): ogni avviso con il suo stato (*In attesa*, *Si è liberata il…*) e i pulsanti **Togli**, **Avvisami ancora** e **Vedi gli orari**. Un avviso sparisce da solo quando la data passa o quando l'agenzia prenota quel servizio in quel giorno. Un'agenzia sospesa non riceve avvisi.
- **Cosa vedi tu**: quando un'agenzia si mette in lista ricevi **un'email** con il servizio, il giorno, le persone e **chi tiene la data adesso** (con la scadenza dell'opzione): se ti serve puoi sentire chi ha l'opzione. In **Agenda › Lista d'attesa** trovi tutti gli avvisi attivi con chi li ha chiesti e **chi occupa la data**, e tre numeri (*In attesa*, *Avvisi inviati*, *Date recuperate*: prenotate dopo l'avviso, negli ultimi 90 giorni). Nell'**Agenda** compare un avviso (*N agenzie aspettano una data libera*) finché qualcuno aspetta.
- **A cosa serve a te**: una data tenuta in opzione che poi non si conferma non resta vuota. La parte tecnica non richiede nulla: le opzioni scadono da sole (vedi sopra) e la lista le rimette sul mercato nel giro di un minuto.
- **Limiti da sapere**: l'avviso dice che la data è *prenotabile*, non la riserva. Il calendario non mostra i prezzi giorno per giorno (il prezzo del giorno scelto, nella tariffa dell'agenzia, sta sopra i suoi orari) e per i servizi a orario libero indica solo *libero*, perché gli orari possibili sono tanti: si vedono toccando il giorno.

### Documenti per il cliente finale: logo, voucher e preventivo
Un tour operator non gira al suo cliente i documenti di un altro: li vuole **con il proprio marchio**. Per questo l'agenzia ha **Logo e documenti** (in **La tua agenzia**, anche dal menu sul telefono).

- **Cosa imposta l'agenzia**: il **logo** (PNG o JPEG, anche con sfondo trasparente; lo ridimensiona il browser e il sito lo ricontrolla: massimo 500 KB, forma ragionevole, leggibile), il **nome sui documenti** (se vuoto, la ragione sociale), i **recapiti** (email, telefono, sito), una **nota in fondo ai preventivi** (condizioni di annullo, IVA, validità…), il **ricarico predefinito** sui preventivi e come **arrotondare** i prezzi al cliente (all'euro, ai 5 € o ai 10 € successivi), e se mostrare il **logo sui voucher**.
- **Il voucher**: resta **senza prezzi** e senza i recapiti di chi ha prenotato, ma in alto a destra compare il **logo dell'agenzia** (l'intestazione resta quella della guida: è lei che svolge il servizio) e nella riga *Agenzia* il suo nome e i suoi recapiti. Vale anche per il voucher allegato all'email di conferma. Un voucher di un privato non porta mai il marchio di un'agenzia.
- **Il preventivo PDF**: nella scheda di ogni **pratica** o **pacchetto** (opzione o confermata) c'è il riquadro **Documenti per il tuo cliente**. L'agenzia scrive a chi è intestato (di partenza il riferimento pratica), il **ricarico** (%), come arrotondare, fino a quando è **valido** (di partenza la scadenza dell'opzione: la data è trattenuta fino ad allora), la **lingua** del documento (italiano, inglese, spagnolo o giapponese) e le **note per il cliente**; poi **Scarica il preventivo (PDF)**. L'intestazione è **dell'agenzia** (logo, nome, recapiti); per ogni servizio ci sono data, orario, persone, punto d'incontro e cosa è incluso, con il **prezzo al cliente**; in fondo il **totale**, le note, la nota fissa dell'agenzia e la riga *Servizi svolti da…* con il tuo nome.
- **Come si calcola il prezzo**: tariffa dell'agenzia (quella che paga a te, già con il suo sconto) **più il ricarico**, arrotondata per eccesso, **servizio per servizio** (così le righe sommano al totale). Con ricarico **0** il prezzo è la tariffa. **La tariffa dell'agenzia non compare mai** nel documento.
- **Cosa non fa** (il preventivo PDF di una pratica): non invia nulla al cliente (l'agenzia scarica il PDF e lo manda dalla sua posta), non lo registra (non ha un numero: si rifà quando serve) e non dice nulla di fiscale sui prezzi dell'agenzia: l'IVA o altre note le scrive lei nella nota in fondo. Si fa per pratiche **non annullate** (opzioni o confermate) e solo per le proprie. Per un cliente che **non ha ancora prenotato nulla**, da mandare per email e da far accettare online, c'è il [preventivo online](#preventivi-online-delle-agenzie).

### Preventivi online delle agenzie
L'agenzia può preparare un **preventivo online** per un cliente che sta ancora decidendo, **senza prenotare nulla e senza trattenere nessuna data**: dalla pagina **Preventivi** della sua area, oppure dal pulsante *Prepara un preventivo* del pacchetto in preparazione.

- **Come si prepara.** L'agenzia mette i servizi nel pacchetto (come per prenotare), tocca *Prepara un preventivo* e scrive il nome del cliente (e, se vuole, la sua email), il **ricarico** e l'arrotondamento (di base quelli di *Logo e documenti*), la **validità** (da oggi al giorno del primo servizio; di base una settimana), la lingua e una nota. Il sito conserva una **fotografia**: servizi, tariffa dell'agenzia e prezzo al cliente restano com'erano quando l'ha preparato; il pacchetto non si svuota. Ogni preventivo ha un numero (`QT-…`).
- **Cosa vede il cliente.** Il prezzo per lui — la tariffa dell'agenzia più il ricarico, arrotondato servizio per servizio — e il totale: **mai la tariffa dell'agenzia né il ricarico**, né nella pagina né nell'email né nel PDF. Il documento porta il nome, i recapiti e il logo dell'agenzia (e, in fondo, il tuo nome come chi svolge i servizi).
- **Invio.** *Manda al cliente per email*: parte un'email dal sito con il **PDF in allegato** e un collegamento per accettare; **le risposte del cliente arrivano all'agenzia** (a chi lo ha mandato). Lo stesso preventivo si manda al massimo **5 volte**; per evitare abusi ogni agenzia ne manda al massimo **20 l'ora** e a uno stesso indirizzo se ne mandano al massimo **3 al giorno**. Il collegamento si può anche copiare e girare a mano.
- **La risposta.** Il cliente apre la pagina (senza accesso né registrazione) e può **accettare** o **rifiutare**, con un messaggio facoltativo: lo fa **una sola volta** e non dopo la scadenza. L'agenzia riceve un'email (chi ha preparato il preventivo e il titolare); **tu ricevi un'email quando un cliente accetta**, con servizi, date e la tariffa dell'agenzia (mai il ricarico): è un segnale che un'agenzia sta per prenotare. Un rifiuto non ti disturba.
- **Dopo l'accettazione.** Un preventivo accettato **non tiene la data**: l'agenzia deve *Rimettere i servizi nel pacchetto* e prenotare o opzionare, prima che qualcun altro prenda il posto. La scheda del preventivo le dice, servizio per servizio, se è **ancora prenotabile** e se la sua **tariffa è cambiata** dal giorno in cui l'ha preparato.
- **Stati**: *Da inviare* · *Inviato* · *Accettato* · *Rifiutato* · *Scaduto* (si ricava dalla data di validità). L'agenzia vede anche se il cliente ha **aperto** il collegamento. Chi ha un team vede nell'elenco chi ha preparato ogni preventivo; i preventivi sono dell'agenzia, non di una persona.
- **Da te** non c'è nulla da gestire: i preventivi non compaiono nell'agenda né nei conti e non cambiano disponibilità né prezzi.

### Calendario sul telefono per le agenzie
Un'agenzia con venti pratiche aperte non vuole ricordarsi a mente quando scade ogni opzione. In fondo alla pagina **Prenotazioni** trova il riquadro **Calendario sul telefono**: un indirizzo da incollare in **Google Calendar** (*Altri calendari › Da URL*), **Apple Calendar** (*File › Nuovo calendario in abbonamento*) o **Outlook** (*Aggiungi calendario › Da Internet*). Da quel momento il calendario si aggiorna da solo (di norma ogni ora; l'ultima parola sui tempi ce l'ha l'app).

- **Cosa contiene**: ogni **prenotazione confermata** e ogni **opzione ancora aperta**, da 30 giorni fa in avanti, con orario del servizio, tour, persone e riferimento pratica nel titolo; nella descrizione il codice della pratica, nome e telefono del cliente finale, lo stato e le note; come luogo il punto d'incontro; e un collegamento alla scheda della pratica. Le **opzioni** hanno il prefisso *OPZIONE* e risultano *provvisorie*.
- **La scadenza delle opzioni**: per ogni opzione c'è anche un **promemoria di un quarto d'ora all'ora esatta della scadenza** (*⏰ Scade l'opzione*): conferma o rilascia prima, poi la data si libera da sola. Un **pacchetto** ha **una sola scadenza**, con i servizi elencati una volta ciascuno.
- **Cosa non contiene**: opzioni scadute o rilasciate, pratiche annullate, prenotazioni di altre agenzie, prezzi. Le prenotazioni che l'agenzia ha spostato (persone, data, ore) cambiano da sole alla prossima lettura.
- **È privato, come un indirizzo segreto**: contiene una chiave lunga e casuale, perché le app calendario non sanno fare il login. Chi conosce l'indirizzo vede i clienti e le date di quell'agenzia, quindi non va condiviso. Se l'agenzia lo ha mandato a chi non doveva, o ha cambiato collega, tocca **Genera un nuovo indirizzo**: il vecchio **smette subito di funzionare** (l'app calendario mostrerà un errore finché non si aggiunge il nuovo).
- **Quando smette di funzionare**: se sospendi o rifiuti un partner, il suo indirizzo risponde *non trovato*. Il file è nella lingua dell'agenzia (quella con cui si è registrata) e ha un limite di richieste al minuto, perché non diventi un modo di indovinare gli indirizzi.
- **Nel pannello non c'è nulla da impostare**: la chiave nasce la prima volta che l'agenzia apre la pagina.

### Come pagano le agenzie
Per ogni partner decidi in **Clienti › Partner › Stato e pagamento** se **può pagare a fattura** (poi con bonifico o carta) e se **può pagare con bonifico alla conferma**. Le agenzie hanno quindi:
- **Carta online** (sempre): su Stripe, rimborso automatico se annullano nei termini. Compare anche *Apple Pay*, *Google Pay*, *PayPal* o altro se li hai attivati in Stripe ([sezione 18](#18-online-aggiornamenti-e-cosa-non-si-cambia-dal-pannello)).
- **Fattura / bonifico** (solo se lo consenti): la prenotazione è **confermata subito, senza pagare nulla**. Dopo il servizio la pratica compare in **Conti › Fatture › Da fatturare** e tu emetti la **fattura elettronica** (entro 12 giorni); l'agenzia paga con **bonifico entro la scadenza scritta in fattura** (**30 giorni** di default: **Sito › Impostazioni › Fatturazione elettronica › Scadenza delle fatture ai partner**). Quando arriva il bonifico tocca **Segna come incassata** nella scheda della fattura ([sotto](#pagamento-delle-fatture-iban-carta-e-solleciti)). Nella sua area l'agenzia vede l'importo ancora non saldato come **Da saldare** (e quanto è già scaduto).
- **Bonifico alla conferma** (di partenza acceso per tutte le agenzie, se hai scritto l'**IBAN** in *Impostazioni › Pagamenti e tempi*): pensato per chi incassa dal cliente prima di confermare. Alla conferma (di una prenotazione nuova o di un'opzione) l'agenzia sceglie **Bonifico**: il **posto resta trattenuto** (non lo prenota nessun altro) e la prenotazione risulta *In attesa del bonifico*; lei vede **importo, intestatario, IBAN e banca** (con **Copia**) e la **causale**, che è il **codice della prenotazione** (*VE-…*), e riceve le stesse cose per email. Quando il denaro arriva, apri la prenotazione e tocca **Bonifico ricevuto: conferma la prenotazione**: diventa *Confermata e pagata* e all'agenzia partono conferma e voucher. Finché aspetti, la prenotazione è in **Da fare** (*Bonifico atteso*). Se il bonifico **non arriva entro l'attesa**, il posto si libera e l'agenzia riceve un avviso (un'opzione ancora valida torna opzione); se il bonifico arriva dopo e il posto è ancora libero, il pulsante riprende la prenotazione. L'agenzia può anche **rinunciare** mentre aspetta (senza penale) o **pagare subito con la carta** dalla stessa pagina.
  - **Attesa**: **2 giorni** per tutte (*Impostazioni › Pagamenti e tempi › Attesa del bonifico anticipato*); per una singola agenzia la cambi (1–14 giorni) o spegni il bonifico in *Partner › Stato e pagamento*. Il posto non resta trattenuto oltre **12 ore prima del servizio**, e se mancano **meno di 24 ore** il bonifico non viene offerto. Non vale per i pacchetti di più servizi.
  - **Se poi annulli** una prenotazione già pagata con bonifico, il rimborso **non parte da solo**: compare in **Da fare** come *Rimborso da fare*; restituisci la somma con un bonifico e tocca **Fatto, l'ho rimborsato** nella scheda.
  - Il bonifico viene segnato **a mano**, dalla scheda: non c'è (ancora) l'abbinamento automatico con l'estratto conto della banca.
- Se un'agenzia annulla oltre il termine gratuito, la **penale** (la parte non rimborsata) si fattura allo stesso modo.

### Pagamento delle fatture: IBAN, carta e solleciti
L'agenzia sa sempre **quanto, entro quando e come** pagare, senza scriverti.

- **Nella sua area › Fatture** ogni fattura ha lo **stato**: *Da pagare entro il…*, *Scaduta il…*, *Pagata il… con bonifico / con carta*. In alto compaiono l'importo ancora da saldare e, se ce ne sono, le fatture scadute. Ogni riga da pagare ha **Paga con carta**, che porta **subito alla carta** senza passare da altre pagine (con i pagamenti online attivi), e **Dati del bonifico**: la **pagina di pagamento della fattura** con importo, scadenza, **intestatario, IBAN e banca** (con il pulsante **Copia**), la **causale** da scrivere (*Fattura 12/2027*), la carta e il **PDF** (se i pagamenti online non sono attivi c'è solo **Come pagare**). **Paga tutto lo scaduto**: quando le fatture scadute sono **due o più**, l'avviso rosso in alto ha un pulsante che le salda **con un solo pagamento con carta** (la somma di quanto resta da pagare su ciascuna). A pagamento fatto **ogni fattura risulta pagata con carta**, l'agenzia riceve **una ricevuta per fattura** e tu un avviso per ciascuna. Se nel frattempo registri il bonifico di una di quelle fatture, il pagamento unico non parte (l'agenzia torna all'elenco e lo rifà con quelle rimaste); se era già partito, la fattura già saldata **non si paga due volte**: la sua quota viene **rimborsata**.
- **La stessa pagina arriva per email**, con un link riservato che non richiede l'accesso: nella **copia di cortesia** della fattura, nell'**email di conferma** della prenotazione a fattura (una riga che dice come e quando si paga) e nei **solleciti**. Nella scheda di ogni prenotazione a fattura c'è un riquadro **Pagamento a fattura** (e, a fattura emessa, il link alla pagina di pagamento); la pagina del pacchetto offre **Paga ora con carta** per le sue date a fattura.
- **IBAN, banca e intestatario** si compilano in **Sito › Impostazioni › Fatturazione elettronica** (*IBAN per i bonifici*, *Banca*); l'intestatario è il nome dell'emittente. Senza IBAN la pagina dice di scriverti per le coordinate. La **causale** e l'IBAN stanno anche sul PDF della fattura.
- **Chi vuole saldare subito** paga con carta: dalla pagina della fattura, oppure — **prima ancora che la fattura esista** — dal pulsante **Paga ora online** nella scheda della prenotazione (o del pacchetto). La prenotazione risulta pagata con carta e, quando la fattura viene preparata, è già saldata. Se paga con carta una fattura già emessa, la fattura e le sue prenotazioni risultano **pagate** da sole, l'agenzia riceve la ricevuta e tu un avviso. Un secondo pagamento per lo stesso importo (due schede aperte) viene **rimborsato da solo**. Finché i pagamenti non sono attivi (*Incassi dal*, [sezione 20](#20-da-fare-prima-del-lancio-e-a-gennaio)) la carta non si offre: resta il bonifico.
- **Segnare un bonifico arrivato**: **Conti › Fatture › Emesse** › la fattura › **Incasso e solleciti**: scegli il giorno in cui è arrivato e *Bonifico* o *Altro*, poi **Segna come incassata**. Le prenotazioni della fattura risultano pagate e l'agenzia riceve una ricevuta; nell'elenco la fattura passa a *Incassata*. Se sbagli, **Annulla l'incasso registrato** (non per i pagamenti con carta: lì serve un rimborso da Stripe e una nota di credito).
- **Solleciti automatici**: se la fattura è scaduta e non risulta incassata, l'agenzia riceve un'email con importo, IBAN, causale e il link per pagare con carta. Il **primo** parte **1 giorno dopo la scadenza**, poi **uno ogni 7 giorni, al massimo 3**; ogni invio arriva anche a te. Si regolano (o si spengono) in **Sito › Impostazioni › Fatturazione elettronica › Pagamenti e tempi** (*Solleciti automatici delle fatture scadute*, *Primo sollecito dopo la scadenza*, *Poi un sollecito ogni*, *Al massimo*). Nella scheda della fattura **Invia ora un sollecito** lo manda subito, anche prima della scadenza (un promemoria gentile). Nell'**Agenda** un avviso rosso ricorda *N fatture scadute e non incassate*.
- **Limite da sapere**: il sito non vede i bonifici sul conto: **li segni tu**, uno a uno dalla scheda della fattura o in blocco **caricando l'estratto conto** ([Incassi dalla banca](#incassi-dalla-banca-lestratto-conto-in-csv)). Se l'agenzia ha già pagato ma tu non l'hai ancora registrato, il sollecito la invita a ignorarlo e a rispondere con la data.

### Estratto conto mensile
Chi lavora con più fatture al mese vuole sapere, a colpo d'occhio, **quanto deve ancora** e a cosa si riferisce. Nella sua area, in **Fatture › Estratto conto**, l'agenzia sceglie un mese (frecce *Mese precedente / successivo*, *Mese in corso*) e vede:

- **Il riepilogo**: *saldo iniziale* (all'inizio del mese), **fatture emesse**, **note di credito**, **incassi** e *saldo finale* (a fine mese, o a oggi per il mese in corso), e — in rosso — quanto di quel saldo è **già scaduto**. Un saldo negativo è un **credito dell'agenzia** (ha pagato più del dovuto, o la nota di credito è arrivata dopo l'incasso): lo dice.
- **I movimenti del mese**, uno per riga e in ordine di data, con il saldo che cresce o cala: la fattura (con la scadenza), la nota di credito (e la fattura che storna), l'incasso (bonifico, carta, altro). Il numero della fattura apre il PDF.
- **Le fatture ancora da pagare** a fine mese, con scadenza e giorni di ritardo, il pulsante **Come pagare** (la pagina di pagamento, anche con carta) e le coordinate del bonifico con la causale.
- **I servizi del mese**, per data di servizio, con lo stato: *Fattura N/AAAA* (e se è incassata), *Pagato con carta*, *Da fatturare*, *In programma*, *Penale di annullo*. In calce un promemoria: **quanti servizi già svolti non sono ancora in una fattura**, e per quanto, così l'agenzia sa cosa le arriverà.
- **Scarica il PDF** (nella lingua dell'agenzia: italiano, inglese, spagnolo o giapponese, con intestazione e dati della guida) **Scarica per Excel (.xlsx)** e **Scarica in CSV**, con saldo iniziale, movimenti e saldo finale, per la contabilità dell'agenzia. Il file **Excel** ha **date e importi veri** (si ordinano e si sommano) e colonne larghe quanto serve; il **CSV** è testo, e un foglio di calcolo non sa quanto allargare le colonne: se l'agenzia lo apre in Excel, le **date possono comparire come «####»** finché non allarga la colonna. Per questo l'Excel è la scelta per chi lavora a mano, il CSV per chi lo importa in un programma di contabilità. Lo stesso vale per l'**elenco delle prenotazioni** (*Scarica l'elenco per Excel* accanto al CSV).

**Come si calcola il saldo.** È la somma dei movimenti, e conta solo ciò che l'agenzia deve pagare *a te*: di una fattura entra **la parte ancora da pagare** (bonifico o contanti; ciò che aveva già pagato con la carta al momento della prenotazione no). Una **nota di credito** toglie fino a quanto restava da pagare su quella fattura (la parte pagata con carta si rimborsa sulla carta, non tocca il saldo); se storna la fattura per intero e non era ancora pagata, la fattura non è più da pagare nemmeno per il bollo. Un **incasso** toglie quanto era da pagare (con il bonifico, al netto delle note di credito già ricevute; con la carta, per l'intero). Le **bozze** e le fatture **scartate da SdI** non contano finché non sono emesse. Il sito non vede i bonifici sul tuo conto: **fino a quando non segni una fattura come incassata** (dalla sua scheda, o da **Incassi dalla banca**) per l'agenzia risulta ancora aperta.

**Email mensile (spenta di base).** In **Sito › Impostazioni › Regole di prenotazione** accendi **Estratto conto mensile alle agenzie** e scegli il **giorno** (da 1 a 28; di base il 3). Da quel giorno, alle 9 (Venezia), ogni agenzia approvata riceve l'**estratto conto del mese scorso** per email, nella sua lingua, con il PDF in allegato, il saldo, l'eventuale scaduto e il link alla pagina. Se lo accendi a metà mese, il mese scorso parte **subito** (alla prima occasione dopo le 9). Parte **una volta sola per agenzia e per mese**, e **solo se c'è qualcosa da dire** (movimenti nel mese o un saldo ancora aperto, anche a credito); se la posta non funziona riprova dopo mezz'ora. Ogni agenzia può **non riceverlo** con la spunta in fondo alla pagina *Estratto conto* (compare solo quando l'invio è acceso).

**Per te.** Nella scheda di un partner approvato (**Clienti › Partner**) il pulsante **Estratto conto** apre quello che vede l'agenzia, mese per mese, con PDF, Excel e CSV; in fondo **Manda ora** lo spedisce all'agenzia (utile per sollecitare un pagamento senza aspettare il mese dopo) e ti dice quando è stato mandato l'ultima volta.

### Guida e FAQ per le agenzie
Al **primo accesso** l'agenzia vede, sulla prima pagina, una **finestra di benvenuto** con i cinque passi in breve (benvenuto, come prenotare con adulti, bambini e infanti, opzioni e date libere, pacchetti e preventivi, modifiche, annullo e fatture) e il pulsante **Inizia il giro**. Il giro è **interattivo e si fa sul sito vero**: un riquadro con il punto evidenziato dice cosa cliccare (*Nuova prenotazione*, scegliere servizio, persone e un giorno, un orario, i numeri di adulti e bambini, poi *Fatture*) e **va avanti quando si clicca davvero**, anche cambiando pagina. I passi sulle opzioni, sui pacchetti e sull'annullo si leggono e si prosegue con *Avanti*. **Non prenota mai nulla**: si ferma sempre prima di confermare, e **finché il giro è in corso i pulsanti che prenotano o opzionano sono grigi e non si premono** (*Vai al pagamento*, *Opziona*, *Aggiungi al pacchetto*, *Conferma* di un'opzione o di un pacchetto): passando il mouse un suggerimento spiega perché, e anche un invio da tastiera viene fermato. Appena il giro finisce o lo si abbandona (*Esci dal giro*) tornano normali, senza ricaricare la pagina. Si **può uscire in ogni momento** (*Esci dal giro*, Esc; *Salta* nella finestra iniziale); se si cambia pagina per conto proprio, un riquadro offre di riprendere. Finito o saltato, **non compare più da solo**; ogni collaboratore del [team](#più-persone-per-agenzia-team) ha il suo primo accesso. Se il browser non può aprire la finestra (o JavaScript è spento) la prima pagina mostra al suo posto un riquadro con **Fai il giro** e **No, grazie**.

Si **rivede quando si vuole** dalla pagina **Guida e FAQ** (pulsante nella *Panoramica* e voce nel piè di pagina): lì ci sono i cinque passi scritti per intero, il pulsante **Rivedi il giro dell'area** (rifà il giro interattivo) e **14 domande frequenti** in cinque gruppi (prenotare, opzioni e date libere, modifiche e annullo, pagamenti e fatture, account). I testi sono in italiano, inglese, spagnolo e giapponese e li puoi ritoccare in **Sito › Testi** (chiavi `tut.*`, `tour.*`, `faq.*` e `help.*`). Le risposte non citano cifre che cambiano (durata delle opzioni, rimborsi): rimandano a *Tariffe e condizioni*.

**Per vederlo come lo vede un'agenzia nuova** apri la sandbox ([SIMULAZIONI](SIMULAZIONI.md)): *Serenissima Travel* (`elena@serenissima-travel.example`) è approvata e **non ha ancora visto il giro**. Se la tua sandbox è di prima di questa funzione, **al riavvio** (`npm run sandbox`) l'agenzia viene aggiunta da sola, senza toccare gli altri dati.

### Listino dedicato
Nella stessa pagina, **Listino dedicato**: scrivi il prezzo per ogni **tour B2B** a prezzo fisso (vuoto = la tariffa del tour, meno lo sconto % se c'è). **Salva il listino**. *Copia il listino da…* parte da un altro partner e copia anche le tariffe a ore.

**Tariffe a ore dedicate** (subito sotto): per **guida, assistente in loco, tour leader e meet & greet** scrivi, **scaglione per scaglione** (per esempio guida 2, 4 e 8 ore) e per l'**ora in più**, quanto paga **solo quel partner**. **Salva le tariffe a ore**.
- **Vuoto = la tariffa agenzie** di *Sito › Tariffe a ore*, **meno lo sconto %** del partner (arrotondato ai 5 € successivi). Una cifra dedicata invece **non si sconta ancora**: vale così com'è.
- Puoi dedicare **solo qualche cifra** (per esempio solo il meet & greet): le altre restano com'erano.
- **Festivi, notturno e auricolari** si calcolano sulla cifra dedicata, come per tutti; un servizio più lungo di uno scaglione usa lo scaglione e l'ora in più dedicati.
- L'agenzia vede **le sue cifre** nelle tabelle di *Tariffe e condizioni*, nel calcolatore e nel prezzo di ogni prenotazione e preventivo. Le prenotazioni **già fatte non cambiano**.
- La colonna **Applicato** mostra cosa pagherà; il segno *dedicato* distingue le cifre scritte da te.

### Politica di annullo per ogni partner
Sotto **Politica di annullo** decidi fino a **3 scaglioni**: «fino a *N giorni/ore* prima dell'inizio: rimborso *X*%». Esempio: *fino a 7 giorni prima 100%; fino a 3 giorni prima 50%*; dopo l'ultimo scaglione **non si rimborsa nulla**.
- Il rimborso **non può aumentare** avvicinandosi al servizio. Due scaglioni di fila con la **stessa percentuale** si fondono in uno solo (*50% fino al 18 dic* e *50% fino al 22 dic* diventano un unico *50% fino al 22 dic*): anche la regola della **data lontana** ([Opzioni](#opzioni-tenere-una-data-senza-pagare)) non aggiunge righe doppie.
- Usa i **Modelli** per partire da uno schema pronto; **Svuota** torna alla regola predefinita del sito (**Sito › Impostazioni**: ore di cancellazione dei partner). In fondo vedi un **esempio con date vere** di cosa vedrà il partner.
- Chi paga a fattura riceve una **penale** pari alla parte non rimborsata: la trovi in **Fatture › Da fatturare**. Chi paga con carta riceve il **rimborso parziale** in automatico.
- La politica vale per le prenotazioni **fatte dopo** il salvataggio: ogni prenotazione conserva quella di quando è stata creata. *Copia la politica da…* la ricopia da un altro partner.


### Segnalazioni tra agenzie (passaparola)
Le agenzie si passano volentieri i contatti: nella **Panoramica** dell'area agenzie c'è il riquadro **Segnala un'agenzia collega**, con un messaggio già scritto (nella lingua della pagina) e il collegamento al modulo *Richiedi accesso partner*. Si manda con **WhatsApp**, **email**, **Copia il collegamento** o, da telefono, il menu di condivisione.
- Il collegamento contiene un **codice** dell'agenzia che segnala (non è un dato personale): chi lo apre vede nel modulo «*Ti ha segnalato Lagoon DMC*». Il codice si crea la prima volta che l'agenzia apre la Panoramica.
- **L'approvazione resta manuale**: l'agenzia segnalata arriva in *Da approvare* come tutte le altre, tu fai le verifiche (Partita IVA compresa). Non c'è nessun vantaggio automatico, né per chi segnala né per chi si registra.
- Tu lo vedi: nell'**email** «Nuova richiesta partner» (riga *Segnalata da*), nell'**elenco** dei partner (*segnalata da…*) e nella **scheda** (*Segnalata da* e, per chi segnala, *Ha segnalato*). Nel riquadro l'agenzia vede solo quante ne ha segnalate.
- Un codice sbagliato, o di un'agenzia non approvata o sospesa, si ignora: il modulo funziona come sempre. Il messaggio non contiene prezzi o tariffe.
- Se un giorno vuoi premiare chi porta nuove agenzie (uno sconto, per esempio), parlane prima con il commercialista: il sito per ora si limita a ricordare chi ha segnalato.

## 15. Statistiche

**Conti › Statistiche** è il cruscotto dell'attività.

**Filtri** (in alto, sul telefono sotto *Periodo personalizzato e altri filtri*): **periodo** (questo mese, mese scorso, 30 o 90 giorni, quest'anno, anno scorso, tutto, oppure *Dal–Al*), **base del periodo** (*data del servizio* oppure *data di prenotazione*), **canale** (privati / partner), **partner**, **tour**. Tutti i numeri della pagina seguono gli stessi filtri.

**Numeri del periodo** (con la variazione rispetto al periodo precedente di pari durata):
- **Venduto**: valore delle prenotazioni confermate, dopo gli sconti. **Prenotazioni**, **Persone**.
- **Scontrino medio** (anche separato privati/partner), **Valore medio per persona**, **Anticipo medio di prenotazione** (giorni tra prenotazione e servizio), **Quota partner** (peso delle agenzie sul venduto).
- **Incassato** (denaro ricevuto, al netto dei rimborsi), **Da incassare** (fatture e pagamenti sul posto in attesa), **Sconti concessi**, **Pagato con buoni regalo**.
- **Annullamenti**: prenotazioni annullate, **tasso di annullo**, **rimborsi**, **penali** (trattenute o da fatturare).
- **Fatturato emesso**: dal modulo Fatture (fatture meno note di credito), per data di emissione.

**Dettagli**: **andamento nel tempo** (per giorno, settimana, mese o anno secondo la lunghezza del periodo), **per prodotto**, **per partner**, **per canale**, **per metodo di pagamento**, **per lingua del cliente**, **per giorno della settimana**; **portafoglio futuro** (già prenotato nei prossimi 30/60/90 giorni); **buoni regalo** (venduti e saldo da onorare), **uso dei codici sconto**, **programmi di più giorni**.

**Esporta CSV**: una riga per prenotazione (di ogni stato) con gli stessi filtri, da aprire in Excel o Fogli Google.

**Come leggerle, qualche esempio**
- *Quale tour rende di più?* **Per prodotto**, periodo «Ultimi 90 giorni» o «Quest'anno».
- *Quanto pesano le agenzie?* **Quota partner** e **Per partner**.
- *In che giorni lavoro di più?* **Per giorno della settimana**.
- *Quanto devo ancora incassare dalle agenzie?* **Da incassare**.
- *Gli annulli sono troppi?* **Tasso di annullo**, poi filtra per partner o tour.

In fondo alla pagina, **Come sono calcolati i numeri** spiega ogni definizione.

## 16. Impostazioni

**Sito › Impostazioni** ha cinque sezioni, ciascuna con il suo pulsante **Salva questa sezione** (le modifiche valgono subito). Se un campo non è valido, nulla viene salvato e vedi quale correggere.

- **Attività e contatti**: nome del sito, nome per i documenti, email di contatto, **email che riceve le notifiche**, telefono, **WhatsApp** (solo cifre con prefisso, es. `393331234567`; vuoto = nascosto), Instagram, **Partita IVA**, abilitazione di guida turistica, indirizzo. Compaiono nel piè di pagina, nelle email, nei voucher e nei PDF.
- **Regole di prenotazione**: cancellazione gratuita per privati e partner (ore), preavviso minimo (in certi periodi può essere diverso: [Periodi](#periodi-con-regole-particolari-alta-stagione)), anticipo massimo (giorni), pausa tra due servizi, passo degli orari liberi, blocco dell'orario durante il pagamento, **promemoria al cliente la sera prima** (sì/no e a che ora), **pagamento il giorno del servizio** (sì/no) e **Incassi dal** (la data di partenza degli incassi online: vedi [sezione 20](#20-da-fare-prima-del-lancio-e-a-gennaio)).
- **Nuove agenzie**: l'interruttore dell'**approvazione automatica** con Partita IVA verificata (vedi [Controllo della Partita IVA](#controllo-della-partita-iva-vies)); di partenza è acceso.
- **Opzioni per le agenzie**: se le agenzie possono opzionare, la **tabella** «tour fra almeno N giorni → opzione di D giorni» (fino a 7 righe; di partenza: da 120 giorni 28, da 90 giorni 21, da 60 giorni 14, da 30 giorni 10, da 14 giorni 5, da 7 giorni 3, da 3 giorni 1; chi ha già salvato la propria tabella la conserva e aggiunge le righe a mano), la scadenza al più tardi (ore prima del servizio), il numero massimo di opzioni aperte per agenzia e quanto prima della scadenza parte il promemoria. Vedi [Opzioni](#opzioni-tenere-una-data-senza-pagare).
- **Prenotazione ferma per le date lontane** (stessa sezione, *Opzioni per le agenzie*): per spingere le agenzie a **opzionare** invece di prenotare e poi dimenticarsi di annullare (liberandoti la data all'ultimo), se il servizio è fra più di **21 giorni** la prenotazione diretta è cancellabile gratis solo per **48 ore** dalla prenotazione; poi si rimborsa il **50%** fino al normale termine gratuito (per esempio 3 giorni prima), e dopo valgono gli scaglioni di sempre. Vale anche quando l'agenzia **conferma un'opzione** (le 48 ore ripartono da quel momento). Nel pagamento l'agenzia vede un avviso con le date e l'**opzione in evidenza** («Consigliato per le date lontane»). Giorni, ore e percentuale si cambiano lì; con l'interruttore spento torna il normale termine di cancellazione gratuita. Non vale per le prenotazioni che registri tu dall'agenda.
- **Buoni regalo, programmi e recensioni**: validità e importi dei buoni, acconto e validità dei preventivi dei programmi, richiesta di recensione dopo il tour (sì/no, link per recensire su Google e Tripadvisor, ora d'invio) e **Pagina con tutte le recensioni** (il link che compare accanto ai commenti sul sito).
- **Copia automatica**: se la copia di sicurezza giornaliera fuori dal server è accesa, a che ora parte e quante copie tenere ([sezione 17](#copia-giornaliera-fuori-dal-server)); dove metterla si imposta sul server.
- **Fatturazione elettronica**: dati del cedente (nome o denominazione, codice fiscale, indirizzo), regime, IVA, natura, bollo (e **chi lo paga**: di base lo assorbi tu, indicato in fattura ma non addebitato; la spunta nelle bozze si cambia fattura per fattura), rivalsa INPS, ritenuta, diciture, IBAN, scadenze, buoni regalo, prima data fatturabile.

Come funziona:
- Ogni campo mostra il valore in uso. Se è diverso da quello della configurazione del server, sotto leggi **Predefinito: …**.
- **Ripristina i valori predefiniti** (a fondo sezione) annulla le modifiche di quella sezione e torna ai valori del server.
- Cambiando l'**email di contatto** anche le notifiche la seguono, **se andavano già a quell'indirizzo**.

Quello che non è qui: password del pannello, chiavi di Stripe, posta in uscita (SMTP), PEC per SdI, indirizzo del sito ([sezione 18](#18-online-aggiornamenti-e-cosa-non-si-cambia-dal-pannello)).

## 17. Backup e ripristino

Prenotazioni, clienti, fatture, tour, articoli, pagine, testi, impostazioni e foto stanno **solo sul server**. Una copia sul tuo computer ti protegge se il server si rompe o se cancelli qualcosa per errore.

**Scaricare la copia.** **Aiuto › Backup › Scarica la copia completa (.zip)**. Dentro trovi:
- `guida.sqlite`: il database con tutto, in una «fotografia» coerente;
- `media/`: le foto caricate;
- `contenuti.json`: tour, articoli, pagine e testi in formato leggibile (utile per consultarli o copiarli);
- `LEGGIMI.txt`: le istruzioni per il ripristino.

La copia **non contiene** la chiave dell'accesso a due passaggi né i codici di emergenza ([sezione 2](#sicurezza-del-pannello-due-passaggi-e-dispositivi)): restano solo sul server, e un ripristino non li cambia.

**Quando.** Dopo ogni grande modifica (nuovi tour, tante foto, cambio prezzi) e **almeno una volta al mese**. La pagina ti ricorda quando hai scaricato l'ultima. Conserva il file **al sicuro**: contiene **dati personali dei clienti** (non mandarlo per email, non lasciarlo su computer condivisi). Molti hosting fanno anche copie automatiche del disco: chiedi al tuo se sono attive, ma la tua copia resta l'assicurazione in più.

### Copia giornaliera fuori dal server
La copia che scarichi a mano si dimentica; quella automatica no. Ogni notte il sito prepara da solo **lo stesso zip** di *Scarica la copia completa* e lo mette **fuori dal server**: se il server si rompe o l'hosting chiude l'account, i tuoi dati sono altrove. Si gestisce in **Aiuto › Backup › Copia giornaliera fuori dal server**.

**Dove metterla.** Sul server (le variabili d'ambiente, come le chiavi di Stripe: [sezione 18](#18-online-aggiornamenti-e-cosa-non-si-cambia-dal-pannello)) indichi una o due destinazioni, poi riavvii:
- **Una cartella** (`BACKUP_DIR`): un disco o un NAS montato sul server, per esempio `/backups`. Con Docker dev'essere un volume diverso da quello dei dati, altrimenti si perde insieme a loro.
- **Un servizio di archiviazione online compatibile S3** (`BACKUP_S3_ENDPOINT`, `BACKUP_S3_BUCKET`, `BACKUP_S3_REGION`, `BACKUP_S3_ACCESS_KEY`, `BACKUP_S3_SECRET_KEY`; facoltative `BACKUP_S3_PREFIX` e `BACKUP_S3_PATH_STYLE`): Backblaze B2, Cloudflare R2, Wasabi, Scaleway, AWS S3… Crea un bucket **privato**, una chiave valida **solo per quel bucket** (lettura, scrittura, elenco) e scrivi i cinque valori. Esempi: Backblaze B2 → endpoint `https://s3.<regione>.backblazeb2.com` e regione come `eu-central-003`; Cloudflare R2 → endpoint `https://<account>.r2.cloudflarestorage.com` e regione `auto`.

**Provala subito.** Torna in **Aiuto › Backup** e tocca **Prova la connessione**: scrive un file piccolo, lo ritrova e lo cancella, e per ogni destinazione dice *Funziona* oppure cosa non va (chiavi sbagliate, bucket che non c'è, regione sbagliata, permessi…). Poi **Esegui una copia adesso**: parte in secondo piano (può durare qualche minuto, la pagina si aggiorna da sola) e alla fine mostra data, dimensione e durata.

**Quando e quante.** Di base ogni giorno alle **3** (ora di Venezia). In **Sito › Impostazioni › Copia automatica** scegli se è accesa, l'ora e quante copie tenere: le ultime **14** più, per ciascuno degli ultimi **6 mesi**, la più vecchia di quel mese (così puoi tornare indietro anche di mesi). Le altre si cancellano da sole, **ma solo i file con il nome delle copie automatiche** (`guida-backup-AAAA-MM-GG.zip`): nulla di ciò che metti di tuo nella stessa cartella o bucket viene toccato.

**Se qualcosa non va.** Se la copia della notte non riesce il sito **riprova ogni mezz'ora** (al massimo quattro volte al giorno), mostra l'errore nella pagina, mette una voce rossa in **Agenda › Da fare** e ti scrive **un'email** (una volta, poi un promemoria ogni tre giorni se il guasto continua). Se per tre giorni non parte nessuna copia compare un avviso. Con due destinazioni, se una fallisce l'altra ha comunque la sua copia, e l'errore dice quale.

**Ripristinare da una di queste copie.** Nella tabella **Copie presenti** tocca **Scarica** (per il servizio online il sito genera un indirizzo che vale cinque minuti), poi segui **Ripristina da una copia** qui sotto. **Aggiorna l'elenco** rilegge cosa c'è davvero sulla destinazione.

**Da sapere**
- La copia contiene i **dati personali dei clienti**: usa un bucket **non pubblico**, una chiave limitata a quel bucket, un'area europea e la cifratura a riposo del servizio. Il sito non cifra lo zip per conto suo.
- Non contiene la chiave dell'accesso a due passaggi (resta sul server) né le chiavi del servizio, che stanno solo nelle variabili d'ambiente.
- Lo zip comprende anche le **foto**: con molte foto pesa di più, e ogni notte viene caricato intero.
- Se il server è spento all'ora scelta, la copia parte appena torna acceso (lo stesso giorno).
- La **copia a mano** resta, e vale ancora farla dopo una grande modifica o prima di un ripristino.

### Ripristinare una copia

**Aiuto › Backup › Ripristina da una copia**: scegli lo zip che avevi scaricato e premi **Carica e controlla**. Il sito controlla il file e ti mostra **cosa cambierebbe**: quanti tour, articoli, prenotazioni, fatture… ci sono adesso e quanti nella copia. **Finché non confermi, non cambia nulla.** Poi scegli che cosa ripristinare:

- **Solo i contenuti** (la scelta consigliata): tour e prezzi, articoli, pagine, testi del sito e foto tornano come nella copia. **Non tocca** prenotazioni, clienti, partner, buoni regalo, fatture, feedback, orari e impostazioni. È quella giusta per rimediare a una modifica sbagliata. Un tour che ha già delle prenotazioni non sparisce mai, anche se la copia non lo conosce; le foto che hai già restano in libreria.
- **Tutto**: sostituisce ogni dato con quello della copia. Serve per rimettere in piedi il sito dopo un guasto o su un server nuovo. **Quello che è successo dopo la data della copia sparisce dal pannello** (prenotazioni, buoni regalo, partner, fatture emesse…): la pagina ti dice quante cose sono, per esempio *«2 prenotazioni, 1 fattura emessa»*. I pagamenti restano comunque su Stripe e le fatture già mandate a SdI restano valide, ma il sito non le conoscerebbe più: dovresti rimetterle a mano e **non emettere nuove fatture finché non hai ricontrollato la numerazione** con il commercialista. Qualche cliente potrebbe anche ricevere di nuovo un'email automatica (promemoria, richiesta di recensione).

Per confermare scrivi **RIPRISTINA** nella casella e premi **Ripristina**. Il pulsante **Annulla, non cambiare niente** butta via il file caricato.

**Se hai ripristinato la copia sbagliata.** Prima di ogni ripristino il sito salva da solo com'era: le ultime tre copie compaiono in **Copie salvate prima di un ripristino**. **Torna a questa versione** ti riporta com'era prima (con la stessa anteprima e la stessa conferma); **Scarica (.zip)** te la dà come file, uguale a una copia normale.

Qualche accortezza:
- Fallo **quando nessuno sta prenotando** (per esempio la sera): durante il ripristino, che dura pochi secondi, una prenotazione in corso potrebbe sbagliare.
- Il file caricato resta sul server **al massimo un'ora** e si cancella appena confermi o annulli. Il limite è 1 GB.
- Carica solo copie scaricate da **questo** sito. Il sito rifiuta file che non sono copie sue, danneggiati o fatti da una versione più recente (in quel caso aggiorna prima il sito). Le copie fatte da una versione più vecchia si aggiornano da sole.
- Se l'hosting limita la dimensione dei caricamenti e lo zip non sale, usa il ripristino a mano.

**Ripristino a mano** (con il sito **spento**, sul server; serve se il pannello non è raggiungibile): 1) sostituisci `guida.sqlite` nella cartella dei dati e cancella gli eventuali `guida.sqlite-wal` e `guida.sqlite-shm` accanto; 2) copia la cartella `media/` nella cartella dei dati; 3) riavvia il sito. Se non sei pratico, falla fare a un programmatore con questo zip alla mano.

## 18. Online, aggiornamenti e cosa non si cambia dal pannello

**Il sito ha bisogno di un server** (non è una pagina statica: prenotazioni e pagamenti devono essere sempre aggiornati). Requisiti: Node.js 22.13 o superiore, un **disco persistente** per la cartella dei dati (`DATA_DIR`, nel Docker è `/data`) e HTTPS.

**Cosa sta nella configurazione del server** (variabili d'ambiente, nel pannello del tuo hosting; dopo ogni modifica il servizio si riavvia). Sono **cose tecniche o segrete**, per questo non stanno nel pannello:

| Variabile | A cosa serve |
|---|---|
| `ADMIN_PASSWORD` | password del pannello (senza virgolette) |
| `SESSION_SECRET` | firma delle sessioni (lunga e casuale; non cambiarla senza motivo: scollega tutti) |
| `BASE_URL` | indirizzo pubblico del sito (`https://…`), usato nei link delle email |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | pagamenti con carta |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_SECURE`, `MAIL_FROM` | spedizione delle email |
| `SALES_SMTP_HOST`, `SALES_SMTP_PORT`, `SALES_SMTP_USER`, `SALES_SMTP_PASS`, `SALES_SMTP_SECURE` | facoltative: la posta della tua casella `info@…` per le email del Commerciale ([sezione 21](#21-commerciale-cercare-agenzie-e-tour-operator)) |
| `PEC_SMTP_*`, `SDI_PEC_ADDRESS` | invio delle fatture a SdI dalla tua PEC |
| `DATA_DIR`, `PORT`, `NODE_ENV`, `TRUST_PROXY` | dove stanno i dati e come gira il server |
| `BACKUP_DIR`, `BACKUP_S3_ENDPOINT`, `BACKUP_S3_BUCKET`, `BACKUP_S3_REGION`, `BACKUP_S3_ACCESS_KEY`, `BACKUP_S3_SECRET_KEY`, `BACKUP_S3_PREFIX`, `BACKUP_S3_PATH_STYLE` | dove mettere la copia giornaliera fuori dal server ([sezione 17](#copia-giornaliera-fuori-dal-server)); `BACKUP_AUTO`, `BACKUP_HOUR`, `BACKUP_KEEP_DAYS`, `BACKUP_KEEP_MONTHS` sono i valori di partenza di orario e rotazione (si cambiano dal pannello) |
| `UMAMI_WEBSITE_ID`, `UMAMI_SRC` | statistiche di visita anonime (facoltative) |
| `TRANSLATE_PROVIDER`, `TRANSLATE_API_KEY` | traduzione automatica dei commenti (`deepl` o `google`): vedi sotto |
| `GOOGLE_WALLET_ISSUER_ID`, `GOOGLE_WALLET_KEY_FILE` | «Aggiungi a Google Wallet»: vedi sotto |
| `APPLE_WALLET_PASS_TYPE_ID`, `APPLE_WALLET_TEAM_ID`, `APPLE_WALLET_CERT_FILE`, `APPLE_WALLET_KEY_FILE`, `APPLE_WALLET_WWDR_FILE` | «Aggiungi ad Apple Wallet»: vedi sotto |

Le variabili che corrispondono ai campi di **Sito › Impostazioni** (contatti, regole, fatturazione…) restano valide come **valori predefiniti**: se un campo è stato cambiato dal pannello, vince il pannello. La sezione **Impostazioni** è l'unico posto da cui cambiarli.

**Controllo delle Partite IVA (VIES).** Il sito interroga il servizio gratuito **VIES** della Commissione europea (`ec.europa.eu`): **non serve nessuna chiave**, basta che il server possa fare richieste HTTPS verso l'esterno (se il tuo hosting limita le connessioni in uscita, `ec.europa.eu` va permesso). Se il servizio non risponde nessuno resta bloccato: la scheda dell'agenzia dice *Non verificata* e il sito riprova da solo dopo un'ora ([come si legge l'esito](#controllo-della-partita-iva-vies)).

**Pagamenti con carta, Apple Pay, Google Pay, PayPal.** Il pulsante dice *Paga ora online* perché il cliente paga su una pagina ospitata da **Stripe** e non solo con la carta: i metodi che attivi nella **dashboard di Stripe** (*Impostazioni → Metodi di pagamento*: carte, Apple Pay, Google Pay, PayPal, Klarna, bonifici online…) compaiono da soli, secondo il Paese e il dispositivo del cliente, senza toccare il sito. Scegli metodi **a conferma immediata**: quelli che confermano in giorni (addebito SEPA, bonifici) lasciano lo slot occupato in attesa. Il webhook di Stripe (`https://tuodominio.it/api/stripe/webhook`) va configurato una volta.

**Email sul tuo dominio (per esempio `tours@davidetomio.it`).** Un account **Posteo non permette di usare un dominio proprio**: gli indirizzi sono solo quelli di Posteo (`@posteo.net`, `.de`, `.eu`…; controlla sul loro sito se è cambiato). Non serve però cambiare provider per avere le notifiche (nuova prenotazione, richiesta di registrazione di un'agenzia, opzioni…): vanno **a qualsiasi indirizzo**, anche il tuo Posteo, impostato in **Sito › Impostazioni › Attività e contatti › Email che riceve le notifiche**. Per avere un indirizzo del tuo dominio:
- **per ricevere**: quasi tutti i registrar offrono l'**inoltro gratuito** (`tours@davidetomio.it` → il tuo indirizzo Posteo), così i clienti scrivono a un indirizzo professionale e leggi tutto in Posteo;
- **per inviare** le email del sito (conferme, voucher, fatture) con il tuo dominio come mittente serve un servizio di posta che lo permetta: una casella del dominio presso il tuo hosting/registrar, oppure un servizio di invio email (per esempio Brevo, Resend o Mailgun, con piani gratuiti per volumi piccoli). Inserisci i dati SMTP nelle variabili `SMTP_*` e il mittente in `MAIL_FROM=Davide Tomio <tours@davidetomio.it>`, e attiva **SPF e DKIM** del dominio (il servizio ti dice come) altrimenti le email finiscono nello spam.
Con Posteo come mittente (`MAIL_FROM` con un indirizzo `@posteo.net`) il sito funziona, ma i clienti vedono un indirizzo che non è il tuo dominio.

**Email commerciali da `info@`.** Le presentazioni del [Commerciale](#21-commerciale-cercare-agenzie-e-tour-operator) possono partire da un indirizzo diverso da quello delle conferme: lo scegli dal pannello, in **Commerciale › Coda email › Da quale indirizzo partono**. Se il servizio con cui parte la posta del sito ha **verificato il tuo dominio**, di solito accetta ogni indirizzo di quel dominio e basta scrivere lì `info@tuodominio.it`. Se invece `info@` è una casella con le sue credenziali SMTP e vuoi che le email partano proprio da lì, scrivile in `SALES_SMTP_*` sul server: le commerciali usano quella posta, le conferme restano come sono.

**Traduzione automatica dei commenti** (facoltativa). Serve una chiave di **DeepL** (piano gratuito: 500.000 caratteri al mese, di solito più che sufficienti) o di **Google Traduttore**: imposta `TRANSLATE_PROVIDER=deepl` (oppure `google`) e `TRANSLATE_API_KEY=…`. Il sito traduce in background **solo i commenti che hai scelto di mostrare** e conserva le traduzioni; se il servizio non risponde riprova dopo un po' e nel frattempo mostra l'originale. I testi dei commenti pubblici vengono inviati al servizio di traduzione che scegli: citalo nella privacy.

**Wallet del telefono: «Aggiungi a Google Wallet» e «Aggiungi ad Apple Wallet»** (facoltativi, solo per i clienti **privati** con prenotazione confermata e servizio non ancora finito). Nella pagina della prenotazione compaiono i pulsanti per salvare un **pass** con tour, data, orario, punto d'incontro e un codice; si apre anche senza connessione e sul telefono compare al momento giusto. **Ogni piattaforma si accende da sola quando ha tutti i dati; senza, il pulsante non compare.** Il pass è una fotografia della prenotazione: se poi viene annullata, quello già salvato sul telefono non si aggiorna da solo.
- **Google Wallet** (gratuito): 1) crea l'**account emittente** nella *Google Pay & Wallet Console* (`pay.google.com/business/console`) e annota l'**Issuer ID**; 2) in *Google Cloud* crea un progetto, abilita la **Google Wallet API**, crea un **account di servizio** e scarica la sua chiave in formato **JSON**; 3) nella Wallet Console, in *Utenti*, aggiungi l'indirizzo dell'account di servizio; 4) metti il file JSON sul server (fuori dalla cartella pubblica) e imposta `GOOGLE_WALLET_ISSUER_ID` e `GOOGLE_WALLET_KEY_FILE=/percorso/chiave.json`. All'inizio Google lavora in **modalità prova**: solo gli account che aggiungi come *tester* nella Console possono salvare il pass; per aprirlo a tutti chiedi l'**accesso alla pubblicazione** dalla Console (Google controlla i dati dell'attività, in genere pochi giorni).
- **Apple Wallet** (richiede l'**Apple Developer Program**, 99 $ l'anno): 1) in *Certificates, Identifiers & Profiles* crea un **Pass Type ID** (per esempio `pass.it.davidetomio.prenotazione`) e genera il suo **certificato**; 2) scarica anche il certificato intermedio **Apple WWDR** (G4); 3) convertili in PEM sul tuo computer: `openssl x509 -inform DER -in pass.cer -out pass.pem`, `openssl x509 -inform DER -in AppleWWDRCAG4.cer -out wwdr.pem` e, se hai la chiave in un file `.p12`, `openssl pkcs12 -in Certificati.p12 -nocerts -out pass.key` (se la chiave è protetta da una frase, indicala in `APPLE_WALLET_KEY_PASSPHRASE`); 4) metti i tre file sul server e imposta `APPLE_WALLET_PASS_TYPE_ID`, `APPLE_WALLET_TEAM_ID` (lo trovi nel tuo account Apple), `APPLE_WALLET_CERT_FILE`, `APPLE_WALLET_KEY_FILE`, `APPLE_WALLET_WWDR_FILE`. **Il certificato scade dopo un anno**: allora il pulsante sparisce e va rinnovato dal tuo account Apple.
- Se un pulsante non compare, guarda i **log** del sito all'avvio: una riga `[wallet] … non attivo: …` dice che cosa manca o non va.

**Aggiornare il sito (il codice).** I contenuti **non passano da qui**. Quando c'è una nuova versione del codice (nuove funzioni, correzioni):
- se l'hosting è collegato al repository GitHub, si aggiorna da solo quando cambia il ramo `main`, oppure con il pulsante *Deploy* / *Redeploy*;
- altrimenti, sul server: aggiorna il codice (`git pull`), `npm ci --omit=dev` e riavvia.
- Un aggiornamento **non cancella** né sovrascrive i contenuti: sono nella cartella dei dati, che deve restare sul disco persistente. Prima di un aggiornamento importante scarica un **backup**.
- Un **server nuovo con la cartella dei dati vuota** riparte con il contenuto iniziale (tour e testi d'esempio): ripristina prima il tuo backup.

**Quando serve un programmatore**: nuove funzioni (per esempio più guide con calendari separati, un nuovo tipo di prodotto), una nuova lingua, modifiche allo stile, collegamenti con altri servizi.

## 19. Quando qualcosa non va

**Non riesco a entrare nel pannello**
- La password è quella della variabile `ADMIN_PASSWORD`, **senza virgolette né spazi**. Dopo averla cambiata il servizio va riavviato.
- Se la variabile è vuota in produzione il pannello è **disattivato**: impostala e riavvia.
- Sul computer di prova (`npm run sandbox`) la password è `admin`.
- **Con i due passaggi attivi il codice non viene accettato**: controlla che l'**ora del telefono sia in automatico** (un orologio sfasato di più di mezzo minuto non va), scrivi il codice che l'app mostra **adesso** (ognuno vale una sola volta: se lo hai appena usato aspetta il successivo) e che sia quello del pannello giusto se l'app ne ha più d'uno. Dopo **5 errori** il secondo passaggio si blocca per un po' (15 minuti la prima volta, fino a 6 ore): la pagina dice fino a che ora, e **durante il blocco non passa nulla**, nemmeno un codice di emergenza. Se non puoi aspettare e non hai né telefono né codici: `npm run admin:2fa-off` sul server ([sezione 2](#sicurezza-del-pannello-due-passaggi-e-dispositivi)).
- **Dopo un aggiornamento mi chiede di nuovo la password**: può capitare una volta quando cambia il modo in cui il sito riconosce le sessioni, o dopo aver cambiato `ADMIN_PASSWORD` o attivato i due passaggi. È normale.

**Ho cambiato qualcosa ma sul sito non lo vedo**
- Ricarica la pagina (sul telefono: chiudi e riapri il browser). Le modifiche dal pannello sono immediate; le **foto** hanno una copia in cache e il browser può mostrare la vecchia per qualche istante.
- Controlla di aver toccato **Salva** e di non aver ricevuto un messaggio rosso.
- Un tour **nascosto**, un articolo in **bozza** o scritto in un'altra lingua non compaiono.
- Hai modificato i file della cartella `content/` del codice? Dopo il primo avvio non vengono più letti: usa il pannello.

**Da computer non vedo il menu laterale (☰)**: è normale. Su uno schermo largo le voci stanno nella barra in alto; il menu laterale compare solo su schermi stretti (telefono, tablet o finestra ristretta) e contiene le stesse voci. Quando un'agenzia è dentro, la barra in alto mostra solo le sue voci di lavoro.

**La Partita IVA di un'agenzia risulta «Non verificata» o «Non valida»**: *Non verificata* vuol dire che VIES (o il servizio del paese dell'agenzia) non ha risposto: il sito riprova da solo dopo un'ora, oppure tocca **Verifica ora** nella scheda; se succede sempre, controlla che il server possa raggiungere `ec.europa.eu` ([sezione 18](#18-online-aggiornamenti-e-cosa-non-si-cambia-dal-pannello)). *Non valida* può essere un errore di battitura o un'azienda aperta da poco: scrivi all'agenzia ([come si legge l'esito](#controllo-della-partita-iva-vies)). Per i paesi fuori dall'UE non c'è controllo automatico.

**Un'agenzia dice che il collegamento dell'invito non funziona**: guarda **Clienti › Partner › Inviti**. *Scaduto* (14 giorni) o l'email non è mai arrivata: tocca **Rinvia** e manda il nuovo collegamento. *Annullato*: invitala di nuovo. *Registrata*: ha già creato l'account con quel collegamento (che vale una volta sola) e deve **accedere** da *Login agenzie* con la sua email e la sua password (c'è *Password dimenticata*). Se l'agenzia aveva già un account, il sito non permette l'invito.

**Un'agenzia dice che il preventivo non parte per email, o che il cliente non lo vede**: l'email parte dal sito, quindi vale quanto detto per le [email](#19-quando-qualcosa-non-va) (**Aiuto › Posta inviata** e le variabili `SMTP_*`). Altre cause: lo stesso preventivo è già stato mandato **5 volte**, l'agenzia ne ha mandati più di **20 nell'ultima ora** o a quell'indirizzo ne sono già partiti **3 oggi**; il preventivo è **scaduto** (si ricava dalla data: l'agenzia ne prepara uno nuovo) o è stato **eliminato** (il collegamento smette di funzionare); il cliente ha già risposto (non si risponde due volte). Il PDF e il collegamento non mostrano mai la tariffa dell'agenzia.

**Un collaboratore non riceve l'invito, o non riesce a entrare**: controlla la *Posta indesiderata* e **Aiuto › Posta inviata** (se l'email non è partita il titolare lo vede e può usare *Rinvia l'invito*). Il collegamento vale **7 giorni** e una volta sola: se è scaduto il titolare lo rinvia dalla pagina **Team**. Se il titolare riceve *«Questo indirizzo è già usato per un altro accesso»*, quell'email è già di un'altra agenzia o di un altro collaboratore: serve un altro indirizzo. Chi ha dimenticato la password usa *Password dimenticata* con la **sua** email; chi ha cambiato agenzia deve essere tolto dal vecchio team prima di essere invitato nel nuovo. Se l'agenzia è **sospesa** o non ancora approvata, anche i collaboratori vedono solo la pagina di stato.

**Un'agenzia non riesce a cambiare persone, data o ore da sola**: la prenotazione è **pagata con carta**, **già incassata**, ha una **fattura già preparata**, ha un **prezzo concordato** da te, il servizio è **già iniziato**, oppure il **periodo di annullo gratuito è finito** (allora può solo aumentare persone od ore, sullo stesso orario). Nella scheda vede il motivo e può scriverti; se vuoi accontentarla tu, annulla la prenotazione scegliendo **senza penale** (*Rimborsa tutto*) e registrala di nuovo dall'agenda con le nuove persone o la nuova data.

**Un'agenzia non riesce a prenotare o opzionare il pacchetto**: un servizio non è più libero (lo vede segnato in rosso: lo toglie e riprova), due servizi si sovrappongono nello stesso giorno, oppure uno dei servizi è **troppo vicino** per l'opzione (si prenota direttamente) o ha superato il **limite** di opzioni aperte. Il pacchetto non si prenota a metà: se non riesce, nessun servizio viene bloccato.

**Un'agenzia non riesce a opzionare**: l'opzione non c'è se il tour è **troppo vicino** (meno di 3 giorni con la tabella iniziale), se l'agenzia ha già il **numero massimo** di opzioni aperte, se è **spenta per quell'agenzia** (**Clienti › Partner › Opzioni**) o per tutto il sito (**Impostazioni › Opzioni per le agenzie**). In tutti i casi l'agenzia vede il motivo e può prenotare direttamente.

**I pulsanti del wallet non compaiono**: sono solo per i clienti **privati**, con prenotazione **confermata** e servizio **non ancora finito**, e solo se hai configurato la piattaforma ([sezione 18](#18-online-aggiornamenti-e-cosa-non-si-cambia-dal-pannello)).

**I commenti non vengono tradotti**: la traduzione è facoltativa e serve una chiave ([sezione 18](#18-online-aggiornamenti-e-cosa-non-si-cambia-dal-pannello)); riguarda solo i commenti che hai scelto di mostrare sul sito. Se il servizio dà errore, **Clienti › Feedback** mostra l'ultimo errore e il sito riprova da solo.

**Un prezzo o una regola non cambia per una prenotazione già fatta**: è voluto, ogni prenotazione conserva le condizioni di quando è stata creata.

**Le email non arrivano ai clienti / a me**
- **Aiuto › Posta inviata** mostra le email tentate. Se in alto c'è *«SMTP non configurato»* le email **non partono**: imposta le variabili `SMTP_*` e `MAIL_FROM` sul server.
- Usa un mittente del tuo dominio con SPF/DKIM, altrimenti finiscono nello spam. Chiedi ai clienti di controllare la cartella *Posta indesiderata*.

**Il cliente dice di non aver ricevuto il promemoria**: il promemoria parte solo per prenotazioni confermate fatte **almeno 24 ore prima** dell'inizio (clienti privati e agenzie). Nella scheda della prenotazione leggi lo stato (*inviato il…*, *non verrà inviato*, *parte la sera prima*). Se le email non partono in generale, vedi sopra.

**Un cliente ha pagato ma non ha la conferma**: guarda **Agenda › Prenotazioni** (tab *Tutte*, ricerca per email). I pagamenti con carta si confermano quando arriva l'avviso di Stripe (webhook): se **mai** funziona, controlla il webhook nella dashboard di Stripe. Se lo slot è stato preso nel frattempo il cliente viene **rimborsato in automatico** e avvisato.

**Il calendario collegato non si aggiorna**: **Disponibilità › Calendari collegati › Sincronizza ora**. Se non va, ricopia l'indirizzo segreto iCal da Google Calendar.

**Ho cancellato per errore un tour, un articolo o una pagina**: non c'è un cestino. Rimedio: la **copia di sicurezza** più recente. Con **Aiuto › Backup › Ripristina da una copia › Solo i contenuti** rimetti tour, articoli, pagine, testi e foto com'erano, senza toccare le prenotazioni (vedi [sezione 17](#17-backup-e-ripristino)); `contenuti.json` dentro lo zip contiene gli stessi testi in forma leggibile, se ti serve solo ricopiare qualcosa. Per i tour con prenotazioni il sito non permette l'eliminazione: si nascondono.

**La copia automatica non parte o non riesce**: apri **Aiuto › Backup** e tocca **Prova la connessione**: per ogni destinazione dice cosa non va. Cause comuni: *la chiave segreta non corrisponde* (una delle due chiavi è sbagliata o ha spazi in più), *il bucket non esiste* (nome o endpoint sbagliati), *regione sbagliata*, *accesso negato* (la chiave non ha i permessi di scrittura ed elenco su quel bucket), *cartella non scrivibile* (permessi del disco montato), *spazio esaurito*. Dopo aver corretto le variabili sul server riavvia il sito. Se non c'è nessuna destinazione la pagina te lo dice e mostra come impostarla; se è tutto a posto ma non parte, controlla che sia **accesa** in *Sito › Impostazioni › Copia automatica* e che il server sia acceso all'ora scelta.

**Il sito è lento o non risponde**: è un problema del server o dell'hosting; guarda i *log* nel pannello dell'hosting e chiedi aiuto con le ultime righe di errore.

## 20. Da fare prima del lancio e a gennaio

### Prima di aprire la Partita IVA: riempire l'agenda senza incassare
Finché non hai la Partita IVA non puoi incassare, ma puoi già prendere **appuntamenti** per le date in cui lavorerai. È la modalità **pre-apertura**: la accendi scrivendo la data di apertura in **Sito › Impostazioni › Regole di prenotazione › Incassi dal** (per esempio il giorno in cui apri la Partita IVA) e **Salva questa sezione**. Finché quella data non arriva:

- il sito accetta prenotazioni **solo per le date da quel giorno in poi** (prima non lavori), e la home, la pagina *Prenota* e il pagamento lo spiegano con un avviso;
- **non si paga online**: niente carta, e **buoni regalo** e **acconti dei programmi** restano sospesi;
- i **clienti privati** prenotano **senza pagare** e saldano **di persona il giorno del servizio** (contanti o carta al punto d'incontro): la prenotazione è confermata subito, con voucher ed email;
- le **agenzie** prenotano **a fattura** (nessun pagamento) oppure **opzionano** la data ([Opzioni](#opzioni-tenere-una-data-senza-pagare));
- nell'**Agenda** un avviso azzurro ti ricorda che gli incassi non sono ancora attivi.

**Quando arriva la data degli incassi, il pagamento online si accende da solo**: i clienti che avevano prenotato per pagare di persona trovano nella pagina della loro prenotazione il pulsante **Paga ora online** (finché il servizio non è iniziato) e possono pagare in anticipo con il rimborso automatico, come tutti. Per riattivare subito gli incassi basta **svuotare** il campo *Incassi dal*.

> Questa è una funzione tecnica, **non un parere fiscale**: cosa si può fare prima dell'apertura (per esempio prendere prenotazioni per le date successive, senza anticipi) va **confermato dal commercialista**. Per le prenotazioni già prese prima dell'apertura, le fatture si emettono **dopo** la data di apertura: imposta anche **Prima data fatturabile** in *Fatturazione elettronica*.

**Prima del lancio**
- [ ] **Tour e prezzi veri** (Sito › Tour B2C, Tour B2B e Listino): i tour d'esempio sono segnaposto. Controlla orari, durate, punti d'incontro, lingue.
- [ ] **Tariffe a ore** (Sito › Tariffe a ore): le cifre iniziali sono un punto di partenza. Rivedi prezzi, supplementi e giorni festivi, **confermali col commercialista** e fai una prova col calcolatore (*Prova il calcolatore*).
- [ ] **Foto vere**: copertine dei tour, foto della home, il tuo ritratto in *Chi sono*, anteprima social (Sito › Immagini).
- [ ] **Testi**: rileggi *Chi sono*, gli articoli, le domande frequenti (Sito › Pagine, Blog, Testi).
- [ ] **Pagine legali** riviste dal commercialista o da un consulente.
- [ ] **Contatti**: email, telefono, WhatsApp, Instagram in **Impostazioni › Attività e contatti**.
- [ ] **Google e i motori di ricerca**: finché tour, prezzi, foto e testi sono di prova, tieni **acceso** l'interruttore **Nascondi il sito ai motori di ricerca** (**Impostazioni › Attività e contatti**): il sito dice a Google di non indicizzarlo (e nell'Agenda compare un avviso azzurro che te lo ricorda). **Il giorno del lancio spegnilo** e poi, su **Google Search Console**, aggiungi `davidetomiovenice.it` (verifica con un record TXT sul DNS), invia la mappa `https://…/sitemap.xml` e controlla che le pagine compaiano. Se te ne dimentichi il sito resta invisibile su Google.
- [ ] **Stripe**: prima in modalità test (carte di prova), poi **in modalità reale** con il webhook configurato; **SMTP** funzionante. Fai una prenotazione di prova e un rimborso (in reale, con un importo piccolo).
- [ ] **Orari di lavoro**, giorni di chiusura e **calendario personale** collegato (Agenda › Disponibilità).
- [ ] **Dominio e HTTPS**, `BASE_URL` corretto, disco persistente, **primo backup**.
- [ ] **Copia automatica fuori dal server** (Aiuto › Backup): indica una cartella o un bucket S3 privato, tocca **Prova la connessione** e **Esegui una copia adesso**; verifica che la copia compaia nell'elenco e che sappia scaricarla.
- [ ] **Accesso a due passaggi** (Aiuto › Sicurezza): attivalo, **stampa i codici di emergenza** e conservali; scegli una password del pannello lunga e unica.
- [ ] Se parti **prima della Partita IVA**: scrivi la data in **Incassi dal** e fai una prenotazione di prova da privato (deve proporre solo il pagamento di persona) e da agenzia (fattura o opzione).
- [ ] Opzioni per le agenzie: guarda la tabella in **Impostazioni › Opzioni per le agenzie** e decidi se ti vanno bene i giorni e il limite.
- [ ] **Scheda del giorno** (Agenda › Scheda del giorno): con una prenotazione di prova per domani controlla che la sera prima ti arrivi l'email con la scheda (orari, punto d'incontro, contatti, cosa incassare); in **Agenda › Da fare** controlla che compaiano le cose che aspettano te.
- [ ] **Incassi dalla banca** (Conti › Fatture › Incassi dalla banca): carica un **estratto conto vero** (il CSV della tua banca) con un paio di bonifici di prova e controlla che le colonne si riconoscano e che ti proponga le fatture giuste; se la tua banca usa un formato che non si legge, serve adattarlo.
- [ ] **Estratto conto mensile e calendario delle agenzie**: apri l'estratto conto di un'agenzia di prova (area agenzia › Fatture › Estratto conto: PDF, Excel e CSV) e decidi se accendere l'email di inizio mese (**Impostazioni › Regole di prenotazione**); controlla che l'indirizzo del **calendario sul telefono** (in fondo a *Prenotazioni*) si aggiunga al tuo calendario.
- [ ] **Inviti e Partita IVA** (Clienti › Partner): fai una prova con un tuo secondo indirizzo email. In **Inviti** invita quell'indirizzo, apri il collegamento da una finestra privata, registrati e controlla che l'account nasca **approvato** e che ti arrivi l'email con la riga **P.IVA**. Poi apri la scheda di un'agenzia con una Partita IVA **vera** e tocca **Verifica ora**: deve dire *Valida su VIES* (se dice sempre *Non verificata*, il server non raggiunge `ec.europa.eu`: [sezione 19](#19-quando-qualcosa-non-va)). Il collegamento con VIES è stato provato solo con risposte simulate: questa è la prova vera.
- [ ] **Commerciale** (Commerciale › Modelli ed Email): rileggi i tre modelli nelle lingue che userai davvero e adattali al tuo modo di scrivere (**fai rileggere a un madrelingua** quelli in spagnolo e giapponese); con **Mandami una prova** guarda come arrivano. Poi scrivi una presentazione a un tuo secondo indirizzo, apri in fondo il link *non ricevere più email* (la pagina deve chiedere conferma e, confermando, il contatto diventa *non scrivere*). Scegli da quale indirizzo partono (di solito `info@`, in **Commerciale › Coda email › Da quale indirizzo partono**) e fai la **prova di invio**; controlla che quel mittente abbia **SPF e DKIM** e **fai confermare** al consulente il testo del piede e l'uso dei contatti commerciali ([sezione 21](#21-commerciale-cercare-agenzie-e-tour-operator)). Tieni basso il tetto giornaliero (di base 15).
- [ ] **Segnalazione tra agenzie**: entra come agenzia di prova, apri la **Panoramica**, in fondo c'è **Segnala un'agenzia collega**: prova *Copia il collegamento*, apri il link in una finestra privata (deve dire *Ti ha segnalato…*), registrati con un secondo indirizzo e controlla che in **Clienti › Partner** compaia *segnalata da…* e che l'email a te abbia la riga *Segnalata da*.
- [ ] **Team di un'agenzia** (area agenzia › Team): con un'agenzia di prova invita un tuo secondo indirizzo email, apri il collegamento, scegli la password ed entra: fai una prenotazione e controlla in **Agenda › Prenotazioni** la riga *Prenotata da*; poi **Rimuovi** il collaboratore e verifica che non possa più entrare.
- [ ] **Preventivi online** (area agenzia › Preventivi): con un'agenzia di prova metti due servizi nel pacchetto, prepara un preventivo e mandalo a un tuo indirizzo; aprilo dall'email (il PDF deve aprirsi e **non deve mai comparire la tariffa dell'agenzia**), accettalo e controlla le email che arrivano a te e all'agenzia; poi *Rimetti i servizi nel pacchetto* e prenota.
- [ ] **Adulti, bambini e infanti**: fai una prenotazione di prova da privato su un tour condiviso con 2 adulti, 1 bambino e 1 infante: il pagamento deve dire *2 adulti · 1 bambino (metà) · 1 infante gratis*; controlla email, voucher e **Scheda del giorno** (compare «4 persone (2 adulti, 1 bambino, 1 infante)»). Decidi se ti vanno bene **12 e 3 anni** e il **50%**, e che gli infanti occupino un posto.
- [ ] **Dati di fatturazione e telefono**: chiedi l'accesso come agenzia (da una finestra privata): paese in elenco con ricerca, indirizzo, CAP e città obbligatori, telefono con prefisso (prova a cercare *Giappone*); poi prepara una fattura per quell'agenzia e controlla che intestatario e indirizzo siano **già compilati**. In **Fatture › Da fatturare** non devono comparire i privati che non hanno chiesto la fattura.
- [ ] **Il giro dell'area agenzie**: nella sandbox (o con un account nuovo) entra come *Serenissima Travel* e fai il giro: premi *Inizia il giro* e clicca dove indicato fino a *Fatture* (nessuna prenotazione viene creata); prova *Esci dal giro* a metà strada, ricarica (non deve tornare) e rivedilo da **Guida e FAQ**; controlla anche da telefono. Leggi le 14 domande: se qualche risposta non corrisponde a come lavori, correggila in **Sito › Testi**.
- [ ] **Lista d'attesa**: con due agenzie di prova in lista per la stessa data, in **Agenda › Lista d'attesa** trascina la seconda sopra la prima; libera la data e controlla che l'email *Si è liberata* arrivi per prima a quella che hai fatto avanzare.
- [ ] **Periodi con condizioni di annullo**: se in alta stagione vuoi condizioni diverse (per esempio Natale), scrivile nel periodo e verifica nel pagamento di una data di quel periodo, da privato e da agenzia, che le righe siano quelle e non ci siano due righe uguali.
- [ ] **Periodi** (Sito › Periodi): se hai un'alta stagione o degli eventi in cui non vuoi opzioni lunghe (o vuoi più preavviso), scrivili ora, con le date, prima che le agenzie comincino a opzionare.

**Quando apri la Partita IVA (gennaio)**
- [ ] In **Impostazioni › Attività e contatti**: **Partita IVA**, **abilitazione**, **indirizzo**, nome per i documenti.
- [ ] In **Impostazioni › Fatturazione elettronica**: dati del cedente, **regime** (forfettario o ordinario), **IVA e natura**, bollo, ritenuta/rivalsa, **IBAN**, **Prima data fatturabile** = giorno di apertura. **Fatti confermare ogni voce dal commercialista.**
- [ ] Decidi con il commercialista come trattare **clienti privati e stranieri**, **buoni regalo** e **penali di annullo**.
- [ ] Non emettere una fattura «di prova» su SdI (consumerebbe il numero 1): chiedi al commercialista come verificare il file prima.
- [ ] Imposta la **PEC** sul server se vuoi inviare a SdI da qui; altrimenti caricherai l'XML su *Fatture e Corrispettivi*.
- [ ] Se avevi usato *Incassi dal*: la data è passata (o il campo è vuoto), quindi controlla che nel pagamento compaia di nuovo **Paga ora online** e fai una prova con Stripe.

## 21. Commerciale: cercare agenzie e tour operator

**Commerciale** è il tuo piccolo gestionale per trovare agenzie, tour operator e DMC e portarli a prenotare da te: chi sono, con chi hai parlato, quando richiamare, cosa hai scritto loro, le visite e le videochiamate fissate. Sta nel menu in alto, con cinque schede: **Oggi**, **Contatti**, **Coda email**, **Modelli** e **Demo**. È collegato all'**Agenda** (gli appuntamenti compaiono lì) e all'**area agenzie** (da un contatto puoi invitare l'agenzia sul sito o creare subito il suo profilo). Nella sandbox ([SIMULAZIONI](SIMULAZIONI.md)) trovi otto agenzie d'esempio per provare tutto senza rischi.

### Il giro, in cinque passi
1. **Aggiungi i contatti**: uno alla volta oppure incollando un elenco da un foglio di calcolo ([sotto](#aggiungere-contatti)).
2. **Scrivi la presentazione**: a una sola agenzia, o a molte insieme (vanno in coda e partono da sole, poche al giorno), con il sollecito automatico se non rispondono ([sotto](#le-email-di-presentazione)).
3. **Registra** ogni telefonata, risposta o incontro nella scheda del contatto, scegliendo **quando ricontattare**.
4. **Ogni mattina apri Commerciale › Oggi**: ti dice chi richiamare, che appuntamenti hai e cosa è in coda.
5. Quando un'agenzia è pronta, **invitala sul sito** o **crea il suo profilo** ([sotto](#dal-contatto-allarea-b2b)): da lì lavora nell'area agenzie come ogni altro partner.

### Gli stati di un contatto
| Stato | Quando |
|---|---|
| **Da contattare** | l'hai appena aggiunto |
| **Contattata** | hai scritto (o chiamato senza risposta): il sito la porta qui da solo |
| **Potenziale** | ha risposto, ma solo con un «grazie, la contatteremo»: vale la pena tenerlo d'occhio, ma non c'è ancora una conversazione. Non riceve i solleciti |
| **In dialogo** | ci siete parlati davvero: telefonata fatta, incontro, videochiamata o appuntamento fissato. Se state scrivendo per fissarlo, mettilo a mano dalla scheda |
| **Invitata sul sito** | le hai mandato l'invito all'area agenzie |
| **Cliente** | ha un profilo B2B **approvato** (lo vede il sito: non devi farlo tu) |
| **Non interessata** | l'hai segnato tu: non ha più richiami e le email di presentazione in coda si annullano |

Lo stato **avanza da solo e non torna mai indietro** (tranne chi era *Non interessata* e poi ti risponde: torna *Potenziale*). Lo puoi cambiare a mano dalla scheda, o per più contatti insieme dall'elenco.

### Aggiungere contatti
**Commerciale › Contatti › Aggiungi**. Servono solo il **nome dell'agenzia**; il resto lo riempi quando lo sai: tipo (agenzia, tour operator, DMC, eventi…), paese e città, sito, email e telefono dell'agenzia, il **referente** (nome, ruolo, email, telefono), la **fonte** (dove l'hai trovata: *Fiera BIT*, *Google*, *passaparola*…), la **priorità** e la **lingua delle email**. La lingua si sceglie da sola dal paese e dal sito (un'agenzia `.it` riceve l'italiano, una `.jp` il giapponese; negli altri casi l'inglese): puoi cambiarla. Se c'è già un'agenzia con lo **stesso nome** (senza *S.r.l.* e maiuscole), lo **stesso sito** o lo **stesso indirizzo**, il sito te lo dice e non la raddoppia, a meno che tu scelga **crea comunque un contatto nuovo**.

**Importare un elenco** (**Contatti › Importa**): incolla le righe copiate da Excel o Google Fogli (o da un CSV). La prima riga può avere le intestazioni *Azienda, Tipo, Paese, Città, Sito, Email, Telefono, Referente, Ruolo, Email referente, Telefono referente, Lingua, Fonte, Priorità, Stato, Note* (anche in inglese); senza intestazioni l'ordine è *azienda, referente, email, telefono, sito, paese, città*. Premi **Controlla prima di importare**: vedi riga per riga cosa entra, cosa è già presente (e non si tocca) e cosa non è valido (un'email o un sito scritti male si scartano e te lo dice). Poi **Importa**. Al massimo 1000 righe alla volta; la **fonte** che scrivi vale per le righe che non ne hanno una. **Esporta CSV** scarica tutto in un foglio di calcolo.

**Dove cercare** (idee): gli elenchi dei soci delle associazioni di categoria; gli espositori delle fiere di settore, anche di quelle a cui non vai; le ricerche su Google e Maps per città o per mercato (*tour operator incoming Giappone*, *agenzie viaggi Padova*); LinkedIn; e le agenzie che già lavorano con te, che dall'area agenzie possono **segnalarti un'agenzia collega** ([sezione 14](#segnalazioni-tra-agenzie-passaparola)).

### Tasti rapidi (per lavorare veloce)
Nell'**elenco dei contatti** (colonna **Azioni rapide**), in **Oggi** e in cima alla **scheda di un contatto** ci sono dei tasti che fanno una cosa con un tocco, senza aprire nulla. Dopo il tocco **torni dov'eri** (l'elenco con i suoi filtri, *Oggi* o la scheda) e un messaggio dice cosa è successo.
- **Contattata**: finisce nel **registro** («Segnata come contattata»), aggiorna l'*ultimo contatto*, porta un contatto *Da contattare* a *Contattata* e **chiude un richiamo scaduto**.
- **Non risponde**: come sopra e fissa **un richiamo fra 3 giorni** («Ricontattare»).
- **+3 g**, **+1 sett** (e, in *Altro*, **+2 settimane**, **+1 mese**): **spostano il richiamo** a fra 3, 7, 14 o 30 giorni da oggi.
- In *Altro* (nell'elenco): **Ha risposto** (nel registro e il contatto passa a *In dialogo*), **Richiamo fatto** (toglie il richiamo), **Non interessata** (stato *Non interessata*, richiamo tolto ed email in coda annullate) e **Cancella** (chiede conferma: toglie il contatto con referenti e registro).
Gli stessi tasti, con più scelte (data a piacere, nota, referente) li trovi in **Registra** e in **Prossima azione** nella scheda.

### La scheda di un contatto
Tocca un contatto nell'elenco. Dall'alto:
- **Prossima azione**: cosa fare e quando (*Richiamare Anna per il listino, il 12*). Con **+3 giorni, +1 settimana, +2 settimane, +1 mese** la rimandi con un tocco; **Fatto** la toglie.
- **Registra**: una telefonata, una chiamata senza risposta, una risposta ricevuta, un messaggio (WhatsApp, LinkedIn…), un incontro, una videochiamata o solo una nota. Finisce nel **Registro**, aggiorna *ultimo contatto* e lo stato, e puoi scegliere **quando ricontattare** (e per fare cosa). Se c'è stato uno scambio (una risposta, una telefonata, un incontro, una videochiamata), il **vecchio richiamo si chiude da solo**, anche se era fissato più avanti: scegli tu un nuovo richiamo, se serve. Una chiamata senza risposta o un messaggio mandato chiudono solo un richiamo già scaduto.
- **Dati** (**Modifica i dati**), **Referenti** (più persone per agenzia, con ruolo, email, telefono e lingua; uno è il **principale**; **Scrivi** apre l'email per quella persona), **Profilo B2B sul sito**, **Appuntamenti**, **Email** (quelle scritte da qui, in coda e inviate) e il **Registro** di tutto ciò che è successo.
- In fondo: **Non scrivere più a questo contatto** e **Cancella il contatto**.

### Oggi: il giro di ogni mattina
**Commerciale › Oggi** riassume la giornata: i numeri in alto (*Da richiamare*, *Appuntamenti*, *Email in coda*, *Da contattare*), gli **appuntamenti** (anche quelli passati ancora da chiudere: *com'è andata?*), le agenzie **Da richiamare** (*Scaduti*, *Oggi*, *Nei prossimi giorni*, ciascuna con **Registra**, **Scrivi**, i pulsanti per rimandare e **Fatto**) e le agenzie **Da contattare per primi**, in ordine di priorità. Se hai già agenzie registrate sul sito che non sono tra i contatti, un avviso ti permette di **Aggiungile**.

### Appuntamenti e agenda
**Fissa un appuntamento** (da **Oggi**, dalla scheda del contatto o dall'**Agenda**): *Visita in azienda*, *Videochiamata*, *Telefonata* o *Altro incontro*, con giorno, ore (o *tutto il giorno*, per una trasferta), **dove** (un indirizzo o il collegamento della videochiamata) e note.
- **Togli queste ore dalle disponibilità del sito**: se spuntato, i clienti non possono prenotare in quella fascia (come per un impegno esterno). È già spuntato per visite, videochiamate e altri incontri, non per una telefonata breve; lo scegli tu caso per caso. Se l'appuntamento si sovrappone a una prenotazione o a un altro impegno, il sito te lo dice.
- Compare nell'**Agenda** (in blu, nel calendario e nell'elenco; non conta come *servizio* in *Oggi*), nella **Scheda del giorno** (come *Commerciale · Visita in azienda: …*, con referente, telefono e indirizzo) e nel **calendario sul telefono** (l'indirizzo in fondo all'Agenda). Oggi e domani compaiono anche in **Agenda › Da fare**.
- **Il richiamo segue l'appuntamento**: quando ne fissi uno, il richiamo dell'agenzia diventa l'appuntamento più vicino (per esempio «Visita in azienda, lunedì alle 15:00») e compare così in **Oggi**. Se lo sposti, lo annulli o lo segni *Fatto*, il richiamo si aggiorna: passa al successivo appuntamento, oppure si toglie. Un richiamo scritto da te e diverso dall'appuntamento non si tocca quando sposti o annulli.
- Quando è passato: **Fatto** (scrivi com'è andata e, se vuoi, quando ricontattare: finisce nel registro e porta il contatto *In dialogo*) oppure **Annulla** (le ore tornano prenotabili). **Modifica** sposta giorno, orario o luogo. Un appuntamento passato non chiuso ti viene ricordato in **Da fare**.

### Le email di presentazione
**I modelli** (**Commerciale › Modelli**): tre testi, **Presentazione**, **Sollecito** e **Dopo un incontro**, ciascuno in **italiano, inglese, spagnolo e giapponese**. Sono un punto di partenza: modificali come vuoi e **Salva**; **Torna al testo di partenza** annulla le tue modifiche. Nei testi puoi usare dei **segnaposto** tra doppie graffe (`{{saluto}}`, `{{nome}}`, `{{referente}}`, `{{agenzia}}`, `{{guida}}`, `{{firma}}`, `{{link_agenzie}}`, `{{link_registrazione}}`; l'elenco è sulla pagina) che il sito riempie per ogni agenzia; uno scritto male viene **rifiutato** al salvataggio, così non parte mai un'email con un buco. **Varianti della presentazione**: oltre alla presentazione di sempre (agenzie, tour operator, DMC) ci sono due schede, **Presentazione · pellegrinaggi** (uffici diocesani, parrocchie, operatori di turismo religioso) e **Presentazione · terza età e associazioni** (università della terza età, Amici dei Musei, Touring, FAI, circoli), scritte in italiano, inglese e spagnolo (in giapponese vale la presentazione di sempre). Il sito sceglie da solo la variante dal **Tipo** del contatto (*Pellegrinaggi e turismo religioso*, *Terza età*, *Associazioni culturali*, *Scuole e studenti*): tutti gli altri ricevono la presentazione di sempre. Nella pagina di controllo della presentazione a più contatti, sotto il nome compare il modello che userà; in coda e nello storico resta «Presentazione». Importando un CSV, la colonna *Tipo* («Ufficio diocesano pellegrinaggi», «Università della terza età», «Associazione culturale (Amici dei Musei)»…) viene riconosciuta da sola. **Mandami una prova** la spedisce a te. I testi in spagnolo e giapponese sono **bozze**: fai rileggere a un madrelingua. In fondo a ogni email il sito aggiunge **sempre**, e non si può togliere, chi scrive (nome, partita IVA e indirizzo dalle **Impostazioni**) e il **link per non ricevere più email**.

**Da quale indirizzo partono.** Di base le presentazioni partono dallo stesso mittente delle conferme di prenotazione: funziona, ma le risposte (e le risposte automatiche di assenza) possono finire a un indirizzo che non leggi, e se le agenzie le segnalano come spam ne soffrono anche le conferme. Meglio un indirizzo tuo, per esempio `info@`: in **Commerciale › Modelli › Impostazioni › Da quale indirizzo partono** scrivi l'**indirizzo mittente**, il **nome mostrato** (di base quello del sito), un eventuale **Rispondi a** (se vuoi che le risposte vadano altrove) e, se vuoi ritrovare nella tua posta ciò che hai mandato insieme alle risposte, una **Copia nascosta a** (il tuo indirizzo). Poi **Salva il mittente** e premi **Invia una prova da qui**: se il server di posta non accetta quel mittente il sito ti scrive il motivo (di solito il mittente non è consentito, oppure mancano SPF e DKIM). Dove sta il passaggio più facile:
- se il servizio con cui parte la posta del sito ha **verificato il dominio**, basta l'indirizzo, senza altre credenziali;
- se `info@` è una casella con **le sue credenziali SMTP** (il tuo hosting, Google Workspace…), mettile in `SALES_SMTP_HOST`, `SALES_SMTP_USER` e `SALES_SMTP_PASS` sul server ([sezione 18](#18-online-aggiornamenti-e-cosa-non-si-cambia-dal-pannello)): le commerciali usano quella posta, con la sua reputazione, e le conferme restano separate;
- se `info@` è solo un **inoltro** verso un'altra casella (per esempio Posteo), usalo comunque come mittente: le risposte arrivano nella casella a cui inoltra.
**Aiuto › Posta inviata** mostra, per ogni messaggio, da che indirizzo è partito.

**Scrivere a un contatto** (**Scrivi un'email** nella scheda, o **Scrivi** accanto a un referente): scegli **a chi** (un referente o l'indirizzo dell'agenzia: da qui non si scrive a nessun altro indirizzo), il **modello** e la **lingua**; il testo si prepara già con nome e agenzia e lo puoi cambiare. Poi:
- **Invia ora**, **Mettila in coda** (parte da sola, vedi sotto) oppure **Programmala per il giorno…**;
- **Sollecito**: spuntalo e l'email di richiamo parte da sola dopo il numero di giorni che scegli (di base 7), **solo se nel frattempo nulla è cambiato**; ne parte uno solo;
- **Mandami un'anteprima** la spedisce a te senza toccare il contatto.
Una volta inviata finisce nel **Registro**, il contatto passa a *Contattata* e il sito fissa il richiamo successivo.

**La presentazione a più agenzie**: in **Contatti** seleziona le agenzie (c'è *Seleziona tutti quelli in questa pagina*; filtra prima per paese, fonte o priorità) e premi **Scrivi la presentazione ai selezionati**. Il sito ti mostra **chi la riceve e in che lingua** (puoi cambiarla riga per riga; chi non ha un indirizzo, non vuole email o ha già una presentazione in coda è escluso e dice perché). Con **Metti in coda** partono da sole.

**Il sollecito a più agenzie**: nello stesso elenco, con le stesse agenzie selezionate, premi **Scrivi il sollecito ai selezionati** invece della presentazione. La pagina di controllo è la stessa, con una colonna in più, **Ultima email**, che dice per ognuna cosa le hai mandato e quando (*Presentazione il 20 ott 2026*, oppure *nessuna email inviata finora*) e avvisa se **è già stata sollecitata** (*sollecito già inviato il…*): sono righe che puoi lasciare o togliere. Ogni email usa il **modello «Sollecito»** (puoi cambiarlo in **Modelli**), nella lingua scelta riga per riga. Si mettono **in coda** come le presentazioni (stessi giorni, orari e tetto giornaliero) e un sollecito **parte solo se nel frattempo l'agenzia non ha risposto**: se il contatto è passato in *trattativa*, *cliente* o simili, viene **saltato da solo**. Restano esclusi (con il motivo) chi non ha un indirizzo, non vuole email, è «non interessata» o «cliente», **ha già risposto** (*in dialogo*, *invitata sul sito*: il sollecito sarebbe saltato comunque) o ha già un sollecito in coda; dopo un sollecito non ne parte un altro automatico. Una presentazione e un sollecito in coda per la stessa agenzia non si ostacolano.

**Contatti con una presentazione in coda.** Finché una email di presentazione o un sollecito è **in coda**, il contatto **non risulta più «Da contattare»**: esce da *Da contattare per primi* (in *Oggi*) e nell'elenco e nella scheda porta la pastiglia **Email in coda**. Quando l'email parte il contatto diventa *Contattata*; se la annulli torna *Da contattare*.

**Spostare il richiamo a più agenzie insieme**: nell'elenco *Contatti*, seleziona le agenzie (per esempio quelle da richiamare per telefono dopo il sollecito), scegli **Sposta il richiamo…** (fra 3 giorni, 1 settimana, 2 settimane, 1 mese) e premi **Applica**: il richiamo di tutte si sposta di quel tanto, contando da oggi, come il tasto *+3 g* di ciascuna.

**Da sollecitare.** Sono le agenzie *Contattate* da almeno i giorni scelti in *Modelli › Impostazioni › Giorni prima del sollecito* (di base 7), senza risposta, con un indirizzo a cui scrivere, senza email in coda e senza un sollecito già mandato (ne parte uno solo). Le vedi subito in **Oggi** (il riquadro *Da sollecitare* e l'elenco, con *Scrivi il sollecito*) e nell'elenco Contatti con la scheda **Da sollecitare**: selezionale e usa *Scrivi il sollecito ai selezionati*.

**Chi ha un sollecito in coda non si richiama.** Un'agenzia con una presentazione o un sollecito **in coda** esce da *Da richiamare* (in *Oggi*, nel numero e nel filtro): l'email parte da sola. Se l'email parte o la annulli, l'agenzia torna nell'elenco. Nell'elenco *Contatti* la riga non è più rossa e porta la pastiglia *Email in coda*.

**Email in coda e cambio di stato.** Se una presentazione o un sollecito è in coda e il contatto passa a *Potenziale*, *In dialogo*, *Invitata*, *Cliente* o *Non interessata* (a mano o perché ha risposto), le email a freddo in coda **si annullano subito**, senza aspettare l'orario di invio.

**Correggere il registro.** Ogni voce del registro ha un «Modifica»: puoi cambiare titolo, testo, giorno e referente, oppure toglierla. Stato e richiami non cambiano.

**Invio in massa alle agenzie ancora da contattare.** La scheda **Da contattare** (e il suo numero) mostra solo chi non ha già una presentazione in coda. Unita al filtro **Coda email › Con indirizzo email** ottieni esattamente le agenzie a cui scrivere ancora: seleziona tutte le righe e usa «Metti in coda». Il filtro **Coda email › Con email in coda** mostra invece chi è già in coda.

**La coda** (**Commerciale › Coda email**; orari, tetto e firma in **Modelli › Impostazioni**): le email in coda partono **dal lunedì al venerdì, dalle 9 alle 17** (ora di Venezia), **una alla volta con una pausa di 4 minuti** e **fino a 15 al giorno**; se la posta non risponde riprova dopo mezz'ora, al massimo tre volte. Dalla stessa pagina le **annulli** una per una, **metti in pausa** tutto l'invio (le email restano in coda) e, in **Come e quando partono**, cambi tetto, orari, pausa, giorni del sollecito e **firma**. **Prima di ogni invio il sito ricontrolla**: se nel frattempo l'agenzia non vuole più email, ha risposto o è diventata cliente, quell'email **salta** (la trovi nello storico con il motivo). Tieni il tetto basso: le presentazioni partono dallo stesso indirizzo delle conferme di prenotazione, e se le agenzie le segnalano come spam anche le conferme possono finire nella posta indesiderata.

#### Schede PDF dei tour

**Commerciale › Schede PDF** serve a preparare piccoli PDF in formato presentazione (16:9) che descrivono un tour: ogni pagina ha l'**intestazione del sito** in alto (nome, sottotitolo, recapiti) e i **dati d'impresa** in fondo, e dentro il titolo, i testi e le foto che scegli tu.

- **Nuova scheda**: parti vuota, oppure da uno dei tuoi tour (il sito copia titolo, descrizione, punti salienti, incluso e non incluso, durata e punto d'incontro: poi correggi quello che serve). La riga *Tariffa:* in «In pratica» resta da compilare.
- **Pagine**: a sinistra l'elenco, al centro la pagina da riempire. Scrivi direttamente nelle caselle e tocca il riquadro tratteggiato per scegliere una foto dalla libreria (o caricarne una). Le disposizioni sono: copertina, testo con immagine a destra o a sinistra, solo testo, tre immagini con testo, due colonne di testo (per esempio incluso e non incluso). Puoi aggiungere, spostare, duplicare ed eliminare pagine.
- **Testo**: gli elenchi si fanno con una riga che comincia con «- »; una riga vuota separa i paragrafi. Per il **grassetto** e il *corsivo* seleziona le parole e premi **G** o **C** sopra la pagina (il sito scrive gli asterischi: `**così**` e `*così*`; nel PDF diventano grassetto e corsivo; i due insieme non si possono). Il testo sta sempre al centro della casella, in verticale. Se un testo è troppo lungo, nel PDF diventa più piccolo e, se non basta, viene tagliato: dopo **Salva** il sito te lo segnala.
- **Anteprima PDF** apre il PDF vero in una nuova scheda; **Scarica il PDF** lo salva sul computer. Il disegno nel pannello è indicativo, l'anteprima è quella che conta.
- Le foto devono essere **JPEG o PNG** (quelle caricate dal pannello lo sono sempre).

**Un tour richiesto da una sola agenzia.** Per un'esigenza singola basta una scheda PDF e un preventivo (*Preventivi › Prepara un preventivo*): non serve aggiungerlo ai tour B2B del sito. Se invece lo proporrai a più agenzie, o vuoi che lo prenotino da sole dall'area riservata, aggiungilo tra i **Tour B2B** (*Sito › Tour B2B*) e rifai la scheda da lì.


**Se rispondono.** Il sito **non legge la tua posta**: le risposte arrivano alla casella del mittente che hai scelto (o, se non ne hai scelto uno, all'indirizzo delle notifiche). Appena rispondono, apri il contatto e **registra** *Ha risposto*: lo stato passa a *In dialogo* e i solleciti automatici non partono più.

**Non scrivere più.** Chi apre il link in fondo a un'email trova una pagina che **chiede conferma** (aprirlo da solo non basta: i programmi di posta che «controllano» i link non cancellano nessuno); confermando, il contatto diventa **non scrivere**: banda rossa nella scheda, nessuna email parte più, quelle in coda si annullano. Il divieto **vale per tutti i suoi indirizzi e resta anche se cancelli il contatto e lo importi di nuovo**. Se è un'agenzia a dirti a voce o per email di non scriverle più, usa **Non scrivere più a questo contatto**; se è lei a ricontattarti e vuole di nuovo le tue email, **Riabilita le email**.

> **Da far confermare.** Scrivere a un'azienda per presentare i propri servizi, il testo del piede (chi sei, perché ricevono l'email, come opporsi) e la conservazione di nomi e indirizzi dei referenti sono questioni di **privacy e comunicazioni commerciali**: il sito ti dà gli strumenti (piede obbligatorio, collegamento per opporsi, elenco di chi non vuole più email, esportazione e cancellazione dei dati), ma **falli confermare dal consulente** prima di partire, insieme all'informativa privacy del sito.

### Dal contatto all'area B2B
Nella scheda, il riquadro **Profilo B2B sul sito** offre due strade (se l'agenzia ha già un profilo, vedi lo stato, le prenotazioni confermate e il collegamento alla sua scheda partner):
- **Invia l'invito**: l'agenzia riceve un **collegamento personale** (vale 14 giorni e una volta sola) che apre la registrazione con l'indirizzo già fissato; registrandosi ha l'**account già approvato** ([Invitare un'agenzia](#invitare-unagenzia)). Il contatto passa a *Invitata sul sito* e, appena si registra, a *Cliente*. Un messaggio personale facoltativo compare nell'email.
- **Crea il profilo adesso**: per chi ti ha detto di sì a voce. Il sito crea subito l'account **approvato** con i dati del contatto; **nessuno conosce la password**: l'agenzia la sceglie da un collegamento (vale **7 giorni**, una volta sola) che il sito le manda per email (lo puoi togliere e copiare tu il collegamento, che si vede **solo in quel momento**). I **dati di fatturazione** li completa lei dalla sua area; finché mancano compaiono in **Agenda › Da fare**. Da subito puoi anche registrarle una prenotazione con **Registra una prenotazione di un'agenzia** (Agenda).

Il collegamento tra contatto e profilo si fa **da solo**: se un'agenzia si registra (dall'invito o da sola) con lo stesso indirizzo di un tuo contatto o di un suo referente, il contatto si aggancia al profilo e diventa *Cliente* (o *In dialogo*, se aspetta la tua approvazione). Nella scheda di un partner (**Clienti › Partner**) trovi **Contatto commerciale** per saltare alla scheda commerciale, oppure **Aggiungi ai contatti commerciali** se non c'è ancora; da **Oggi**, **Aggiungile** porta tra i contatti tutte le agenzie già registrate in un colpo solo.

### La demo per le agenzie
**Commerciale › Demo** ti dà un collegamento riservato a un'**area agenzie di prova**, da mostrare in videochiamata: **Apri la demo** e sei dentro come *Laguna Viaggi (demo)*, un'agenzia inventata che ha già **prenotazioni** in tutti gli stati (confermate, pagate con carta o a fattura, opzioni, annullate, già svolte), **fatture** (una pagata, una scaduta, una stornata con la nota di credito, una da pagare), tre **preventivi** (da inviare, inviato, accettato), un collaboratore, il pacchetto in preparazione e un programma di più giorni. I tour e le tariffe sono i tuoi, quelli veri: l'agenzia vede ciò che vedrebbe da cliente. Sotto il pulsante ci sono i collegamenti in italiano, inglese, spagnolo e giapponese.

- **Aprila in una finestra privata del browser.** Finché sei dentro la demo, il sito in quel browser è la demo (il pannello `/admin` resta sempre quello vero): in una finestra privata il tuo sito vero resta visibile nell'altra. Se il browser è rimasto dentro la demo e vuoi tornare al sito vero, premi **Esci dalla demo** o apri `/demo/exit`.
- In alto, su ogni pagina, c'è la fascia **«Area dimostrativa»**. **Ricomincia** cancella ciò che hai provato e riparte da capo con dati nuovi; **Esci dalla demo** torna al sito vero (da sola, dopo 8 ore, si esce).
- Dentro puoi fare tutto: prenotare, opzionare, annullare, preparare un preventivo, scaricare il PDF di una fattura, pagare con la carta (finta). **Niente di tutto questo esiste fuori dalla demo.**

**Cosa non è vero**, per costruzione (la demo è un'altra copia del sito, con il suo database in memoria):
- Nessun dato vero: agenzie, prenotazioni, fatture e contatti si creano da zero a ogni apertura e non toccano mai le tue statistiche, l'agenda, le disponibilità o la numerazione delle fatture. Del sito vero copia **solo** tour, tariffe, testi, immagini, orari di lavoro e regole di prenotazione.
- Nessuna email parte (né all'agenzia né a te), nessuna carta viene addebitata, nessuna fattura va a SdI.
- Le **fatture hanno dati fiscali inventati** (partita IVA, codice fiscale, IBAN e indirizzo di chi emette) e la dicitura «documento dimostrativo, nessun valore fiscale»; resta il nome del sito.
- Le date seguono il giorno in cui apri la demo («tra 6 giorni», «due settimane fa»): la mattina dopo si rifà da sola. Ogni riavvio del sito, o 3 ore senza usarla, la azzera.

Chi ha il collegamento entra senza password: se lo hai mandato a qualcuno e non vuoi più che entri, **Crea un nuovo collegamento** (il vecchio smette di funzionare subito). La chiave non finisce nelle copie di sicurezza.

### Cosa il Commerciale non fa
- **Non cerca le agenzie da solo** su internet e non legge la tua casella di posta: i contatti li aggiungi (o importi) tu, le risposte le registri tu.
- **Non allega file** alle email: la presentazione rimanda alla pagina del sito per le agenzie (**Per agenzie**), che è la tua vetrina.
- **Non scrive sul tuo calendario**: gli appuntamenti arrivano al telefono dal calendario in abbonamento, in sola lettura.
- I contatti stanno nel database: sono nella **copia di sicurezza** ([sezione 17](#17-backup-e-ripristino)); *Ripristina da una copia › Tutto* li sostituisce con quelli della copia e il controllo che precede il ripristino li conta (*Contatti commerciali*).

## 22. Appendice: formattare un testo

I testi lunghi (descrizione dei tour, articoli, pagine) usano un formato semplice. Sopra il campo trovi i pulsanti: **Grassetto**, **Corsivo**, **Titolo**, **Elenco**, **Link**, **Foto**; **Anteprima** mostra il risultato. Se preferisci scrivere a mano:

| Per ottenere… | Scrivi… |
|---|---|
| **grassetto** | `**grassetto**` |
| *corsivo* | `*corsivo*` |
| un titolo di paragrafo | `## Titolo` (su una riga a parte) |
| un titolo più piccolo | `### Titolo` |
| un elenco puntato | una riga per voce, ciascuna che inizia con `- ` |
| un elenco numerato | `1. prima`, `2. seconda`… |
| un link | `[testo del link](https://indirizzo)` |
| una foto | `![descrizione](/media/nome-del-file.jpg)` (meglio con il pulsante **Foto**) |
| una citazione | `> testo` |
| un nuovo paragrafo | lascia **una riga vuota** |

Non servono altre cose: niente codice, niente tabelle. Per **Punti salienti**, **Incluso** e **Non incluso** scrivi **una voce per riga**, senza simboli.
