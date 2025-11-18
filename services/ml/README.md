## ML Service – Content Authenticity

### Scopo
Microservizio Python (FastAPI) che espone:
- `/classify` per stimare probabilità che un contenuto sia AI-generated.
- `/fingerprint` per validare coerenza tra stroke data e raster finale.

### Input previsti
- Raster PNG/JPEG (max 2MB) + metadata stroke (JSON).
- Feature derivate (Fourier texture, entropia linee, jitter).

### Pipeline iniziale
1. Estrazione feature dalle stroke (velocità, accelerazione, pause).
2. Analisi texture raster (GLCM, wavelet).
3. Ensemble di modelli (RandomForest + piccola CNN leggera).
4. Output `score` 0-1 + explainability minima (feature principali).

### Roadmap
- [ ] Raccolta dataset dalle prime sessioni beta.
- [ ] Addestramento baseline (scikit-learn + PyTorch CNN).
- [ ] Deploy con Docker + GPU opzionale.
- [ ] Streaming feedback dagli strumenti di moderazione.

