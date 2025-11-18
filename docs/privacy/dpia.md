## DPIA – Hand

### 1. Scopo del trattamento
- Garantire autenticità dei contenuti tramite registrazione stroke, watermark, replay.
- Offrire funzionalità social (feed, profili, challenge, moderazione).
- Identificare contenuti sintetici con microservizio ML e community review.

### 2. Processi e sistemi coinvolti
- **Canvas & Recorder**: catturano coordinate, pressione, velocità, durata sessione.
- **Backend & Storage**: persistenza di stroke vettoriali, raster, hash, watermark.
- **Feed & Replay**: distribuzione pubblica del contenuto e metadati selezionati.
- **Moderazione & Custodi**: accesso a versioni pseudonimizzate per review.
- **ML Service**: analisi texture/gesture per rilevare automazioni.
- **Privacy Center**: gestione dei diritti, esportazione, revoca consensi.

### 3. Categorie di dati
- Biometrici comportamentali (stroke data).
- Identificativi (profilo autore, device fingerprint limitata, timestamp).
- Contenuti creativi (immagine rasterizzata, badge reputazione).
- Dati di moderazione (flag, esiti review).

### 4. Basi giuridiche
- Art. 6(1)(f) legittimo interesse a preservare autenticità.
- Art. 9(2)(a) consenso esplicito per dati biometrici raccolto nell'onboarding manifesto.
- Art. 28 accordi con responsabili per servizi infrastrutturali/ML.

### 5. Valutazione rischi
| Rischio | Probabilità | Impatto | Note |
| --- | --- | --- | --- |
| Compromissione dataset biometrici | Media | Alta | Necessaria cifratura, segregazione, logging accessi |
| Profilazione eccessiva | Bassa | Media | Minimizzare feature, documentare finalità |
| Trasferimenti extra-SEE non conformi | Media | Media | SCC e due diligence fornitori |
| Accesso improprio in moderazione | Media | Media | Pseudonimizzazione + audit trail |

### 6. Misure di mitigazione
- Cifratura a riposo (KMS dedicato) e TLS per transito.
- Tokenizzazione/pseudonimizzazione dei dataset usati per training ML.
- Policy di retention automatiche con purge job e attestazione.
- Access control RBAC e logging firmato per moderatori e staff.
- Privacy Center per esercizio diritti con automazione delle richieste.

### 7. Azioni pendenti
- [ ] Validare retention matrix con team legale.
- [ ] Completare penetration test sui bucket stroke.
- [ ] Redigere SCC + DPI con fornitori ML/hosting.
- [ ] Pubblicare estratto DPIA e registro trattamenti nei docs pubblici.

