# Privacy center

The privacy center is a view inside the app (`PrivacyView`, powered by
`PrivacyCenterDashboard`). It is the place where a person reviews and controls the
data handled by the prototype.

## What it shows

Four summary cards:

- number of local sessions (strokes saved on the device),
- biometric consent status and the date it was granted,
- research-data consent status and the date it was granted,
- the GDPR contact address.

## Consent management

Two toggles, persisted in `localStorage` under `hand_privacy_preferences`:

| Toggle | Purpose |
| --- | --- |
| Biometric processing | Required to sign content with stroke, pressure and watermark data |
| Pseudonymised research use | Optional; contributes to improving the authenticity checks |

Each toggle stores `granted`, `grantedAt` and `revokedAt`. Revoking is instant and
recorded with a timestamp. Biometric consent is required during onboarding; without
it the app does not proceed.

## Data export

"Download JSON export" produces a file built entirely on the device. The bundle
contains:

- the profile (name, avatar),
- the consent preferences with timestamps,
- a snapshot of the local strokes (count and up to 50 samples),
- metadata: user agent and timezone.

Nothing is uploaded; the download stays on the device.

## GDPR requests

Requests for access, deletion, portability or restriction are sent to
**relatronica@gmail.com**, with a reply within 30 days. The view explains what to
include (identifying email or profile screenshot, request type, useful details) and
offers a pre-filled email button.

## Implementation notes

- All preferences live in `localStorage`; there is no server-side account yet.
- The export is a local example bundle, not a certified data-subject export process.
