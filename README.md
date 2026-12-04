# State Social Studies Standards Map (K–12)

An interactive map of K–12 social studies standards for all 50 U.S. states and DC. Click a state to see its current standards (with a link to the official document), what stands out about it, and what it shares with other states.

- `index.html`: the app (static; no build step, no external services)
- `data/states.js`: per-state data with sources (checked 4 December 2026)
- `data/map.js`: state outlines (U.S. Census Bureau 2017 cartographic boundaries via us-atlas 3.0.1, ISC)
- `js/app.js`: app logic; holds `APP_VERSION` and a `version` for each data layer

Versioning: bump a layer's version whenever its data or grouping changes, and bump `APP_VERSION` on every release.

Created by Jason Sawle.
