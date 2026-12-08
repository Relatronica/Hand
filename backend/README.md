# Lineografo — Backend

The authenticity API. It ingests drawn sessions, validates their shape, and manages
shared rooms. It is a Fastify server written in TypeScript.

## Stack

- Node.js 20, Fastify 4, TypeScript.
- Zod for payload validation.
- `@fastify/cors` (permissive in the prototype) and `@fastify/rate-limit`
  (100 requests per minute).

## Structure

```
backend/
  src/
    server.ts          # Fastify bootstrap, CORS, rate limit, route registration
    routes/
      health.ts        # GET /api/health
      strokes.ts       # POST /api/strokes/commit
      rooms.ts         # Shared rooms
    lib/
      env.ts           # Environment schema (NODE_ENV, PORT)
      schemas.ts       # Zod schemas for session payloads
  Dockerfile
  package.json
  tsconfig.json
```

## Scripts

```bash
npm run dev     # tsx watch src/server.ts, http://localhost:3333
npm run build   # tsc -p tsconfig.json -> dist/
npm run start   # node dist/server.js
npm run lint    # eslint src --ext .ts
```

## Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `NODE_ENV` | `development` | `development`, `production` or `test` |
| `PORT` | `3333` | Listening port |

## Endpoints

See [docs/backend/api.md](../docs/backend/api.md) for the full reference.

- `GET /api/health`
- `POST /api/strokes/commit`
- Rooms: create, list, get, join, leave, feed read/write, delete item, reactions.

## Runtime notes

- Rooms are stored in memory. They are lost on restart and are not shared between
  instances.
- Empty rooms are removed after 5 minutes of inactivity (the check runs every 30
  seconds).
- `POST /api/strokes/commit` validates the payload against the Zod schema and runs a
  mock signature check. Persistence and moderation hooks are not implemented.
- CORS is open to any origin; tighten this before any real deployment.

## Docker and deployment

The included `Dockerfile` builds the TypeScript into `dist/` and runs
`node dist/server.js` on port 3333. Deploy with the `render.yaml` blueprint at the
repository root (Docker runtime, free plan, health check on `/api/health`).
