## Layout Messaging – Hand Social

### Obiettivo
Portare l’esperienza verso un sistema di comunicazione simile a Telegram/Signal, ma con focus su contenuti disegnati e rituali di autenticità.

### Pattern proposto
1. **Sidebar conversazioni** (colonna sinistra 280px):
   - Liste jam/challenge e DM.
   - Avatar + ultimo gesto, badge “verified”.
   - CTA “Nuova sessione” in alto.
2. **Area conversazione** (colonna centrale flessibile):
   - Thread a bolle (messaggi = sessioni o reazioni).
   - Ogni messaggio mostra anteprima canvas + metadata (durata, strokes, digest).
   - Bottoniera in basso: ReactionPad inline, Input “nota scritta a mano”.
3. **Pannello studio** (colonna destra):
   - Canvas live per disegnare la prossima risposta.
   - Stats + firma + pulsante “Invia nel thread”.

### Micro-interazioni
- Scroll infinito con lazy replay su hover.
- Messaggi in arrivo con piccola animazione “inking”.
- Indicatori di presenza (custodi online) in header conversazione.

### Roadmap UI
1. Ridisegnare homepage per mostrare layout 3 colonne (sidebar, thread, studio).
2. Integrare feedStore come fonte messaggi del thread.
3. Rendere share panel → invio nel thread selezionato.

