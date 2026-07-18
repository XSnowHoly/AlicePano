# 爱丽丝全景图工具 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build standalone Electron desktop app that previews local 360° panoramas and exports viewpoint screenshots or grids.

**Architecture:** Keep all panorama state and Three.js rendering in Vue renderer. Restrict Electron to a minimal context-isolated IPC API for choosing images, converting a path to a URL, saving PNG data URLs, writing ZIPs, and revealing output. Use Element Plus for feedback and Less for scoped application styles.

**Tech Stack:** Electron 36, Vue 3, Vite 6, Element Plus, Less, Three.js, archiver, Node test runner, electron-builder.

---

## File structure

- `package.json`: scripts and constrained runtime dependencies.
- `electron/main.js`: single window, IPC handlers and file I/O.
- `electron/preload.cjs`: `desktopAPI` allowlist.
- `src/main.js`, `src/App.vue`: Vue bootstrap and single-tool shell.
- `src/components/PanoramaPreviewPanel.vue`: viewer interaction and export UI.
- `src/utils/panorama.js`: pure geometry and grid calculations.
- `src/utils/panoramaExport.js`: testable export orchestration.
- `src/platform/desktop.js`: renderer-only adapter over `window.desktopAPI`.
- `src/styles.less`: Element Plus friendly app theme and `.panorama-*` styles.
- `tests/panorama/*.test.mjs`: test suite for pure calculation and export behavior.
- `README.md`, `LICENSE`, `PRIVACY.md`, `CONTRIBUTING.md`: open-source handoff.

### Task 1: Bootstrap and test harness

**Files:**
- Create: `package.json`, `index.html`, `vite.config.js`, `electron-builder.config.js`
- Create: `src/main.js`, `src/App.vue`, `src/styles.less`
- Create: `tests/panorama/panorama-utils.test.mjs`

- [ ] Write failing tests importing `clamp`, `wrapAngle`, and `getGridShots` from `src/utils/panorama.js`; assert range clamping, `190 → -170`, and 2×2 labels `正面/右面/后面/左面`.
- [ ] Run `npm test -- tests/panorama/panorama-utils.test.mjs`; expect `ERR_MODULE_NOT_FOUND` for `src/utils/panorama.js`.
- [ ] Add minimal `src/utils/panorama.js` exports and panorama export modes to pass the tests.
- [ ] Run `npm test -- tests/panorama/panorama-utils.test.mjs`; expect all tests passing.
- [ ] Add Electron/Vite package scripts: `dev`, `dev:renderer`, `dev:electron`, `test`, `build`, `dist`; configure Electron entry as `electron/main.js` and production files as `dist`, `electron`, and `package.json`.

### Task 2: Panorama calculations and export orchestration

**Files:**
- Modify: `src/utils/panorama.js`
- Create: `src/utils/panoramaExport.js`
- Create: `tests/panorama/panorama-export.test.mjs`

- [ ] Write failing tests asserting 3×3 emits nine unique cells, 4×3 emits twelve, ZIP payload names `2x2-01-正面.png`, and no-image export is skipped without calling save methods.
- [ ] Run `npm test -- tests/panorama/panorama-export.test.mjs`; expect missing export module failure.
- [ ] Implement `getHorizontalFov`, `getVerticalFov`, direction/pitch labels, grid shots, `exportPanoramaCurrentView`, `buildPanoramaGridZipPayload`, and `exportPanoramaGrid`.
- [ ] Run `npm test`; expect all panorama tests passing.

### Task 3: Minimal secure desktop API

**Files:**
- Create: `electron/main.js`, `electron/preload.cjs`
- Create: `src/platform/desktop.js`

- [ ] Add `desktop.js` tests where API absence yields a descriptive rejected promise; run them and observe failure before the adapter exists.
- [ ] In `main.js`, create a `contextIsolation: true`, `nodeIntegration: false` window with preload path; load Vite URL in development and `dist/index.html` in production.
- [ ] Add IPC handlers: `panorama:select-image`, `panorama:image-path-to-url`, `panorama:save-image`, `panorama:save-zip`, `panorama:reveal-file`; validate data URL MIME types and sanitize ZIP entry names.
- [ ] In `preload.cjs`, expose exactly five matching methods plus `getDroppedFilePaths`; do not expose raw IPC, Node, or Electron objects.
- [ ] Implement `desktop.js` wrappers and verify adapter tests pass.

### Task 4: Viewer and export UI

**Files:**
- Create: `src/components/PanoramaPreviewPanel.vue`
- Modify: `src/App.vue`, `src/styles.less`

- [ ] Create component tests or extract a pure helper test first for 2:1 ratio warning condition; run it and observe expected failing state.
- [ ] Port the original sphere-inside-out Three.js viewer: one renderer, `ResizeObserver`, texture disposal, yaw/pitch/zoom state, pointer movement, wheel zoom, reset, fullscreen and teardown.
- [ ] Add Element Plus upload/open feedback, invalid ratio confirmation, controls and metrics; bind drag/drop paths to `desktop.js`.
- [ ] Use `panoramaExport.js` and `desktop.js` for current screenshot, composite PNG grids, ZIP grids and reveal-output confirmation.
- [ ] Define Less variables and all `.panorama-*` layout/fullscreen/responsive rules in `src/styles.less`.
- [ ] Run `npm test` and `npm run build`; expect both commands to exit 0.

### Task 5: Open-source delivery and verification

**Files:**
- Create: `README.md`, `LICENSE`, `PRIVACY.md`, `CONTRIBUTING.md`
- Modify: `package.json`, `electron-builder.config.js`

- [ ] Write README in Chinese: capabilities, supported formats, 2:1 requirement, development/build commands and local-only processing statement.
- [ ] Add MIT license, privacy statement declaring no upload/collection, and contributor instructions requiring tests/build.
- [ ] Set product name to `爱丽丝全景图工具`, package ID `com.alice.panorama-tool`, local NSIS target, and no publish/updater config.
- [ ] Run `npm test`, `npm run build`, then `npm run dist`; inspect output for a Windows installer/artifact.
- [ ] Manually verify opening a valid panorama, drag/zoom/fullscreen, PNG export, six grid export combinations, canceled save, and reveal output folder.
- [ ] Commit all project files with `feat: add standalone panorama tool`.

## Plan self-review

- Spec coverage: Tasks 1–4 cover the architecture and every first-release behavior; Task 5 covers open-source and delivery requirements.
- No-placeholder check: task paths, API names, commands, expected outcomes and acceptance flows are concrete.
- Naming check: all task references use the same `desktopAPI`, `desktop.js`, `panorama.js` and `panoramaExport.js` names.
