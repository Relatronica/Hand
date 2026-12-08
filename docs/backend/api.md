# API Reference

Base URL: `http://localhost:3333` in development, or the value of the web app's
`NEXT_PUBLIC_API_URL`.

All request and response bodies are JSON. CORS accepts any origin and requests are
rate limited to 100 per minute.

## Health

### GET `/api/health`

Heartbeat. Returns the service status.

```json
{
  "status": "ok",
  "service": "hand-backend",
  "timestamp": 1733567890123
}
```

## Sessions

### POST `/api/strokes/commit`

Ingests a drawing session from the frontend.

Request body:

```json
{
  "payload": { "sessionId": "uuid", "userId": "string", "...": "SessionPayload" },
  "digest": "base64",
  "signature": "base64"
}
```

`payload` follows the `sessionPayloadSchema`:

| Field | Type | Notes |
| --- | --- | --- |
| `sessionId` | string (uuid) | Session identifier |
| `userId` | string | Author id |
| `deviceId` | string | Device id |
| `startedAt` | number | Epoch milliseconds |
| `endedAt` | number | Epoch milliseconds |
| `stats.totalDurationMs` | number | Positive |
| `stats.strokesCount` | integer | Non-negative |
| `stats.avgPressure` | number | 0 to 1 |
| `stats.avgSpeed` | number | Non-negative |
| `strokes` | array | At least one stroke |

Each stroke: `id` (uuid), `tool` (`pen` | `marker` | `pencil`), `color`, `width`
(0.5 to 16), `durationMs` (positive), `points` (array of at least two
`[x, y, pressure, t]` tuples, where `pressure` is 0 to 1).

`digest` is the SHA-256 of the payload JSON. `signature` is a demo signature
(a mock in the prototype).

Success — `202`:

```json
{
  "status": "queued",
  "sessionId": "uuid",
  "strokes": 12
}
```

Errors:

- `400 invalid_payload` — schema validation failed. The response includes
  `details` (field errors) and `issues`.
- `401 invalid_signature` — the signature could not be verified.

Persistence and moderation are not implemented; the endpoint validates and
acknowledges.

## Rooms

Rooms are stored in memory. An empty room is deleted after 5 minutes of inactivity
(the sweep runs every 30 seconds).

### POST `/api/rooms/create`

Create a room.

Request body (all optional):

```json
{ "name": "Costellazioni", "color": "#2f6f7c", "icon": [] }
```

Response — `201`:

```json
{ "roomId": "uuid" }
```

### GET `/api/rooms`

List all rooms.

```json
{
  "rooms": [
    {
      "id": "uuid",
      "name": "Costellazioni",
      "color": "#2f6f7c",
      "icon": [],
      "createdAt": 1733567890123,
      "participants": 3,
      "feedItemsCount": 5
    }
  ]
}
```

### GET `/api/rooms/:roomId`

Get one room.

```json
{
  "roomId": "uuid",
  "name": "Costellazioni",
  "color": "#2f6f7c",
  "icon": [],
  "createdAt": 1733567890123,
  "participants": 3,
  "feedItemsCount": 5,
  "reactionsCount": 1
}
```

Errors: `404 room_not_found`.

### POST `/api/rooms/:roomId/join`

Join a room. If the given `sessionId` is already a participant, the same id is
returned.

Request body (optional):

```json
{ "sessionId": "uuid" }
```

Response:

```json
{ "sessionId": "uuid", "participants": 4 }
```

Errors: `404 room_not_found`.

### POST `/api/rooms/:roomId/leave`

Leave a room.

Request body (optional):

```json
{ "sessionId": "uuid" }
```

If `sessionId` is omitted, one participant is removed as a fallback.

Response:

```json
{ "participants": 3 }
```

Errors: `404 room_not_found`, `500 internal_server_error`.

### GET `/api/rooms/:roomId/feed`

Read a room's feed and reactions.

```json
{ "items": [], "reactions": [] }
```

Errors: `404 room_not_found`.

### POST `/api/rooms/:roomId/feed`

Append an item to a room's feed. An `id` is generated when missing and `createdAt` is
set server-side.

Response — `201`:

```json
{ "success": true }
```

Errors: `404 room_not_found`.

### DELETE `/api/rooms/:roomId/feed/:itemId`

Remove an item from a room's feed.

Response:

```json
{ "success": true }
```

Errors: `404 room_not_found`, `404 item_not_found`.

### POST `/api/rooms/:roomId/reactions`

Append a reaction to a room. An `id` is generated when missing and `createdAt` is set
server-side.

Response — `201`:

```json
{ "success": true }
```

Errors: `404 room_not_found`.
