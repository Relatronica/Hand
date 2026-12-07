# Redesign "carta" — tema chiaro + home feed sociale

## Ricerca repository

L'app è **tema scuro**, MUI v9, Next.js 14 App Router. L'utente vuole riallineare **tutta l'app** al mockup: tema chiaro "carta" (sfondo crema, testo inchiostro scuro, accento terracotta) e trasformare la route `/` in un feed sociale a 3 colonne, sostituendo l'attuale landing marketing (HeroBand + ConceptBoard + RitualTimeline + SignalTicker).

**Causa tecnica dei colori scuri dispersi:** oltre al tema MUI, 15 file usano valori hardcoded (`#050507`, `rgba(5,5,7,…)`, `alpha("#0c0c12",…)`, `CANVAS_BG` in 5 file canvas). Questi devono essere convertiti in equivalenti chiari o token di tema.

**Decisione colori (dal mockup):
- sfondo app `#f2ede3` (crema)
- superficie/carta `#fbf8f3`
- testo `#1c1917`
- accento primario terracotta `#b85c38`
- secondario teal `#2f6f7c`
- canvas = carta `#fbf8f3` (i disegni sono su carta)
- palette tratti: inchiostro, ambra, terracotta, teal, verde (non più il bianco `#f4f1ec` invisibile su chiaro)

## File e moduli

**Tema & globali**
- `src/theme/theme.ts`: palette `mode:"light"`, colori sopra, shape 4, override Card/Paper/Dialog/Button/AppBar/OutlinedInput/ListItemButton.
- `src/app/globals.css`: variabili `--bg/--fg/--surface/--border`, body, `.card`/`.pill` chiari.

**Home nuova (route `/`)
- `src/app/page.tsx`: riscrittura → shell a 3 colonne.
- `src/components/social/SocialHome.tsx` (nuovo): layout griglia 12-colonne con colonna sinistra nav, centro feed, destra widget.
- `src/components/social/ComposeBox.tsx` (nuovo): box "Cosa disegni oggi?" → "Apri la tela" (/studio).
- `src/components/social/ReflectionPrompt.tsx` (nuovo): card scura "Riflessione · Taccuino collettivo" → /studio.
- `src/components/social/WeeklyTheme.tsx` (nuovo): "Tema della settimana" (dati `challengeCurrent`).
- `src/components/social/TrustCard.tsx` (nuovo): "Come garantiamo il fatto a mano" → /manifesto.
- `src/components/layout/SideNav.tsx` (nuovo): brand + voci nav + "Nuovo disegno".
- Riutilizzo `FeedPreview` per la lista post.
- Cancellazione `HeroBand.tsx`, `SignalTicker.tsx`, `landing/ConceptBoard.tsx` (solo home).

**Header esistenti (ritocco colori hardcoded)**
- `src/components/layout/SiteHeader.tsx`, `NavBar.tsx`: bg/blur scuri → chiari.
- `src/components/canvas/StudioBox.tsx`: palette tratti, toolbar bg.
- `src/components/canvas/CanvasStage.tsx`, `StrokePreview.tsx`, `ReactionDrawer.tsx`, `StrokeViewerModal.tsx`, `CreateRoomModal.tsx`: `CANVAS_BG` → carta e badge "Registrazione…" chiaro.
- `src/components/share/SharePanel.tsx`, `chat/ChatSidebar.tsx`, `chat/ChatThread.tsx`, `room/[roomId]/page.tsx`, `come-funziona/page.tsx`: colori hardcoded → chiari/token.

**Pagine marketing**
- `manifesto`, `come-funziona`, `privacy`: usano token MUI perlopiù; corretta col tema chiaro automaticamente; ritoccare gradienti scuri residui.

## Passi di implementazione

1. Riscrivere `theme.ts` in light + `globals.css` (fondamenta: tutto il resto eredita).
2. Convertire i 15 file con colori hardcoded: rimpiazzare `#050507`/`rgba(5,5,7…)` con `#fbf8f3`/token; `alpha("#0c0c12",…)` con `alpha(theme.palette.background.paper,…)`; `CANVAS_BG = "#fbf8f3"`; palette StudioBox chiara.
3. Costruire i nuovi componenti home: `SideNav`, `ComposeBox`, `ReflectionPrompt`, `WeeklyTheme`, `TrustCard`, `SocialHome`.
4. Riscrivere `app/page.tsx` per montare `SocialHome`; cancellare i componenti landing non più usati.
5. Ritoccare `SiteHeader`/`NavBar` per coerenza light.
6. Verifica: `npx next build`, ispezione visuale delle route `/`, `/studio`, `/room/x`, `/manifesto`, `/come-funziona`, `/privacy`.

## Dipendenze e considerazioni

- I valori `borderRadius` numerici in `sx` si moltiplicano per `shape.borderRadius` (ora 4); la scala 2→8, 3→12, 5→20 resta valida.
- I tratti nel feed vengono disegnati su carta chiara: la palette di default di StudioBox deve partire da inchiostro scuro, non bianco.
- `FeedPreview` è riusato invariato (le card sono già a tema chiaro eredita token).
- I colori `feedPreview` (autori, snippet) sono testo, restano validi.
- Componenti legacy non importati (`ReactionPad`, `ReplayPlayer`, ecc.) restano invariati.

## Validazione

- `npx next build` exit 0.
- Controllo che non ci siano più occorrenze di `#050507`/`rgba(5,5,7` residui in `src/`.
- Ispezione manuale di `/` (3 colonne, feed, widget), `/studio` (canvas carta, toolbar, palette visibili), `/manifesto` e `/come-funziona` (leggibili su chiaro).

## Rischi

- **Colori hardcoded sfuggiti:** alcuni sfondi `rgba scuri potrebbero restare invisibili su chiaro → mitigati dal grep di validazione.
- **Contrasto testo su card scure (badge "Registrazione" e card "Riflessione"):** mantenere testo chiaro su sfondo scuro.
- **Palette tratti non leggibili:** primo colore inchiostro scuro; `#1c1917`.
