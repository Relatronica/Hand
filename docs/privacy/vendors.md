# Vendor and transfer registry

The current prototype processes almost everything on the client. The registry below
lists what is actually used today and what would need to be assessed before any
production deployment.

## In use now

| Service | Role | Data handled | Location | Notes |
| --- | --- | --- | --- | --- |
| Vercel | Hosting (web) | Static assets, request logs | Provider-managed | Deploys `apps/web` |
| Render | Hosting (backend) | Room data in memory, server logs | Provider-managed | Deploys `backend` on the free plan |

No database, object storage, analytics or ML processor is in use.

## To be assessed before production

If the product moves beyond the prototype, these categories will need due diligence,
DPAs (Art. 28) and, where relevant, Standard Contractual Clauses:

- object storage for strokes and previews,
- a managed database for accounts, sessions and rooms,
- a queue for moderation jobs,
- an authenticity/ML service, if a real classifier is introduced,
- privacy-first analytics, if any measurements are added.

## Operational steps

- Name an internal owner for each processor and archive the signed agreements.
- Review certifications (for example ISO 27001, SOC 2) on a yearly basis.
- Record cross-border flows and legal bases in the processing register.
- Keep this registry aligned with the [DPIA](dpia.md) and the
  [privacy center](privacy-center.md).
