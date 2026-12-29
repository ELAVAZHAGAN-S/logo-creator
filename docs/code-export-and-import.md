# Component Code Export & Image-to-Shape Import

This document covers the **Component (`</>` ) Code Export** system (`src/ui/codeExport.ts`, `src/components/CodeDialog.vue`, `src/components/CodeExportBar.vue`) and the **Image-to-Shape Importer** (`src/ui/imageShape.ts`, `src/components/ShapeImportDialog.vue`, `src/components/ShapeDialog.vue`).

## 1. Component Code Export

### Tech Used
- **Zero-dependency Flat Output**: Generates self-contained **HTML + Tailwind**, **React JSX + Tailwind**, **React TSX + Tailwind**, and **Vue 3 + Tailwind** components using inline `<svg>` + `<mask>` + `requestAnimationFrame` cursor tracking, auto-blinking, and idle breathing.
- **3D / Glass / Fluffy Output**: Self-contained `<canvas>` renderer (`mountBot3D`) embedded directly in the exported file with zero external package imports — supports extruded 3D slices, translucent specular Glass, soft-halo Fluffy, dynamic eyes, cursor tilt, auto-blink, and idle breathing.
- **3D Animation Preset Output**: When opened from the **3D Animations** view, emits the exact per-preset `requestAnimationFrame` animation loop (`turntable`, `hover3d`, `thinking3d`, `working3d`, `listening3d`, `scan3d`, `celebrate3d`, `nod3d`, `shake3d`, `peek3d`, `bounce3d`, `alert3d`) with the user's selected speed, depth, and optional cursor follow.

### Problems Faced & How We Fixed Them
- **Off-center gaze in Component view**: The Settings/Customise view biases gaze slightly to the right to avoid the left panel, which looked asymmetric when the bot was centered in the Component view. Added `followCenter` (`centered` mode in `src/ui/gaze.ts`) for symmetric 360° cursor tracking.
- **Mask ID collisions & asymmetric blink**: Exported components with multiple instances on one page could share `#mask` IDs, and blinking scaled from the top-left instead of each eye's center. Generated unique mask IDs per exported component and centered per-eye blink transforms.
- **Get Code navigation on 3D Animations page**: Clicking **Get Code** on the 3D Animations page previously navigated to the static Component page (losing the 3D animation loop). Updated `Panel3DAnimations.vue` and `App.vue` so **Get Code** opens `CodeDialog.vue` directly with the active 3D animation code.

## 2. Image-to-Shape Importer & Per-Animation Shapes

### Tech Used
- **Silhouette Extraction (`src/ui/imageShape.ts`)**: Renders uploaded PNG, SVG, JPG, or WebP files onto an offscreen `<canvas>`, runs a **border flood-fill** to strip the background (even on non-transparent JPEGs), applies **largest-island connected-component filtering** to drop stray speckles/watermarks, and samples the outer contour into Pupil's 64-point radial profile (`PROFILE_SAMPLES`).
- **Custom Shape Storage**: Persists imported shapes in `localStorage` with editable `Eye X` / `Eye Y` offsets, edit mode, and deletion.
- **Per-Animation Shape Picker (`ShapeDialog.vue`)**: Lets each shape-based animation block (`baseBody: true` in `SEQUENCE`) in the Timeline use a different shape.

### Problems Faced & How We Fixed Them
- **Noisy or multi-part logos breaking eye placement**: Stray background pixels or disconnected icon fragments caused distorted silhouettes and off-center eyes. Largest-island filtering + lazy eye-fit caching + manual `Eye X` / `Eye Y` sliders in `ShapeImportDialog.vue` (with clear red import rules across all 4 locales) solved this.
