# Shared Production Pipeline (Charter v2.0)

This directory holds show-agnostic production contracts and starter templates shared across **all** shows in this repo (both the legacy root Sena project and every show under `shows/<slug>/`).

## What Is Shared Across Every Show
- **Charter v2.0 Rules:** [`AGENTS.md`](../AGENTS.md) (24 fps lock, Vertex AI only, Colab default, 3-sheet Stills-First QC, Mandatory MP4 Watch + Listen Gate, freeze assets per chapter).
- **Audio Timing Contract:** [`schemas/audio-timing.schema.json`](schemas/audio-timing.schema.json) — multi-show v1.0 schema (accepts any show's cast speaker names while enforcing `fps === 24`, `viseme` required with no `shape` alias, `Narrator` = `rest` only, and `<= 28 chars/line, max 2 lines`).
- **Starter Templates:** [`templates/`](templates/) — copy to bootstrap a new show under `shows/<slug>/`.
- **Reusable 3D Base Rig & Colab Scripts:** [`chibi-ragdoll-base/`](../chibi-ragdoll-base/) and [`tools/`](../tools/).
- **Reference Remotion Setup:** [`sena-vertical-template/`](../sena-vertical-template/) (kept intact for Sena; Motion Rig clones/adapts its safe-zone, caption, and pre-flight building blocks into each new show's `remotion/` folder).

## Keeping Sena Intact
Nothing in `pipeline/` modifies `sena-vertical-template/` or the root `characters/`, `sets/`, and `episodes/` directories.
