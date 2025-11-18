## Vendor & Transfer Registry

| Servizio | Ruolo | Dati trattati | Location | Garanzie richieste | Note |
| --- | --- | --- | --- | --- | --- |
| Object Storage (es. S3 compatibile) | Responsabile (art.28) | Raster, stroke JSON, watermark | UE preferita / fallback extra-SEE | SCC + cifratura server-side | Limitare accesso tramite bucket policy e MFA |
| PostgreSQL Managed | Responsabile | Profili utente, session metadata, badge | UE | SCC + audit SOC2/ISO | Abilitare TDE + backup cifrati |
| Redis / Queue | Responsabile | Token sessione, job moderazione | UE | DPA + controllo accessi | Nessun dato persistente dopo TTL |
| ML Service (FastAPI) | Contitolare o responsabile | Feature estratte da stroke, flag rischio AI | UE/extra-SEE | SCC + modello condiviso di sicurezza | Richiede pseudonimizzazione prima del trasferimento |
| Analytics (privacy-first) | Responsabile | Eventi aggregati onboarding/privacy center | UE | DPA + IP anonymization | Solo eventi necessari per misurare consensi |
| Incident Management (es. PagerDuty) | Responsabile | Log di allerta (pseudonimi) | Extra-SEE | SCC + limitazione dati | Non inviare stroke/raw metadata |

### Azioni operative
- Nominare referenti interni per ogni vendor e archiviarne i DPA firmati.
- Riesaminare annualmente le certificazioni (ISO 27001, SOC2) e le clausole SCC.
- Documentare nel registro trattamenti i flussi transfrontalieri e le basi giuridiche.
- Collegare questo registro alla check-list di onboarding fornitori nel workflow di procurement.

