## Privacy Center – Specifiche

### Obiettivi
- Consentire agli utenti di esercitare i diritti GDPR senza uscire dall’app.
- Aumentare la trasparenza su come vengono trattati stroke, metadata e watermark.
- Fornire controlli granulari su consenso biometrico e preferenze di notifica legale.

### Flussi Principali
1. **Dashboard dati**  
   - Mostra conteggio sessioni, post pubblicati, badge attivi.  
   - Link per scaricare un pacchetto ZIP con stroke JSON, raster, metadata aggiuntivi.
2. **Gestione consensi**  
   - Toggle per consenso biometrico (art. 9) e per eventuali usi secondari (es. dataset ML).  
   - Stato della revoca con timestamp e reminder di effetti sul feed.
3. **Richieste diritti**  
   - Call to action verso l’indirizzo dedicato relatronica@gmail.com con indicazioni su cosa includere.  
   - Template email precompilato (subject, testo guida) e reminder SLA 30gg.  
   - Backoffice manuale per loggare le richieste ricevute e aggiornare il registro DPIA.
4. **Log sicurezza**  
   - Lista ultimi accessi da dispositivi fidati (basato su WebAuthn).  
   - Pulsante per invalidare sessioni e rigenerare chiavi del canvas.

### Requisiti Tecnici
- Disponibile nella sezione profilo (`/app/profile/privacy`), protetta da reautenticazione WebAuthn.
- API dedicate per export (`/api/privacy/export`) con rate limit e audit logging.
- Storage temporaneo cifrato per i pacchetti export (TTL 48h).
- Integrazione con job di retention per mostrare prossime cancellazioni programmate.

### UX Considerazioni
- Copia in linguaggio manifesto ma con riferimenti legali chiari.
- Offrire microcopy che spiega le conseguenze del toggle consenso (es. perdita replay pubblici).
- Inclusione di link rapidi a informativa privacy, DPIA summary e registro vendor.

