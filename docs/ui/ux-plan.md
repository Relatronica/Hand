## UX Direction – Hand Studio

### Guiding Principles
1. **Studio vibed**: l’interfaccia deve sembrare uno spazio fisico (banchi di lavoro, luci soffuse, strumenti visibili).
2. **Process over output**: mostrare sempre tracce del gesto, stato sessione, metriche di autenticità.
3. **Ambient storytelling**: micro-testi e animazioni leggere che ricordano manifesto e rituali.
4. **Actionable flow**: ogni sezione deve spingere l’utente verso il passo successivo (disegna → analizza → firma → condividi).

### Target UX Improvements
- **Hero dinamico** con tagline rotazionale che richiama il manifesto.
- **Pannello Studio** a tre colonne: canvas vivo, monitor tattile (stats + guard rail), desk strumenti.
- **Timeline rituali** che spiega il workflow in maniera visiva (badge, handshake, seal).
- **Strato autenticità**: card per digest/firma con look “lab notebook”.
- **Focus mode**: background gradiente profondo + texture grain per atmosfera artigianale.

### Component Concept
| Component | Ruolo |
|-----------|-------|
| `HeroBand` | Macro storytelling + CTA “apri studio” |
| `StudioPanel` | Layout principale (canvas / strumenti / share) |
| `RitualTimeline` | Step illustrati (registrazione, replay, firma, invio) |
| `SignalTicker` | Micro pill con metriche live (variazione pressione etc) |
| `AmbientBadge` | Ricorda manifesto, ruota messaggi |

### Visual Language
- Colori: nero profondo, accenti rame, neon azzurro.
- Tipografia: sans condensato per label, serif morbido per headline.
- Icone: outline sottili, micro animazioni (CSS transitions).

### Next Steps
1. Aggiornare layout hero e introdurre `HeroBand`.
2. Re-impaginare sezione studio con wrapper `StudioPanel`.
3. Aggiungere timeline/rituali + ticker autenticità.
4. Rifinire copy e microinterazioni (hover, focus states).

