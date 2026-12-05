# State Social Studies Standards Map (K–12)

An interactive map of K–12 social studies standards for all 50 U.S. states and DC. Click a state to see its current standards (with a link to the official document), what stands out about it, and what it shares with other states.

- `index.html`: the app (static; no build step, no external services)
- `data/states.js`: per-state data with sources (checked 4 December 2026)
- `data/map.js`: state outlines (U.S. Census Bureau 2017 cartographic boundaries via us-atlas 3.0.1, ISC)
- `js/app.js`: app logic; holds `APP_VERSION` and a `version` for each data layer

Versioning: bump a layer's version whenever its data or grouping changes, and bump `APP_VERSION` on every release.

Created by Jason Sawle.

## Lab: MapMaker map links (v1.1.0-lab)

`/lab/` is a test copy that adds a **MapMaker maps for this state's standards** section for five pilot states (CA, MA, MS, NC, WA). Each link points a specific standard code at a public National Geographic MapMaker web map, opened in the MapMaker app. Alignments live in `data/mapmaker.js` (model "MapMaker alignments", v1.0); the main app is unchanged.

## Lab: Texas district social studies materials (v0.1.0-lab)

`/lab/texas/` maps which social studies materials school districts in Bexar County (San Antonio) say they use for K–5, 6–8 and 9–12. Entries come only from each district's own public documents, mainly the annual Certification of Provision of Instructional Materials its board approves; districts with no public copy are shown as "Not found yet". Boundaries: TEA / Texas Legislative Council School Districts 2026 (2025–26 school year), simplified. Data model "District social studies materials" v1.0 in `lab/texas/data.js`.
