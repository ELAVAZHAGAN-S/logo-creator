# 3D Materials & 3D Animations Studio

This document covers Pupil's volumetric 3D engine (`src/bot/studio3d/`), the **3D Animations Studio** (`src/bot/animations3d.ts`, `src/components/Panel3DAnimations.vue`), and the performance/UX problems solved along the way.

## Tech Stack & Architecture

- **Volumetric 3D (`3d` material)**: Uses the stacked-slice 2D `<canvas>` renderer (`src/bot/studio3d/render.ts` + `dom/paint.ts`) to extrude any Pupil silhouette along depth (`0`–`14`) with real-time yaw/pitch projection.
- **WebGL2 Glass (`glass` material)**: Uses `src/bot/studio3d/dom/glass/renderer.ts` — a WebGL2 ray-marched SDF shader with Fresnel refraction, specular highlights, and internal eye depth.
- **WebGL2 Fluffy (`fluffy` material)**: Uses `src/bot/studio3d/dom/fluffy/renderer.ts` — a WebGL2 fur-shell shader with brushed pile direction, root density, and dye ramp textures.
- **Adapter (`src/bot/studio3dAdapter.ts`)**: Bridges Pupil's pure `BotFrame` / `bodyPath` (`-160..160` viewBox) into `studio3d`'s `AvatarDefinition` (`0..100` viewBox) and renders into a `CanvasSurface`.

## Problems Faced & How We Fixed Them

### 1. Coordinate & Silhouette Compatibility (`-160..160` vs `0..100`)
- **Problem**: Pupil's SVG silhouettes live in a `-160..160` viewBox centered at `(0, 0)`, whereas `studio3d` expects `0..100` centered at `(50, 50)` and rejects silhouettes where default eyes would clip outside narrow shapes.
- **Fix**: `pupilPathToStudio3d()` in `studio3dAdapter.ts` scales and translates every SVG path command (`M`, `L`, `C`, `Q`, `Z`) into `0..100`. `buildStudio3dDefinition()` validates via `validateAvatar()` and progressively steps down `eyeScale` (`1 -> 0.85 -> 0.7 -> 0.55`) for narrow shapes (like Droplet or Star) instead of failing, with an LRU definition cache (max 64 entries).

### 2. Dynamic Eye Expressions in 3D Mode
- **Problem**: `studio3d` natively only supports `neutral` and `happy` moods, so Pupil's 16 expressive eye shapes (wink, angry, dizzy, heart, etc.), blinking, and live gaze were lost in `3D` mode.
- **Fix**: For `material === '3d'`, `renderStudio3dToSurface()` strips `studio3d`'s built-in eye shapes (`bodyOnlyFrame`), paints the extruded 3D body, and then runs `drawCustom3dEyes()` — which reads `studio3d`'s projected left/right eye centers (`eyeCenterInViewBox`), computes the 3D face anchor, separation, and tilt angle, and draws Pupil's live `frame.eyes` `Path2D`s onto the 3D face. For `Glass` and `Fluffy`, expressions are hidden in the Customizer because their eyes are baked into the WebGL2 volume.

### 3. Direct Canvas Rotation vs Sliders
- **Problem**: Rotating a 3D avatar with yaw/pitch sliders felt awkward and indirect.
- **Fix**: Added pointer/touch drag-to-rotate (`onDragStart`, `onDragMove`, `onDragEnd` in `BloubBot.vue`) directly on the avatar stage, clamped pitch to `[-0.9, 0.9]` rad, and added double-click + a stage **Reset** pill (`panel.resetRotation`) plus a **Reset** button on the `3D Depth` slider (resets to `6`).

### 4. Separating 2D Timeline Animations from 3D Animations
- **Problem**: The 2D Timeline (`Animations` view) uses SVG-only morphs/ribbons/particles that must stay `flat`, while `3D`, `Glass`, and `Fluffy` needed 3D-native motion presets useful for developers.
- **Fix**:
  - Locked the 2D `Animations` view to `material="flat"`.
  - Built a dedicated **3D Animations** view (`view === 'animations3d'`, `Panel3DAnimations.vue`, `animations3d.ts`) with 12 pure `sampleAnim3d(id, t)` presets: `turntable`, `hover3d`, `thinking3d`, `working3d`, `listening3d`, `scan3d`, `celebrate3d`, `nod3d`, `shake3d`, `peek3d`, `bounce3d`, and `alert3d`.
  - Added playback speed (`0.5×`–`2×`), `3D Depth`, and a **Follow cursor** toggle (`anim3dFollow`).

### 5. Interactive Overlays for `scan3d` & `listening3d`
- **Problem**: In `scan3d` (turning left/right) and `listening3d`, it wasn't visually clear *what* the bot was scanning or that it was listening.
- **Fix**: Added lightweight reactive SVG overlays in `BloubBot.vue`:
  - `scan3d`: 3 floating stat-data screens positioned horizontally in front/below the bot, with downward head/eye gaze (`pitch` + `gaze`) and active-screen highlight synced to `anim3dYaw`.
  - `listening3d`: Pulsing audio equalizer bars flanking the bot.

### 6. WebGL2 Performance, Lag & Context Loss
- **Problem**: Running `glass` and `fluffy` fragment shaders at unrestricted 60fps across idle states and thumbnails caused frame drops and high GPU usage.
- **Fix**:
  - Added adaptive frame throttling in `BloubBot.vue` (`minInterval`: `0ms` during pointer drag, `34ms` / ~30fps during 3D animation or active gaze, `85ms` / ~12fps at idle rest).
  - Kept Customizer shape thumbnails (`BotTile.vue` / `Customizer.vue`) on fast `flat` rendering.
  - Added `webglcontextlost` (`preventDefault()`) and `webglcontextrestored` (`invalidateMaterialCache()`) handlers in `glass/renderer.ts` and `fluffy/renderer.ts` so GPU context recovery redraws cleanly.
