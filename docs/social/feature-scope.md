## Sociale Digitale – Scope Iniziale

### Obiettivi
1. **Profili viventi**: identità con badge reputazione, timeline delle sessioni firmate, strumenti preferiti.
2. **Feed rituale**: flusso curato che privilegia gesture autentiche. Ogni post mostra badge “sessione verificata”, durata, replay veloce.
3. **Interazioni a mano**: reazioni e commenti sono mini canvas firmati (micro-note). Nessun testo digitato.
4. **Challenge e jam**: prompt tematici con sessioni collegate. Gli utenti possono contribuire a un “muro” condiviso.
5. **Moderazione condivisa**: ruoli Custodi e segnalazioni, con reputazione basata su validazioni e contributi.

### MVP Sociale
- Profili base con avatar, bio, contatore sessioni, feed personale.
- Feed principale (cronologico) con filtraggio per challenge/tag.
- Reazioni disegnate (sticker) + commenti a mano.
- Modulo challenge settimanale: prompt + board con entry collegate.
- Notifiche digest (resoconto giornaliero) per follow, reaction, inviti jam.

### Milestone
1. **Sprint A** – Profili + feed pubblico + viewer post.
2. **Sprint B** – Reazioni/Commenti a mano + challenge engine.
3. **Sprint C** – Notifiche e ruoli custodi, reputazione.

### Considerazioni tecniche
- Estendere schema `StrokeSession` con metadata social (visibility, challengeId, tags).
- Endpoint feed (`GET /api/feed?filter=...`), profili (`GET /api/profile/:id`).
- Storage reazioni: mini sessioni con stesso schema ma flag `reaction`.
- Notifiche: coda (Redis/BullMQ) + digest scheduler.

