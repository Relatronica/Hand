## UX Blueprint – Layer Social

### Esperienza
1. **Onboarding** – scegli ruolo (Autore, Custode, Osservatore). Mostra feed demo.
2. **Home/Feed** – hero con challenge corrente, feed mix (amici + scoperta) con indicatori autenticità.
3. **Profilo** – timeline sessioni, badge, strumenti preferiti, “handshake” (lista custodi che ti hanno validato).
4. **Post Detail** – canvas replay + layer commenti a mano, sezione metadata (digest, device, challenge).
5. **Challenge Room** – board con tutte le submission, contatore tempo restante.

### Componenti chiave
- **`FeedPostCard`**: anteprima raster + pill autenticità + CTA replay.
- **`ReactionPad`**: micro canvas per reazioni rapide, firma automatica.
- **`CustodianBadge`**: evidenzia utenti con ruolo di moderazione.
- **`ChallengeTicker`**: countdown + prompt.
- **`SocialSidebar`**: suggerimenti profili, inviti jam, notifiche digest.

### Microinterazioni
- Hover su post -> mostra replay loop.
- Firma reazione -> vibrazione/haptic, countdown breve prima invio.
- Notifiche -> timeline verticale, effetto “inking” per nuove.

### Roadmap UI
1. Aggiornare Home per includere feed e challenge ticker.
2. Creare profilo base (tab Timeline + About).
3. Aggiungere ReactionPad e comment layer al post viewer.
4. Implementare SocialSidebar con suggerimenti e notifiche.

