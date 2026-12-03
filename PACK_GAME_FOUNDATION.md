# Pack-Game foundation import

Imported source material is a reference snapshot from Career Mode Showdown 2. That repository remains read-only and has not been modified.

## Imported
- `data/fifa17/players-170002.0aeb6a8d.json`: FIFA 17 roster dataset, 17,597 player records.
- `data/fifa17/players-170002.manifest.json`: source manifest and dataset counts.

## Pack-Game design recorded so far
- Two players: Nik and Daniel.
- Local mode: both players share one screen/device.
- Online mode: each player uses a separate device.
- One shared game engine; local and online differ only in transport and persistence.
- FIFA 17 rating tiers: Bronze 45–63, Silver 64–74, Gold 75+.
- Ten clue stages, scoring 10 down to 1: position + first stat; nationality; second stat; third stat; league; fourth stat; fifth stat; sixth stat; age; club.
- FIFA 17 Ultimate Team special cards will be researched and added as a separate verified card dataset.

## Next engineering steps
Import and adapt the Special Player presentation/animation, replace its curated player pool with full-roster tier filtering, then implement the common game engine and local mode before wiring online persistence.

The source controller and UI are not assumed to work standalone: their Career Mode Showdown runtime dependencies must be identified and replaced. No Firebase project, credentials, Pack-Game session model, or security rules have been configured yet.
