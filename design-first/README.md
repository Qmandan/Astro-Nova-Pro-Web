# DL-06C design-first integration — Stage 2
The approved DL-06C markup, CSS and menu hierarchy define the only visible application shell. The R48 application is isolated as a same-origin native runtime; the original complete computational/rendering module is retained verbatim and a bridge is appended. The build checks module identity. The chart SVG is transferred without redrawing it. No dummy coordinates or simulated results are supplied. Native inputs/results shown in an approved module dialog are a transitional adapter, not a completed restyling of each detailed screen. Native localStorage record, layer and view stores are reused.
 
Stage 1 targets the home wheel, real planet positions, native layer/view preferences, fullscreen, native person archive/form and native analysis routing. Four-ring charts, group/note metadata migration, per-technique dedicated form styling, full settings/transfer coverage, touch gesture parity and offline PWA installation are not accepted yet. Native page mappings shared by several tiles require dedicated subpage validation; mapping alone does not establish that all menu workflows are complete. No live Pages deployment. Build generates a separate `design-preview/` directory, preserving production `www/`. The Windows mobile viewport smoke test gates a downloadable Actions artifact.

Stage 2 binds real transit date/time and UTC to the original run() function, real ring selectors to replaceRing(), the native four-chart comparison (four distinct wheels, not a four-ring wheel), and station results to the native Retro dönüşleri tab. Uranian scale selection resolves by numeric degree; asteroid and view controls start in their corresponding native sections. The studio shell now provides an explicit native analysis orb and date controls and follows native event-to-chart navigation. Native detailed results/forms are still projected as transitional content. Tests cover these interactions and stage 1 regressions; the native mathematical implementation remains unchanged.

## Stage 3
- Sinastri, Kompozit and Davison: explicit A/B records from the approved person library and slots; no implicit transit-as-B.
- Original birth-time sensitivity, manual rectification and event entry, with native analysis persistence and archive restore. Uncertain events remain outside scoring.
- Native traditional time-lord methods, Almuten Figuris, and Vedik pages, including independent ayanamsa and five-level Dasha.
- No changes to the original ephemeris, chart renderer, or production branch. The mobile acceptance suite exercises actual engine inputs and outputs. 

## Stage 4
- Each of the seven approved medical library cards projects only its corresponding native panel. Historical cautions and source-review labels remain visible; no new health or diet assessment.
- Mizaç Hesaplama projects the native A/B/C calculator, distinct from the historical theory card. Element, modality and graph cards project the respective native results, sharing the original persisted weights.
- Native astrocartography and paran SVGs/controls; direct native atlas search and coordinates for relocation without altering the natal record; original rise/set calendar.
- The automated suite validates the prior stages and the native source data, medical independent orbs, original HTML report download, exact charts, weight persistence and relocation.

## Stage 5
- Person library groups, notes, search, sorting and stable record IDs extend the original native case data. Edit/delete are explicit; group removal never deletes people.
- Native-compatible AstroNova1 person archives merge validated records without replacing duplicates. Separate AstroNovaDL06C1 workspace backup contains saved people, analyses and supported preferences. It excludes transient run history, kernel files and unsaved work. Solar Fire selection routes to the original importer.
- Native engine, zodiac, houses and lunar node preferences, chart/study orbs and persistent theme. Existing records retain their original calculation preferences.
- Native comparison/CL/report controls in the approved shell. Actual Solar Fire and JPL external files and PDF print output require user fixtures/verification; no live Pages deployment.

## Stage 6
- The approved 99 catalog entry labels remain unchanged. Native page coverage now includes the natal Antiscia and out-of-bounds tables, real aspect matrix, aspect/shape full analysis, native detailed exact-contact and motor-difference screens, historical archive search, reporting and legacy temperament method. These are subordinate views, not redundant catalog categories.
- Native inspector, zoom, exact SVG and PNG raster export; transit animation drag drives the original scrub input rather than recalculating in the shell. Native status/warnings remain authoritative.
- Content-addressed service worker caches the entire generated release, including the exact native runtime HTML and approved shell. Correct path lookup serves the iframe on offline cold visits, and updates wait for active clients to close. Existing manifest identity/scope and native localStorage remain unchanged.
- Automated Chrome coverage includes the prior acceptance suite, every catalog tile, nested GitHub Pages scope and offline engine/atlas/storage, portrait/landscape and offline update. Separate WebKit mobile-viewport acceptance is a browser-engine simulation, not physical iPhone installation testing.
- Production remains unchanged; the independent source validation and any method labeled partial by the original application are not altered by this interface integration.

