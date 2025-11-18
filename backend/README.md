## Backend – Hand Authenticity API

### Overview
- **Runtime**: Node.js 20, TypeScript, Fastify.
- **Focus**: ingest stroke session payloads, validare metadati, firmare e instradare verso storage + pipeline ML.
- **Principi**:
  - Tutto passa da un workflow chiuso: solo payload generati dal frontend ufficiale.
  - Validazioni modulari (stroke schema, session heuristics, firma WebAuthn).
  - Event-driven: code per moderazione/ML.

### Directory
```
backend/
  src/
    server.ts          # bootstrap Fastify
    routes/
      health.ts
      strokes.ts
    lib/
      env.ts
      schemas.ts
      signer.ts
  package.json
  tsconfig.json
```

### Stack
- Fastify + fastify-swagger per API docs.
- zod per validazione payload (riusa lo schema del frontend).
- @fastify/jwt per autenticazione (da configurare).
- PostgreSQL + Prisma (futuro) per persistenza; ora mock.
- BullMQ / Redis per code (non incluso qui).

### Roadmap
1. **MVP**: endpoint `/api/health`, `/api/strokes/commit` (mock storage, validazione).
2. **Security**: WebAuthn attestation, rate limiting, firma server-side.
3. **Persistence**: salvataggio su Postgres + storage oggetti (S3 compatibile).
4. **Moderation hooks**: pubblicare evento per ML service, scoreboard reputazione.
5. **Public API**: query feed, profili.

### Setup locale
```
cd backend
pnpm install   # o npm/yarn
pnpm dev
```
> Nota: le dipendenze non sono installate in questo ambiente offline. Esegui il comando sul tuo setup locale.

