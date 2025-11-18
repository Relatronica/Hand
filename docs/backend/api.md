## API Reference – Hand Backend

### POST `/api/strokes/commit`
Ingesta di una sessione disegnata nel frontend.

#### Body
```json
{
  "payload": { "...": "SessionPayload" },
  "digest": "base64",
  "signature": "base64"
}
```

`payload` segue `sessionPayloadSchema` (vedi `backend/src/lib/schemas.ts`). `digest` è SHA-256 del payload JSON, `signature` è la firma WebAuthn (mock nel prototipo).

#### Response 202
```json
{
  "status": "queued",
  "sessionId": "uuid",
  "strokes": 12
}
```

#### Errori
- `400 invalid_payload`: schema errato.
- `401 invalid_signature`: firma/digest non validi.

### GET `/api/health`
Heartbeat del servizio. Restituisce `status`, `service`, `timestamp`.

