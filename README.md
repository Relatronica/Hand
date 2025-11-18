## Hand – Social Network for Human Craft

### Vision
- Uno spazio digitale dove tutto è creato a mano, direttamente dentro l’app.
- Valorizza lentezza, autenticità e tracce personali (imperfezioni comprese).

### Esperienza Utente
- **Onboarding manifesto**: spiega regole “solo umano”.
- **Studio canvas**: editor nativo per scrittura/disegno con supporto penna, touch, mouse.
- **Feed sensoriale**: zoom sui dettagli del tratto, mostra metadata umani (tempo sessione, pressione media).
- **Rituali di pubblicazione**: prima di postare serve completare la sessione in-app; niente upload da file.

### Regole Chiave
- Contenuti creati esclusivamente all’interno del canvas proprietario.
- Ogni sessione registra stroke data (coordinate, pressione, velocità).
- Ogni output porta watermark e hash legati all’utente, dispositivo, timestamp.
- Se mancano i metadati o non coincidono, il contenuto viene rifiutato.

### Funzionalità Core (MVP)
1. **Canvas nativo** con livelli base, colori, strumenti semplici.
2. **Recorder stroke**: salva vettorialmente il gesto e genera immagine rasterizzata + metadata JSON.
3. **Profilo autore** con timeline, badge reputazione, prove di autenticità completate.
4. **Feed cronologico curato** con possibilità di replay del gesto (stroke playback).
5. **Moderazione community**: flag, revisione a campione, ruoli “Custode”.

### Stack Proposto
- **Frontend**: Next.js + TypeScript, libreria canvas (Paper.js o Fabric.js) + WebGL per replay.
- **Backend**: Node/NestJS o Fastify + PostgreSQL per utenti/post, S3 compatibile per media, Redis per code di moderazione.
- **Auth & sicurezza**: OAuth + WebAuthn per dispositivi fidati; firma dei payload stroke lato client con chiavi per-device.
- **ML Service**: microservizio Python (FastAPI) per classificare contenuti sospetti (AI vs human stroke texture).

### Difese Anti-AI
- Workflow chiuso: niente upload immagini.
- Stroke data obbligatorio, validato server-side.
- Watermark visibile + sigillo crittografico dentro i metadati.
- Classificatori texture + community review.
- Premi la coerenza (badge) per chi mantiene pattern organici nel tempo.

### Roadmap
1. **Sprint 0** – Manifesto + prototipo canvas isolato (settimana 1-2).
2. **Sprint 1** – Auth, profili, salvataggio stroke e replay (settimana 3-4).
3. **Sprint 2** – Feed + moderazione base + watermark (settimana 5-6).
4. **Sprint 3** – ML heuristics, badge reputazione, beta privata (settimana 7-8).
5. **Sprint 4** – Ottimizzazione mobile/tablet, storytelling di lancio pubblico.

### Prossimi Passi
- Convalidare il canvas MVP con un piccolo gruppo di illustratori/calligrafi.
- Definire policy legali (ownership, privacy metadata).
- Preparare dataset per addestrare modelli di rilevazione.
- Disegnare flusso di onboarding e regole direttamente nel prodotto.

### Privacy & Compliance (GDPR)
- **Consenso esplicito**: aggiungere nel manifesto di onboarding un passaggio dedicato al consenso art. 9 per il trattamento dei dati biometrici (stroke, pressione, hash), separato da T&C e sempre revocabile.
- **Privacy Center**: sezione in-app nel profilo per scaricare metadati/stroke, gestire preferenze di consenso, aprire richieste di accesso/cancellazione e spiegare l’impatto sul feed e sui badge.
- **Registro & DPIA**: mantenere un registro trattamenti e una DPIA aggiornata che copra canvas, feed, workflow anti-AI e microservizio ML; pubblicarne un estratto nei docs.
- **Retention & purge**: definire politiche di conservazione differenziate (bozze, post pubblicati, dataset ML) più job automatici per la cancellazione e audit trail verificabile.
- **Sicurezza tecnica**: cifrare a riposo stroke e watermark, gestire chiavi dedicate, loggare accessi al datastore, introdurre alert di anomalie e procedure incident response.
- **Vendor governance**: catalogare processori (storage, ML, analytics), firmare SCC/accordi di contitolarità dove serve e verificare periodicamente le loro misure di sicurezza.
- **Moderazione sicura**: fornire agli utenti “Custodi” viste pseudonimizzate, con accesso granulare e logging per revisioni dei contenuti.
- **Diritti utente**: canalizzare richieste GDPR via relatronica@gmail.com, con SLA 30gg e registrazione manuale nel registro trattamenti.