## Stages 7–8
- Shared chart and dial touch navigation, visual zoom and pan, mobile layout bounds, isolated menu scrolling, and the original 99 catalog routes were exercised across the staging browser suites.
- The technical tab contains six native-data natal tables and nine original analysis links. Coordinates, speeds, house positions, distances, midpoints and essential dignities use the retained native engine and selected calculation settings; missing values remain explicit. Table scroll regions have sticky labels and do not replace mounted rows during unchanged refreshes.
- Stage 8 passed menu audit, Chromium and mobile WebKit offline acceptance at commit `7cbd61346b2a27f92dc2ad81924585259a375301`.

## Stage 9
- Shared section cards extend to projected medical panels, element weights, native detail dialogs and studio tools. Native details/summary controls retain their genuine native actions and keyboard semantics.
- In the same projected module, scroll offsets and the presentation-only dial group are retained across native result rebuilds. Native calculation state and open/closed source controls are not replaced with a second set of values. New modules start at the top.
- Added acceptance assertions for native asteroid-section refresh, bounded section scrolling, independent dial group and element controls. Pending staging validation; production remains unchanged.

## Stage 10
- Stage 9 passed Chrome, WebKit, offline update and all 100 menu entry audits (the workflow's historical step label says 99) (`5c9cf96b7fa111a436f366a93d7cebc6764080cb`).
- Global catalog search uses all existing approved labels, translated keywords and group aliases. Token order, accents and decimal punctuation are normalized; exact group and tile order are unchanged. The live result count, active category, clear button and Enter behavior make selection explicit.
- Module back returns to the exact preceding catalog query, group, list scroll, category strip and originating tile focus. Direct chart entry and explicit catalog navigation continue to start a fresh context.
- New acceptance tests exercise bilingual search, no-results and clear, keyboard direct opening, exact category/scroll return, and network-free search/return in Chromium and WebKit. Staging only; awaiting CI validation.

## Stage 11
- Stage 10 passed the full staging browser, offline and 100-tile audit at `de5c621f8f7adef7d5e3feb596160bfa428aaaeb`.
- Archive import now validates group structure and optional workspace theme, shows accepted records, duplicates, groups and calculation/orb/theme changes before writing. Existing records are not overwritten.
- Workspace theme joins the native storage transaction. Failed writes restore changed keys in reverse order, keep the file available for retry after verified rollback, and report an unverified rollback explicitly rather than claiming data safety.
- Acceptance covers mixed valid/invalid archives, simulated storage quota failure, retry, workspace rollback and offline duplicate-only import. Actual device quota and browser storage eviction are not simulated; keep external backups. Pending staging validation.

## Stage 12 — release candidate and publication gate
- Stage 11 passed Chrome, mobile WebKit, offline acceptance and the 100-menu audit at `72130540a0237a720d59bb9cf4cdfef13b80e2bb`.
- Each independent test suite records byte sizes and SHA-256 hashes for its entire release, tied to the exact commit and content-addressed worker release ID. The release-check job downloads the Chrome-tested website, matches it against all three manifests, and confirms that corrupted or missing assets are rejected. The PWA identity, local icons and complete cache list are verified.
- The final Pages deployment, if explicitly requested on main, downloads and verifies that exact tested artifact instead of rebuilding it on another runner. Publishing remains disabled on staging pushes.
- The old static deployment is now explicitly labeled legacy rollback and requires deliberate confirmation on main; neither workflow publishes during staging tests.
- Production remains unchanged. Browser-engine simulation does not replace physical Android/iPhone acceptance. Before final release: export a personal workspace backup; confirm main has no unique conflicting content; merge the validated candidate and run the gated publication workflow on main. Verify the same Pages URL, installed PWA update behavior, original saved persons, offline startup and core charts on the physical device. Do not use legacy rollback unless specifically requested.
