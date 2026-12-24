# Changelog

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
Versioning: [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.5.0] — 2026-12-24 (Elavazhagan — https://elavazhagan.me)

### Added

- **3D Animations Studio (`animations3d.ts`, `Panel3DAnimations.vue`, `SideRail.vue`).**
  Added a dedicated **3D Animations** view supporting `3D`, `Glass`, and `Fluffy`
  materials with 12 developer-focused 3D presets (`turntable`, `hover3d`, `thinking3d`,
  `working3d`, `listening3d`, `scan3d`, `celebrate3d`, `nod3d`, `shake3d`, `peek3d`,
  `bounce3d`, `alert3d`), playback speed (`0.5×`–`2×`), depth control, and a **Follow
  cursor** toggle.
- **Interactive 3D overlays (`BloubBot.vue`).** Added lightweight SVG overlays for
  `scan3d` (3 floating stat-data screens that highlight as the bot turns and looks down
  at them) and `listening3d` (pulsing audio equalizer bars).
- **Direct 3D Animation Code & Raster Export (`codeExport.ts`, `CodeDialog.vue`, `ExportBar.vue`).**
  Updated **Get Code** to open `CodeDialog` directly on the 3D Animations page with
  exact per-animation `requestAnimationFrame` loops across HTML, React JSX/TSX, and Vue 3;
  filtered `ExportBar` to raster-only (`PNG`, `GIF`, `Copy PNG`) when in 3D/Glass/Fluffy
  modes.
- **Full-page Mascot Export Progress UX (`ExportMascotDialog.vue`, `public/export-mascot.gif`).**
  Added a Duolingo-inspired full-page export overlay across all export flows (PNG, SVG,
  Animated SVG, GIF, Copy, 3D Animation PNG/GIF, Timeline Cycle GIF/MP4) with
  `ImageDecoder` frame-by-frame GIF timeline scrubbing synced to export progress
  (typing frames for `0%`–`99%`, Success reveal at `100%`), motivational microcopy,
  progress bar, and rotating fun facts across all 4 locales.

### Changed

- **Performance & Lightweight Optimization (`BloubBot.vue`, `Customizer.vue`, `glass/renderer.ts`, `fluffy/renderer.ts`).**
  Added adaptive WebGL2 throttling (`~30fps` during live 3D animation/gaze, `~12fps` at
  idle rest) and automatic WebGL2 context recovery, kept Customizer shape thumbnails on
  fast flat rendering, and freed decoded export GIF `ImageBitmap`s on close.

## [0.4.0] — 2026-12-12 (Elavazhagan — https://elavazhagan.me)

### Added

- **3D, Glass & Fluffy materials (`studio3d`, `studio3dAdapter.ts`, `materials.ts`).**
  Integrated `open-bot-avatar`'s volumetric 3D stacked-slice renderer and WebGL2
  `glass` and `fluffy` shaders into `BloubBot.vue` and `BotTile.vue`, supporting all 22
  built-in shapes and custom imported shapes.
- **Direct 3D canvas rotation & depth control (`Customizer.vue`, `BloubBot.vue`).**
  Added **Material** (`Flat`, `3D`, `Glass`, `Fluffy`) and **3D Depth** (`0`–`14` with
  reset to `6`) in the Customise panel, plus direct pointer/touch drag-to-rotate on the
  3D canvas with double-click and stage **Reset** pill.
- **Dynamic 3D eye expressions.** Rendered Pupil's 16 live eye expressions, blinking,
  and gaze tracking directly onto the rotated 3D face in `3D` mode (expressions are
  hidden for `Glass` and `Fluffy`).
- **Website background colour picker (`bgColor`, `fond`).** Added a **Background colour**
  picker below **Eye colour** that updates `--paper` across the entire site, adapts
  `--ink`, `--muted`, and `--line` automatically for dark backgrounds, and persists
  the choice in `localStorage`.
- **3D & Material code/image export (`codeExport.ts`, `capture.ts`).** Updated HTML,
  React JSX/TSX, and Vue 3 exports to emit `open-bot-avatar/dom` (`mountAvatar` +
  `glass`/`fluffy` imports, `depth`, `view`, `mood`, and converted `AvatarDefinition`),
  and updated PNG/GIF/MP4 capture to composite the 3D/WebGL2 canvas.
- **Guided tour updates (`AppTour.vue`, `en`/`fr`/`ta`/`zh` locales).** Added
  **Materials & 3D Depth** and **Background Color** steps to the interactive tour.

### Changed

- **Right panel layout & scrollbar (`Customizer.vue`, `styles.css`).** Moved the
  **Material** section above **Expression**, kept the **Animations** view always in
  `flat` mode, and pushed the right-panel scrollbar into the outer gutter (`scrollbar-gutter: stable`).

### Fixed

- **Pupil logo & intro ball alignment (`PupilLogo.vue`, `App.vue`).** Centered the bot
  ball directly above the `ı` stem in both the header logo and initial intro animation.

## [0.3.0] — 2026-12-01 (Elavazhagan — https://elavazhagan.me)

### Added

- **Component (`</>`) view & code export (`codeExport.ts`, `CodeDialog.vue`, `CodeExportBar.vue`).**
  Added a dedicated page with the right-side customizer panel, a centered cursor-reactive
  bot, and a split-button export bar matching `ExportBar.vue` to copy or download
  zero-dependency components in **HTML + Tailwind**, **React JSX + Tailwind**,
  **React TSX + Tailwind**, and **Vue 3 + Tailwind** (with toggles for cursor follow,
  auto-blink, and idle breathing, per-eye centered blinking, and unique mask IDs).
- **All-direction centered gaze tracking (`followCenter`).** Added `centered` mode in
  `gaze.ts` so the bot in the Component view tracks the cursor symmetrically in all
  directions (left, right, up, down, center) without the Settings left-panel bias.
- **Image import guidelines.** Added highlighted red rules and an eye-position adjustment
  note to `ShapeImportDialog.vue` across all 4 locales (`en`, `fr`, `zh`, `ta`).

### Changed

- **In-app author & repository links (`Settings.vue`, `package.json`).** Updated in-app
  author credit to Elavazhagan (`https://elavazhagan.me`) and repository link to
  `https://github.com/ELAVAZHAGAN-S/logo-creator`.

## [0.2.0] — 2026-11-30 (Elavazhagan — https://elavazhagan.me)

### Added

- **Custom colour & eye colour pickers.** Added a `+` custom `<input type="color">`
  swatch to both **Colour** and **Eye colour** (with a default background option for
  eyes), persisted and supported across all previews and exports.
- **Eye size control.** Added an **Eye size** slider (`50%`–`180%`) with reset and
  persistence (`tailleYeux`).
- **14 new built-in shapes** (22 total): `losange` (Diamond), `pentagone` (Pentagon),
  `etoile` (Star), `coeur` (Heart, parametric curve), `octogone` (Octagon), `oeuf` (Egg),
  `fleur` (Flower), `trefle` (Clover), `badge` (Badge), `bouclier` (Shield),
  `fantome` (Ghost), `couronne` (Crown), `ours` (Bear), and `chat` (Cat).
- **20 new animations** (34 total in `SEQUENCE`): `bounce`, `nod`, `shake`, `pulse`,
  `wobble`, `float`, `spin`, `peek`, `dizzy`, `sparkle`, `hop`, `stretch`, `wave`,
  `blink`, `squish`, `tilt`, `pop`, `sway`, `roll`, and `confetti`.
- **Per-animation shape selection.** Clicking any shape-based animation (`baseBody: true`)
  opens a shape picker modal (`ShapeDialog.vue`) so different blocks in the same
  timeline can use different shapes; non-shape animations are added directly.
- **Image-to-shape importer (`ShapeImportDialog.vue`, `imageShape.ts`).** Drag & drop
  or upload any image (PNG, SVG, JPG, WebP) to extract its outer silhouette via border
  flood-fill and largest-island connected-component filtering, with lazy eye-fit caching,
  manual `Eye X` / `Eye Y` adjustment, edit mode, and a red delete button.

- **Tamil language support (`ta`).** Added full Tamil (`தமிழ்`) UI, shapes, colors,
  expressions, and animations translations in `src/i18n/locales/ta.ts`.

### Changed

- **All-shape support for `orbit` and `play`.** Both animations now use `baseBody: true`
  so they animate with any selected shape instead of only the triangle.
- **Full-height Animations panel & scrollable `+` picker.** Removed desktop bottom
  timeline padding from the right panel and bounded `BlockPicker.vue` to viewport height
  with `overflow-y-auto`.

## [Unreleased] (Jérémy Perret)

### Fixed

- **The Settings and Animations views were unusable below 64rem.** Everything stacks
  there, but three pieces were still placed as if the three-column desktop grid were
  around them. Measured at 375 × 812: the navigation rail floated over the middle of the
  content (over the animations panel's heading, over the avatar in Settings); the
  montage bar had no background, so the palette scrolled through the track and its
  labels landed on top of the zoom slider; and the wordmark sat 812 px down the
  *document* rather than at the foot of the page, covering the credits and then drifting
  into mid-screen once scrolled.
- **The montage bar took 29 % of a phone screen** and its toolbar overflowed a 327 px
  row. It is 200 px below 64rem — still the ruler plus a card at full thumbnail size —
  the two counters flanking the play button give way to the identical pair already in
  the toolbar, and the export button keeps its icon, its label staying as the accessible
  name.

- **Tamil language support (`ta`).** Added full Tamil (`தமிழ்`) UI, shapes, colors,
  expressions, and animations translations in `src/i18n/locales/ta.ts`.

### Changed

- Below 64rem the navigation rail is a horizontal bar at the top rather than a floating
  column on the left, and the wordmark sits in the flow at the foot of the page,
  centred and cropped at the baseline. Above 64rem nothing moves.

## [0.1.1] — 2026-08-17

First batch of post-launch fixes. Every entry was reproduced and measured before being
fixed, and the measurement is in the commit that fixes it.

### Fixed

- **Playback could never get past a repeated animation.** Writing `#etat=` fired a
  `hashchange` the listener read as an incoming navigation, and the lookup returns a
  state's *first* occurrence — so a montage holding the same animation twice looped
  forever on the first one. One click in the palette was enough to trigger it.
- **Three image defects in the montage export**, none visible short of stepping through
  an MP4 frame by frame: one corrupt frame at every block joint (the eye trajectory
  jumped up to 53.4 units, now 0.6 max), the GIF opening on an eyeless ball, and a
  montage not starting on the resting animation fading in from it anyway.
- **The eyes left the silhouette on non-circular shapes.** The eye is placed by a
  pro-rata of the local body radius, which divides its margin at the edge by the same
  factor — so the capsule, triangle, cloud and teardrop pushed it through the mask.
  Five state × shape pairs let an eye out of the body, up to 14.5 units on a ball of
  radius 100; now none do.
- **A failed montage export said nothing.** The failure went to a component only
  rendered in another view, so the progress bar vanished and nothing explained why.
- **MP4 stayed selected on browsers that cannot encode it.** The option was hidden but
  the value still won, and the export failed on the spot.
- **`versMp4` leaked its encoder on failure.** Chrome caps simultaneous hardware
  encoders, so after a few failures later exports died at startup for an unrelated
  reason.
- **A forbidden `localStorage` made the page blank.** Reading the property throws a
  `SecurityError` when access is denied — blocked cookies, third-party iframe,
  enterprise policy — and that propagated out of setup. Persistence is now optional;
  the application never is.
- **A hand-edited montage could freeze the tab.** 4.65 MB of JSON, inside the storage
  budget, produced 1.5 million tick objects and a track 29 700 000 px wide.
- **A state change landing inside a fade jumped.** The blend restarted from the full
  pose of the state being left instead of the frame actually on screen: 26 to 43 px
  against the 10 to 14 px a spaced change produces.
- **Modals still slid under `prefers-reduced-motion`**, and the setting was read once at
  startup rather than followed.
- **Three popups declared `role="menu"` without the keyboard contract it promises**, so
  the Tab order did not match what was announced.

### Added

- **Continuous integration.** There was none, so a pull request checked nothing.
- **Cancelling a montage export.** Escape used to close the box while the export ran to
  completion and downloaded a file nobody was waiting for.
- **Reordering a block by keyboard** (`Alt` + arrows), the one editing gesture that had
  no keyboard route, plus arrow keys to move the playhead.
- **33 tests** (178 → 211), including the first that mounts the component to check the
  off-screen render — the export defects above were invisible to everything else.

- **Tamil language support (`ta`).** Added full Tamil (`தமிழ்`) UI, shapes, colors,
  expressions, and animations translations in `src/i18n/locales/ta.ts`.

### Changed

- `RAYON` and `DEMI_VIEWBOX` moved to `src/bot/repere.ts`. They define what the engine
  returns, so they could not stay in a `<script setup>` that exports nothing.
- `MIN_BLOCK` is derived from the longest fade in the catalogue instead of written by
  hand — it only worked because the two happened to match.

### Removed

- `StateDef.hint`: 15 hardcoded French strings nothing read, inside a type meant to
  become public.

[unreleased]: https://github.com/jeremy-prt/bloub/compare/v0.1.1...HEAD
[0.1.1]: https://github.com/jeremy-prt/bloub/releases/tag/v0.1.1
