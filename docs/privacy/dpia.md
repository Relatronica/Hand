# DPIA — Data protection impact assessment

Scope: the Lineografo prototype as it exists today. This is an assessment draft for a
prototype, not a final compliance document.

## 1. Purpose of the processing

- Keep the human origin of a mark verifiable through recorded strokes, stats and a
  demo signature.
- Offer social features: feed, personal notebook, reflections and shared rooms.
- Collect explicit consent for the handling of gestural (biometric-like) data.

## 2. Systems involved

- **Canvas and recorder** (client): capture coordinates, pressure, speed and session
  duration.
- **Local storage** (client): strokes, profile, client id and consent preferences in
  the browser's `localStorage`.
- **Backend** (Fastify): validates session payloads on commit; keeps rooms and their
  feeds in memory.
- **Privacy center** (client): consent management and local data export.

There is currently **no** database, no object storage, no analytics and no ML service
receiving stroke data.

## 3. Data categories

- Behavioural/biometric-like data: stroke coordinates, pressure, timing.
- Identifiers: profile name and avatar, an anonymous client id, timestamps.
- Creative content: the drawn strokes.
- Consent records: toggles with grant/revoke timestamps.

## 4. Legal bases

- Art. 9(2)(a) explicit consent for the processing of gestural data, collected during
  onboarding and revocable from the privacy center.
- Art. 6(1)(f) legitimate interest in keeping content authentic.
- Art. 28 processor agreements for hosting, once any third-party processor is used in
  production.

## 5. Risk assessment

| Risk | Likelihood | Impact | Notes |
| --- | --- | --- | --- |
| Exposure of gestural data | Low (today) | High | Data is local-only in the prototype; rises once storage becomes server-side |
| Over-profiling | Low | Medium | No analytics or profiling is implemented |
| Unclear consent state | Low | Medium | Consent is versioned with grant/revoke timestamps in local storage |
| Improper access in moderation | N/A | Medium | No moderation tooling exists yet |

## 6. Mitigations

- Consent is explicit, granular and revocable.
- Data stays on the device in the current prototype.
- Local export lets a person retrieve their own data.
- A GDPR contact (relatronica@gmail.com) handles rights requests.

## 7. Open actions

- [ ] Define a retention policy before any server-side persistence is added.
- [ ] Add encryption at rest and access logging when strokes leave the device.
- [ ] Sign processor agreements (Art. 28) before onboarding real processors.
- [ ] Revisit this DPIA once authentication, a database or an ML service is
      introduced.
