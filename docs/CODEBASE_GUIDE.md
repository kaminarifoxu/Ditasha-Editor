# DITASHA Editor — Complete Codebase Guide

**Version documented:** 1.79.0 · **Generated:** 2026-12-30 · **Repository root:** `C:\Users\Administrator\Documents\Ditasha Editor`

This guide explains the entire DITASHA Editor codebase and how each part works: the Electron main process and preload bridge, the boot/runtime flow, the Aurora Glass design system, the texture/model editor pipeline, every workspace (viewers, vehicle workshop, archives/explorer, file manager, converter, Photo Booth, characters/clothing, emotes/YCD, FiveM and GTA tools), and the build, test and update systems.

**Scope and method.** The content was compiled by reading the source directly: all **127** `src/*.js` modules, **36** `electron/` files (27 `.cjs` + 9 `.py`), `ui/index.html` and all **18** linked stylesheets, all **68** `scripts/` files, **116** test files with **12** fixtures, the 7 GitHub workflows, the integrations/config files and the 30 existing `docs/` files. Generated or vendored artifacts (`ui/app.js`, `ui/resource-worker.js`, `ui/code-editor.js`, `ui/code-worker.js` and `ui/code-editor.css`) are documented through their sources and build script instead of line-by-line. Line numbers and counts refer to the source at the time of writing.

**Conventions.** Paths are relative to the repository root unless stated otherwise. UI copy is Indonesian and is quoted verbatim where it matters for diagnosing behavior. “Chapter” and “§” references point to this document; source references use the form `src/file.js:123`.

---

## Contents

- **[1. Overview, architecture, and repository map](#1-overview-architecture-and-repository-map)**
  - [1.1 What DITASHA Editor is](#11-what-ditasha-editor-is)
  - [1.2 Technology stack](#12-technology-stack)
  - [1.3 System architecture at a glance](#13-system-architecture-at-a-glance)
  - [1.4 Repository map](#14-repository-map)
  - [1.5 Core data flows](#15-core-data-flows)
  - [1.6 Cross-cutting conventions](#16-cross-cutting-conventions)
  - [1.7 Build, run, and test](#17-build-run-and-test)
  - [1.8 How to read this guide](#18-how-to-read-this-guide)
- **[2. Boot and runtime flow](#2-boot-and-runtime-flow)**
  - [2.1 Electron main process (electron/main.cjs)](#21-electron-main-process-electronmaincjs)
  - [2.2 Preload bridge (electron/preload.cjs)](#22-preload-bridge-electronpreloadcjs)
  - [2.3 Renderer boot sequence (ui/index.html → src/app.js)](#23-renderer-boot-sequence-uiindexhtml--srcappjs)
  - [2.4 Workspace/page switching](#24-workspacepage-switching)
  - [2.5 Dirty-state, close, export and update flow](#25-dirty-state-close-export-and-update-flow)
- **[3. Design system: Aurora Glass](#3-design-system-aurora-glass)**
  - [3.1 Stylesheet cascade and ownership](#31-stylesheet-cascade-and-ownership)
  - [3.2 Fonts](#32-fonts)
  - [3.3 Aurora Glass tokens (ui/ditasha.css)](#33-aurora-glass-tokens-uiditashacss)
  - [3.4 body.workspace-shell scoping](#34-bodyworkspace-shell-scoping)
  - [3.5 Theme, density, motion, workspace state](#35-theme-density-motion-workspace-state)
  - [3.6 Icon and compact-button system](#36-icon-and-compact-button-system)
- **[4. Renderer shell, workspace, and shared UI modules](#4-renderer-shell-workspace-and-shared-ui-modules)**
  - [4.1 Entry, build and bridge](#41-entry-build-and-bridge)
  - [4.2 Main editor and orchestration](#42-main-editor-and-orchestration)
  - [4.3 Workspace shell, polish and UI infrastructure](#43-workspace-shell-polish-and-ui-infrastructure)
  - [4.4 Code editing and archives](#44-code-editing-and-archives)
  - [4.5 Stylesheets](#45-stylesheets)
  - [4.6 Notable gotchas](#46-notable-gotchas)
- **[5. Viewers, vehicle workshop, archives, files, and converter](#5-viewers-vehicle-workshop-archives-files-and-converter)**
  - [5.1 How the modules are wired](#51-how-the-modules-are-wired)
  - [5.2 High-level flows](#52-high-level-flows)
  - [5.3 Per-file reference](#53-per-file-reference)
  - [5.4 Rendering approach](#54-rendering-approach)
  - [5.5 Gotchas and limits](#55-gotchas-and-limits)
- **[6. Photo Booth](#6-photo-booth)**
  - [6.1 Photo Booth architecture and data flow](#61-photo-booth-architecture-and-data-flow)
  - [6.2 Major section outline of src/photo-booth-ui.js](#62-major-section-outline-of-srcphoto-booth-uijs)
  - [6.3 Per-file reference — Photo Booth modules](#63-per-file-reference--photo-booth-modules)
- **[7. Characters, clothing, emotes, and tools](#7-characters-clothing-emotes-and-tools)**
  - [7.1 Characters, clothing, and freemode flows](#71-characters-clothing-and-freemode-flows)
  - [7.2 Emotes and YCD modules](#72-emotes-and-ycd-modules)
  - [7.3 Tools](#73-tools)
  - [7.4 Gotchas and limits stated in code](#74-gotchas-and-limits-stated-in-code)
- **[8. Texture pipeline: import, editing, preview, export](#8-texture-pipeline-import-editing-preview-export)**
  - [8.1 Data flow: import → decode → layered editing → 2D/3D preview → export](#81-data-flow-import--decode--layered-editing--2d3d-preview--export)
  - [8.2 Per-file reference](#82-per-file-reference)
  - [8.3 Gotchas, limits and caveats](#83-gotchas-limits-and-caveats)
- **[9. Build, packaging, scripts, tests, and docs](#9-build-packaging-scripts-tests-and-docs)**
  - [9.1 Build and packaging pipeline](#91-build-and-packaging-pipeline)
  - [9.2 Testing architecture](#92-testing-architecture)
  - [9.3 Per-script reference](#93-per-script-reference)
  - [9.4 Per-test-file reference](#94-per-test-file-reference)
  - [9.5 Existing docs index](#95-existing-docs-index)
  - [9.6 Gotchas and limits](#96-gotchas-and-limits)
- **[10. Electron main process, native pipeline and update system](#10-electron-main-process-native-pipeline-and-update-system)**
  - [10.1 Electron architecture](#101-electron-architecture)
  - [10.2 Per-file reference](#102-per-file-reference)
  - [10.3 Python engines (inside Blender)](#103-python-engines-inside-blender)
  - [10.4 Integrations](#104-integrations)
  - [10.5 Native / Blender pipeline](#105-native--blender-pipeline)
  - [10.6 Update system](#106-update-system)
  - [10.7 Gotchas and limits](#107-gotchas-and-limits)
- **[Appendix A. Preload API quick reference](#appendix-a-preload-api-quick-reference)**
  - [window.ditashaGtaInstall](#windowditashagtainstall)
  - [window.ditashaCraft](#windowditashacraft)
  - [window.ditashaFiles](#windowditashafiles)
  - [window.ditashaIDE](#windowditashaide)
  - [window.ganoUpdates](#windowganoupdates)
  - [window.ditashaDesktop](#windowditashadesktop)
  - [window.ditashaNative](#windowditashanative)
  - [window.ditashaDiscord](#windowditashadiscord)
  - [window.ditashaCompressor](#windowditashacompressor)
  - [window.ditashaGtaTools](#windowditashagtatools)
  - [window.ditashaCharacters (frozen)](#windowditashacharacters-frozen)
  - [window.ditashaClothing (frozen)](#windowditashaclothing-frozen)

---

## 1. Overview, architecture, and repository map

### 1.1 What DITASHA Editor is

DITASHA Editor is an offline-first Electron desktop application for inspecting, editing and packaging **Grand Theft Auto V / FiveM** assets. It combines a YTD texture editor and YDD/YDR/YFT/GLB model viewer with a vehicle workshop, a Photo Booth scene studio, character and clothing workshops, archive and file-manager workspaces, FiveM packaging tools, and an optional native Blender-based build pipeline.

- **Product name:** DITASHA Editor (`productName` in `package.json`, window title in `electron/main.cjs`).
- **Package / legacy identity:** `ganomabi-asset-studio`; `app.setAppUserModelId('com.ganomabi.assetstudio')`; `userData` is intentionally pinned to `appData/GANOMABI Asset Studio` so existing updater, clothing, character and Discord data survives the product rename.
- **Version:** **1.79.0** (`package.json`, `package-lock.json`, `README.md`, `docs/RELEASE_NOTES.md`).
- **UI language:** Indonesian (labels, status messages, dialogs and error text are written in Indonesian; code identifiers and comments are English/Indonesian mixed).
- **Design:** dark-first “Aurora Glass” shell with a light alternative (`data-theme="light"`), bundled fonts only (Space Grotesk + DM Sans), glass panels with opaque gradient-edge borders, violet/indigo accent, vertical workspace navigation.

The core editor works without a network connection. Update checks, Discord Activity, GTA installation discovery, the embedded IDE and the Craft engines are optional desktop integrations that degrade gracefully (status messages or no-ops) when their APIs, local runtimes or assets are absent.

### 1.2 Technology stack

| Layer           | Choice                                | Notes                                                                                                                                                                  |
| --------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Desktop shell   | **Electron 44.5.1**                   | Main process (`electron/*.cjs`, CommonJS), sandboxed renderer, `contextBridge` preload. `electron-builder` **26.15.3** produces NSIS + portable Windows x64 builds.    |
| Renderer        | Vanilla JavaScript ES modules         | No UI framework. `src/package.json` sets `"type":"module"`; DOM is built imperatively and from `ui/index.html`.                                                        |
| 3D              | **Three.js 0.186.1**                  | `WebGLRenderer`, `OrbitControls`, `TransformControls`, `GLTFLoader`/`GLTFExporter`, `AnimationMixer`, `SkinnedMesh`, `DataTexture`; custom GTA coordinate conversions. |
| Code editor     | **monaco-editor 0.57.0**              | Lazy-loaded inside the archive/code dialog and embedded IDE workspace.                                                                                                 |
| Binary codecs   | **pako 3.0.2**, **tex-decoder 2.0.0** | RSC7/zlib inflation, DXT/BC7 decoding. Custom decoders in `src/resource.js`, `src/ycd.js`, `src/asset-tools.js`, `src/archives.js`, `src/ymt-creator.js`.              |
| Bundler         | **esbuild 0.28.2**                    | `npm run build:ui` (`scripts/build-ui.cjs`) bundles 4 entry points into `ui/*.js`; runs automatically on `prestart`.                                                   |
| Tests           | Node **`node:test`**                  | `npm test` runs `tests/*.test.cjs` and `tests/*.test.mjs`; Electron smoke suites live in `scripts/smoke-*.cjs`. Python tests cover Blender helpers.                    |
| Native pipeline | **Python 3** (inside Blender)         | `electron/native_bridge.py` + helper modules invoke Blender/Sollumz for native builds, reviews, clothing/normalization and logo prop creation.                         |
| Formatting      | **Prettier 3.9.9**                    | `npm run format:check` / `npm run format` (single quotes, trailing commas, print width 100).                                                                           |

### 1.3 System architecture at a glance

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│ Electron main process (electron/main.cjs, 27 .cjs modules)                 │
│                                                                             │
│  Boot: single-instance lock → splash window → BrowserWindow (sandboxed)    │
│  Trust: ipc-trust.cjs sender/frame checks on every privileged IPC handler   │
│                                                                             │
│  Feature backends registered in main.cjs:                                   │
│   • file-manager.cjs / files-app.cjs / asset-sort.cjs / ytd-groups.cjs      │
│   • gta-install.cjs, gta-tools.cjs        • asset-compressor.cjs            │
│   • native-build.cjs, native-setup.cjs    • logo-prop.cjs                   │
│   • clothing-library.cjs, character-presets.cjs, bundled-freemode.cjs      │
│   • craft-engines.cjs, embedded-ide.cjs   • discord-presence.cjs            │
│   • updater.cjs, differential-update.cjs, installer.cjs, update-startup.cjs │
│                                                                             │
│  Helper subprocesses (shell:false): Python in Blender, PowerShell helpers, │
│  tar.exe / taskkill.exe; WebContentsView hosts for Craft and embedded IDE.  │
└───────────────▲─────────────────────────────────────────────────────────────┘
                │ contextBridge (electron/preload.cjs) — 12 APIs: 11 ditasha* + ganoUpdates
                │ ipcRenderer.invoke/send  ⇄  ipcMain.handle/on
┌───────────────┴─────────────────────────────────────────────────────────────┐
│ Renderer process (ui/index.html + ui/app.js — esbuild bundle of src/app.js) │
│                                                                             │
│  Boot: src/app.js module evaluation → mountTools() → activate('home')       │
│  Workspaces mounted by src/tools-ui.js:                                     │
│   home (home-ui.js) · editor (app.js + editor.js + scene/canvas studio)     │
│   files · archives (RPF/OIV/ZIP + Monaco code dialog) · vehicles            │
│   modelviewer (viewers-ui.js) · converter · compressor · fivem tools        │
│   moddrop · weapons · photobooth (photo-booth-ui.js + booth-*.js)           │
│   logoprop · pack (clothing pack) · native build · craft-* · code (IDE)     │
│                                                                             │
│  Workers:  ui/resource-worker.js  (RSC7/YTD/YDD/YDR/YFT decode, optimize)   │
│            ui/code-worker.js      (Monaco editor worker)                    │
│  Storage:  localStorage (theme, density, motion, workspace prefs, vault     │
│            autosave flag), IndexedDB (emote vault, booth library/presets),  │
│            main-process userData JSON/packs (clothing, characters, updates) │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Key boundaries**

- **Renderer ↔ main:** the renderer never receives Node or Electron objects. `electron/preload.cjs` exposes 12 namespaces (`ditashaGtaInstall`, `ditashaCraft`, `ditashaFiles`, `ditashaIDE`, `ganoUpdates`, `ditashaDesktop`, `ditashaNative`, `ditashaDiscord`, `ditashaCompressor`, `ditashaGtaTools`, `ditashaCharacters`, `ditashaClothing`) that map to IPC channels; privileged handlers validate the sender via `ipc-trust.cjs`. See chapter 10.
- **Renderer ↔ worker:** all heavy binary decoding (`src/resource.js` jobs) goes through `src/resource-client.js`, which posts transferable `ArrayBuffer`s to `ui/resource-worker.js` with a 45 s timeout (180 s for `optimize-ytd`), falling back to synchronous execution when `Worker` is unavailable.
- **Renderer ↔ filesystem:** direct filesystem access is confined to the main process. Saves go through `ditashaDesktop.saveExport` (native save dialog, filename/size validation); archives, code files, image exports, GLB exports and ZIPs all funnel through it or the browser download fallback.
- **Generated vs source:** `ui/app.js`, `ui/resource-worker.js`, `ui/code-editor.js` and `ui/code-worker.js` are generated, gitignored esbuild bundles. Always edit `src/*` and run `npm run build:ui` (or `npm start`).

### 1.4 Repository map

| Path                 | Contents                                                                                                                                                                                                                                                                                             | What lives here                                                                                                                                                                                   |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/`               | 127 `.js` ES modules + `package.json` (`type: module`) + `freemode-reference.json`                                                                                                                                                                                                                   | All renderer code: editor core, decoders, 3D viewers, Photo Booth, characters, tools, workspaces. One file per feature area; `src/app.js` is the entry bundle root.                               |
| `electron/`          | 27 `.cjs` + 9 `.py`                                                                                                                                                                                                                                                                                  | Main process bootstrap, preload bridge, IPC trust helpers, feature backends, updater/differential updater, CI probes and Python/Blender engines.                                                  |
| `ui/`                | `index.html`, `splash.html`, `updates.js`, 19 CSS files, 4 license texts, `assets/` images                                                                                                                                                                                                           | Static shell, stylesheet cascade (18 linked CSS + lazy Monaco CSS), tiny update-dialog script; generated JS bundles live here but are gitignored. Bundled fonts are embedded as data URLs in CSS. |
| `scripts/`           | 68 files (63 `.cjs`, 3 `.mjs`, 1 `.json`, 1 `.py`)                                                                                                                                                                                                                                                   | Build/prepare scripts, `build-ui.cjs`, Electron smoke suites, renderer-injected UI check modules, booth QA modules, release/audit helpers.                                                        |
| `tests/`             | 106 top-level JS tests + 10 Python tests + 12 fixtures                                                                                                                                                                                                                                               | `node:test` unit/integration coverage for codecs, archives, vehicles, Photo Booth/YCD/rigs, characters/native workflows, desktop shell/updaters/IDE/craft/Discord.                                |
| `docs/`              | 30 `.md` + 1 license                                                                                                                                                                                                                                                                                 | Existing feature documentation (`PHOTO_BOOTH.md`, `NATIVE_BUILD.md`, `OFFLINE_STUDIO.md`, `RELEASE_NOTES.md`, etc.) and this guide.                                                               |
| `config/`            | `craft-engines.json`                                                                                                                                                                                                                                                                                 | Manifest of optional Craft engine web apps (`id`, version, paths, checksums, session data).                                                                                                       |
| `integrations/`      | `fivem-character-preview/`, `opencut/`                                                                                                                                                                                                                                                               | FiveM Lua resource for character preview, and an offline OpenCut (video editor) adapter consumed by the Craft engine integration.                                                                 |
| `assets/`            | `icon.ico`, `freemode-reference/README.txt`, `licenses/CODE-OSS-LICENSE.txt`, `licenses/VSCODIUM-LICENSE.txt`, `licenses/craft/` (`deckcraft.md`, `effectcraft.md`, `filmcraft.md`, `gridcraft.md`, `lightcraft.md`, `opencut.md`, `pdfcraft.md`, `photocraft.md`, `vectorcraft.md`, `wordcraft.md`) | Packaging assets and third-party license notes (bundled fonts, VSCodium/Code-OSS host, Craft engines).                                                                                            |
| `.github/workflows/` | 7 YAML workflows                                                                                                                                                                                                                                                                                     | Packaging (`ditasha-v2-package.yml`, `release.yml`) and feature checks (character workshops, clothing library, logo prop, studio preview, reference update format).                               |
| `release/`           | gitignored build output                                                                                                                                                                                                                                                                              | Local `electron-builder` artifacts and generated update metadata (not source).                                                                                                                    |

### 1.5 Core data flows

**Texture/model editing (`src/app.js` + `src/editor.js` + `src/resource.js`) — chapter 8**

1. Files arrive from `#fileInput`, drag-and-drop, the file manager, archives or Photo Booth/clothing flows: YTD, YDD, YDR, YFT, DDS, PNG/JPG/WebP.
2. `decodeResource(kind, buffer)` sends the bytes to the resource worker, which runs RSC7 parsing in `src/resource.js` (`readYtd`, `readYdd`, `readYdr`, `readYft`, texture decoders for DXT1/3/5, BC4/5, BC7, A8/L8/A8L8 and 32-bit formats).
3. Decoded textures become editable layers in `src/editor.js`; edits are stored as before/after pixel buffers per layer and composited into `t.out`. Projection helpers (`project-texture.js`, `projection-composite.js`, `surface-projection.js`, `sticker-projection.js`) map canvas edits onto model materials.
4. 3D preview builds sanitized Three.js geometry (`safe-model-geometry.js`) and resolves textures through `model-material.js`, `preview-texture-material.js` and `material-preview.js`.
5. Export re-encodes YTD via `writeYtd` / `optimize-ytd`, PNG via canvas, GLB via `GLTFExporter`, ZIP via `zipFiles`, each through `download()` → `saveExport` IPC.

**Archive and code workspace — chapters 4–5**

RPF/OIV/ZIP archives are parsed by `src/archives.js` (RSC7-aware, lazy nested archives, OIV manifest import); `src/archive-ui.js` renders the explorer and preview; `src/explorer.js` / `explorer-textures.js` browse lazily without extracting everything; `src/code-editor-ui.js` + `code-editor-core.js` lazily inject Monaco for text/code files.

**Vehicle workshop — chapter 5**

`vehicle-workshop.js` orchestrates YFT/YTD parts, textures, livery slots (`livery.js`, `vehicle-livery.js`), A8/surface maps (`vehicle-surface.js`), livery-aware texture binding (`vehicle-textures.js`), visual debadge (`vehicle-debadge.js`, `debadge-ui.js`) and native index-byte export, plus photshoot handoff.

**Photo Booth — chapter 6**

`photo-booth-ui.js` (≈3,510 lines) owns the renderer, scene, actor frames, UI panels and preset/library logic; 25+ `booth-*.js` modules cover actors, rigs, poses, emotes/YCD, props, outfits, vehicles, textures, studio/map studio, movie recording, WebM muxing, culling and weight transfer. `src/ycd.js` decodes Legacy YCD clips into Three.js tracks; playback uses a wall-clock catch-up loop so timers stay accurate even when rAF is throttled.

**Characters, clothing, emotes and tools — chapter 7**

`character-maker-ui.js`, `clothing-catalog-ui.js`, `clothing-normalize.js`, `clothing-pack.js`, `freemode-*.js` and `ped-*.js` cover freemode character assembly, morph packs, clothing normalization and pack validation; `emote-*.js` + `ycd.js` cover emote import/catalog/vault; `fivem-tools-ui.js` + `ymt-creator.js`, `compressor-*.js`, `logo-prop*.js`, `weapon-studio.js`, `native-build-ui.js` and `tools-ui.js` cover the remaining tools.

**Native pipeline — chapter 10**

`native-build-ui.js` collects inputs → `ditashaNative` IPC → `electron/native-build.cjs` validates jobs and spawns Blender with `electron/native_bridge.py` and helper Python scripts → previews/reviews are returned to the renderer (read-only validation; no arbitrary script execution).

**Updates — chapter 10**

`ui/updates.js` + `ganoUpdates` IPC drive `electron/updater.cjs`: GitHub release check, optional differential blockmap patches (`differential-update.cjs`), staged installer/portable replacement (`installer.cjs`), state pushed to the renderer, unsaved-work confirmation before install.

### 1.6 Cross-cutting conventions

- **Filenames and roles:** `*-ui.js` modules mount DOM and own a workspace; data/logic helpers are plain exports; `booth-*` are Photo Booth helpers; `vehicle-*`, `ped-*`, `clothing-*`, `freemode-*` group by domain. `src/app.js` is the only bundle entry for renderer app code.
- **Rendering:** workspaces mount into containers adjacent to `nav.workspace-nav` or into the existing `index.html` shell; `src/tools-ui.js` (`activate(page)`) toggles visibility through the `hidden` attribute and sets `body.dataset.workspace`.
- **Theme/scoping:** Aurora Glass tokens and overrides are scoped to `body.workspace-shell` in `ui/ditasha.css`; legacy stylesheets remain as layout owners. See chapter 3 before editing CSS.
- **Persistence:** UI preferences use `localStorage` (`appearanceTheme` `midnight|light`, `appearanceDensity`, `ditasha.motion`, workspace prefs); Emote Vault uses IndexedDB (`ditasha-emote-vault`), Photo Booth library uses its own IndexedDB store, clothing/character libraries and updater preferences are JSON/packs under the main-process `userData` directory.
- **Errors and limits:** decoders and pack builders validate sizes, counts, finite transforms and paths, throwing Indonesian error messages that are surfaced in status bars/toasts. Hard limits are repeated in each chapter and in the source.
- **Build outputs:** `ui/app.js` and `ui/resource-worker.js` are minified IIFE bundles; stack traces may show minified names (`n`, `u`). Fix the source in `src/`, then rebuild.
- **Offline vs desktop:** optional APIs are feature-detected (`window.ditasha*`, `window.ganoUpdates`); browser-only runs still work for the editor, file manager and most viewers, while save dialogs, updates, native build and GTA install discovery need Electron.

### 1.7 Build, run, and test

```powershell
npm install
npm start            # prestart runs build:ui, then electron .
npm run build:ui     # esbuild: src/app.js, resource-worker, code-editor, Monaco worker
npm test             # node --test tests/*.test.cjs tests/*.test.mjs
npm run format:check # prettier
npm run build:win    # prepare:freemode + prepare:ide + prepare:craft + build:ui
                     # + electron-builder --win nsis portable --x64 + update-blockmaps
```

Optional prepare steps (`prepare:freemode`, `prepare:ide`, `prepare:craft`) populate `ide-runtime/`, `craft-runtime/` and the freemode reference assets that are intentionally not committed; without them, the related workspaces report a clear unavailable/status message. Electron smoke suites (`npx electron scripts/smoke-tools.cjs`, `smoke-workspace-polish.cjs`, etc.) exercise the renderer end-to-end with a visible window. Chapter 9 lists every script, test file and workflow.

### 1.8 How to read this guide

| Chapter | Focus                                                                                                                                                                                                                                 |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1**   | This overview, architecture, repository map, conventions.                                                                                                                                                                             |
| **2**   | Boot and runtime flow: Electron startup, preload, renderer boot, workspace switching, unsaved-state/close/export/update handshakes.                                                                                                   |
| **3**   | Design system: Aurora Glass tokens, stylesheet cascade, fonts, themes, density, motion, icon system.                                                                                                                                  |
| **4**   | Renderer shell, workspace orchestration and shared UI modules (per-file reference for `app.js`, `tools-ui.js`, `workspace-*`, `home-*`, `performance.js`, `code-editor-*`, `craft-ui.js`, `embedded-ide-ui.js`, and all stylesheets). |
| **5**   | Viewers, GTA V Explorer/archives, vehicle workshop, file manager and converter.                                                                                                                                                       |
| **6**   | Photo Booth architecture, `photo-booth-ui.js` outline and per-file reference for booth modules.                                                                                                                                       |
| **7**   | Characters, clothing/freemode, emotes/YCD and tools (YMT, compressor, logo prop, weapons, native build UI).                                                                                                                           |
| **8**   | Texture pipeline: import → decode → layered editing/projection → 2D/3D preview → export.                                                                                                                                              |
| **9**   | Build, packaging, scripts, tests, CI workflows and existing docs index.                                                                                                                                                               |
| **10**  | Electron main process, IPC channel map, Python engines, integrations, native/Blender pipeline and update system.                                                                                                                      |

Code paths are relative to the repository root; line counts and line references reflect the source at the time of writing (v1.79.0). Where a module is intentionally dormant or duplicated, that is called out explicitly so you do not spend time debugging dead code.

---

## 2. Boot and runtime flow

### 2.1 Electron main process (`electron/main.cjs`)

1. **Single instance** — `app.requestSingleInstanceLock()` (`main.cjs:39-47`); a second launch restores and focuses the existing window.
2. **Startup probes** — `app.whenReady()` short-circuits to `electron/setup-probe.cjs` or `electron/update-probe.cjs` when `DITASHA_SETUP_SMOKE_ROOT` / `DITASHA_UPDATE_SMOKE_ROOT` are set (`main.cjs:48-56`).
3. **Stable identity paths** — `userData` is deliberately set to `appData/GANOMABI Asset Studio` and AppUserModelID to `com.ganomabi.assetstudio` to preserve updater preferences from the earlier product name (`main.cjs:57-59`).
4. **Splash window** — frameless `ui/splash.html`, 520×380, shown on `ready-to-show` (`main.cjs:60-73`).
5. **Main window** — `1500×950`, minimum `800×600`, hidden until ready, `autoHideMenuBar`, background `#181a1b`, and `webPreferences`: `nodeIntegration:false`, `contextIsolation:true`, `sandbox:true`, `webSecurity:true`, `preload: electron/preload.cjs` (`main.cjs:74-91`).
6. **Hardening** — application menu removed; `window.open` denied; in-app navigation blocked; permission requests denied (`main.cjs:92-97, 122-124`). Close is intercepted by renderer-side unsaved-state logic (below).
7. **Close handshake** — `win.on('close')` runs:
   ```js
   window.ditashaWorkspace
     ? window.ditashaWorkspace.unsavedItems().length
       ? window.ditashaWorkspace.confirmDiscard('close')
       : 'discard'
     : 'discard';
   ```
   Only `'discard'` allows closing; then `embeddedIDE.requestClose()` and `craftEngines.requestClose()` must also pass (`main.cjs:98-121`).
8. **IPC/provider registration** — creates the portable updater, then registers file manager, GTA install, asset compressor, craft engines, Discord presence, native build, GTA tools, embedded IDE, clothing/character library handlers, export/save, and update channels (`main.cjs:168-411`). `WebContentsView` is used for embedded IDE and craft engines.
9. **Load** — `win.loadFile('ui/index.html')` happens near the end of `whenReady` (`main.cjs:447`).
10. **Reveal on renderer ready** — `ipcMain.on('ditasha:ready')` validates the sender, waits 350 ms, reveals/maximizes the window, closes splash, and runs `completeUpdateStartup()` (`main.cjs:133-157`). A `did-fail-load` handler also reveals and shows an error dialog (`main.cjs:158-167`).
11. `window-all-closed` quits the app (`main.cjs:452`).

### 2.2 Preload bridge (`electron/preload.cjs`)

Exposes 12 feature APIs on `window` via `contextBridge.exposeInMainWorld` (full method list in Appendix A; per-channel map in chapter 10). Every method is `ipcRenderer.invoke(...)` except:

- `ditashaDesktop.ready()` uses `ipcRenderer.send('ditasha:ready')`.
- `subscribe(callback)` methods register `ipcRenderer.on(...)` listeners and return an unsubscribe function.

`ditashaCompressor.begin()` is the only API that calls `webUtils.getPathForFile(file)` in preload before invoking main. `ditashaCharacters` and `ditashaClothing` are `Object.freeze`d.

### 2.3 Renderer boot sequence (`ui/index.html` → `src/app.js`)

1. `index.html` loads 18 stylesheets in `<head>` (`index.html:13-30`), starts with `<body data-theme="midnight">` (`index.html:32`), and parses the static shell: header, `<main>` (`aside.files`, `section.editor`, `section.right`), `#layerContext`, `#toast`, dialogs, hidden inputs, and loading overlay (`index.html:33-442`).
2. End of body: `<script src="app.js">` followed by `<script src="updates.js">` (`index.html:443-444`). `ui/app.js` is the bundled build of `src/app.js`.
3. During `src/app.js` module evaluation (top-level code):
   - Imports renderer modules (`tools-ui`, `workspace-shell`, `workspace-polish`, `ui-minimal`, `editorial-buttons`, `performance`, `scene-studio`, `canvas-studio`, `native-build-ui`, `clothing-catalog-ui`, `character-maker-ui`, `asset-workshop-ui`, `livery`, `photoshoot`, `stickers-3d`, Three.js, etc.) (`src/app.js:1-61`).
   - Defines `$`, `#textureCanvas`, 2D context, `files`/`textures`, mutable editor state, WeakMaps and `toast()` (6-second toast) (`src/app.js:62-91`).
   - Creates a Three.js `Scene`, `PerspectiveCamera(35, 1, 0.01, 10000)` and a `model` group; adds hemisphere, key and fill lights (`src/app.js:92-98, 127-133`).
   - Inserts `div.sidebar-inspector` into `.files` before `.sidebarbottom`, then moves `.layerinspector` into a new `<details class="sidebar-layer"><summary>Edit layer</summary>` inside that inspector (`src/app.js:99-121`).
   - Mounts `mountPedAttachments(...)` into the sidebar inspector and `mountMaterialPreview(...)` into `.inspector` (`src/app.js:105-126`).
   - Creates `WebGLRenderer({antialias:true, alpha:true, preserveDrawingBuffer:true, powerPreference:'high-performance'})` inside `try/catch`, prepends its canvas to `#viewport`, creates `OrbitControls`, and hands the scene to `managePreview(...)`; on failure it toasts `"WebGL tidak tersedia…"` and continues without renderer/controls (`src/app.js:134-151`).
   - Mounts `mountStickers3D(...)` and defines `applyArtwork(...)` (`src/app.js:152-268`).
   - Defines all editor/model/export/tab/unsaved functions and pointer/keyboard handlers (outlined in chapter 4).
   - Bottom wiring, in order (`src/app.js:2443-2730`):
     1. `const tools = mountTools({...})` — builds `nav.workspace-nav` and `.tool-workspace`, mounts every workspace, and calls `activate('home')` at the end (`src/tools-ui.js:791`).
     2. `#open.onclick` is reassigned to `tools.activate('editor'); $('fileInput').click()` — originally it only clicked `#fileInput` (`src/app.js:881`, `2454-2457`).
     3. Mounts photoshoot button into `.modeltools`; creates `#expand3d`; moves `.modeltools` before `#viewport`; creates `.texture-edit-modes` (`#editTexture2d`, `#editTexture3d`) and moves `.documentbar` to the top of `main` (`src/app.js:2458-2524`).
     4. Exposes `window.ditashaWorkspace = { unsavedItems, confirmDiscard }` aggregating editor, `tools.unsavedItems()`, livery and native-build state (`src/app.js:2525-2540`).
     5. `#donate` calls `window.ditashaDesktop.openDonation()` when available (`src/app.js:2540-2545`).
     6. Mounts `mountLivery(...)`; creates `section.editor-commandbar` holding `.toolbar`, `.modeltools`, `.canvasoptions` at `main.children[1]`; creates `.editor-layer-actions` (`#eyedropper`, `#fillLayer`, `#centerLayer`, plus duplicate `[data-editor-action]` buttons) placed before `.toolbar .spacer` (`src/app.js:2546-2650`).
     7. Mounts `sceneStudio`, `canvasStudio`, `nativeBuild` (`src/app.js:2651-2707`).
     8. Calls, in order: `mountPerformance()`, `mountMinimalUi()`, `mountWorkspaceShell({toast})`, `mountAssetWorkshopUi()`, `mountWorkspacePolish()`, `mountEditorialButtons()`, `mountCharacterMaker()`, `mountClothingCatalog({openPreview})` (`src/app.js:2712-2723`).
     9. Adds a `ResizeObserver` on `#canvasarea` that schedules `fitCanvas` via `requestAnimationFrame` (`src/app.js:2724-2729`).
     10. Finally calls `window.ditashaDesktop?.ready?.()` (`src/app.js:2730`), which triggers the main-process reveal/splash-close handshake.
4. `ui/updates.js` runs as a separate plain-script IIFE after `app.js`; it uses `window.ganoUpdates` and wires `#updateDialog` (`ui/updates.js:1-112`).

### 2.4 Workspace/page switching

All workspace visibility is driven by `activate(next)` in `src/tools-ui.js:185-328`:

- No-ops while `busy`; `'textureviewer'` is coerced to `'editor'`; choosing `'code'` when `window.ditashaIDE` is absent calls `archives.openCode()` and returns without changing `page` (`tools-ui.js:185-198`).
- Every workspace root (`main`, `.tool-workspace`, viewer roots, `.archive-workspace`, `.vehicle-workspace`, `.craft-workspace`, `.embedded-ide-workspace`, `.file-manager`, `.home-workspace`, compressor, GTA tools, photo booth, logo prop, FiveM tools, native build root) is toggled with `hidden`.
- `body.dataset.workspace = next`; nav buttons get `.active` matching `data-page`; `#workspaceLabel` is set from the page-name mapping (`tools-ui.js:224-262`).
- `.right` (the 3D/model viewer column) is moved between the editor layout, `.packViewer` (clothing pack), and home as converter/pack pages change (`tools-ui.js:295-326`). `viewers.modelRoot` is reparented to compressor host, vehicle host, archive preview host, or its original home depending on page; classes `explorer-embedded` / `compressor-embedded` are toggled (`tools-ui.js:270-291`).
- `textureviewer` is never a real active page; the code ships it in labels but redirects it.
- Workspace labels: `home` → Home, `editor` → Texture & Model, `files` → File Manager, `archives` → GTA V Explorer, `vehicles` → Vehicle workshop, `modelviewer` → Model viewer, `code` → Integrated IDE, `rig` → Auto rig ped, `pack` → Clothing pack, `compressor` → Asset Compressor, `fivemtools` → YMT & FiveM Tools, `moddrop` → ModDropV, `weapons` → AddonWeaponsBuilder, `photobooth` → Photo Booth, `logoprop` → Logo → Prop 3D, default → Converter; `craft-*` uses the title from `craftWorkspaces` (`tools-ui.js:224-258`).

### 2.5 Dirty-state, close, export and update flow

- **Unsaved aggregation**: `window.ditashaWorkspace.unsavedItems()` = editor tabs/textures/Scene Studio (`unsavedItems` in `src/app.js:2370-2384`) + `tools.unsavedItems()` (clothing pack, FiveM tools, logo prop, GTA tools, compressor, archives incl. quick code editor, viewers) + livery + native build (`src/app.js:2525-2540`, `src/tools-ui.js:803-811`).
- **`confirmDiscard(reason, items)`** (`src/app.js:2385-2442`): opens `#unsavedDialog`; `reason` changes heading, tip, and button labels (`logo`, `update`, `tab`, `file`, `pack`, `archive`, default close). Returns a Promise resolving `'cancel'` or `'discard'`; while pending, another call resolves `'cancel'`. For `reason === 'update'` with no items it shows `dataset.mode = 'install'` and an update-installation message. Main can call it via `executeJavaScript` for window close and update installation.
- **Exports / saves**: `download(data, name, type)` (`src/app.js:747-763`) uses `window.ditashaDesktop.saveExport({name,data})` in desktop and falls back to an `<a download>` blob in a browser; it returns a boolean. Main validates filenames, limits non-ZIP exports to 128 MB and ZIP to 512 MB, and shows a native save dialog (`main.cjs:354-385`).
- **PNG export** (`#pngExport`) uses `png()` and calls `markSaved(t, revision)`; **YTD export** (`#ytdExport`) uses `writeYtd(resource, textures)` and, when `#ytdMode` is `dxt`, first decodes via `decodeResource('optimize-ytd', base.buffer, {maxSize:8192})`; output name is `*_edited.ytd`. Dirty state is revision-based: `textureUnsaved(t) = (t.revision||0) > (t.savedRevision||0)`.
- **Updates**: `ui/updates.js` receives state via `ganoUpdates` IPC/events, renders `#updateDialog`, updates `#appVersion`, `#updateBadge`, and auto-opens the dialog when status transitions to `available`/`ready`. “Update sekarang” calls `ganoUpdates.updateNow()`; main calls back into `window.ditashaWorkspace.confirmDiscard('update')` before installing (`main.cjs:411-420`).

---

## 3. Design system: Aurora Glass

### 3.1 Stylesheet cascade and ownership

No CSS `@import` is used; order is explicit in `ui/index.html:13-30` (later rules win on equal specificity):

| #   | File                         | Primary ownership                                                                                                                                                                        |
| --- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `ui/style.css`               | Legacy base: DM Sans `@font-face`, `:root` tokens, global controls, editor, model viewer, converter/pack, dialogs, archive, viewers, photoshoot, livery, vehicle UI; compact-icon system |
| 2   | `ui/icons.css`               | Flaticon Uicons font (`'Ditasha Uicons'`, base64 WOFF) and `.di-icon` glyph rules                                                                                                        |
| 3   | `ui/workspace.css`           | `body.workspace-shell` shell geometry/navigation/dialogs; workspace roots layout; responsive; code dialog; embedded IDE; home grids                                                      |
| 4   | `ui/studio.css`              | “Minimal studio surfaces” — file manager, explorer, stable command bar, embedded tools, asset library, canvas/scene authoring                                                            |
| 5   | `ui/creative-suite.css`      | Creative Suite surfaces — craft workspace, home cards, debadge, file manager, native build, embedded IDE, archive                                                                        |
| 6   | `ui/studio-motion.css`       | Expressive surfaces + motion tokens; home motion/layout; reduced-motion rules (loaded although its JS entry point is unmounted)                                                          |
| 7   | `ui/asset-workshop.css`      | Asset Workshop layouts: model viewer/vehicle sidebar, collapsible workshop groups, clothing-pack/compressor-ish side panels                                                              |
| 8   | `ui/files-workspace.css`     | File Manager (`.fm-*`): browser grid, sidebar, preview/3D/YTD inspector, SMB settings                                                                                                    |
| 9   | `ui/compressor.css`          | `.compressor-workspace` / `.ac-*` header, files, settings, center preview/actions                                                                                                        |
| 10  | `ui/fivem-tools.css`         | `.fivem-tools-workspace` / `.ft-*` tools, cards, tables                                                                                                                                  |
| 11  | `ui/gta-tools.css`           | `.gta-tools-workspace` / `.gt-*` heading, cards, panels, fields, paths                                                                                                                   |
| 12  | `ui/photo-booth.css`         | `.photo-booth-workspace` / `.pb-*` panel, stage, toolbar, offsets                                                                                                                        |
| 13  | `ui/logo-prop.css`           | `.logo-prop-workspace` / `.lp-*` settings, export, stage                                                                                                                                 |
| 14  | `ui/workspace-polish.css`    | Panel-collapse toggles, choice-button grids, panel settings dialog, workbench spacing, responsive/reduced-motion                                                                         |
| 15  | `ui/character-workshops.css` | Native rig/ped workshops (`native-prop-layout`, `.wd-layout`, `.wd-*`) plus related control tweaks                                                                                       |
| 16  | `ui/clothing-catalog.css`    | Clothing catalog modal (`.clothing-catalog`, `.cl-*`) and Character Maker modal (`.ditasha-character-maker`, `.cm-*`)                                                                    |
| 17  | `ui/ditasha.css`             | **Aurora Glass** design system; loaded second-to-last; broad override of tokens, controls, shell, home, surfaces, dialogs                                                                |
| 18  | `ui/editorial-buttons.css`   | Button motion, arrow swaps, rolling labels, sheen, home-card spotlight, CTA styling; loaded last                                                                                         |

`ui/code-editor.css` is **not** in the document; `loadMonaco()` injects it only when the code editor opens (`src/code-editor-ui.js`).

Because **`ditasha.css` is #17**, it overrides the token blocks of `workspace.css`, `creative-suite.css`, `studio-motion.css` and `workspace-polish.css` for `body.workspace-shell` (dark and light). Those earlier files still own layout/component rules, and their unscoped component rules (e.g. `.wd-layout`, `.clothing-catalog`, `.ditasha-character-maker`) retain their own palettes.

### 3.2 Fonts

- **DM Sans** weights 400/500/600/700: `@font-face` in `ui/style.css:1-28`, files `assets/fonts/font-0.ttf` … `font-3.ttf`, `font-display:swap`.
- **Space Grotesk** weights 400/500/600/700: `@font-face` in `ui/ditasha.css:11-38`, files `fonts/font-4.ttf` … `font-7.ttf`.
- Font variables on `body.workspace-shell` (`ui/ditasha.css:40-44`):
  - `--font-display: 'Space Grotesk', 'DM Sans', 'Segoe UI Variable', 'Segoe UI', system-ui, sans-serif`
  - `--font-ui: 'DM Sans', 'Segoe UI Variable', 'Segoe UI', system-ui, sans-serif`
  - `--font-mono: 'Cascadia Mono', 'SF Mono', Consolas, 'Courier New', monospace`
- `style.css` sets `body { font: 13px 'DM Sans', system-ui, sans-serif }`; `workspace.css` sets `font-size:12px`; `creative-suite.css` temporarily sets `font-family:'Segoe UI Variable',…`; `ditasha.css` (#17) finally sets `body.workspace-shell { font-family: var(--font-ui); font-size:12px }`.
- Icons are a separate font: `'Ditasha Uicons'` in `ui/icons.css`, rendered through `.di-icon::before` using Unicode private-use codepoints supplied by `ICON_CODES` (`src/ui-icons.js`).

### 3.3 Aurora Glass tokens (`ui/ditasha.css`)

Defined on `body.workspace-shell` (`ditasha.css:40-121`) and overridden for light at `body.workspace-shell[data-theme='light']` (`ditasha.css:122-181`). Key values:

| Token                        | Dark (default)                                                | Light                                                         |
| ---------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------- |
| `--bg` / `--bg-2`            | `#07070c` / `#0c0c15`                                         | `#f4f4f8` / `#ededf4`                                         |
| `--panel` / `--panel-2`      | `#101019` / `#14141f`                                         | `#ffffff` / `#fbfbfe`                                         |
| `--raised` / `--field`       | `#1a1a28` / `#0b0b13`                                         | `#efeff7` / `#f6f6fb`                                         |
| `--line` / `--line-strong`   | `#232334` / `#39395a`                                         | `#e3e3ef` / `#c8c8dd`                                         |
| `--text` / `--muted`         | `#f6f6fb` / `#9191ac`                                         | `#13131c` / `#65657d`                                         |
| `--accent` / `--accent-text` | `#7c6bff` / `#b3a5ff`                                         | `#5b49f2` / `#5745e8`                                         |
| `--accent-2` / `--accent-3`  | `#4fd1ff` / `#ff6ad5`                                         | `#0a97c7` / `#c43bd0`                                         |
| `--accent-soft`              | `#1d1a44`                                                     | `#ebe8ff`                                                     |
| `--accent-gradient`          | `linear-gradient(115deg,#5a6bff 0%,#8b5cf6 50%,#c04bff 100%)` | `linear-gradient(115deg,#4e5df0 0%,#7b4ff0 50%,#b23ee8 100%)` |
| `--canvas-surround`          | `#0a0a12`                                                     | `#ebebf2`                                                     |

Other important pieces:

- **Aurora backdrop**: body background is a fixed double radial gradient of violet/cyan light (`ditasha.css:117-120`, light variant `178-180`).
- **Glass fills are intentionally opaque**: `--glass-fill: linear-gradient(180deg,#1c1c2c 0%,#15151f 100%)` (and `--glass-fill-hover`, `--glass-panel`) because translucent fills let border gradients bleed through the padding box (`ditasha.css:66-71`). Light variants are at `143-145`.
- **Gradient hairline rims**: `--edge`, `--edge-soft`, `--edge-accent`, `--edge-bright` gradient variables (`ditasha.css:72-90`, light `146-164`).
- **Fields**: `--field-fill`; input/select/textarea use double `background` layers (`padding-box` fill + `border-box` edge) starting around `ditasha.css:448-540`.
- **Signature button recipe**: `body.workspace-shell button, .donation-button` have transparent border, 12 px radius, `background: var(--glass-fill) padding-box, var(--edge-soft) border-box`, min-height 34 px, hover swaps to `--glass-fill-hover` + `--edge-accent`; primary buttons use `--accent-gradient` (`ditasha.css:286-450`). `editorial-buttons.css` adds the motion/sheen layer.
- **Checkboxes and sliders**: rounded tile checkboxes that fill with the aurora gradient; gradient range tracks with luminous thumb (`ditasha.css:542-640` area).
- **Other variables**: `--glow`, `--glow-strong`, `--shadow-panel`, `--shadow-raised`, `--shadow-hover`, `--backdrop`, `--work-radius:16px`, `--work-gap:14px`, `--studio-violet/teal/rose/lime/amber`, plate tokens (`ditasha.css:91-111`).

### 3.4 `body.workspace-shell` scoping

- `mountWorkspaceShell()` does `document.body.classList.add('workspace-shell')` (`src/workspace-shell.js:7`), late in boot (after `mountTools` and `mountPerformance`/`mountMinimalUi`).
- Modern CSS in `workspace.css`, `creative-suite.css`, `studio-motion.css`, `workspace-polish.css`, `ditasha.css`, `editorial-buttons.css`, and parts of other sheets is scoped under `.workspace-shell` / `body.workspace-shell`. This raises specificity above legacy `style.css` selectors and prevents unscoped legacy rules from winning.
- `.workspace-shell [hidden] { display:none !important; }` (`workspace.css:33-35`) ensures the `hidden` attribute beats component `display` declarations.
- Before the class is applied, only base `style.css` rules apply; anything relying solely on `.workspace-shell` is inactive.

### 3.5 Theme, density, motion, workspace state

- **Data attributes are set on `<body>`**:
  - `data-theme`: `midnight` (default; dark) or `light` (`index.html:32`; `workspace-shell.js:26, 213`)
  - `data-density`: `comfortable` default or `compact` (`workspace-shell.js:27, 214`)
  - `data-motion`: `system` default or `reduced` (`workspace-shell.js:28, 216`)
  - `data-workspace`: current page id, set by `tools-ui.js:262`
- **Persistence**: `workspace-shell.js` uses `localStorage` keys formed as `'ditasha.' + key` (`load`/`store`, `workspace-shell.js:10-25`): `ditasha.theme`, `ditasha.density`, `ditasha.motion`; it calls `apply()` on boot for these, so defaults are also written back after normalization. `ditasha.previewQuality` is managed by `performance.js`; `ditasha.panel.*` by `workspace-polish.js`; `ditasha.projectName` by the Discord settings section.
- **UI controls** live in the settings dialog built by `workspace-shell.js`: `#appearanceTheme` (`midnight`/`light`), `#appearanceDensity` (`comfortable`/`compact`), `#appearanceMotion` (`system`/`reduced`). Changing them sets `body.dataset[key]` and stores the value (`workspace-shell.js:211-216`).
- **CSS reactions**:
  - Theme: `body.workspace-shell[data-theme='light']` token overrides in `workspace.css`, `creative-suite.css`, `studio-motion.css`, and `ditasha.css`; `color-scheme` toggles too.
  - Density: `.workspace-shell[data-density='compact']` rules in `workspace.css:620-633` (tighter panel padding, 30 px buttons, 50 px panel headers).
  - Motion: `workspace-polish.css:329` and `:629` under `.workspace-shell[data-motion='reduced']`; `studio-motion.css:643`; plus `@media (prefers-reduced-motion: reduce)` blocks in `workspace.css`, `workspace-polish.css`, `studio-motion.css`, `editorial-buttons.css`. `editorial-buttons.js` also skips its pointer spotlight when `body.dataset.motion === 'reduced'`.
- **Theme-aware Monaco**: `code-editor-ui.js` sets Monaco theme to `vs` when `body.dataset.theme === 'light'`, otherwise `vs-dark` at open time.

### 3.6 Icon and compact-button system

- `ui-minimal.js` converts text buttons into compact icon controls: it finds the label, wraps visible text in `<span class="control-label">`, appends a `<i class="di-icon" data-icon data-glyph>` from `ICON_CODES`, and adds `.icon-control` plus `.compact-icon` where appropriate.
- `style.css` visually hides `.compact-icon > .control-label` with clip-rect rules while preserving it for assistive tech (`style.css:2496-2530`), so `aria-label`/label text remains accessible.
- `ui-minimal.js` keeps text labels for IDs in its `keepLabels` set and adds tooltips via `title`/`aria-label` (derived from the label).
- **Aurora Glass button geometry (`ui/ditasha.css:360-437`)**: every `.compact-icon:not(.primary)` button/anchor becomes a **34 px circular** glass button (`border-radius: 50%`, `--glass-fill` fill + `--edge-soft` rim, hover `--edge-accent`). `.compact-icon.primary` stays circular with white text. Compact controls that still show a visible label — toolbar tools, archive actions, picker rows — are detected with `:is(button, a).compact-icon:not(.primary):has(.control-label):not(.updatebutton)` and kept as **11 px-radius squircles** (`width: auto; padding: 0 11px; gap: 5px`) so a label does not stretch the circle into an oval. The header `.updatebutton` uses a transparent pill (mono uppercase micro text) and the `.layeractions` row forces its `.compact-icon` buttons into equal-width 11 px squircles without wrapping; `.editor-commandbar button.compact-icon:not(.primary)` stays circular.
- Active non-nav buttons (`button.active:not([data-page])`) and pressed choice-grid buttons (`[aria-pressed='true']`) take the full `--accent-gradient` fill with `--edge-bright` rim and white 600-weight text; disabled primary buttons fall back to neutral glass (`--glass-fill` + `--edge-soft`, no glow). Focus-visible uses a 2 px `--accent-text` outline with 2 px offset (`ditasha.css:438-446`).

---

## 4. Renderer shell, workspace, and shared UI modules

### 4.1 Entry, build and bridge

#### `ui/index.html` (446 lines)

- **Purpose**: Static renderer shell; no templating.
- **Structure**: `<html lang="id">`, title “DITASHA Editor”, theme-color `#09090d`, favicon `assets/ditasha-emblem.webp`. Head links 18 stylesheets (`:13-30`).
- **Header** (`:33-63`): `a.brand` (emblem + DITASHA/EDITOR), `.crumb` with `#workspaceLabel`, `.local` “Workspace lokal”, `#openUpdates` with `#appVersion` (static fallback `v1.79.0`) and hidden `#updateBadge`, `a#donate` (Saweria), `button#open`.
- **`main`** (`:64-319`):
  - `aside.files`: `#fileCount`, `#drop`, `#fileInput` (`accept=".yft,.ydd,.ydr,.ytd,.png,.jpg,.jpeg,.webp,.glb,.dds"`, multiple), `#search`, `#fileList`, `#layerCount`, `#addImageSidebar`, `#layers`, layer action buttons `#duplicateLayer`, `#layerUp`, `#layerDown`, `#deleteLayer`, `.sidebarbottom` with `#help` and `[data-icon-credits]`.
  - `section.editor`: `.documentbar` (`#documentTabs`, `#newTab`); `.panelhead` (`#textureTitle`, `#dimensions`); `.toolbar` (`#brush`, `#eraser`, `#color`, `#size`, `#undo`, `#redo`, `#move`, `#crop`, `#addImage`, `#replace`, `.spacer`, `#zoomOut`, `#zoomLabel`, `#zoomIn`); `.canvasoptions` (`#uvToggle`, `#canvasSize`, `#toolHint`); `#canvasarea` with `#emptyTexture`, `#openTexture`, `#canvasStack` (`#textureCanvas`, `#uvCanvas`, `#selectionCanvas`); `#texturestrip`; footer with `#editState`, `#ytdMode` (`bgra`/`dxt`), `#pngExport`, `#ytdExport`.
  - `section.right`: panel header `#modelTitle`; `#viewport` + `#emptyModel`; `.modeltools` (`#reset`, `#wire`, `#snapshot`); `.inspector` (`#drawable`, `#material`, `#apply`, `#bindPreviewTexture`, `#resetPreviewTexture`, `#materialBindingStatus`, `#modelStats`, `.layerinspector` with `#layerName`, transform fields `#layerX/Y/W/H`, `#layerAngle`, `#rotateLeft/Right`, `#lockRatio`, `#fitImage`, `#applyCrop`, `#cancelCrop`, `#mirrorX/Y`, `#opacity`, `#opacityValue`, color adjust `#colorAdjust`, `#resetColor`, `#brightness/#contrast/#saturation/#hue` and `*Value` spans).
- **Overlays/dialogs** (`:320-442`): `#layerContext`, `#toast`; `#helpDialog` (`#closeHelp`), `#sizeDialog` (`#canvasW/H`, `#sizeError`, `#confirmSize`, `#cancelSize`), `#ytdLayerDialog` (`#ytdChoices`, `#ytdChoiceError`, `#confirmYtdLayers`, `#cancelYtdLayers`), `#updateDialog` (`#updateCheck`, `#updateDownload`, `#updateInstall`, `#closeUpdates`, steps, progress, notes, auto checkbox), `#unsavedDialog` (`#unsavedHeading`, `#unsavedDescription`, `#unsavedList`, `#unsavedBack`, `#unsavedDiscard`), hidden `#addInput`, `#replaceInput`, and `#fileLoading`/`#fileLoadingName`.
- **Scripts**: `app.js`, then `updates.js` (`:443-444`).
- **Connections**: every ID above is queried by `src/app.js`, `src/tools-ui.js`, `src/archive-ui.js`, `ui/updates.js`, or the workspace modules. `app.js` further restructures the DOM (moves `.documentbar`, `.modeltools`, `.layerinspector`; adds `.editor-commandbar`, `.texture-edit-modes`, `.editor-layer-actions`, `#expand3d`, etc.).
- **Caveats**: static version `v1.79.0` matches `package.json` and is refreshed from update state at runtime (`updates.js:17`). Many controls are inert until the bundled app initializes. The `#donate` anchor’s default navigation is blocked by the main process; the click handler opens the external browser through IPC.

#### `scripts/build-ui.cjs` (25 lines)

- **Purpose**: esbuild bundling/minification for renderer runtime artifacts.
- **Entries/outputs** (`:4-16`):
  - `src/app.js` → `ui/app.js`
  - `src/resource-worker.js` → `ui/resource-worker.js`
  - `src/code-editor-core.js` → `ui/code-editor.js`
  - `node_modules/monaco-editor/esm/vs/editor/editor.worker.js` → `ui/code-worker.js`
- **Options**: `bundle:true`, `minify:true`, `loader:{'.ttf':'dataurl'}`.
- **Copies**: `node_modules/monaco-editor/LICENSE` → `ui/assets/MONACO-LICENSE.txt`; `ThirdPartyNotices.txt` → `ui/assets/MONACO-THIRD-PARTY.txt` (`:17-21`).
- **Invocation**: `npm run build:ui`; `prestart` runs it before `npm start` (`package.json:13-14`).
- **Current outputs (approx.)**: `ui/app.js` 1.69 MB, `ui/code-editor.js` 4.0 MB, `ui/resource-worker.js` 0.4 MB, `ui/code-worker.js` 0.3 MB.
- **Caveat**: generated outputs must never be hand-edited. CSS files are not built by this script.

#### `electron/preload.cjs` (123 lines)

- **Purpose**: context-isolated bridge exposing whitelisted APIs on `window`.
- **Details**: see complete API table in Appendix A.
- **Connections**: consumed by `updates.js` (`ganoUpdates`), `workspace-shell.js` (`ditashaDiscord`), `performance.js`/app (`ditashaDesktop.saveExport`, `ready`, `openDonation`, `openIconCredits`), `file-manager-ui.js`, `archive-ui.js`/`code-editor-ui.js` indirectly, `embedded-ide-ui.js`, `craft-ui.js`, `native-build-ui.js`, `compressor-ui.js`, `gta-tools-ui.js`, `character-maker-ui.js`, `clothing-catalog-ui.js`, `logo-prop-ui.js`/vehicle/photo-booth UI through `ditashaGtaTools`/`ditashaNative` etc.
- **Caveats**: preload performs no trust checks itself; main handlers use `isTrustedUpdateEvent` / sender checks. `subscribe()` methods do not validate callback shape. Channel names use kebab-case except `ditasha:files-filesApp` and `ditasha:files-networkSettings` (intentional camelCase segments).

### 4.2 Main editor and orchestration

#### `src/app.js` (~2,730 lines)

- **Purpose**: the core texture editor + 3D preview orchestrator; bundled into `ui/app.js`.
- **Primary DOM/state**:
  - `$ = document.getElementById`, `canvas = #textureCanvas`, `ctx = canvas.getContext('2d')`.
  - `files = []`, `textures = []`; mutable `current`, `activeFile`, `modelFile`, `zoom`, `brush`, `dirty`, `mapped`, `projectionPreview`, `mode = 'move'`, `gesture`, `colorGesture`, `cropRect`, `drawableIndex`, `pendingYtd`, `displayedModel`; `materialMaps = []`; `WeakMap`s `previewMapSources`, `modelEmbeddedSources`, `reusablePreviews` (names from source; first two verified) and `toast` timer (`src/app.js:62-91`).
- **3D setup**:
  - `scene`, `camera`, `model` group; renderer/controls optional if WebGL fails; `managePreview({renderer,camera,scene,controls,container:viewport,toast})` installs the dirty-render loop (`:92-151`).
  - `clearModel()` disposes geometry/materials, resets group, calls `sceneStudio.detach`, `stickers3d.clear`, `pedMaterials.clear`.
  - `frame()` fits camera; `showDrawable(index)` applies drawable; `modelReady()`; `applyTexture()` rebuilds DataTexture/CanvasTexture maps, resolves diffuse via `resolveEditorDiffuse`, livery via `setVehicleLivery`, surface maps via `setSurfaceMaps`, and updates `#materialBindingStatus`.
- **Files and textures**:
  - `loadFiles(list,{reuse})` enforces YTD `MAX_YTD_INPUT_BYTES` or 64 MB otherwise; decodes `ytd` with `decodeResource('ytd',…)` (`maxDecodedBytes: MAX_DECODED_TEXTURE_BYTES - used`), `ydd`/`ydr`/`yft` with `decodeResource(ext,…)`, images via `imageTexture(file)`, `glb` via `GLTFLoader.parseAsync`, `dds` via `readDds`; otherwise throws `"Pilih YFT, YDD, YDR, YTD, GLB, PNG, JPG atau WebP."` (`loadFiles` around `:832-1069`).
  - `imageTexture(file)`; `makeCanvas`, `thumbnailURL`, `refreshFiles`, `options(el, items)`, `selectFile(f)` (calls `setProject('editor', f.name)` and dispatches `ditasha:project`), `renderTextures`, `initLayers(t)`, `selectTexture(i)` (also handles YTD layer dialog/pending YTD), `fitCanvas`, `commit`, `snapshotState`, `remember(preservePixels)` (history capped at 8), `workspaceTextures`, `textureUnsaved`, `refreshDirty`, `markSaved(t,revision)`.
  - `openYtdLayers(f)` prompts `#ytdLayerDialog` for adding YTD textures as layers; `removeFile(f)` with discard prompt.
- **Canvas/layer editing**:
  - `copyCanvas`, `selectedLayer`, `renderComposite(mark)` (uses `composeProjectionLayers`, falls back to `drawLayers`), `syncTransform`, `renderLayers`, `drawGuide`, `drawSelection`.
  - Modes: `move`, `crop`, `brush`, `eraser`, `eyedropper`, `mask-hide`, `mask-reveal`; `setMode(m)` updates UI/hint. Pointer handlers on `#textureCanvas` implement move/resize handles, rotation, brush/eraser (`'Kuas'` layer at top), crop, mask, and snapshot history. `point(e)`, `brushAt(p)`, `finishGesture()`, `restoreState(state)`.
  - Layer operations: `addTextureLayer`, `bakeRotation`, `rotateBy`, `refreshEdit()` (`renderComposite(true); renderLayers(); renderTextures(); drawGuide(); applyTexture()`), `deleteLayerAt`, `commitColorChange()`.
  - `showContext` / `hideContext` manage `#layerContext`.
  - Bottom-created `.editor-layer-actions` adds `#eyedropper`, `#fillLayer`, `#centerLayer`, and `[data-editor-action]` buttons (fit, rotate, mirror, duplicate). The eyedropper uses a capture-phase `pointerdown` on `document` to sample composited pixels and set `#color`.
  - Keyboard: Escape closes context/tools etc.; Ctrl+D duplicates; Delete/Backspace removes layer; `v/b/e/i/c` switch tools (`move/brush/eraser/eyedropper/crop`). The tool shortcuts live in a `document` `keydown` handler that returns early for Ctrl/Meta/Alt, typing targets, the tools workspace and open dialogs; the typing-target check tests `event.target instanceof Element` first so synthetic events dispatched on `document` (non-Element target) do not throw.
- **Material/Scene Studio/Photoshoot**:
  - `#reset` resets camera; `#wire` toggles wireframe; `#snapshot` uses `sceneStudio.cleanCapture`; `#apply` toggles applying the active texture to the model; `#bindPreviewTexture` sets selected object’s `userData.previewDiffuseOverride`; `#resetPreviewTexture` clears it.
  - `pedAttachments`, `pedMaterials`, `sceneStudio`, `canvasStudio`, `nativeBuild`, `livery`, `stickers3d`, `mountPhotoshoot` are wired here.
  - Optional agent/host hook: `document.modelContext?.registerTool` registers `read_asset_workspace` and `select_preview_texture` with an `AbortController` on `pagehide` when available.
- **Tabs/session**:
  - `tabs = [{id:1,name:'Workspace 1',state:null}]`, `activeTab`, `renderTabs()`, `saveTab()` (captures `sceneStudio.captureSession` + files/textures/current/etc.), `resetWorkspace()`, `switchTab(tab)`, `createTab()`; `#newTab.onclick = createTab`.
- **Unsaved/discard**: `unsavedItems()` and `confirmDiscard()` as described in §2.5 (`:2370-2442`).
- **Export**: `download()` (desktop saveExport / anchor fallback), `png(c,name)`, `#pngExport` onchange → PNG + `markSaved`, `#ytdExport` → `writeYtd` + optional `decodeResource('optimize-ytd', …)` for DXT mode, produces `_edited.ytd`; `#editState` and button disabled state follow `refreshDirty()`.
- **Bottom wiring**: see §2.3 for exact order (`:2443-2730`).
- **Caveats**:
  - This source is bundled; runtime is `ui/app.js`.
  - `#open.onclick` is bound once at `:881` and again at `:2454-2457`.
  - WebGL failure is not fatal to the module; pointer/model functions that expect renderer may still run with `renderer` undefined (several calls use `renderer?.render`).
  - `#donate` is guarded with `if (!window.ditashaDesktop?.openDonation) return;`.

#### `src/tools-ui.js` (~814 lines)

- **Purpose**: workspace shell orchestrator: nav, page visibility, converter/clothing-pack tool workspace, and mounting all pages.
- **Exports**: `mountTools({download, toast, preview, confirmDiscard, onVehicleBuild, getSessionFiles, selectSessionFile})` returning `{getVehicleSource, activate, attachNative, unsavedItems, isActive}` (`isActive = () => page !== 'editor'`).
- **DOM created**:
  - `nav.workspace-nav` inserted after `<header>`; initially 3 buttons (`editor`, `converter`, `pack`), later augmented by child mounts (`archives`, `code`, viewers, photoBooth, logoProp, gtaTools, vehicles, fileManager, craft, home, fivemTools, compressor, IDE).
  - `section.tool-workspace` after nav (roots converter and clothing pack): `toolEyebrow`, `toolHeading`, `convertSettings`, `conversionMode`, `conversionButtons`, `conversionHint`, `dictionaryName`, `packSettings`, `packName`, `packMode`, `packHint`, `packNote`, `toolAdd`, `toolFolder`, `toolClear`, `toolFileInput`, `toolFolderInput`, `toolSearch`, `packFilter`, `packSlotFilter`, `toolQueue`, `toolCount`, `toolEmpty`, `toolEmptyTitle`, `toolEmptyHelp`, `toolChoose`, `packViewer`, `convertResults`, `outputFiles`, `toolDetailsHeading`, `toolDetailsText`, `packPathLabel`, `packPath`, `packPreview`, `packStats`, `packFindings`, `toolFindings`, `toolStatus`, `toolProgress`, `toolRun`, `saveAll`, `toolSaved`, plus `packOptimize` and `packMaxSize` inside a details block.
  - `nativeHost` (`div.vehicle-native-host`) appended to `vehicles.root` for embedded native build.
- **Child mounts** (`:126-177`): `mountViewers`, `mountArchives`, `mountGtaTool` for `moddrop` and `weapons`, `mountPhotoBooth`, `mountLogoProp`, `mountVehicleWorkspace`, `mountEmbeddedIDE`, `mountFileManager` (openFile routing: `.rpf/.zip/.oiv` → archives; `.ydd/.ydr/.yft` → vehicles for yft else modelviewer + `viewers.openModels`; else editor + `preview`), `mountCraft`, `mountHome`, `mountFivemTools`, `mountCompressor`.
- **Converter/pack logic**: builds conversion buttons from `conversionModes`; handles file add/folder add/drop, conversion via `convertFile`/`picturesToYtd` and `decodeResource`, ZIP save via `zipFiles`/`download`; clothing-pack analysis/build via `analyzePack`/`buildPack`; unsaved revision tracking for pack.
- **`activate(next)`** (`:185-328`): detailed in §2.4. Also:
  - When page is not `converter`/`pack`, it returns `viewer` (`.right`) to `home` (the original `main` parent) (`:295-298`).
  - For converter/pack it toggles settings/inputs, updates copy, sets `#toolFileInput.accept`, moves `viewer` into `#packViewer` for pack or `home` for converter, and toggles `root.is-pack`.
  - Calls `activate('home')` before returning (`:791`).
- **Drop listener**: capture-phase document `drop` handler only when `page` is `converter` or `pack`; removes `#drop` drag class and calls `add(files)` (`:780-790`).
- **Unsaved**: `unsavedItems()` aggregates pack revision, `fivemTools`, `logoProp`, GTA tools, compressor, archives and viewers (`:803-811`).
- **`attachNative(element, mode)`**: stores `nativeRoot`/`nativeMode`, hides prior native root, appends to `document.body` for ped (or no mode) or `nativeHost` otherwise, toggles `.embedded-native`, hides when no mode (`:795-802`).
- **Caveats**:
  - `activate` is a hard no-op while `busy`; other modules calling `activate()` during a converter/pack build will be ignored.
  - `'code'` without `window.ditashaIDE` falls back to the archive quick editor and does not update `page`.
  - Unknown page names fall through to “Converter” label and hide nearly everything; only known `data-page` values are safe.

#### `src/project-context.js`

- **Exports**: `setProject(workspace, name='')`, `getProject(workspace)`.
- **How it works**: keeps `projects = new Map()`. `setProject` sanitizes the basename (string, strips control characters, trims, truncates to 100 chars) and, only if the value changed, dispatches `window.dispatchEvent(new CustomEvent('ditasha:project', {detail:{workspace,name}}))`; `getProject(workspace)` returns the stored string/`''`.
- **Connections**: called from `app.js` `selectFile` (`setProject('editor', f.name)`), `archive-ui.js` `render()` (`setProject('archives', name)`), etc. `workspace-shell.js` listens to `ditasha:project` to refresh Discord presence/project name.
- **Caveats**: event is on `window`; `no detail` means unchanged. Local project name is not persisted except Discord’s own `ditasha.projectName` localStorage setting.

#### `src/performance.js`

- **Exports**:
  - `qualityProfiles`: `eco {label:'Hemat',ratio:1,fps:30,pixels:1500000}`, `balanced {label:'Seimbang',ratio:1.5,fps:60,pixels:3000000}`, `high {label:'Detail',ratio:2,fps:60,pixels:6000000}`.
  - `previewRatio(profile, width, height, deviceRatio = 1)`.
  - `managePreview({renderer,camera,scene,controls,container,toast})` → `{invalidate, resize}`.
  - `mountPerformance()`.
- **How it works**:
  - Module-level `profile` read from `localStorage['ditasha.previewQuality']` (default `'balanced'`); tracks active preview instances.
  - `managePreview` drives rendering with `renderer.setAnimationLoop`, invalidated by `controls` `'change'` and document `click`/`input`/`change`; uses `ResizeObserver` to update pixel ratio/aspect; handles `webglcontextlost`/`webglcontextrestored` via toasts; throttles to profile FPS and skips rendering while document hidden or container inside `[hidden]`.
  - `mountPerformance` adds header button `#previewPerformance` (“GPU · <label>”) before `#openUpdates` and appends `<dialog id="performanceDialog" class="studio-dialog performance-dialog">` with `#previewQuality` select and `#gpuDiagnostics` (WebGL debug renderer info, geometry/texture/triangle stats). Selecting a profile saves and resizes all previews.
- **Connections**: `app.js` calls `managePreview` immediately after renderer creation and `mountPerformance()` at boot; `workspace-shell.js` moves `#previewPerformance` into the settings dialog (`workspace-shell.js:64,137`).
- **Caveats**: previews are module-level and never unregistered in the code read; quality affects all previews globally. `mountPerformance` must run after header exists; settings move depends on `#previewPerformance` already being in the DOM (`mountPerformance` runs before `mountWorkspaceShell`).

#### `ui/updates.js` (112 lines, plain script)

- **Purpose**: update dialog controller, loaded after `app.js`.
- **How it works**: IIFE gets `window.ganoUpdates`; exits immediately if absent. Caches dialog `#updateDialog`. `render(s)` updates:
  - `#appVersion` (`v` + `s.version`), `#updateVersion`, `#updateStatus`, `#updateAuto`, `#updateProgress`/`#updateTransfer` (including differential savings note), step `.active` classes, button labels/states, `#updateBadge` text/visibility, `#updateNotes` (first 4 cleaned lines).
  - Auto-opens dialog when status becomes `available` or `ready` and dialog is not open and not installing.
  - Wires `#openUpdates`, `#closeUpdates`, `dialog.oncancel` (blocked while installing), `#updateCheck`, `#updateInstall` (calls `api.updateNow()`), `#updateAuto` (`setAutoDownload`), `api.subscribe(render)`, and initial `getState()` (`:80-111`).
- **Connections**: uses `ganoUpdates` channels/events listed in Appendix A and chapter 10; main handler calls `window.ditashaWorkspace.confirmDiscard('update')` before restarting/applying.
- **Caveats**: `#updateDownload` is always hidden (`render` sets `hidden=true`); the install action uses `updateNow()` rather than `download()`/`install()`. Version text comes from update state, overriding the static HTML version. `installError` persists across renders until a new error replaces it.

### 4.3 Workspace shell, polish and UI infrastructure

#### `src/workspace-shell.js` (~370 lines)

- **Export**: `mountWorkspaceShell({toast})` → `{dialog}`.
- **Entry**: adds `workspace-shell` class to `body`; loads/stores `ditasha.theme`, `ditasha.density`, `ditasha.motion` and applies them (`workspace-shell.js:6-28`).
- **Navigation restructuring**:
  - Adds `aria-label`/`title` to every `[data-page]` button from its existing text/aria-label/nav-label.
  - Builds `.nav-primary-pinned` containing `home` and `files` (pinned first).
  - Groups `[data-nav-group]` items into `details.suite-nav-group` sections DESIGN (open), MOTION, OFFICE (labels “Design”, “Video & motion”, “Documents & office”).
  - Builds `details.suite-nav-group.workshop-nav` (“Asset workshop”, open) with pages `editor, archives, vehicles, modelviewer, pack, compressor, fivemtools, moddrop, weapons, photobooth, logoprop, converter, code` plus `#openNativeBuild` (relabeled with glyph + “Auto rig ped”, `.nav-action`).
  - Hides `.nav-utilities` after moving its items; adds `.nav-bottom` with `#openSettings` and `#discordConnection` dot; inserts `#openWorkspaceSearch` before `header .local`.
  - Adds `#openPhotoStudio` button to `.texture-edit-modes`, clicking the `craft-photocraft` nav item.
- **Settings dialog** (`dialog#settingsDialog.studio-dialog.settings-dialog`):
  - Appearance section: `#appearanceTheme`, `#appearanceDensity`, `#appearanceMotion`.
  - Discord section: `#discordEnabled`, `#discordAppId`, `#discordShareWorkspace`, `#discordShareProject`, `#discordProjectName`, `#discordActivityPreview`, `#discordSettingsStatus`, `#discordSave`, `#discordRefresh`, `#discordPortal`; project name stored in `localStorage['ditasha.projectName']`; calls `mountGtaSettings(dialog)`.
  - Moves `#previewPerformance` into the first `.settings-section` and moves `.sidebarbottom [data-icon-credits]` into the dialog.
- **Command palette**: `dialog#workspaceCommand.workspace-command` (`aria-label="Cari workspace dan alat"`); rows built for `nav [data-page]`, rig, `#openSettings`; opens via `#openWorkspaceSearch` or Ctrl/Cmd+K (ignored if another modal dialog is open); filters rows and supports Enter/Escape; footer close button.
- **Discord presence**: `state()` loaded initially and polled every 15 s (2 s while dialog open); `#discordConnection.dataset.status` and aria-label updated; Save calls `configure({...})`; `#discordRefresh` reloads; project/workspace changes call `api.workspace(...)`/`api.project(...)`; listens to `window 'ditasha:project'`; MutationObserver on nav class; `draw()` also calls workspace sync.
- **Other DOM transformations**:
  - Brand click becomes home (`home.click()`, `preventDefault`).
  - Wraps `.native-build-layout > aside:first-child > p.muted` into `details.setup-guide` “Persiapan engine”.
  - Wraps `#vehicleWorkshop > p` in `details.hint-details`.
- **Caveats**:
  - Expects `.workspace-nav`, `#openNativeBuild`, `#previewPerformance`, `.texture-edit-modes`, `header .local`, `.sidebarbottom` and the nav pages to already exist; mounting order in `app.js` guarantees this.
  - `load('motion')` normalizes anything other than `'reduced'` to `'system'`; boot-time `apply` writes normalized values back to localStorage.
  - `discord API` is optional: when absent it shows “Discord Activity tersedia pada aplikasi desktop Windows.”
  - Relies on `getProject('home')`/etc. and `window.ditashaDiscord`.

#### `src/workspace-polish.js` (~300 lines)

- **Export**: `mountWorkspacePolish()` (no arguments).
- **Persistence**: `ditasha.panel.<key>` values `'closed'`/`'open'`, with optional fallback key; helper to read/write `localStorage`.
- **Panel toggles**:
  - Wraps panel selectors with `.workspace-panel-toggle` buttons and adds `.workspace-panel-collapsed` to panes: `.wd-settings, .wd-export, .lp-settings, .lp-export, .tool-sidebar, .tool-details, .fm-sidebar, .fm-inspector, .pb-panel, .native-build-layout > aside, main > .files, .ac-files, .ac-settings, .debadge-sidebar, .debadge-inspector, .ft-grid > aside, .gt-layout > .gt-panel`.
  - `.archive-selection-details .tool-details, .gt-panel` get `workspace-panel-inline`.
  - `.pb-settings > h2` sections become `details.workspace-settings-section` (keys `booth-section:<i>`).
  - Headings in `.workshop-control-group`, `.canvas-studio`, `.layerinspector` become `.workspace-group-toggle` buttons collapsing via `.workspace-group-collapsed` (key `group:<label>:<i>`).
- **Restore + panel menu**:
  - Appends `#restoreWorkspacePanels` (“Pulihkan panel”) to `.settings-section`.
  - Builds `dialog#workspacePanelsDialog.workspace-panels-dialog` and inserts `#openWorkspacePanels` (“Panel”) in header after `.workspace-search`.
  - `mountPanelMenu` lists panels with checkboxes and syncs collapsed state.
- **Explicit labels**: `labels` map relabels buttons by ID (`snapshot` → “Foto preview”, `photoshoot`, `reset` → “Pas model”, `replace` → “Ganti gambar”, `addImage`, `undo`/`redo`, `mvSnapshot`, `mvPhotoshoot`, `pbFit`, `pbStageCapture`, `pbMovieToggle`, `vehicleDebadge`, `vehicleStrobo`, `vehicleParts`) with `.workspace-explicit-action`, `data-auto-label="false"`, `data-action-label`.
- **Choice buttons**: converts selected `<select>` elements to button-choice groups via `mountChoiceSelect` (shortIDs list includes `packMode`, `packMaxSize`, `stampType`, `sticker*`, `appearanceTheme/Density/Motion`, `pbMovie*`, `pbTransformMode`, `pbRigSource`, `pbExportOrientation`, `mvMaterialUv/Alpha`, `ymtGender`, `nbReference`, `acImportKind`, `.scene-studio select[id$="Space"|"Light"]`, GTA-tools and photo-booth selects).
- **Sync loop**: `setInterval(..., 300)` re-syncs choice groups for selects that are not hidden.
- **Connections**: runs after `mountWorkspaceShell`, so `#workspaceSearch`, `.settings-section`, appearance selects exist; uses `mountChoiceSelect` from `workspace-choices.js`.
- **Caveats**: no teardown for the interval; DOM mutations depend on markup selectors and will silently skip absent panels; panel state persists across workspaces by key.

#### `src/workspace-choices.js` (~70 lines)

- **Export**: `mountChoiceSelect(select)` → `sync`.
- **How it works**:
  - Skips `multiple`, `size > 1`, or selects already marked `data-workspace-choices`.
  - Keeps the native `<select>` as source of truth: adds `.workspace-choice-source`, `tabIndex=-1`, `aria-hidden="true"`, `data-workspace-choices="true"`.
  - Inserts a sibling `span.workspace-choice-grid[role=group]` of `<button>`s after the select.
  - Button click sets `select.selectedIndex`, dispatches bubbling `input` and `change` events, and syncs `aria-pressed`/disabled state.
  - `sync()` rebuilds only when the option signature changes and handles hidden state.
- **Connections**: used by `workspace-polish.js`; does not remove the source select (scripts still read `.value`).
- **Caveats**: relies on native select events; programmatic option changes require calling `sync()` (the 300 ms loop handles visible ones). Native select remains in DOM and is focus-hidden.

#### `src/ui-minimal.js` (~300 lines)

- **Export**: `mountMinimalUi()`.
- **Behavior**:
  - Imports `ICON_CODES`.
  - `actions` maps ~100 action element IDs to icon names (editor tools, layer actions, topbar actions, viewers, archive, native build, vehicle, tools, etc.).
  - `pages` maps page prefixes/IDs to icons; `labels` maps text labels to icons; `keepLabels` is the set of IDs that retain visible text.
  - `icon(name)` returns inline SVG paths for `eyedropper`, `paint-bucket`, `center-layer`, otherwise `<i class="di-icon" data-icon data-glyph>` using `ICON_CODES`.
  - `decorate(el)` runs for every `button` and `#donate`:
    - Determines icon via `actions`/`pages`/text `labels`, plus regex rules (`*AddHair$` → plus, `*AddHairTextures$` → picture, `*RemoveHair$|*ClearHair$` → trash, `*MaterialReset$` → refresh, `.filedelete` → trash, `'×'`/`.tabclose` → cross, `#expand3d` → compress/expand depending on `aria-expanded`).
    - Preserves `#updateBadge`; wraps label content in `span.control-label`, strips leading `"✎ "`, `"▱ "`, `"+"`; appends the icon; adds `.icon-control`; adds `.compact-icon` when not `[data-page]`, not in `keepLabels`, and not an `AddHair` control.
    - Adds `aria-label` preserves; sets title as needed.
  - `arrange(root)` groups `.hair-card > button` into `.hair-actions`.
  - `hint(root, selectors, label)` wraps paragraphs in `details.hint-details` for `.ped-attachments`, `.material-preview`, `#convertSettings/#packSettings`, `.asset-viewer.model-viewer .tool-sidebar`.
  - `[data-icon-credits]` click calls `window.ditashaDesktop.openIconCredits()` when available.
  - MutationObserver on `body` (`childList`, `subtree`, `characterData`) re-runs decoration.
- **Connections**: runs before `mountWorkspaceShell`; later dynamic buttons are picked up by the observer.
- **Caveats**: assumes every target is a `button` or `#donate`; unknown icons fall through to the mapping/default; observer-driven DOM edits can re-enter for newly added buttons; `data-auto-label` later set by `workspace-polish` indicates manual relabeling.

#### `src/ui-icons.js` (43 entries)

- **Export**: `ICON_CODES` — plain object mapping 43 icon names to Flaticon Uicons 3.3.1 Regular Rounded hex codepoint strings (e.g. `'arrow-right':'f19b'`, `'tshirt':'fe53'`, `'layers':'f87c'`).
- **Consumers**: `workspace-shell.js`, `ui-minimal.js`, `tools-ui.js`, `home-ui.js`, `studio-home.js`, `craft-ui.js`/others via inline glyph helpers.
- **Caveats**: no fallback helper; `parseInt(ICON_CODES[name],16)` on an unknown name yields `NaN`, so callers must use valid keys. Glyphs render only because `icons.css` loads the `'Ditasha Uicons'` font. License attribution `docs/FLATICON-LICENSE.txt` is referenced by `icons.css`.

#### `src/editorial-buttons.js` (~180 lines)

- **Export**: `mountEditorialButtons()`; guarded by `globalThis.__ditashaEditorialButtons` so it runs once.
- **Selectors/enhancers** (home CTAs):
  - `[data-home="import"]` → `enhanceHeroPrimary`: adds `.is-chip-cta` and `.cta-chip` with `.arrow-swap.is-diagonal`.
  - `[data-home="resume"]` and `.home-session-empty > button` → `enhanceLinkButton`: `.draw-link`, `.roll-host > .roll[data-roll]` + `.arrow-swap`.
  - `.home-suite-card .creative-banner-cta` → `enhanceCardCta`.
  - `.home-workspace-card .home-card-arrow` → `enhanceCardArrow`.
  - `.home-launch-strip button` → `enhanceLaunchButton`.
  - `.home-preview-footer > button` → `enhanceArrowButton`.
- **Motion/spotlight**: pointer move on `.home-suite-card, .home-workspace-card` sets CSS vars `--mx`/`--my` via `requestAnimationFrame`; skipped when `prefers-reduced-motion` matches or `body.dataset.motion === 'reduced'`.
- **Observing**: MutationObserver on `.home-workspace` (falls back to body) with microtask batching; initial `enhanceWithin(document)`.
- **Connections**: relies on DOM created by `home-ui.js` and CSS in `editorial-buttons.css`; runs after `mountTools`/`home-ui` and before card interactions.
- **Caveats**: only home CTA elements are enhanced; if home DOM is replaced later (not expected), observer reattaches? It observes selected root; `.home-workspace` exists when called after `mountTools`. Re-running guard prevents double listeners.

#### `src/studio-motion.js` (unused/orphaned)

- **Export**: `mountStudioMotion()`.
- **How it works**:
  - Reads `localStorage['ditasha.motion']`: `'off'` → `'off'`, otherwise `'auto'`.
  - Sets `document.body.dataset.motion = 'auto' | 'off'` and `body.dataset.motionPaused = String(document.hidden)`.
  - Expects `#studioMotionToggle` with an inner `<span>`; toggling button swaps preference and stores `off`/`auto`.
  - On `document 'ditasha:workspace'`, finds first visible child matching `main, .tool-workspace, .asset-viewer, .archive-workspace, .vehicle-workspace, .studio-home`, animates opacity `.55→1` / translateY `8px→0` over 240 ms; cancels transition on capture `pointerdown`.
  - Listens for `visibilitychange` to update `motionPaused`.
- **Caveat**: never imported or mounted anywhere. It also conflicts with `workspace-shell.js` on the same localStorage key and DOM attribute (see §4.6). No code dispatches `ditasha:workspace`, so its animation event would never fire even if mounted.

#### `src/studio-home.js` (unused/orphaned)

- **Export**: `mountStudioHome({nav, activate})`.
- **How it works**: builds `<section id="studioHome" class="studio-home">` after `nav`; prepends a `#studioHomeNav[data-page="home"]` nav button. Contains a hardcoded list of 9 workspaces (editor, textureviewer, modelviewer, archives, vehicles, converter, pack, code, plus `action:'openNativeBuild'`). Important IDs: `studioStart`, `studioContinue`, `studioFileCount`, `studioMotionToggle`, `studioToolSearch`, `studioResults`, `studioNoResults`, `studioHeroTitle`, `studioToolsTitle`. Filter buttons `[data-studio-filter]` all/texture/model/utility; cards `[data-studio-index]` with `data-tone`; listens for `document 'ditasha:workspace'` to update “Continue”; MutationObserver on `#fileCount`.
- **Caveats**: never imported or mounted; superseded by `home-ui.js` (`.home-workspace`). If both were mounted there would be duplicate `[data-page="home"]` navigation and two home sections. Its `#studioMotionToggle` pairs with the also-unused `studio-motion.js`. Relies on `ditasha:workspace`, which is never dispatched.

#### `src/home-ui.js` (~300 lines)

- **Export**: `mountHome({nav, activate, preview, getSessionFiles, selectSessionFile})` → `{root, refresh}`.
- **DOM created**:
  - Prepends nav button `#openHome` with `[data-page=home]`.
  - Creates `section.home-workspace` after nav (hidden initially).
  - Hero: `[data-home="import"]`, `[data-home="resume"]`, `[data-home="photo"]` (activates `craft-photocraft`).
  - `.home-launch-strip` buttons `[data-quick-page=files|vehicles|code]`.
  - `.home-studio-filters [data-studio-filter=ALL|DESIGN|MOTION|OFFICE]`.
  - `.home-suite-grid` populated from `craftWorkspaces` cards `.home-suite-card[data-home-page="craft-"+id]` with `data-studio-group` and inline `creativeArtwork(id)`.
  - `.home-workspace-grid` populated from 13 local workspaces (logoprop, moddrop, weapons, photobooth, fivemtools, compressor, files, editor, archives, vehicles, code, converter, pack) with `homeWorkshopIllustration(page)`.
  - `.home-session` (`[data-home=session-count]`, `.home-session-files`, empty state), `.home-version`.
- **Behavior**:
  - `refresh()` renders session files (max 6) via `getSessionFiles()` and empty state.
  - Import/open calls `activate('editor')` then clicks `#open`; `[data-home=resume]` selects session file via `selectSessionFile`.
  - Capture-phase document `drop` when home visible → `activate('editor')` + `preview(files)`.
  - MutationObservers on `#fileList` and `#appVersion` call `refresh`.
- **Connections**: mounted by `tools-ui.js:167`; crowned by `activate('home')`; `editorial-buttons.js` enhances its buttons; `workspace-shell.js` builds `dropped` groups via data attributes and handles home click from brand.
- **Caveats**: `mountHome` requires `craftWorkspaces`/art functions; home's session files are a snapshot from app `files` via `tools-ui`; import button is a click on `#open` after switching page, which triggers app.js’s reassigned `#open` handler.

#### `src/home-creative-art.js`

- **Exports**: `creativeArtworkIds` (10 ids: `photocraft`, `vectorcraft`, `lightcraft`, `filmcraft`, `opencut`, `effectcraft`, `pdfcraft`, `wordcraft`, `gridcraft`, `deckcraft`) and `creativeArtwork(id)`.
- **How it works**: returns an inline `<svg class="creative-hero-art" viewBox="0 0 260 180">` with per-id CSS variable `--art-accent` and shapes; unknown id falls back to `photocraft`.
- **Connections**: consumed by `home-ui.js` for Creative Suite cards; styled by `creative-suite.css`/`ditasha.css`/`studio-motion.css`/`editorial-buttons.css`.
- **Caveats**: purely decorative inline SVG; no external assets; ids/classes must match CSS.

#### `src/home-workshop-art.js`

- **Exports**: `homeWorkshopIllustration(page)` and `homeWorkshopCount` (currently 13).
- **How it works**: `subjects` object maps 13 pages (logoprop, moddrop, weapons, photobooth, fivemtools, compressor, files, editor, archives, vehicles, code, converter, pack) to SVG path sets/tags. Returns an inline `<svg class="home-banner-art" viewBox="0 0 240 174" aria-hidden="true" focusable="false">` using teal/green gradients and pattern ids `art-${page}`/`grid-${page}`. Unknown page falls back to `files`.
- **Connections**: used by `home-ui.js` cards; visual CSS in home-related sheets.
- **Caveats**: SVG ids are derived only from `page`; inserting the same page illustration twice in one document would duplicate ids (home renders each once).

#### `src/craft-ui.js` (~170 lines)

- **Exports**:
  - `craftWorkspaces` = 10 tuples `[id, title, mark, description, group]`:
    DESIGN: `photocraft` Photo Studio (Ps), `vectorcraft` Vector Studio (Ve), `lightcraft` Photo Develop (Ld); MOTION: `filmcraft` Video Studio (Vi), `opencut` OpenCut (Oc), `effectcraft` Motion Studio (Fx); OFFICE: `pdfcraft` PDF Studio (Pd), `wordcraft` Documents (Do), `gridcraft` Spreadsheets (Gr), `deckcraft` Presentations (De).
  - `mountCraft({nav, activate, toast, preview})` → `{root, activate(page)}`.
- **DOM created**: `<section class="craft-workspace" hidden>` after nav with `.craft-toolbar` (`[data-craft=title]`, `[data-craft=engine]`, `[data-craft=texture]`, `[data-craft=import]`, `[data-craft=close]`), `.craft-host` containing `.craft-welcome` (`[data-craft=start]`, status `[role=status]`, `.craft-guide`), hidden `[data-craft=file]` accepting images. Adds nav buttons `[data-page="craft-"+id]` with `data-nav-group=group` and `.suite-mark`.
- **How it works**: uses `window.ditashaCraft` (`state/start/layout/close`); `layout()` computes host rect and sends `{id,x,y,width,height}` (or `null` when hidden or a dialog is open) to embed a WebContentsView. Polls/refreshes state every 4 s while visible. `[data-craft=file]` import → `activate('editor')` + `preview(files)`. Texture button → editor. `opencut` hides import and swaps the guide text. `activate(page)` maps a `craft-<id>` page to state/title.
- **Connections**: mounted by `tools-ui.js:166`; `tools-ui.activate` shows `craft.root` for `craft-*`, sets `#workspaceLabel` from tuple title, and calls `craft.activate(next)`. `window.ditashaCraft` is provided by preload (`electron/craft-engines.cjs` in main).
- **Caveats**: engine APIs are optional; if `window.ditashaCraft` is absent the UI still renders but no embedding/start works. Only pages in the table get titles; `craft.activate` receives the full `craft-<id>` string while child layout uses `id`.

#### `src/embedded-ide-ui.js` (~130 lines)

- **Export**: `mountEmbeddedIDE({nav, openQuickEditor, toast})` → `{root, activate()}`.
- **DOM created**: `<section class="embedded-ide-workspace" hidden>` after nav with `.embedded-ide-toolbar` buttons `[data-ide=quick]` (“Quick edit file”), `[data-ide=engine]` (“Choose engine…”), `[data-ide=start]` (“Start IDE”, primary), and `.embedded-ide-host` > `.embedded-ide-welcome` (`[role=status]`, `[data-ide=diagnostics]`, `[data-ide=log-path]`, compatibility details).
- **How it works**:
  - Uses `window.ditashaIDE` (`state()`, `choose()`, `start()`, `layout(bounds)`).
  - `report(state)` updates status (`state.message`), diagnostics (`state.details`, `state.diagnosticsFile`), `running = state.status === 'ready'`, hides welcome when running, disables start unless `state.installed`, disables engine unless available; schedules layout.
  - `layout()` measures `.embedded-ide-host` rect; sends bounds via `api.layout(bounds)` or `null` when hidden/not running/dialog open.
  - Refreshes state on ResizeObserver/MutationObservers (root `hidden`, body subtree `open` attrs)/window resize; polls every 3 s while visible; `activate()` refreshes, auto-starts if installed and not running, schedules.
  - `[data-ide=quick]` calls `openQuickEditor` (from `tools-ui` → `archives.openCode`); `[data-ide=engine]` → `api.choose()`; `[data-ide=start]` → `api.start()`.
- **Connections**: mounted by `tools-ui.js:150`; `tools-ui.activate('code')` shows it if `window.ditashaIDE` exists. Main implementation in `electron/embedded-ide.cjs` uses a `WebContentsView`.
- **Caveats**: without `window.ditashaIDE` (browser or preload missing), status reports engine unavailable and quick editor remains available. Layout suppression while any dialog is open is global (`dialog[open]`).

### 4.4 Code editing and archives

#### `src/code-text.js`

- **Exports**: `MAX_CODE_BYTES = 2 * 1024 * 1024`; `decodeCode(data)`; `encodeCode(text, bom)`; `codeLanguage(name)`.
- **Behavior**:
  - `decodeCode`: throws if bytes exceed `MAX_CODE_BYTES`; throws `"Binary files cannot be edited as text."` if data contains a NUL byte; detects UTF-8 BOM (`EF BB BF`), decodes fatal `TextDecoder`; returns `{text, bom}`.
  - `encodeCode`: re-adds `\uFEFF` when `bom`, enforces the byte limit, returns a `Uint8Array`.
  - `codeLanguage(name)`: maps extensions to Monaco language ids: `lua`, `js`, `ts`, `json`, `xml`/`meta`, `html`, `css`, `ini`/`cfg`, else `plaintext` (exact internal mapping).
- **Connections**: `code-editor-ui.js` (imports file), `archive-ui.js` (imports `MAX_CODE_BYTES` to gate `#archiveCodeEditor`).
- **Caveats**: binary files are rejected, not shown in hex; encoding is UTF-8 only; 2 MB cap applies to both open and encoded result.

#### `src/code-editor-core.js` (bundled to `ui/code-editor.js`)

- **Purpose**: Monaco entry bundled by `scripts/build-ui.cjs`.
- **Imports/configuration**: `monaco-editor/editor`, Monaco features `register.all`, language definitions `lua`, `xml`, `javascript`, `typescript`, `ini`, `html`, `css`; registers a custom `'json'` language with a Monarch tokenizer; sets:
  - `globalThis.MonacoEnvironment = { getWorker: () => new Worker(new URL('code-worker.js', document.baseURI)) }`
  - `globalThis.ditashaCode = monaco`
- **Connections**: `code-editor-ui.js` lazy-loads `ui/code-editor.js` + `ui/code-editor.css` and reads `globalThis.ditashaCode`.
- **Caveats**: generated/bundled vendor code (4.0 MB output); worker URL must resolve alongside `ui/code-editor.js` (built to `ui/code-worker.js`). Any custom language support must be added in this source before rebuilding.

#### `src/code-editor-ui.js`

- **Exports**: `mountCodeEditor({download, confirmDiscard, toast})` → `{unsavedItems(), openStandalone(), open({name,data,onApply,editable})}`; also internal `loadMonaco()`.
- **Lazy Monaco loading**: injects `<link href="code-editor.css">` and `<script src="code-editor.js">` once, caches promise; on error resets loading and rejects `"Could not load the offline code editor."`; resolves `globalThis.ditashaCode`.
- **DOM created**: appends `dialog.code-dialog[aria-label="Offline code editor"]` to body:
  - Header with `[data-action=close]`; toolbar `.code-file-toolbar` with `[data-action=new]` (“New Lua file”), `[data-action=open]`, hidden file input accepting `.lua,.js,.ts,.json,.xml,.meta,.txt,.cfg,.ini,.csv,.html,.css,.md`, and helper text “Local files · UTF-8 · 2 MB maximum”; `.code-surface`; footer with `[data-action=copy]` (“Save file copy”) and `[data-action=apply]` (“Apply to archive”).
- **State/behavior**:
  - `editor, model, source, bom, path, apply, readOnly, working, opening, exportedText`; `modified()`; `dirty()`; `refresh()` updates buttons/title.
  - `close()` uses `confirmDiscard('file', [{name: 'Code · ' + path}])` if dirty.
  - `[data-action=copy]` encodes current text and downloads basename via `download()`.
  - `[data-action=apply]` runs `apply(encodeCode(text,bom))`, then updates `source`.
  - `openStandalone()` opens `untitled.lua` read-only (used by archive’s `openCode`).
  - `open({name,data,onApply,editable})`: decodes via `decodeCode`; creates/uses Monaco model with language from `codeLanguage(path)` and theme `vs` if `body.dataset.theme === 'light'` else `vs-dark`; options include `automaticLayout`, no minimap, `fontSize:14`, word wrap, `unicodeHighlight.ambiguousCharacters:false`.
- **Connections**: instantiated inside `mountArchives` (`src/archive-ui.js:36`); archive uses its `unsavedItems`, `open`, and `openStandalone`.
- **Caveats**: one shared dialog instance; `open()` is not itself a save prompt. `confirmDiscard('file', …)` reuses the “Hapus file dari workspace?” heading from `app.js`, which is semantically odd for closing the code editor, but that is the implemented text. Theme is sampled at open time; changing theme while open does not re-theme automatically. `download` is the app’s app.js download callback.

#### `src/archive-ui.js` (628 lines)

- **Export**: `mountArchives({nav, download, toast, preview, confirmDiscard, activate, viewers})` → `{root, unsavedItems, previewHost, previewVisible, openFile, openCode}`.
- **DOM created**:
  - `nav` button `[data-page=archives]` “GTA V Explorer” (SVG folder-plus icon); `section.archive-workspace` after nav (`hidden`) with `.tool-sidebar` (album controls/inputs `archiveOpen`, `archiveOpenFolder`, `archiveNew`, `archiveFolderInput`, `archiveEdit`, `archiveInput`, `archiveReplacement`, `archiveAddInput`, `archiveSearch`, `archiveSort`, `archiveDescending`, `archiveFolders`), `.archive-center` (`archiveKind`, `archiveTitle`, `archiveBack`, `archiveCount`, `archiveEmpty`, `archiveTable`, `archiveEntries`), `.tool-details` (selection, action buttons `archivePreview`, `archiveTextureViewer`, `archiveModelViewer`, `archiveInspect`, `archiveCopyName`, `archiveCopyPath`, `archiveNested`, `archiveExtract`, `archiveReplace`, `archiveRemove`, `archiveAdd`, OIV `archivePackage`/`archiveMetadata`/`archiveManifest`, status/export buttons).
  - `dialog#archiveInspector` appended to body: `inspectorTitle`, `inspectorText`, `inspectorHex`, `inspectorPrevious`, `inspectorNext`, `inspectorInfo`, `inspectorContent`, `inspectorClose`.
  - `mountCodeEditor` called; nav button `#openCodeEditor[data-page=code]`; `#archiveCodeEditor` button inserted after `#archiveInspect`.
  - `.explorer-preview` panel appended to root with bar controls `archivePreviewTextures`, `archivePreviewReload`, `archivePreviewClose` and `.explorer-preview-host`.
  - Wraps `.tool-details` inside `details.archive-selection-details` (“Detail & aksi file”) in `.archive-center`.
- **State/behavior**:
  - State `{archive, replacements: Map, removed: Set}`, nested `stack`, `selection`, `busy`, `folder`, `revision`, `saved`, inspect bytes/offset/mode; dirty when revision != saved; `items()` includes `code.unsavedItems()` plus current and stacked archive dirty entries.
  - `openArchive` / `folderArchive` for `.rpf`, `.oiv`, `.zip` or folder; `load(file, nested)` handles discard, pushes nested stack, resets state, `render()`, `packageInfo()`. `archiveBack` restores stack.
  - `render()` sets project via `setProject('archives', name)`, updates count, enables/disables actions by selection/kind/encrypted, builds folder list and sorted table, type/size columns, auto-opens `archiveModelViewer` for `.yft/.ydd/.ydr`; double-click routes RPF→nested, model→model viewer, texture→editor, text→code editor when enabled, else inspector.
  - `archivePreview` extracts selected (+ companion YTD if model) into `File`s (64 MB limit), calls `preview(files)`, unlocks, `activate('editor')`.
  - `archiveTextureViewer` does the same viewer-file gathering and opens editor; `archiveModelViewer` opens embedded 3D viewer in `.explorer-preview` via `viewers.openModels(files,{page:'archives'})`; `closePreview()` restores `viewers.modelRoot` to `body`.
  - `archiveInspect` shows up to 1 MB of bytes in text/hex dialog (UTF-8 preview up to 256 KB; hex paging 4096 bytes); text default for `.xml/.meta/.txt/.json/.lua/.cfg/.ini/.csv`, else hex.
  - `archiveCopyName`/`archiveCopyPath` use `navigator.clipboard.writeText`; `archiveExtract` downloads via `download`.
  - `archiveCodeEditor` opens `code.open({name,data,editable,onApply})`: file must be ≤ `MAX_CODE_BYTES` (2 MB); applies replacement only if archive state unchanged, total edited data ≤ `MAX_EXPORT`; increments revision, rerenders, refreshes package info.
  - `archiveReplacement` enforces same extension, ≤64 MB, total edited data ≤ `MAX_EXPORT`; add files enforces entry limit 65,534, ≤64 MB each, total edits ≤ `MAX_EXPORT`, no duplicate paths; remove adds to `removed`.
  - `archiveExport` gathers entries (total ≤ `MAX_EXPORT - 1 MB` while gathering) and writes RPF7 with `writeRpf` or ZIP with `zipFiles`; output name `*-edited.rpf|oiv|zip`; `saved = revision` only if `download()` returns true. `archiveExtractAll` downloads ZIP.
  - `load` captures `#open` click in capture phase when root visible, preventing the app’s default and opening `#archiveInput` (`:259-268`); drop handler on document captures single archive files only when root visible.
  - `packageInfo()` reads `assembly.xml` for OIV (up to 1 MB), parses XML, shows metadata/manifest or invalid/no-manifest message.
  - `kill`/`lock()` disables root controls and nav buttons (except inside `.asset-viewer`) while busy; `run(task)` wraps async tasks and toasts errors.
- **Connections**: mounted by `tools-ui.js:134-142`; `tools-ui` uses `archives.openFile`, `archives.previewHost`, `archives.previewVisible`, `archives.openCode`, `archives.unsavedItems`; `tools-ui.activate('code')` uses `archives.openCode()` fallback.
- **Caveats**: `render()` calls `setProject('archives', ...)` on every render (even hidden) which dispatches `ditasha:project` on change only. `#archiveCodeEditor` is enabled only for the listed text extensions and editable archives. Quick editor opens read-only standalone Lua; full apply requires opening a selected archive file. Export limit is 128 MB (`MAX_EXPORT` from `asset-tools.js`). `archivePreview` calls `preview(files)` then `activate('editor')`; if `preview` rejects, `run` catches and toasts.

### 4.5 Stylesheets

All are plain CSS files; none are generated. Theme overrides are as noted.

#### `ui/style.css` (3,442 lines)

- **Role**: base/legacy stylesheet and fallback layer. Contains DM Sans `@font-face` (weights 400–700), base `:root` dark tokens, global reset/controls, header/nav, editor workspace, model viewer/inspectors, converter/clothing pack, menus/dialogs/toast, compact windows, archive workspace, dedicated viewers, photoshoot/tattoo/3D controls, livery and vehicle workspaces/vehicle tools (`style.css` section comments at lines 30, 229, 367, 924, 1163, 1393, 1701, 1915, 2081, 2404, 2686, 2981, 3050, 3147, 3369).
- **Key scoping**: mostly unscoped/root-level; later `.workspace-shell` sheets override it. Contains the compact-icon token block at `:2404` (`:root` redefinition with header/nav heights) and `.compact-icon` rules at `:2496-2530`.
- **Connections**: loaded first; original DOM (`index.html`) depends on it, including pre-JS views and lazy/dynamic elements not restyled by later sheets.
- **Caveats**: legacy palette variables (`--accent:#b2a2ff`, `--bg:#101113`) are superseded by `workspace.css` then `ditasha.css`; unscoped rules can still affect elements outside `.workspace-shell` or earlier in the cascade.

#### `ui/icons.css` (26 lines)

- **Role**: embeds Flaticon Uicons (`font-family:'Ditasha Uicons'`) as base64 WOFF and defines `.di-icon` pseudo-element rendering (`font-family`, `font-style`, `line-height`, etc.).
- **Connections**: `ui-minimal.js`, `workspace-shell.js`, `tools-ui.js`, `home-ui.js`, `studio-home.js` emit `<i class="di-icon">`; `ICON_CODES` codepoints map to this font. Comment references `docs/FLATICON-LICENSE.txt`.
- **Caveats**: only icon font; glyph appearance relies on exact codepoints and `::before { content: attr(data-glyph) }`-style rules. License is Flaticon (attribution shown in app).

#### `ui/workspace.css` (1,101 lines)

- **Role**: workspace shell geometry/system: `body.workspace-shell` tokens (pre-Aurora values; overridden later), light theme block, `[hidden]` enforcement, button/input/form base rules, focus-visible styles, header/nav, layout (`.workspace-shell > main`, `.tool-workspace`, `.archive-workspace`, viewer/compressor/home/vehicle/file-manager/embedded IDE roots, sidebars), archive preview layout, code dialog, embedded IDE, stamp editor, home grids CSS helpers.
- **Selectors**: everything is `.workspace-shell`-scoped or `body.workspace-shell`. Lines 620-633 contain `[data-density='compact']` rules. Lines 634-750 contain `@media` breakpoints and `prefers-reduced-motion`. Lines 903-947 style `.code-dialog`; 978+ `.embedded-ide-workspace`; 1059+ home grid refinements.
- **Connections**: loaded after `style.css`/`icons.css`; before all workspace-specific sheets and before `ditasha.css`. `workspace-shell.js` adds its namesake class.
- **Caveats**: its shell palette is effectively superseded by `ditasha.css`; geometry and responsive rules remain authoritative unless overridden. Hidden roots rely on its `!important` hidden rule.

#### `ui/studio.css` (1,264 lines)

- **Role**: “Minimal studio surfaces. Workspace geometry remains in workspace.css.” Includes header/nav simplification, stable shared command bar (`.editor-commandbar`), embedded tools, Explorer layout, local asset library/sorting, and manual canvas/scene authoring. It also owns many `.fm-*` file manager rules (file manager sidebar/breadcrumb/list/pagination/plan/preview/inspector).
- **Connections**: loaded after `workspace.css`; before `creative-suite.css`/`ditasha.css`. Used by file-manager, archive, and studio UIs.
- **Caveats**: heavily overlaps `files-workspace.css` (`.fm-*` loaded later, wins); color/control rules are overridden by later theme sheets.

#### `ui/creative-suite.css` (1,056 lines)

- **Role**: shared surfaces for the Creative Suite workspaces. Token block for `body.workspace-shell` (green accent `#c4e88d`, `--rail-width:208px`, `--header-height:56px`, Segoe UI Variable font stack, light variant), buttons, craft workspace (`.craft-toolbar`, `.craft-welcome`, `.craft-guide`, `.craft-monogram`), home suite cards/hero/start card, debadge, file manager bits, embedded IDE, native build, archive tweaks, plus responsive rules.
- **Connections**: loaded #5; `craft-ui.js` and `home-ui.js` create the relevant DOM; `workspace.css` geometry plus this sheet's surfaces.
- **Caveats**: its green palette and Segoe UI font stack are overridden by `studio-motion.css` and then `ditasha.css` (Aurora) for `body.workspace-shell`; layout/component rules survive.

#### `ui/studio-motion.css` (655 lines)

- **Role**: expressive surfaces + motion system. Defines another `body.workspace-shell` token block (amber accent `#eabf75`, `--bg:#12141d`, light variant), timing/easing tokens (`--duration-fast/normal/panel/page`, `--ease-standard`, `--ease-enter`, shadow variables), home-surface animation/motion, home suite layouts, responsive rules, `@media (prefers-reduced-motion: reduce)` and `body.workspace-shell[data-motion='reduced']` rules (lines 628-655). Comment credits Owl-Listener/designer-skills (MIT).
- **Connections**: loaded #6; paired conceptually with unmounted `src/studio-motion.js` and old `studio-home.js`.
- **Caveats**: tokens overridden by `ditasha.css`; home layout/motion rules still apply to `.home-workspace` created by `home-ui.js`; `[data-motion='reduced']` is the mechanism actually used by settings, whereas `studio-motion.js` expects `'auto'|'off'`.

#### `ui/asset-workshop.css` (999 lines)

- **Role**: Asset Workshop spacing/layout: `.asset-viewer.model-viewer:not(.explorer-embedded)` grid (320 px sidebar + preview), vehicle control sidebar groups/`details`, scroll limits for `#mvModels/#mvParts/#mvTextures`, extra-model cards, workshop groups, clothing-pack/compressor side panels, stable toolbars (comments at top and inline). Includes `.workshop-*`, `.tool-*`, `.debadge-*`, `.native-*`, `.rig-*`, `.archive-*`, `.extra-*`, `.vehicle-*` classes.
- **Connections**: loaded #7; applies to viewers, vehicles, archive, native rig UI and asset-workshop components.
- **Caveats**: assumes `.workspace-shell` ancestor for most rules; later `workspace-polish.css`/`ditasha.css` override controls and surfaces.

#### `ui/files-workspace.css` (891 lines)

- **Role**: internal File Manager workspace (`.fm-modern` grid: sidebar / file list / preview), top bar, folder tree, breadcrumb, search/filter, file rows, sorting overlay hidden handling, offscreen YDD/YTD thumbnail rendering states, YTD texture inspector, expanded 3D view, SMB network configuration, asset-focused sidebar. Comments at lines 1, 7, 13, 19, 23 etc.
- **Connections**: loaded #8; paired with `src/file-manager-ui.js` (`mountFileManager`) which generates `.fm-*` DOM.
- **Caveats**: overlaps `studio.css` `.fm-*` rules (this file wins later in cascade for same specificity); its colors mostly use tokens, later sheets refine.

#### `ui/compressor.css` (260 lines)

- **Role**: Asset Compressor workspace layout: `.workspace-shell > .compressor-workspace` full-height panel grid, `.ac-header`, heading styles, `.ac-actions`, `.ac-layout`, `.ac-files`/`.ac-settings`, file rows/selected state, pagination, `.ac-center`, preview bar, variants, etc.
- **Connections**: loaded #9; paired with `src/compressor-ui.js` (`mountCompressor`) which creates `compressor.root`, `.ac-*` DOM.
- **Caveats**: many rules rely on `.workspace-shell` ancestor for sizing; inner colors use tokens.

#### `ui/fivem-tools.css` (179 lines)

- **Role**: `.fivem-tools-workspace` and `.ft-*` styles: heading, tabs (pressed state), cards, form fields, main section, section header, scrollable tables, etc.
- **Connections**: loaded #10; paired with `src/fivem-tools-ui.js`.
- **Caveats**: no theme token block; relies on global/cascade tokens.

#### `ui/gta-tools.css` (177 lines)

- **Role**: `.gta-tools-workspace` layout (`grid-column:2/-1`, rail offset, full height), `.gt-heading`, `.gt-cards`, `.gt-tool-card`, `.gt-panel`, badges, `.gt-layout`, fields, actions, paths, notes, panels/details, `@keyframes gt-appear` animation, and light/motion selectors.
- **Connections**: loaded #11; paired with `src/gta-tools-ui.js` for ModDropV and AddonWeaponsBuilder.
- **Caveats**: uses `gt-appear` animation also referenced by photo-booth.css; reduced-motion handling comes from later sheets/global media queries.

#### `ui/photo-booth.css` (634 lines)

- **Role**: `.photo-booth-workspace` layout and `.pb-*` components (35 classes): `.pb-heading`, `.pb-layout`, `.pb-panel`, inputs, `.pb-buttons`, `.pb-stage`, `.pb-stage-toolbar`, `.pb-asset`, `.pb-offsets`, plus `body[data-motion='reduced'] .photo-booth-workspace` override (line 192).
- **Connections**: loaded #12; paired with `src/photo-booth-ui.js` and `booth-*.js` modules.
- **Caveats**: uses token vars with fallbacks? Mostly global tokens; the reduced-motion selector relies on `workspace-shell` setting `data-motion='reduced'`.

#### `ui/logo-prop.css` (186 lines)

- **Role**: `.logo-prop-workspace` layout, `.lp-heading`, `.lp-layout`, `.lp-settings`/`.lp-export`/`.lp-stage`, headings, form controls, `.lp-actions`.
- **Connections**: loaded #13; paired with `src/logo-prop-ui.js`.
- **Caveats**: panel collapse styles come from `workspace-polish.css` (`.lp-settings`, `.lp-export` are in its toggle list).

#### `ui/workspace-polish.css` (713 lines)

- **Role**: desktop workbench refinements added by `workspace-polish.js`: work radius/gap vars (`--work-radius:12px`, `--work-gap:12px`), cursor/focus-visible, overflow wrapping, scrollbar gutter/overscroll containment, collapsible panel controls (`.workspace-panel-toggle`, `.workspace-panel-collapsed`, `.workspace-panel-inline`), `.workspace-settings-section`, `.workspace-group-toggle`, `.workspace-choice-grid`, `.workspace-panels-dialog` and `#openWorkspacePanels`, panel grid adjustments, Photo Booth/File Manager breakpoints, reduced-motion and `[data-motion='reduced']` rules (lines 329, 629).
- **Connections**: loaded #14; works directly with `workspace-polish.js` and `workspace-choices.js`; must come before `ditasha.css` but its dialog/panel selectors remain specific.
- **Caveats**: many rules use `:has()` on collapsed panel classes; relies on exact classes added by JS. The `@media (max-width: 1250px)` rules adjust `--files-track`/`--detail-track`.

#### `ui/character-workshops.css` (271 lines)

- **Role**: native rig/ped and character workshop layouts: `.native-build-layout.native-prop-layout` track variables, collapsed-panel `:has()` overrides, `.wd-layout`/`.wd-settings`/`.wd-export`/`.wd-stage` grid, native build and editor classes. Top comment: “Native rigging follows the same settings / viewport / export layout as Prop 3D.”
- **Connections**: loaded #15; paired with `native-build-ui.js`, `character-maker-ui.js` (`.ditasha-character-maker` rules live mostly in `clothing-catalog.css`).
- **Caveats**: unscoped `.wd-layout` rules use their own fallback colors; later `ditasha.css` comes after and may override shared buttons but not bespoke layout.

#### `ui/clothing-catalog.css` (62 lines)

- **Role**: mostly minified one-line blocks for the clothing catalog overlay (`.clothing-catalog`, `.cl-head`, `.cl-toolbar`, `.cl-genders`, `.cl-cats`, `.cl-grid`, `.cl-card`, `.cl-placeholder`, `.cl-empty`, `.cl-feedback`, `.fm-clothing-launch`), plus the Character Maker modal (`.ditasha-character-maker`, `.cm-card`, `.cm-layout`, `.cm-sliders`, `.cm-actions`, `.cm-notice`, `.cm-preview-head`, etc.) with a dark hardcoded palette and its own responsive rules. Includes Character Maker 3D preview and “fixes for global form styles”.
- **Connections**: loaded #16; paired with `src/clothing-catalog-ui.js` and `src/character-maker-ui.js`.
- **Caveats**: uses fixed `position:fixed` overlays (`z-index:9999`/`11000`) and hardcoded colors (#, not Aurora tokens); unscoped selectors can collide with global `.check`/button rules, though the file includes targeted resets.

#### `ui/ditasha.css` (3,145 lines)

- **Role**: the **Aurora Glass** design system and main visual override layer. Sections:
  1. Fonts & tokens (Space Grotesk `@font-face`, `body.workspace-shell` token block, light theme, selection/scrollbar) (`:7-206`);
  2. Typography & shared controls (buttons/donation buttons, primary, icon-only, fields, checkboxes, sliders) (`:207-640`);
  3. Shell: header, nav rail, command palette (`:641-1215`);
  4. Home (`:1216-2259`);
  5. Workspace surfaces: editor, panels, files, studio views, home/file manager/photo booth/GTA tools/settings content (`:2260-2926`);
  6. Settings & dialogs (`:2927-3078`);
  7. Responsive (`:3079-3145`).
- **Key hooks**: full double-layer glass button/input recipe, opaque glass fills, `--accent-gradient`; `.layeractions .compact-icon` sizing; custom font stacks; scoped under `body.workspace-shell` so it only takes effect after `workspace-shell.js` adds that class.
- **Connections**: loaded #17; overrides tokens and controls from all earlier sheets. It is the authoritative source for Aurora color/font/radius/glass rules.
- **Caveats**: because it is loaded before `editorial-buttons.css`, the motion file can override transitions; unscoped component styles from `clothing-catalog.css` etc. are not automatically converted to Aurora tokens. The file uses `color-mix()`/`backdrop-filter` and `:has()` (Chromium supports them in Electron).

#### `ui/editorial-buttons.css` (401 lines)

- **Role**: button motion system layered on Aurora Glass; defines motion tokens on `body.workspace-shell`: `--ease-expo:cubic-bezier(0.16,1,0.3,1)`, `--ease-swift:cubic-bezier(0.25,1,0.5,1)`, `--btn-roll-dur:0.52s`, `--btn-swap-dur:0.5s`, `--btn-sheen-dur:0.9s`; sections: 6.1 shared button motion (primary lift/sheen/press), 6.2 rolling labels/arrow swap/icon chips, 6.3 link-style CTAs, 6.4 home cards spotlight/arrow chip/CTA motion, 6.5 responsive & reduced motion.
- **Connections**: loaded last; pairs with `editorial-buttons.js` selecting `.arrow-swap`, `.roll`, `.cta-chip`, home card classes and CSS vars `--mx`/`--my`; tokens used by `ditasha.css` buttons.
- **Caveats**: includes reduced-motion CSS at the end; class hooks are added by JS so without `mountEditorialButtons()` most of these styles have no targets. It scopes most selectors under `body.workspace-shell`.

---

### 4.6 Notable gotchas

1. **Do not edit `ui/app.js` directly.** It is a 1.69 MB minified esbuild bundle of `src/app.js`; `ui/resource-worker.js`, `ui/code-editor.js` and `ui/code-worker.js` are also generated. Edit `src/*` and run `npm run build:ui` (`node scripts/build-ui.cjs`). `npm start` runs `prestart` → `build:ui`. `ui/code-editor.css` is vendored Monaco CSS (379 KB, one line) loaded lazily.
2. **CSS is an override stack, not modular imports.** Exact order is defined in `index.html:13-30`; `ditasha.css` (#17) and `editorial-buttons.css` (#18) intentionally win. Intermediate sheets define their own `body.workspace-shell` token/theme blocks that are superseded by `ditasha.css`; their layout rules remain. Legacy `style.css` also contains a second `:root` token block at line 2404.
3. **`.workspace-shell` is added late in boot.** `mountWorkspaceShell()` runs after `mountTools()` has already called `activate('home')` and after `mountPerformance()`/`mountMinimalUi()`. Until then, only `style.css` base styles apply; all `.workspace-shell`-scoped rules are dormant.
4. **Orphaned home/motion modules.** `mountStudioHome` (`src/studio-home.js`) and `mountStudioMotion` (`src/studio-motion.js`) are exported but never imported. Their IDs (`#studioHome`, `#studioMotionToggle`) are not in `index.html`; `home-ui.js` is the active home. `studio.css`/`studio-motion.css` remain loaded regardless.
5. **`ditasha.motion` value conflict.** `workspace-shell.js` stores `'system'|'reduced'` in `localStorage['ditasha.motion']` and writes `body.dataset.motion` as `'system'|'reduced'`; CSS and `editorial-buttons.js` test `data-motion='reduced'`. The orphan `studio-motion.js` expects the same key to hold `'off'|'auto'` and would overwrite `body.dataset.motion` with `'auto'|'off'`. Do not mount it without reconciling both.
6. **`ditasha:workspace` has no dispatcher.** `studio-home.js` and `studio-motion.js` listen for `document 'ditasha:workspace'`, but no source file dispatches it. Page changes set `body.dataset.workspace` and call `activate()`, without emitting that event. The working project event is `window 'ditasha:project'` from `project-context.js`, consumed by `workspace-shell.js`.
7. **Two competing home designs if both mounted.** `studio-home.js` renders `#studioHome` with a 9-tool list and prepends `[data-page=home]`; `home-ui.js` also prepends `[data-page=home]` and renders `.home-workspace` with 13 workshop cards + 10 Creative Suite cards. Mounting both would duplicate nav items and home UIs.
8. **Ready handshake is fragile to early module failure.** `window.ditashaDesktop?.ready?.()` is the final statement of `src/app.js`. If module evaluation throws earlier, the Electron window stays hidden behind the splash screen (main only reveals on `did-fail-load`, not on runtime script exceptions after load). `ready` uses `ipcRenderer.send`, unlike all other preload methods.
9. **`#open` has layered click behavior.** `app.js` binds `#open.onclick` at `:881` then reassigns it at `:2454-2457` to switch to editor and open `#fileInput`. `archive-ui.js` installs a capture-phase listener on `#open` (`archive-ui.js:259-268`) that stops propagation and opens the archive picker while the archive workspace is visible. `file-manager-ui.js`/other workspaces may add their own routing.
10. **Unsaved-state semantics are reason-dependent and partial.** `confirmDiscard(reason, items)` changes heading/button text by reason (`logo`, `update`, `tab`, `file`, `pack`, `archive`, default `close`); a second call while a prompt is pending resolves `'cancel'`. `window.ditashaWorkspace.unsavedItems()` covers editor + tools (including archives/code/viewers), livery and native build, but modules outside that aggregation are not protected on window close. Closing with no `window.ditashaWorkspace` (e.g. app.js failed) silently treats the state as `'discard'`.
11. **Keep the static version in sync.** `#appVersion` in `ui/index.html` is `v1.79.0`, matching `package.json`. `updates.js` overwrites it with `'v' + state.version` when `ganoUpdates` is available; when the update API is absent, the static HTML value is what users see, so bump it with every release.
12. **Optional desktop APIs everywhere.** Renderer code can run without Electron preload (browser/dev context): `download()` falls back to anchor download; `ditashaDesktop` calls mostly guard; update, Discord, IDE, craft and native features degrade with status messages or no-op. `#openWorkspaceSearch`/settings still work standalone. `file-manager-ui`, `gta-tools` etc. rely on their corresponding APIs when invoked.
13. **Export constraints are enforced twice.** `download()` returns `false` on canceled saves; callers such as YTD export, archive export and PNG export only mark state saved when it returns true. Main `saveExport` validates a basename-only, non-reserved filename and byte limits: 128 MB normally, 512 MB for `.zip`. Archives and code add their own 2 MB/64 MB/128 MB limits (`MAX_CODE_BYTES`, `MAX_EXPORT`).
14. **Code editor is lazy and single-instance.** The first open injects `code-editor.css` + 4 MB `code-editor.js` and creates the Monaco worker from `new URL('code-worker.js', document.baseURI)`. One dialog/model is reused; `open()` decodes UTF-8 only, rejects NUL bytes and >2 MB files (`src/code-text.js`). Monaco theme is chosen only when opened; `close()` prompts through the generic `confirmDiscard('file', …)` dialog whose heading text is “Hapus file dari workspace?”.
15. **Identity paths are legacy-pinned.** `main.cjs` sets `userData` to `appData/GANOMABI Asset Studio` and app ID `com.ganomabi.assetstudio`; changing these would orphan updater preferences, clothing library, character presets, and Discord/config storage under that userData directory.
16. **Unscoped / hard-coded overlays.** `clothing-catalog.css` uses its own fixed-position overlays and hard-coded colors (`.clothing-catalog`, `.ditasha-character-maker`), not Aurora tokens. Their z-index (`9999`, `11000`) and unscoped selectors are independent of the `workspace-shell` theme.
17. **`tools-ui.activate` is not re-entrant.** While `busy` is true (conversions, pack builds, etc.) all `activate()` calls are ignored. Converters and clothing pack share `.tool-workspace`; spending `busy` globally can make navigation appear frozen until the task finishes.
18. **`mountWorkspacePolish` runs a 300 ms interval** forever to sync converted `<select>` groups (`workspace-polish.js`), and `ui-minimal.js` runs a body-wide `MutationObserver`. Both are process-lifetime observers/timers with no teardown; keep added DOM idempotent and avoid attribute feedback loops.
19. **`setProject` only emits on change.** `workspace-shell.js`/Discord state can stay stale if a workspace calls `setProject` with the same value after external project-name edits; current callers call it from `render()`/`selectFile()`. Project name sanitization is basename-only, strips controls, max 100 chars.
20. **CSS `hidden` and workspace toggling.** `workspace.css` forces `.workspace-shell [hidden]{display:none!important}`, so components that toggle `hidden` must be inside the shell for this guarantee; before the class is added, component display rules can override the hidden attribute where `hidden` is not `display:none` by default.

---

## 5. Viewers, vehicle workshop, archives, files, and converter

### 5.1 How the modules are wired

- `src/tools-ui.js` (`mountTools`) is the composition root for this slice:
  - `mountViewers({ nav, download, toast, activate, confirmDiscard, getActivePage })` (`src/tools-ui.js:126`)
  - `mountArchives({ nav, download, toast, preview, confirmDiscard, activate, viewers })` (`:134`)
  - `mountVehicleWorkspace({ nav, viewers, onVehicleBuild })` (`:148`)
  - `mountFileManager({ nav, activate, toast, openFile })` (`:151`) — `openFile` routes `.rpf/.zip/.oiv` → `archives.openFile`, `.ydd/.ydr/.yft` → `viewers.openModels` (activating `vehicles` for `.yft`, else `modelviewer`), everything else → editor `preview(files)`.
  - Converter UI (queue, mode buttons, outputs) lives in `tools-ui.js` (`:92-109`, `:548-779`) and calls `converter.js`.
- `tools-ui.js#activate(next)` decides where `viewers.modelRoot` is attached: `compressor.host`, `vehicles.host`, `archives.previewHost` (only when `archives.previewVisible()`), or `modelHome` (`src/tools-ui.js:272-283`). It toggles `vehicleControls.hidden = !vehicleMode`, calls `viewers.setAttachmentMode(vehicleMode)`, and retitles the sidebar to "Kendaraan" vs "Model viewer".
- `src/app.js` wires `onVehicleBuild: (mode) => nativeBuild?.open(mode)` (`src/app.js:2448`) and `nativeBuild = mountNativeBuild({ getVehicleSource: tools.getVehicleSource, ... })` (`:2704`). `mountLivery(...)` (`:2549`) is mounted into the Texture & Model editor toolbar, targeting the active 2D texture, not the vehicle viewer.
- `src/app.js:2715` calls `mountAssetWorkshopUi()` after all workspaces exist (DOM-only rearrangement).
- `src/native-build-ui.js:81-90` hosts `mountDebadge`; `open('debadge')` attaches `debadge.root` into the vehicles host and calls `debadge.show(getVehicleSource?.())`.
- Resource decoding/encoding goes through `decodeResource(kind, buffer, options)` in `src/resource-client.js` (Web Worker `resource-worker.js`, **transfers** `buffer` to the worker; 45 s timeout, 180 s for `optimize-ytd`) with jobs in `src/resource-jobs.js`: `debadge-read`, `debadge-write`, `mask`, `texture-index`, `texture-set`, `textures`, `ytd`, `optimize-ytd`, etc.

---

### 5.2 High-level flows

#### 5.2.1 Model viewer (+ Texture viewer) — `src/viewers-ui.js`

**Mount.** `mountViewers` appends one nav button (`data-page="modelviewer"`) and builds two hidden `<section>`s after `nav`:

- `textureRoot` (`.asset-viewer.texture-viewer`): YTD/DDS/PNG/JPG/WebP gallery + zoomable canvas preview, export selected or all as ZIP.
- `modelRoot` (`.asset-viewer.model-viewer`): 3D model viewer with sidebar (files, extras, options, parts, material binding, auto texture repair, dependencies, loaded textures) and a viewport.

Returns `{ textureRoot, modelRoot, vehicleControls: workshop.root, getVehicleSource(), openTextures, setAttachmentMode, openModels, unsavedItems }`.

**Open textures.** `tvOpen` → `tvInput` (`multiple`, accept `.ytd,.dds,.png,.jpg,.jpeg,.webp`) → `openTextures(files)` → `activate('textureviewer')` → `operation('texture', …)` → `readTextures(files)`:

- Per file: YTD ≤ `MAX_YTD_INPUT_BYTES` (256 MB), other formats ≤ 64 MB (else `'Textures: YTD up to 256 MB; DDS / images up to 64 MB.'`).
- Decodes via `imageData(f, { maxDecodedBytes: MAX_DECODED_TEXTURE_BYTES - size })` from `src/converter.js` (DDS → `readDds`, YTD → worker `textures`, raster images → `createImageBitmap` + canvas). Cumulative decoded RGBA bytes ≤ `MAX_DECODED_TEXTURE_BYTES` (1 GB).
- Each texture gets `dictionary: f.name`. Empty result → `'No textures found.'`; then `gallery()` + `chooseTexture(0)`.
- `gallery()` filters by name+dictionary, builds 256-px thumbnails lazily (`t.thumbnail` cache) from `textureCanvas(t)` (ImageData from `t.out`), list/grid layout class, `--thumb-size`.
- `chooseTexture(i)` writes `ImageData` into `#tvCanvas`, sets info line (`name · w × h · format · mipLevels mip level(s) · dictionary`), `scaledTexture()` computes fit/zoom ratio (zoom 0.05–8, ×1.25 / ×0.8 buttons) and updates `#tvZoom`; `ResizeObserver` on `#tvPreview` re-fits.
- Export: `textureBytes(t, format)` → `writeDds(t)` or canvas→PNG blob. `tvExport` saves one file (`exportName` sanitises, `safePath`, fallback `texture_N`). `tvExportAll` builds ZIP entries `0001_<name>.<ext>`; aborts at `total > MAX_EXPORT - 65536` (`'Export exceeds 128 MB.'`), downloads `ditasha-textures.zip`.

**Open models.** `mvOpen` / `#open` capture-handler / drag-drop → `openModels(files, options)`:

1. If `workshop.unsavedItems()` or `sceneStudio.unsavedItems()` non-empty → `confirmDiscard('file', items)` must return `'discard'`.
2. `activate(options.page === 'compressor' ? 'compressor' : options.page === 'archives' ? 'archives' : getActivePage() === 'vehicles' ? 'vehicles' : 'modelviewer')`.
3. `operation('model', …)`:
   - Candidates = files matching `/\.(ydd|ydr|yft)$/i`; sorted so names matching `/_hi|csign|livery/i` go last (first non-matching file becomes the main model, e.g. `_hi.yft` becomes an extra when paired with the base YFT).
   - `parseModels(candidates)`: total ≤ 256 MB, ≤ 64 files, each ≤ 64 MB and matching extension; decodes with `decodeResource(ext, arrayBuffer)`; embedded textures get `dictionary = "<file> · embedded <n>"`; combined vertices across all LODs ≤ 2,000,000 (`'Gabungan model melebihi 2 juta vertex.'`).
   - Textures: `loadVehicleTextures(files.filter(textureExtensions), modelTextureReferences(all drawables), { decode, image })` (`src/vehicle-textures.js`). Outside `archives`/`compressor` pages any texture failure is fatal; in those pages it is downgraded to a warning (`'Model loaded without external textures: …'`).
   - Extras = `parsed.slice(1)` flattened into one entry per drawable `{ id, name: "<file> · <drawable>", data, visible: !!options.ped }`; `extraBudget` enforces ≤ 64 extra drawables and ≤ 2M combined vertices.
   - Resets `pedAttachments`, `pedMaterials`, `hiddenMeshes`, `materialOverrides`; sets `drawables`, `extraDrawables`, `modelTextures`, `modelName`, `modelSource = parsed[0].file`, `setProject(...)`, `modelRevision++`; `drawable = defaultDrawableSelection(drawables)` (`src/drawable-selection.js`: `-1` = "all drawables" only for ped component dictionaries with unique slots incl. `head`), `lod = 0`; `renderModel()`.

**Render.** `renderModel()` (full details in §5.4):

- `disposeModel()` → `sceneStudio.detach()`, `pedMaterials.clear(false)`, dispose geometry/materials of `group`, replace `group` with a new `THREE.Group()`, dispose `maps`, clear `mapCache`, remove `grid`/`bounds` helpers.
- `drawableView(drawables, drawable)` returns the drawable or a synthetic merged "Semua drawable" view with union LODs and flattened `embeddedTextures`/`warnings` (`src/drawable-selection.js:18-45`).
- `level = d.lods[lod]`; `activeExtras = extraDrawables.filter(e => e.visible)`; `embedded = embeddedTextures` of `d` + active extras.
- Sources: base (`key: 'base:' + index`, LOD resolved by name via `drawableLevel`) + active extras (`key: 'extra:' + id`, `e.data.lods[0]`, with `transform` applied to mesh position/rotation(deg→rad)/uniform scale).
- Per geometry: build `BufferGeometry` (position, `uv` = `g.uvs.slice()`, `uv1` = `g.uvs2.slice()`, index, normal or `computeVertexNormals()`); resolve diffuse, livery, normal/specular; pick material and create mesh; push `{ mesh, key, geometry: g }` to `renderedMeshes`; group meshes into `parts` map; add `THREE.Points` vertex overlay child; set `mesh.userData.bindingKey`, `userData.textureBinding` description; `workshop.rememberOriginal(mesh)`.
- Post-loop: `GridHelper(size*3, 24)` at `box.min.y`, `Box3Helper`, "Visible parts" UI (per-part checkbox + nested per-mesh checkboxes inside `<details class="mesh-parts">`), "Loaded textures" list (external textures removable via `×`, which also deletes matching `materialOverrides` and unchecks `mvTextureAuto`), dependency report (`textureDependency` classifies `runtime` / `shared` / asset), empty-livery-alpha warnings, memory line (`X / 1024 MB decoded · YTD max 256 MB`), `renderExtras()`, `renderBindings()`, title/status line (triangles, vertices, parts, LOD name, external textures, livery meshes, normal/specular mesh counts, empty alpha layers, missing textures, decoder warnings, WebGL note), `modelOptions()`, `pedMaterials.setMeshes(...)`, `workshop.refresh()`, `sceneStudio.refresh([modelName, modelSource?.size].join('|'))` (fits camera if signature changed), `scheduleTextureSearch()`.

**Material & livery overrides.** `materialOverrides` keyed by mesh key (`base:<di>:<lodName>:<gi>` / `extra:<id>:<lodName>:<gi>`), value `{ channel (0|1), alpha ('auto'|'opaque'|'blend'), flipU, flipV, name?, dictionary? }`. `bindTexture()` deletes the override when it equals defaults, else stores it and re-renders. In `renderModel()`, an override with `name` bypasses automatic resolve and looks up exact `name+dictionary` in `[...modelTextures, ...embedded]`. UV channel 1 only used if `g.uvs2`; flipping mutates the (already cloned) `uv`/`uv1` attribute in place. `mvMaterialUv` disabled when the selected mesh has no `uvs2`.

**Auto texture repair flow.**

- `textureLibrary` is built by "Pilih folder tekstur" (`webkitdirectory` input) or "Tambah shared YTD" (append), through `selectTextureLibrary(files, append)` → `mergeTextureSearchFiles` (dedupe by `webkitRelativePath || name`) → `indexTextureFiles(candidates, { decode, signal, progress })` (`src/texture-search.js`; keeps YTD/DDS/PNG/JPG/WebP plus parent metadata files `vehicles.meta`, `gtxd.meta`, `gtxd.xml`, `vehicles.meta.xml`, `gtxd.ymt.xml` per `src/texture-parents.js`). Limits: ≤ 1,000 candidates and ≤ 2 GB total, ≤ 100,000 textures indexed, ≤ 4,096 parent relations, XML ≤ 2 MB and no DOCTYPE/ENTITY, abortable via `AbortController` (`mvTextureCancel`). Result: `{ entries, errors, files, parents }`; `libraryRevision++`; status `"<files> sumber · <entries> tekstur terindeks · <parents> relasi parent · tersedia untuk model berikutnya."`; then `repairTextures()`.
- `renderModel()` records `missingRequests` (`{name, source}`) for unsourced diffuse, livery (via `liveryReference`) and normal/specular maps. `scheduleTextureSearch()` only runs when a library exists, `mvTextureAuto` is checked and `missingRequests` is non-empty; dedupes by `JSON.stringify([modelRevision, libraryRevision, missingRequests])` stored in `textureSearchAttempt`; defers with `setTimeout(0)` and re-validates before calling `operation('model', repairTextures)`.
- `repairTextures()`: `planTextureSearch(missingRequests, entries, parents)` chooses a unique match preferring same dictionary family → parent chain → shared dictionary (`vehshare` for `vehicle_generic_/vehiclelights/plate\d` names) → any; ambiguous/absent are reported, never guessed. `loadSearchTextures(plan.selected, { decode, image, signal, usedBytes, progress })` decodes grouped by file (`texture-set` for YTD with `names`+`maxDecodedBytes`, `image()` otherwise) within the 1 GB budget; results merged via `mergeVehicleTextures`; attempt keys recorded before and after re-render so unresolved/ambiguous names do not loop. Report lists installed (`name ← searchPath`), ambiguous candidates, absent, and skipped files with reasons.

**Other model-viewer actions.**

- `+ Textures` (`mvTextureInput`) and drop of non-model files: `loadVehicleTextures(files, modelTextureReferences([...drawables, ...extraDrawables]), { existing: modelTextures })` → `selectVehicleTextures` (stamps `manualPriority` = max existing + 1, so manual picks beat search results) → budget check → re-render.
- `Tambah extra / livery YFT` (`mvAddModels` → `mvExtraInput`): requires a main model loaded; parses files, appends as invisible extras, `extraBudget` check, re-render. Extras are toggled/removed/repositioned (x,y,z, rx,ry,rz, scale; finite, `|v| ≤ 10000`, scale 0.01–100) in `renderExtras()`.
- Parts: "Show all"/"Hide all" dispatch `change` on all checkboxes; per-mesh toggles update `hiddenMeshes`, `workshop.changed()`, render. Part-level checkbox toggles all meshes of that part, and syncs its mesh rows.
- Drawable / LOD selects (`mvDrawable` gains `Semua drawable` (`-1`) only for `.ydd` with >1 drawables; LOD select lists `drawableView(...).lods`).
- Grid / bounds / points / wireframe toggles (wireframe iterates `group.children` and `pedAttachments.setWireframe`).
- `mvFit`/`mvFront`/`mvSide`/`mvTop` → `fitModel('orbit'|'front'|'side'|'top')`: `Box3` union of `group`, `pedAttachments.group`, `workshop.light`; `distance = maxDim * 2.3`; offsets per axis; `camera.near = max(0.001, distance/1000)`, `far = distance*1000`; renders once.
- `mvSnapshot`: `sceneStudio.cleanCapture(() => renderer.domElement.toBlob(...))` → download `ditasha-model-viewer.png`.
- Drag & drop (`document` drop, capture phase): only when texture/model root is visible; texture viewer → `openTextures`; any model file → `openModels`; otherwise treat as textures.
- `#open` click capture-handler intercepts the global Open button when a viewer is visible: opens `tvInput` if texture viewer visible, else `mvInput`.

**Sub-mounts inside the model viewer.**

- `mountPedAttachments({ download, scene, container: sidebar, prefix: 'mvPed', toast, hasBase, onChange })` (`src/ped-attachments.js`) — adds ped attachment controls; `onChange(fit)` re-fits or renders.
- `mountMaterialPreview({ container: sidebar, prefix: 'mvPed', onChange })` (`src/material-preview.js`) — material preview controls; `pedMaterials.setMeshes(group.children.filter(m => m.isMesh))`, `pedMaterials.clear(false)` on dispose.
- `mountVehicleWorkshop(...)` — see §5.2.3 / file ref.
- `mountSceneStudio({ container: sidebar, viewport, prefix: 'ssModel', scene, camera, getRenderer, getControls, getObjects: renderedMeshes→{key,object,label}, onTransform: workshop.capture, onSelect: workshop.select, onVisibility, getVehicle: workshop.projectState, loadVehicle: workshop.applyProject, markVehicleSaved: workshop.markSaved, hasExternalEdits: workshop.unsavedItems().length > 0, managedTransforms: true })` (`src/scene-studio.js`): gizmo transforms, project save/open that embeds the vehicle workshop project (`vehicle` field), `cleanCapture`, `detach`. Because `managedTransforms` is true the scene studio only re-applies its own saved transforms to `backdrop:*` keys, leaving mesh transforms to the vehicle workshop. `$('vwTransform').closest('details').hidden = true` (`viewers-ui.js:206`) hides the workshop's raw "Transform mesh" fieldset since the gizmo handles it.
- `mountPedFiles({ container: sidebar, openModels, download, toast, getObjects: () => [group, pedAttachments.group] })` (`src/ped-files-ui.js`).
- `mountPhotoshoot({ container: toolbar row, id: 'mvPhotoshoot', download, toast, getSource })` (`src/photoshoot.js`) — source only when `drawables.length && renderer`: `{ objects: [group, pedAttachments.group, workshop.light], camera, target: controls.target, name: modelName, warnings }`.
- `getVehicleSource()` returns `{ file: modelSource, textures: modelTextures }` only if the main source name matches `/\.yft$/i`; this is what the "Debadge native" button feeds to `debadge-ui.js`.

**Busy/operation discipline.** `operation(kind, task)` (`viewers-ui.js:242-262`): one concurrent op per kind (`textureBusy`/`modelBusy`), `setBusy(root, true)` disables every `button,input,select` inside the root, writes `'Loading / processing…'` to the status, yields 20 ms for paint, runs `task()`, maps thrown errors to status + `toast`, returns `true/false`. `setBusy(root, false)` restores specific controls (`tvExport*`, `mvDrawable`, `mvLod`, `mvSnapshot`, `mvMaterialUv`, `mvTextureCancel`).

---

#### 5.2.2 GTA V Explorer / Archive explorer — `src/archives.js`, `src/archive-ui.js`, `src/explorer.js`, `src/explorer-textures.js`

**Mount.** `mountArchives` appends the "GTA V Explorer" nav button, the `.archive-workspace` section (left sidebar, center table, right details drawer relocated inside a `<details class="archive-selection-details">` under `.archive-center`), a file inspector `<dialog>`, the code editor (`mountCodeEditor`), a "Code editor" nav button, and an `.explorer-preview` panel holding an embedded host for `viewers.modelRoot`.

**Open.** Sources:

- `archiveOpen` / `#open` capture (when root visible) → `archiveInput` accept `.rpf,.oiv,.zip` → `run(() => load(file))`.
- `archiveOpenFolder` → `webkitdirectory` input → `load(filesArray)` → `folderArchive(files)` (kind `Folder`).
- `archiveNew` → empty synthetic RPF7 state (`untitled.rpf`, entries `[]`, `revision = 1`), forces `archiveEdit` checked; status "New OPEN RPF7. Add files, then save your archive."
- Drag-drop on `document` (capture, only when root visible): exactly one file → `load(file)`, else toast.

`load(file, nested=false)`:

- If not nested and `items()` non-empty → `confirmDiscard('archive', items())` must be `'discard'`. `items()` includes unsaved code-editor buffers, current archive if `revision !== saved`, and each stacked archive with `revision !== saved`.
- `openArchive(blob, name)` detects RPF7 (`0x52504637`), ZIP/OIV (`0x04034b50` or EOCD `0x06054b50`), else `'Supported archives: GTA V RPF7, OIV and ZIP.'`
- `closePreview()`; nested → push `{state, revision, saved, folder}` onto `stack`; new `state = { archive, replacements: Map, removed: Set }`; clears selection/folder/search; `revision = saved = 0`; `render()`; `packageInfo()`.
- For nested archives, the bytes come from `selection.file` (folder entries) or `extract(selection)`; status tells the user to "Export edits separately, then replace the RPF in its parent." `archiveBack` restores the parent after `confirmDiscard` when dirty.

**Browse.** `render()` derives `files = archive.entries.filter(e => !e.directory && !removed.has(e.name))`, rebuilds folder chips from all path prefixes (plus `All files` for `''`), filters by `folder` prefix + search substring, sorts with `sortEntries(entries, archiveSort, archiveDescending)`, and builds table rows (path button, type = `Encrypted` or upper-case extension, size = replacement length or `e.size`). Single click selects and auto-clicks `archiveModelViewer` for non-encrypted `.yft/.ydd/.ydr`; double click dispatches by extension (`.rpf` → nested, model → model viewer, texture → `archivePreview` (editor), code-able → code editor, else inspector). `render()` also updates every button's enabled state, `setProject('archives', archive.name)`, and populates the preview texture dropdown (`Auto · YTD terdekat` + all non-encrypted `.ytd` entries).

**Preview paths.**

- `archiveModelViewer` → `run`: `viewerFiles()` = selected + `companionTextures(selected.name, list(), explicit)`; each file ≤ 64 MB; builds `File`s; `previewPanel.hidden = false`, `root.classList.add('has-preview')`, `await viewers.openModels(files, { page: 'archives' })`. `tools-ui.js#activate('archives')` then sees `archives.previewVisible()` and moves `viewers.modelRoot` into `archives.previewHost` with class `explorer-embedded`. `closePreview()` moves `modelRoot` back to `document.body`, hides it, removes `explorer-embedded`, hides panel. `archivePreviewReload` re-runs `archiveModelViewer`. `archivePreviewTextures` change is picked up on the next viewer open/reload.
- `archiveTextureViewer` → `viewerFiles()` → `lock(false)` → `preview(files)` (editor `loadFiles`) → `activate('editor')`.
- `archivePreview` ("Open in editor") → extracts selected (+ paired same-basename `.ytd` for model files), each ≤ 64 MB, `File` objects named by basename, `await preview(files)`, `lock(false)`, `activate('editor')`, toast "Asset opened in Texture & Model. Export edits there, then use Replace file in Archive." Enabled for `.ytd|ydd|ydr|yft|dds|png|jpg|jpeg|webp|glb`.
- `archiveCodeEditor` → `code.open({ name, data, editable: kind !== 'Folder' && archiveEdit.checked, onApply })`; size limit `MAX_CODE_BYTES` (2 MB from `src/code-text.js`); `onApply` rejects if archive state changed or path removed, enforces edited-total ≤ `MAX_EXPORT`, stores in `state.replacements`, `revision++`, `render()`, `packageInfo()`, status "Code applied. Save archive copy to persist changes." Enabled for `.lua|js|ts|json|xml|meta|txt|cfg|ini|csv|html|css|md`.
- `archiveInspect` → loads up to 1 MB (folder: `selection.file.slice(0, 1MB)`; archive entries: rejects > 64 MB, else `extract(selection).subarray(0, 1048576)`), default mode `text` for `.xml|meta|txt|json|lua|cfg|ini|csv` else `hex`; modal dialog with Text (strict UTF-8, first 262,144 bytes, error message if not UTF-8) / Hex (`hexPage` 4,096-byte pages, prev/next by 4,096); info line "preview bytes".

**Inspect / edit / extract / export actions.**

- `archiveExtract`: `extract(selection)` (replacement if present, else `archive.extract`) → download basename.
- `archiveReplace` (enabled only for non-encrypted, non-Folder, `archiveEdit` checked): input file ≤ 64 MB, **same extension required**, edited-total ≤ `MAX_EXPORT`; stores `state.replacements.set(name, Uint8Array)`, `revision++`, `packageInfo()`. (Does not reject empty files or re-render explicitly — `run` finally `lock(false)` calls `render()`.)
- `archiveRemove`: adds to `removed`, removes replacement, clears selection, `revision++`.
- `archiveAdd` (not Folder, edit checked): files are added under the current `folder` prefix with `safePath(folder + file.name)`; entry cap 65,534 total entries, edited-total ≤ `MAX_EXPORT`, duplicate path (case-insensitive) → "use Replace file.", each ≤ 64 MB; pushes `{name, size, encrypted:false}` entries and replacements.
- `gather()`: requires declared total ≤ `MAX_EXPORT - 1MB` ("Export limit: 128 MB. Extract individual files instead."), yields to the event loop per file while reading.
- `archiveExport`: RPF7 → `writeRpf(entries)`; otherwise `zipFiles(entries)`. Output name `<base>-edited.rpf|.oiv|.zip`; `saved = revision` only on successful download. Disabled for Folder and for non-RPF7 with zero files.
- `archiveExtractAll`: `zipFiles(gather())` → `<base>-extracted.zip`.
- `archiveCopyName` / `archiveCopyPath`: `navigator.clipboard.writeText`.
- OIV package panel (`packageInfo`): only for kind `OIV`; locates `assembly.xml` (case-insensitive), > 1 MB → "Manifest is too large to display (limit: 1 MB).", parses XML with `DOMParser`, rejects `parsererror` or root tag ≠ `package`, shows `metadata > name`, `author > displayName`, `target`, `version`, and `content` outerHTML. Missing manifest in OIV → status "OIV has no assembly.xml; package cannot be installed by OpenIV." (Note: status is written before `render()` in `load`, so `render()`'s later status overwrite may mask it until another action.)

**Locking.** `lock(on)` disables every `button,input,select` inside root except elements inside `.asset-viewer` (so embedded model viewer stays usable), plus all nav buttons; on unlock calls `render()`. `run(task)` skips when busy, locks, runs, catches errors into `#archiveStatus` + `toast`, unlocks in `finally`.

**Return value.** `{ root, unsavedItems: items, previewHost, previewVisible: () => !previewPanel.hidden, openFile: (file) => { activate('archives'); return run(() => load(file)); }, openCode: () => code.openStandalone().catch(...) }`.

---

#### 5.2.3 Vehicle workshop — `src/vehicle-workshop.js`, `src/vehicle-ui.js`, `src/vehicle-debadge.js`, `src/vehicle-livery.js`, `src/vehicle-resource.js`, `src/vehicle-surface.js`, `src/vehicle-textures.js`, `src/debadge-ui.js`, `src/livery.js`

There are three cooperating layers:

**A. Vehicle page shell (`src/vehicle-ui.js`).** Nav button `data-page="vehicles"` after `archives`; root `<section class="vehicle-workspace">` with header buttons:

- `vehicleOpen` → `document.getElementById('mvInput').click()` (reuses the model viewer's file input; the page then routes through `openModels` with active page `vehicles` → stays on the vehicle page).
- `vehicleDebadge` → `onVehicleBuild('debadge')` → `nativeBuild.open('debadge')` → attaches `debadge.root` into `vehicles.host` (`tools.attachNative(element, 'debadge')`), `activate('vehicles')`, `debadge.show(viewers.getVehicleSource())` — i.e. the in-browser **Visual debadge** workspace (`debadge-ui.js`), auto-loaded with the currently open `.yft` and its loaded textures.
- `vehicleStrobo` → `onVehicleBuild('strobo')` and `vehicleParts` → `onVehicleBuild('parts')` → Blender-engine workflows in `native-build-ui.js` (outside this file set): `strobo` transfers rigid donor meshes bound to `siren1–20` from a donor YFT plus `carcols.meta`/`cvarvariations.meta`/`vehicles.meta`, siren ID (1–254), donor ID (0=auto), X/Y/Z offsets and scale; `parts` previews/injects rigid donor parts into a target bone. Those are **not** implemented in the files below.
- `viewers.vehicleControls.open = true` (opens the `<details id="vehicleWorkshop">`).
- Returns `{ root, host: root.querySelector('.vehicle-viewer-host') }`. `tools-ui.js` appends `nativeHost` to `vehicles.root` and moves `viewers.modelRoot` into `vehicles.host` while the page is active.

**B. In-viewer Vehicle workshop panel (`src/vehicle-workshop.js`).** A `<details id="vehicleWorkshop">` inserted after `#mvParts` in the model viewer sidebar (hidden by default; `tools-ui.js` shows it only on the `vehicles` page; `asset-workshop-ui.js` moves it after the "Preview & LOD" fold). It operates on whatever `renderModel()` rendered (`getMeshes()` = `renderedMeshes`).

- **Mesh selection:** dropdown of rendered meshes; "Pilih mesh di 3D" toggles raycast picking on `viewport` `pointerdown` (left button) against visible meshes; hit mesh's `userData.bindingKey` selected; syncs via `onSelect(key)` → `renderBindings()`.
- **Hide / restore part:** `setHidden(key, hidden)` in `viewers-ui.js` updates `hiddenMeshes`, checks the matching part toggle, renders. "Hapus / sembunyikan part" and "Pulihkan part".
- **Badge candidates:** filters meshes whose **name** matches `/badge|emblem|decal|logo|script/i`; selects the first; status text says "berdasarkan nama material" although the regex tests `mesh.name` (which includes material/diffuse text).
- **Transform mesh:** numeric X/Y/Z, Rot X/Y/Z, Scale fields (the `<details>` is hidden in the model viewer by `viewers-ui.js:206`; scene-studio's gizmo calls `workshop.capture(key, mesh)` instead). Validation: all 7 values finite, `|v| < 10000`, `0.001 ≤ scale ≤ 100`. "Reset transform mesh" restores `mesh.userData.workshopOriginal`.
- **Lightbar preview:** `addLight()` requires meshes; clears previous, computes bbox of `getRoot()`, builds a `THREE.Group` named `DITASHA preview lightbar` with two emissive boxes (left color `#dd1535`, right `#206cff`, default) size `w=max(.1, size.x*.65)`, `h=max(.03, size.y*.035)`, `d=max(.05, size.z*.07)`, plus dark base bar, placed at `(center.x, box.max.y + h, center.z)`. Its transform is editable (`vwl_*` fields); colors update materials and mark dirty. `light` is added to the viewer scene, included in `fitModel`, GLB export, photoshoot, and project JSON.
- **Export native:** `vwNative` → `operation('model', …)`: `hidden = getHiddenGeometry()` returns `sourceGeometry` list of hidden base geometries; in `viewers-ui.js:159-174` it throws if a geometry is shared between hidden and visible parts/LODs ("Geometri digunakan bersama pada part/LOD lain…"). Calls `decodeResource('mask', await source.file.arrayBuffer(), { selected: hidden, extension })` → `maskResourceGeometry` (`src/vehicle-resource.js`), saves `<name>-masked.<ext>`. Panel text: only main mesh triangles of the selected LOD are collapsed; bones, collision and rig are untouched; not written as YFT parts/sirens.
- **Export GLB:** clones `getRoot()`, attachments group and light group into a new `Group`, removes `Points`/`Line` objects, `GLTFExporter().parseAsync(copy, { binary: true, onlyVisible: true, maxTextureSize: 2048 })`, rejects > `MAX_EXPORT` ("GLB melebihi 128 MB."), saves `ditasha-vehicle-scene.glb` ("bukan resource GTA").
- **Project save/open (`.json`, ≤ 1 MB):** `projectState()` = `{ format: 'ditasha-vehicle', version: 1, source: { name, size }, transforms: [[key, t]...] (only keys still present), hidden: [keys of invisible meshes], light: { transform, left, right } | null }`. `applyProject(p, validateOnly)` validates format/version, `source.name` and `source.size` match the currently loaded main model, `transforms` array ≤ 4,096 with valid keys & transforms, `hidden` keys known, light transform/colors (`/^#[a-f0-9]{6}$/i`); restores originals, applies visibility via `setHidden`, applies transforms, clears and re-adds light. `markSaved()` resets `dirty` and records sorted hidden keys; `unsavedItems()` reports when `dirty` or hidden set differs from `savedHidden`.
- `refresh()` resets transforms/light/dirty/savedHidden when source signature (`name:lastModified:size`) changes.

**C. Visual debadge workspace (`src/debadge-ui.js` + `src/vehicle-debadge.js`).**

- Standalone `<section id="debadgeWorkspace" class="debadge-workspace">` (appended to `document.body` by `native-build-ui.js`), with its own Three.js scene/renderer, sidebar, stage, inspector.
- **Open:** `dbOpen`/`dbChoose`/`dbTextures` → inputs `.yft,.ytd`; drag-drop on root → `openFiles(files, seedTextures)`.
  - `yfts = files.filter(/\.yft$/)`, `ytds = files.filter(/\.ytd$/)`; require at least one of either.
  - ≤ 2 YFTs, each ≤ 64 MB, must be one vehicle family (`base.yft` + optional `base_hi.yft`, same family after stripping `_hi`, no duplicate names); ≤ 8 YTDs each ≤ 64 MB; decoded textures share `MAX_DECODED_TEXTURE_BYTES`.
  - If `dirty()` (selection exists and differs from `saved`), `confirmDiscard('file', …)` must return `'discard'`.
  - Each YFT: `original = input.slice(0)` kept, `decodeResource('debadge-read', input)` → `analyzeDebadge` (`src/vehicle-debadge.js`) returns drawables with `g.parts` (connected components per geometry), `g.sourceGeometry`, `g.indexOffset`. YTDs decoded via `decodeResource('textures', …, { maxDecodedBytes })`, stamped `dictionary = file.name`.
  - Opening YFTs resets active/drawable/lod, selection, saved, history/future, shown, search; `setProject('vehicles', models[0].file.name)`.
  - `show(source)` (called from `native-build-ui`): if `source.file !== lastWorkshopFile` → `openFiles([source.file], source.textures || [])`; always `menus()`, `selectionChanged()`, delayed `budget.resize()`.
- **Scene/render:** one `THREE.Mesh` per geometry of the current file/drawable/LOD with material array `[base, marked, hidden]` (clones carrying the same livery/surface shader setup; marked has emissive `0xcf294b`, intensity 0.9; hidden has `visible=false`). Per-triangle `mesh.userData.partsByTriangle` maps triangle → part. `selectionChanged()` rebuilds `geometry.groups()` by consecutive runs of triangle classification (0 = normal, 1 = selected/marked, or 2 = selected & "Preview removed" checked) and toggles wireframe on all 3 materials. Click picking: `pointerdown`/`pointerup` ≤ 5 px movement, left button, `Raycaster.intersectObjects(group.children)` picking the first hit whose object is visible and `material[face.materialIndex].visible`, then toggles `key(activeFileIndex, part)`.
- **Selection state:** `selection: Set<"<fileIndex>:<partId>">`, `history`/`future` arrays capped at 50 for undo/redo, `Clear`, search box filtering `label + location`, part list paginated 100 at a time (`dbMore`), `◎` focus button switches file/drawable/LOD and frames the part's bbox. `dirty()` true when selection non-empty and `selectedKey()` differs from `saved`.
- **Export:** `exportFiles()` snapshots `revision = selectedKey()`; per file with selected IDs: `decodeResource('debadge-write', models[i].original.slice(0), { selected })` → `removeVehicleParts` returns `{ bytes, removedTriangles, removedParts }`. One file → direct download with the original filename; multiple → ZIP `ditasha-debadged-vehicle.zip` with entries `stream/<name>` plus `README.txt`. `saved = revision` only if the saved selection still matches. Warnings: `_hi.yft` loaded → reminder to load base YFT for other LODs; base YFT without `_hi.yft` → "Matching _hi.yft is not loaded. Export will only change the loaded file."; missing textures and decoder warnings listed.
- Returns `{ root, openFiles, unsavedItems, show }`.

**D. Livery studio (`src/livery.js`).** Independent of the vehicle viewer: `mountLivery({ toolbar, getTarget, applyLayer, download, toast })` adds an "Livery studio" button to the Texture & Model editor toolbar and a modal `<dialog>`. It composites up to six square "slots" (`Left, Right, Front, Back, Top, Window`) — each with UV rectangle `(x,y,w,h)` in atlas space, transform (`px,py,scale,rotation,opacity`), pattern (`stripe|checker|chevron|text`), text, colors, or an imported PNG — into an RGBA atlas layer and calls `applyLayer(canvas, 'Livery studio', binding)` (in `app.js`: `applyArtwork`) on the editor's active 2D texture. Also exports slot PNGs + `slot-mapping.json` as ZIP, and saves/opens `{ format: 'ditasha-livery', version: 1, slots: [...] }` JSON with embedded PNG data URLs. Not used by `viewers-ui.js`; the YFT UV2 livery **preview** is a separate mechanism in `src/vehicle-livery.js` (see below).

**E. Native / Blender debadge & strobo donor (context).** The "Debadge native · seluruh LOD", "Transfer strobo donor → YFT" and "Inject rigid donor parts → YFT" options exist in `src/native-build-ui.js` (`#nbMode` options and `#nbDebadge`, `#nbStrobo`, `#nbParts` panels). They run the external Blender engine and are assigned elsewhere; the vehicle page only opens those panels via `onVehicleBuild`. Note the naming overlap: the vehicle-page button **"Debadge native"** opens the in-browser **Visual debadge** (`debadge-ui.js`), whereas `nbMode = debadge` in native-build-ui is the engine-driven whole-LOD variant.

---

#### 5.2.4 File Manager — `src/file-manager-ui.js`, `src/file-preview.js`

**Bridge.** All disk access goes through `window.ditashaFiles` (Electron preload/main; `api()` helper). Methods observed in use: `choose(refresh | {networkPath})`, `list(query)`, `read(id)`, `reveal(id | 'output')`, `plan(query)`, `sort(planId)`, `cancel()`, `networkSettings(obj?)`, `filesApp({action: 'status'|'open'|'download'})`, `subscribe(cb)`. If `api()` is missing, `choose()` throws `'File Manager tersedia di aplikasi desktop DITASHA Editor.'` and `fmNativeState` shows "Tersedia pada aplikasi desktop Windows."

**Layout.** `.file-manager.fm-modern.fm-explorer` built from an HTML template, then re-arranged programmatically (inspector split into preview column + `.fm-inspector-meta`, filters moved into the command bar, "more" menu holding Open in Files / Get Files / SMB / note / Show output, model-only toggle, preview settings, a `filterPanel` with gender + clothing slot buttons, SMB settings section, character preview tools).

**Sources / roots.** `fmChoose` → `choose()` → `api().choose()` returns `{ root: { name, path, count, bytes, skipped } }`; resets tabs/history/location/offset/plan, sets `#fmRoot`, `setProject('files', rootInfo.name)`, status `"<count> file · <size> · <skipped> entri dilewati (tautan/tidak terbaca)."`, then `list()`. `fmRefresh` → `choose(true)`. SMB panel (`fmSmb` → "Pengaturan SMB"): stores a UNC path via `api().networkSettings({ networkPath })` ("Tidak menyimpan username atau password."), "Buka di File Manager" calls `choose({ networkPath })`.

**Browsing.** `query()` = `{ folder, search, category, recursive, offset, orderBy, descending, modelOnly, gender, slot, previewPageSize }`. `list()` calls `api().list(query())` and renders `data.folders`, `data.files` (name + category icon, gender badge from path regex `mp_f_freemode|female|cewek` / `mp_m_freemode|male|cowok`, `· N YTD` badge if `file.textures`, relative path, category label, size, modified date), counts per category, pagination text, breadcrumb, folder name, prefix tree (`data.navigationFolders || data.folders`), tabs, empty message, and re-selects the previously picked file. Pagination step is `previewOptions.limit === 250 ? 250 : 100`; `fmPage` shows `offset+1–min(offset+step,total) / total entri · bytes`.

**Tabs, history, view.** Up to 10 folder tabs (`fmNewTab`), each stores `{ folder, search, category, recursive, offset, orderBy, descending, history, historyIndex }`; `saveTab`/`renderTabs`; back/forward/up/home navigate (`navigate` truncates forward history). `fmOrder` (name/type/size/modified), `fmDescending` toggle, `fmListView`/`fmGridView` (grid adds `loadThumbnails`), `fmToggleDetails` toggles `fm-hide-details` based on computed style.

**Filters.** `fmCategory` (images, clothing, hair, vehicles, models, textures, archives, other), `fmRecursive`, `fmSearch` (debounced 200 ms), `filterPanel` gender buttons (`''|male|female|unknown`) and 17 slot buttons (`JBIB, ACCS, LOWR, FEET, TEEF, TASK, BERD, HAND, DECL, HEAD, HAIR, UPPR, P_HEAD, P_EYES, P_EARS`, plus `SEMUA`), folder panel toggle (`Lihat folder`/`Sembunyikan folder`), `fmModelOnly` ("3D saja: Aktif/Nonaktif", default **on**, sent as `modelOnly` in query). Quick-access category buttons mirror `fmCategory`.

**Previews.**

- `select(file, row, restore)` (skipped if `busy && !restore`): `clearPreview()`; fills name/details/note; for model files (`.ydd/.ydr/.yft`) populates `#fmCompanion` "Tekstur terkait · N YTD" buttons from `file.textures` or `api().read(file.id).companion`; `show(texture)` sets `activeTextureVariant`, calls `modelController.setTextureVariant(texture.id)` if available, and renders the YTD texture in the separate `#fmYtdCanvas` preview via `ytdPreview.show({id, name}, api())`. Images (≤ 64 MB) render as `<img>` via object URL (`imageURL`, revoked on clear). `.ydd/.ydr/.yft/.ytd/.dds` go to `assetPreview.show(file, api(), { textureId: activeTextureVariant || file.textures?.[0]?.id || null })`; `modelController` is kept when the controller exposes `setTextureVariant`. Other files show a document icon.
- `fmOpen` ("Buka preview 3D" for models / "Buka di GTA V Explorer" for `.rpf|zip|oiv` / "Buka di Texture & Model" otherwise; disabled unless picked matches `/\.(png|jpe?g|webp|ytd|dds|ydd|ydr|yft|rpf|zip|oiv)$/i` and ≤ 64 MB): reads picked (+ companion if any) and calls `openFile(files)` from `tools-ui.js`. Double-click row = select + `fmOpen.click()`.
- `fmReveal` → `api().reveal(picked.id)`; `fmShowOutput` → `api().reveal('output')`.
- **3D preview engine (`file-preview.js`)**: `createFilePreview(container)` owns at most one preview; `show()` clears previous, uses a `generation` counter to drop stale async work, and dispatches on extension. `.ytd|.dds` → texture picker + canvas ≤ 512 px. Models → decode (`decodeResource`), load companion YTD (`textureId || data.companion.id`, errors swallowed), render `drawableView(drawables, defaultDrawableSelection(drawables)).lods[0]` with `createSafeGeometry`, `resolveModelTexture`/`resolveVehicleLivery`/`resolveSurfaceMaps`/`createModelMaterial`/`setSurfaceMaps`/`setVehicleLivery`, alpha via `previewMaterialAlpha(g, t, file.name, modelPreviewAlpha(g))`, OrbitControls + ResizeObserver, `draw()` only when `host.isConnected` and non-zero size. Returns (non-snapshot) `{ applyFace, supported, setTextureVariant, setCharacterModel }`; `snapshot: true` returns a PNG Blob of the first frame. `release()` disconnects observer, disposes controls/geometries/materials/maps/renderer and calls `renderer.forceContextLoss()`.
- **Character reference tools** (only visible when preview is expanded, `fmExpandPreview` toggles `fm-preview-expanded`): "Di badan" checkbox (`withCharacter`) + "Jadikan referensi badan" sets `characterReference = {id, name}` from a picked `.ydd/.ydr` that is **not** a clothing item (regex `(?:^|[\\/\\^])(?:jbib|accs|lowr|feet|teef|task|berd|hand|decl|uppr|hair|p_head|p_eyes|p_ears)_\d{3,4}` rejected with "Ini item pakaian, bukan karakter…"); `applyCharacter()` calls `modelController.setCharacterModel(characterReference | null)`; hint text shows status. `applyFace` from the controller is not called by the File Manager.
- **Grid thumbnails** (`loadThumbnails`): candidates = images + `.ydd/.ydr/.yft` ≤ 64 MB, sliced to `previewOptions.limit`; 3D files are rendered off-screen through a temporary `createFilePreview` host (`snapshot: true`, `highPerformance: previewOptions.gpu`, first companion texture), images resized to 180 px via `createImageBitmap`; blobs become object URLs in `thumbnails` (revoked in `clearThumbnails`); yields with `setTimeout(0)` every `previewOptions.batch` items; aborts when `view !== 'grid'` or generation changed; failures keep the plain icon.
- **Preview settings** (`localStorage['ditasha-file-preview-options']`): `limit` ∈ {50,100,250} (default 250) — note the list page size only distinguishes 250 vs 100 (`previewPageSize = limit === 250 ? 250 : 100`), while thumbnails/3D use `limit` itself; `batch` ∈ {8,12,16} (default 12); `gpu` boolean (default true). Changing any setting resets offset and reloads.

**Sorting ("Sorting aset") plan → copy.** `fmPlan` → `plan = await api().plan(query())` → displays `plan.count`, `plan.bytes`, `plan.counts`, `plan.entries` (`source → destination`, optional `note`; panel text says at most 100 sample files are shown) inside `#fmPlanPanel`. `fmCopy` → `api().sort(plan.id)` (host shows output-folder picker): falsy result → "Pemilihan output dibatalkan. Rencana tetap tersedia."; else shows `fmShowOutput`, hides plan, status `"<Dibatalkan|Selesai> · <copied> tersalin · <failed> gagal · <output>"`. Copy semantics per UI note: copies into a new output folder keeping original names, pairs clothing/vehicles grouped, result is not a ready-to-`ensure` resource. `api().subscribe(state => $('fmStatus').textContent = state.message)` streams host progress; `fmCancel` → `api().cancel()`.

---

#### 5.2.5 Converter (+ Clothing pack path in same UI) — `src/converter.js`, driven by `src/tools-ui.js`

**Modes** (`conversionModes`): `ytd` (Pictures → YTD, PNG/JPG/WebP/DDS → one Legacy YTD), `dds` (Pictures/YTD → DDS RGBA 32-bit, one mipmap), `png` (transparent PNG), `jpg` (JPEG q 0.92, transparency → white), `webp` (q 0.92), `glb` (YDD/YDR/YFT/OBJ/STL → static GLB).

**UI flow (`tools-ui.js`).** Conversion buttons built from `conversionModes`; selecting one clears `outputs`, updates hint (`conversionModes` description) and shows the YTD name field only for `ytd`. Queue is built by "File"/"Folder"/drag-drop (`add()`), filtered by `accepts(mode(), name)`; `Convert` disabled if queue empty or any item unsupported. On `toolRun`:

- `ytd`: validates `dictionaryName` against `/^[a-z0-9_-]{1,64}$/` ("Nama YTD: a–z, angka, _ atau -.") then `picturesToYtd(queue.map(e => e.file), name)` → one output.
- otherwise: sequentially `convertFile(queue[i].file, mode())`, accumulating output bytes, aborting if total > `MAX_EXPORT` ("Hasil batch melebihi 128 MB."); yields per file.
- Outputs listed in `#outputFiles` with per-file "Simpan" (download) and `saveAll` → `zipFiles(outputs)` → `ditasha-converted.zip`. On error outputs are cleared.

**Converter functions.**

- `accepts(mode, name)`: `glb` → `ydd,ydr,yft,obj,stl`; `ytd` → `png,jpg,jpeg,webp,dds`; others → `png,jpg,jpeg,webp,dds,ytd`.
- `imageData(file, options)` (also imported by `viewers-ui.js`): `.dds` → `[readDds(buffer, name)]`; `.ytd` → `decodeResource('textures', buffer, options)`; else `createImageBitmap(file)` (rejects > 16 megapixels: "Gambar maksimum 16 megapixel."), draws to canvas, returns `[{ name, w, h, out: ImageData.data }]`, closes bitmap.
- `convertFile(file, mode)`: size gate (YTD ≤ 256 MB else ≤ 64 MB), `accepts` gate. `glb`: OBJ → `OBJLoader().parse(text)`; STL → `STLLoader().parse(buffer)` in a `MeshStandardMaterial`; YDD/YDR/YFT → direct `readYdd/readYdr/readYft` on main thread, one `Group` per drawable containing each geometry from `d.geometries` (the High LOD; `d.geometries === d.lods[0].geometries`, `src/resource.js:756`) as `MeshStandardMaterial({ side: DoubleSide })`; requires 1–1,000,000 vertices ("Model harus memiliki 1–1.000.000 vertex."); `GLTFExporter().parseAsync(object, { binary: true })`; rejects > `MAX_EXPORT`; disposes all geometry/materials; returns `[{ name: base + '.glb', data }]`. Other modes: `textures = await imageData(file)`; output names are `base + '/' + sanitized(t.name)` when the source yields multiple textures or is a `.ytd`, otherwise `base`, plus `.mode`; `dds` → `writeDds(t)`, else `picture(t, mode)` (canvas → `toBlob('image/jpeg' for jpg else mode, 0.92)`, JPEG gets white background via `destination-over`; rejects unsupported blob type).
- `picturesToYtd(files, name)`: each file ≤ 64 MB and `accepts('ytd', …)`; total decoded bytes ≤ `MAX_EXPORT`; `createYtd(textures)` (`src/asset-tools.js`: Legacy TextureDictionary, uncompressed RGBA graphics page, one mipmap, names `^[a-z0-9_+-]{1,120}$`, ≤ 4,096 textures, sorted by hash, ≤ 128 MB) → `[{ name: name + '.ytd', data }]`.

---

### 5.3 Per-file reference

#### `src/viewers-ui.js` (~1,470 lines)

- **Purpose:** Texture viewer, Model viewer, the embedded model preview used by GTA V Explorer and Asset Compressor, plus hosting of vehicle workshop / scene studio / ped tools / photoshoot. Also the vehicle page's viewer (`vehicleControls`).
- **Exports:** `mountViewers({ nav, download, toast, activate, confirmDiscard, getActivePage })` → `{ textureRoot, modelRoot, vehicleControls, getVehicleSource, openTextures, setAttachmentMode, openModels, unsavedItems }`.
- **Internal functions:** `textureCanvas`, `initRenderer`, `setBusy`, `operation`, `scaledTexture`, `chooseTexture`, `gallery`, `readTextures`, `openTextures`, `textureBytes`, `exportName`, `disposeModel`, `fitModel`, `materialMap`, `modelOptions`, `renderModel`, `parseModels`, `extraBudget`, `renderExtras`, `renderBindings`, `sourcesTextures`, `bindTexture`, `openModels`, `scheduleTextureSearch`, `repairTextures`, `selectTextureLibrary`.
- **Dependencies:** `three` + `OrbitControls`; `drawable-selection.js`; `ped-files-ui.js`; `project-context.js`; `texture-parents.js`; `vehicle-surface.js` (`createModelMaterial`, `resolveSurfaceMaps`, `setSurfaceMaps`, `surfaceReferences`); `scene-studio.js`; `model-material.js` (`resolveModelTexture`, `modelAlphaMode`, `modelPreviewAlpha`, `textureDependency`); `vehicle-livery.js`; `texture-search.js`; `resource-client.js` (`decodeResource`); `vehicle-textures.js`; `texture-memory.js` (`MAX_DECODED_TEXTURE_BYTES`, `MAX_YTD_INPUT_BYTES`, `textureBudgetLabel`); `vehicle-workshop.js`; `performance.js` (`managePreview`); `photoshoot.js`; `material-preview.js`; `ped-attachments.js`; `converter.js` (`imageData`); `asset-tools.js` (`writeDds`, `zipFiles`, `safePath`, `MAX_EXPORT`).
- **Caveats:**
  - `fitModel` includes `workshop.light` in the bounding box even when no lightbar exists (empty group — harmless).
  - `renderModel` reads `d.lods[lod]` without guarding `lod` after a drawable change (changing drawable resets `lod = 0` in `mvDrawable.onchange`).
  - `mesh.userData.textureBinding` writes `'Missing diffuse: …'`, but the photoshoot `warnings` filter tests `startsWith('Missing:')` (`viewers-ui.js:1451`) so missing-texture entries never reach photoshoot warnings.
  - `setBusy(root, true)` disables everything in `modelRoot`, including the vehicle workshop, scene studio, ped tools, and the embedded preview's controls (archive `lock` deliberately exempts `.asset-viewer`).
  - `textureSearchAttempt` is recorded before and after re-render to prevent auto-search loops on unresolved names.
  - Embedded texture dictionaries are rewritten as `"<file> · embedded <n>"` at parse time.
  - Model candidate ordering puts `_hi|csign|livery` files last so `parsed[0]` is the base model; the rest become extras.
  - `openModels` returns the `operation()` boolean (`true/false`); texture errors become warnings only when `options.page` is `'archives'` or `'compressor'`.
  - `#open` and document `drop` listeners are installed in capture phase for every mount and only act when `textureRoot` or `modelRoot` is visible (`closest('[hidden]')`), so they self-disable on other workspaces.
  - `getVehicleSource()` only returns a source for `.yft` main files.

#### `src/vehicle-workshop.js` (453 lines)

- **Purpose:** "Vehicle workshop · offline" panel operating on the model viewer's meshes: mesh picking, hide/restore parts, transform capture, badge name search, preview lightbar, native masked export, GLB export, JSON project save/open, unsaved-state tracking.
- **Exports:** `mountVehicleWorkshop({ container, scene, viewport, camera, getMeshes, getRoot, getAttachments, getSource, onSelect, getHiddenGeometry, setHidden, render, download, toast, operation })` → `{ root, refresh, changed, projectState, applyProject, markSaved, select, capture, light, rememberOriginal, unsavedItems }`.
- **How it works:** See §5.2.3 B. `changed()` is a deliberate no-op (dirty is only set by its own handlers and `capture`).
- **Connections:** `viewers-ui.js` supplies `getMeshes: () => renderedMeshes`, `getHiddenGeometry` (throws on shared `sourceGeometry`), `setHidden`, `operation`, `render`; `scene-studio.js` uses `capture/select/projectState/applyProject/markSaved`; `vehicle-resource.js` via `decodeResource('mask', …)`.
- **Caveats:**
  - `valid(t)` requires `x,y,z,rx,ry,rz,scale` finite and `< 10000`, scale 0.001–100; optional `sx/sy/sz` also bounded 0.001–100. `apply()` uses `sx ?? scale` per axis.
  - `applyProject` requires `source.name` **and** `source.size` to match the loaded main file, and every transform/hidden key to exist in `getMeshes()` (so the same drawable/LOD/extras must be loaded).
  - Project file ≤ 1 MB; `transforms.length ≤ 4096`.
  - `refresh()` wipes transforms/light when the source signature changes (new file load).
  - `exportGlb` strips `Points`/`Line` (vertex-point overlays, grid, bounds) before export; `maxTextureSize: 2048`.
  - Panel copy explicitly says transforms and lightbar are exported only to GLB/project, **not** written as YFT parts/sirens; native export only deactivates triangles of the selected LOD's hidden main meshes and leaves bones/collision/rig intact.

#### `src/vehicle-ui.js` (18 lines)

- **Purpose:** Builds the "Vehicle workshop" nav entry and `.vehicle-workspace` shell; routes header buttons.
- **Exports:** `mountVehicleWorkspace({ nav, viewers, onVehicleBuild })` → `{ root, host }`.
- **How it works:** Inserts button after `[data-page="archives"]`; root appended after `nav`; `vehicleOpen` clicks `#mvInput`; the other three buttons call `onVehicleBuild('debadge'|'strobo'|'parts')`; sets `viewers.vehicleControls.open = true`; returns `.vehicle-viewer-host`.
- **Connections:** `onVehicleBuild` → `nativeBuild.open(mode)` (`app.js:2448`); `tools-ui.js` appends `nativeHost` and moves `modelRoot` into `host`.
- **Caveats:** Depends on `#mvInput` existing (it lives inside `viewers.modelRoot`). The button label "Debadge native" opens the in-browser visual debadge; the Blender "Debadge native · seluruh LOD" is a separate `native-build-ui` mode.

#### `src/vehicle-debadge.js` (173 lines)

- **Purpose:** Geometry-level connected-component analysis and direct YFT index-buffer editing for visual debadge.
- **Exports:**
  - `connectedParts(g)` — union-find over triangle vertices. Triangles are skipped when degenerate (two equal indices or zero cross-product area `< 1e-24`). Vertices are pre-welded by position rounded to `1e-5` (`Math.round(x * 1e5)`), so UV seams do not split a badge, but each call runs on one geometry `g`, so components never cross native geometry/material boundaries. Returns array of `{ id: '<sourceGeometry>:<firstTriangle>', sourceGeometry, indexOffset, triangles, min, max }`.
  - `analyzeDebadge(buffer)` — `readYft(buffer)` then attaches `g.parts` per geometry, caching results by shared `g.positions` (shared vertex buffers reused); aborts above 100,000 total parts (`'Too many disconnected parts (maximum 100,000).'`).
  - `removeVehicleParts(buffer, selected)` — validates `selected` (non-empty array ≤ 100,000 strings), re-runs `analyzeDebadge`, builds `known` part map and `geometries` map by `sourceGeometry`; unknown IDs → `'Selection does not belong to this original YFT.'`; blocks when any drawable has `geometryWarnings` ("Export is blocked to avoid leaving unreviewed geometry."). For each selected triangle records `writes.set(g.indexOffset + t * 6, g.indices[t * 3])`. Overlap validation: sorted `[indexOffset, indexOffset + indices.length*2]` ranges; ranges may only overlap when identical, else `'Overlapping index buffer ranges cannot be edited safely.'`; if a non-selected part shares any written slot → throws `'This part shares an index buffer with another geometry…'`. Blocks if all parts of any LOD are selected (`'Removing every visible part of <level> is blocked. Keep the vehicle body.'`) and if nothing remains. Applies patches to `new Resource(buffer, 162)` (`r.v.setUint16(at + 2, first)` and `(at + 4, first)` — collapses each selected triangle to `(a, a, a)`), re-compresses with `deflateRaw(r.bytes)` into `16 + compressed.length` bytes (original 16-byte header + compressed body), re-parses the result with `readYft(out.buffer)` as a self-check, returns `{ bytes, removedTriangles: writes.size, removedParts: wanted.size }`.
- **Connections:** worker jobs `debadge-read` / `debadge-write` in `src/resource-jobs.js`; `Resource`, `readYft` from `src/resource.js`; `pako.deflateRaw`.
- **Caveats:** Only Legacy YFT (RSC7 version 162). Selected triangles are _collapsed_, not removed (index count, vertex buffer, shaders preserved). Selection is all-or-nothing across shared index buffers. `analyzeDebadge` caches components by the positions array identity (shared LOD/index layouts). The output is re-parsed before being returned.

#### `src/vehicle-livery.js` (79 lines)

- **Purpose:** Recognises vehicle paint shaders with a second diffuse ("livery") sampler on UV2 and injects a livery overlay into Three.js materials.
- **Exports:**
  - `liveryReference(geometry)` — returns the sampler name bound to the livery sampler hash, or `null`.
  - `hasVisibleLiveryPixels(texture)` — true if any alpha byte in `texture.out` > 0.
  - `resolveVehicleLivery(geometry, external, embedded, source, parents = [])` — `resolveModelTexture(liveryReference(geometry), …)`.
  - `setVehicleLivery(material, map)` — wraps `material.onBeforeCompile`: adds `attribute vec2 ditashaLiveryUv; varying vec2 vDitashaLiveryUv;` in vertex (assigned after `#include <uv_vertex>`), `uniform sampler2D ditashaLiveryMap;` in fragment, and after `#include <map_fragment>` does `diffuseColor.rgb = mix(diffuseColor.rgb, ditashaLivery.rgb, ditashaLivery.a);`. `customProgramCacheKey` gets `'|ditasha-livery-uv1-v1'`. State stored in a module `WeakMap` (comment: "Keep GPU maps out of userData: Three serializes it when cloning a Photoshoot scene."); calling with the same map is a no-op, calling with `null` restores the original compile hooks and bumps `needsUpdate`.
  - `copyVehicleLivery(source, target)` — reapplies the stored map to another material (used for the debadge marked/hidden material clones).
- **Shader table (hashed with `hashName`, both bare name and `name + '.sps'`):** `vehicle_paint3`, `vehicle_paint3_enveff` → `DiffuseSampler2`; `vehicle_paint4`, `vehicle_paint4_enveff`, `vehicle_paint4_emissive`, `vehicle_paint5_enveff`, `vehicle_paint6`, `vehicle_paint6_enveff`, `vehicle_paint7`, `vehicle_paint7_enveff` → `DiffuseSampler2`; `vehicle_paint3_lvr` → `DiffuseSampler3`. Source comment: "Samplers/UVs: Sollumz/szio src/szio/gta5/Shaders.xml."
- **Connections:** `model-material.js#resolveModelTexture`, `asset-tools.js#hashName`; consumers: `viewers-ui.js` (sets `ditashaLiveryUv` attribute from `g.uvs2` and map with channel 1), `debadge-ui.js`, `file-preview.js` (relies on `createSafeGeometry` adding `ditashaLiveryUv` from `drawable.uvs2`).
- **Caveats:** Only these paint families are recognised; livery needs `g.uvs2` to be bound in viewers/debadge (`setVehicleLivery` is only called when `livery && g.uvs2`), and `hasVisibleLiveryPixels` empty layers are reported as `'Layer transparan: … semua alpha 0'`. `liveryReference` checks `geometry.shaderHash` then `geometry.shaderFileHash`.

#### `src/vehicle-resource.js` (43 lines)

- **Purpose:** "Mask" export — collapse hidden meshes in a native YFT/YDR/YDD by zeroing their index buffer ranges, preserving everything else.
- **Exports:** `maskResourceGeometry(buffer, selected, extension)`.
- **How it works:** Reader map `{ yft: readYft, ydr: readYdr, ydd: readYdd }`; requires `ArrayBuffer` ≥ 16 bytes and non-empty `selected` (`'Sembunyikan minimal satu mesh model utama dahulu.'`). Decodes; collects all geometries of all drawables/LODs; `known = Set(sourceGeometry)`; unknown selection → `'Pilihan mesh tidak cocok dengan resource asli.'`. Groups geometries by `indexOffset`. For every offset group containing at least one wanted geometry: if any geometry in that group is not wanted → `'Mesh berbagi index buffer. Sembunyikan semua mesh yang memakai buffer yang sama sebelum ekspor.'`; index counts must match (`'Buffer bersama tidak konsisten.'`); fills `r.bytes` from `offset` for `count * 2` bytes with zeros; `changed++`. Zero changes → `'Tidak ada perubahan visual.'`. Builds `new Resource(buffer, extension === 'yft' ? 162 : 165)`, compresses body with `deflateRaw`, prepends original 16-byte header, re-parses with the same reader to validate, returns `Uint8Array`.
- **Connections:** worker job `mask` (`resource-jobs.js:40`); called from `vehicle-workshop.js#vwNative` with `{ selected: hiddenGeometryList, extension }`.
- **Caveats:** `selected` are `sourceGeometry` identifiers (not mesh keys) produced by `viewers-ui.js#getHiddenGeometry`. Zeroing all indices points triangles at vertex 0 (degenerate). Unlike `vehicle-debadge.js`, it zero-fills instead of keeping the first index. Shared index buffers must be hidden in full. Other resource kinds: version 162 for YFT, 165 for YDR/YDD.

#### `src/vehicle-surface.js` (88 lines)

- **Purpose:** Approximate GTA vehicle normal/specular sampler semantics on top of Three.js materials for preview.
- **Exports:**
  - `surfaceReferences(g)` → `{ normal: sampler('BumpSampler') || sampler('PlateBgBumpSampler'), specular: sampler('SpecSampler') }` (sampler lookup by `hashName` in `g.textureSamplers`).
  - `resolveSurfaceMaps(g, external, embedded, source, parents = [])` → `{ normal, specular }` each resolved through `resolveModelTexture`.
  - `surfaceProfile(g)` → clamped shader parameters: `bumpiness` (default 1, 0–20), `intensity` (`specularIntensityMult`, default 0.2, 0–8), `falloff` (`specularFalloffMult`, default 80, 1–2048), `mask` (`specMapIntMask`, default `[1,0,0]`, each 0–1).
  - `createModelMaterial(g, options = {})` — if no normal and no specular reference, plain `THREE.MeshStandardMaterial(options)`. Otherwise `THREE.MeshPhongMaterial` with `shininess = falloff`, `specular = Color().setScalar(intensity)`, `normalScale.set(bumpiness, -bumpiness)` (comment: GTA/DirectX green convention), stores `userData.surfaceProfile`, calls `installSurfaceShader(material)`. Note `roughness`/`metalness` are stripped before constructing the Phong material.
  - `setSurfaceMaps(material, maps, textureMap)` — no-op unless `material.isMeshPhongMaterial && material.userData.surfaceProfile`; sets `normalMap = textureMap(maps.normal, 'data')`, `specularMap = textureMap(maps.specular, 'data')`, `needsUpdate = true`.
  - `copyVehicleSurface(source, target)` — if source has a profile and target is `MeshPhongMaterial`, installs the shader on target.
- **Shader injection (`installSurfaceShader`):** appends uniform `ditashaSpecMask` (vec3 from profile mask); replaces the RGBA normal-map decode with RG-only reconstruction `mapN = vec3(rgNormal, sqrt(max(0, 1 - dot(rgNormal, rgNormal))))`; replaces specular strength with `clamp(dot(texelSpecular.rgb, ditashaSpecMask), 0, 1)`; appends after `lights_phong_fragment`: `material.specularShininess = max(1.0, shininess * texture2D(specularMap, vSpecularMapUv).a)` under `USE_SPECULARMAP`; cache key suffix `'|ditasha-rg-normal-spec-v1'`.
- **Connections:** `hashName` (`asset-tools.js`), `resolveModelTexture` (`model-material.js`); used by `viewers-ui.js`, `debadge-ui.js`, `file-preview.js`.
- **Caveats:** Comment: "Original Three.js approximation of native sampler roles; not the GTA renderer." Surface maps are skipped when `!g.uvs` (`viewers-ui.js:670`, `file-preview.js:144`, `debadge-ui.js:184`). `setSurfaceMaps` is a no-op for Standard materials (no normal/spec refs). `copyVehicleSurface` only installs shader hooks, maps are copied separately if needed (debadge clones happen before `setSurfaceMaps`? — in `debadge-ui.js:184-195`, `base.clone()` is created after `setSurfaceMaps(base, …)`, so maps carry over via clone, and the shader hooks are re-installed on the clones).

#### `src/vehicle-textures.js` (101 lines)

- **Purpose:** Load and merge external textures (YTD/image/DDS) for a model with a strict decoded-memory budget and dictionary-scoped replacement.
- **Exports:**
  - `mergeVehicleTextures(existing, incoming)` — key = `JSON.stringify([dictionary.toLowerCase(), name.toLowerCase()])`; incoming replaces existing only on identical dictionary+name (comment: "A shared dictionary must not delete a vehicle's identically named map.").
  - `selectVehicleTextures(existing, incoming)` — like merge but stamps `manualPriority = max(existing priority) + 1` on incoming so manual “+Textures” picks win over folder-search results in `resolveModelTexture`.
  - `modelTextureReferences(drawables)` — unique list of `g.diffuseTexture`, `liveryReference(g)`, and `Object.values(surfaceReferences(g))` across all drawables/LODs/geometries.
  - `loadVehicleTextures(files, references, { decode, image, existing = [] })` — for each file (own try/catch → warnings, never throws except programmer error): size gate (YTD ≤ `MAX_YTD_INPUT_BYTES` 256 MB, others ≤ 64 MB); for YTD first `decode('texture-index', buffer)` for metadata; `retained = mergeVehicleTextures(existing, textures)` minus incoming dictionary keys, so replacing a dictionary releases its old budget; `available = MAX_DECODED_TEXTURE_BYTES - retained bytes`. If metadata's full decoded size exceeds `available`, only metadata entries matching `references` via `textureNameMatches` or `textureNameAliasMatches` are requested and a warning is pushed (`"<file>: dictionary besar; hanya X/Y map rujukan model dimuat."`); if none match the file is skipped. Decode: YTD → `decode('texture-set', buffer, { names, maxDecodedBytes: available })`; other files → `image(file, { maxDecodedBytes: available })`. Verifies decoded size ≤ available (`'Model textures exceed 1024 MB.'` via `textureBudgetLabel`), merges with `dictionary: file.name`, collects warnings prefixed with file name. Returns `{ textures, warnings }`.
- **Connections:** `model-material.js` (`textureNameMatches`, `textureNameAliasMatches`), `vehicle-livery.js#liveryReference`, `vehicle-surface.js#surfaceReferences`, `texture-memory.js`; consumers `viewers-ui.js`, `openModels`, `mvTextureInput`, drop handler.
- **Caveats:** Comment: "Keep readable maps when one dictionary entry is broken. Editing/export readers stay strict." Errors are per-file warnings, so a model can load with zero textures. The `existing` budget accounting is performed against `mergeVehicleTextures(existing, textures)` (accumulated incoming), so replaced dictionaries in `existing` are released.

#### `src/debadge-ui.js` (588 lines)

- **Purpose:** Full in-browser "Visual debadge" workspace: load base `_hi` YFT pair + YTDs, inspect per-LOD connected parts, click/highlight/select parts, undo/redo, preview removal, export edited YFT(s).
- **Exports:** `mountDebadge({ download, toast, confirmDiscard, back })` → `{ root, openFiles, unsavedItems, show }`.
- **How it works:** See §5.2.3 C. Key internals: `init()` (lazy WebGLRenderer `{ antialias: true, powerPreference: 'high-performance' }`, sRGB output color space, OrbitControls with damping, `managePreview`, pointerdown/up click picker with 5 px drag threshold), `clearScene`, `materialMap` (DataTexture with `flipY=false`, RepeatWrapping, sRGB unless role `'data'`; cached per texture+role), `renderModel(fitCamera)`, `fit()`, `menus()`, `allParts()`, `selectionChanged()`, `drawParts()`, `focusPart()`, `toggle()` (history ≤ 50), `run()` (busy flag, disables controls via `updateControls`), `openFiles()`, `exportFiles()`.
- **Connections:** `resource-client.js` (`debadge-read`, `debadge-write`, `textures`), `model-material.js`, `vehicle-livery.js` (`liveryReference`, `resolveVehicleLivery`, `setVehicleLivery`, `copyVehicleLivery`), `vehicle-surface.js`, `performance.js` (`managePreview`), `asset-tools.js` (`zipFiles`), `project-context.js`, `texture-memory.js`; mounted by `src/native-build-ui.js` and opened through the vehicle page's "Debadge native" button (`vehicle-ui.js` → `nativeBuild.open('debadge')` → `debadge.show(viewers.getVehicleSource())`).
- **Caveats:**
  - Input limits: ≤ 2 YFTs (one family, e.g. `x.yft` + `x_hi.yft`), ≤ 64 MB each; ≤ 8 YTDs, ≤ 64 MB each; decoded textures share the 1 GB budget (`MAX_DECODED_TEXTURE_BYTES`).
  - Loading new YFTs discards previous models; adding YTDs without YFTs keeps models but `stagedExternal` starts from `[...external]`; loading YFTs replaces `external` with `[...seedTextures]` only.
  - Export happens **per original file**: only files with selected IDs are written; `_hi.yft` and base are exported independently; single output saved under its original filename, multiple as `ditasha-debadged-vehicle.zip` with `stream/<name>` entries and a README.
  - Only the current file/drawable/LOD is rendered and clickable, but the selection spans all loaded files/drawables/LODs (list shows selected parts from every location, sorted selected-first; search over label + location; 100 per page).
  - Selected parts show as emissive red unless "Preview removed" hides those groups entirely (raycast ignores hidden-material triangles).
  - Material clones for marked/hidden reuse the same livery and surface shader hooks (`copyVehicleLivery`, `copyVehicleSurface`) while `base.clone()` copies `normalMap`/`specularMap` references.
  - Geometry and file name warnings (`_hi.yft` mismatch, missing textures) are shown in `#dbWarnings`; `data.warnings` from `readYft` (fragment assembly warnings) are included.
  - `show(source)` only auto-opens when `source.file` differs from the last one shown; `setTimeout(() => budget?.resize(), 20)` handles the delayed layout.

#### `src/livery.js` (479 lines)

- **Purpose:** "Livery studio" modal dialog for composing a vehicle-livery atlas from six square slots on the Texture & Model editor's active 2D texture.
- **Exports:** `slotNames` (`['Left','Right','Front','Back','Top','Window']`), `createSlots()`, `slotRect(slot, width, height)`, `drawSlot(canvas, slot)`, `mountLivery({ toolbar, getTarget, applyLayer, download, toast })` → `{ button, unsavedItems }`.
- **How it works:**
  - `createSlots()`: per slot `{ name, enabled:false, x,y,w,h (default rows/cols of thirds/halves), text:'POLICE', pattern:'stripe', color:'#173e91', accent:'#ffffff', px:50, py:50, scale:80, rotation:0, opacity:100, image:null }`.
  - `slotRect`: validates finite values, `x,y ≥ 0`, `w,h > 0`, `x+w ≤ 1.000001`, `y+h ≤ 1.000001` → `'Area UV harus berada di dalam atlas (0–100%).'`; returns pixel rect.
  - `drawSlot(canvas, slot)`: clears, sets globalAlpha = opacity/100, translates to `(w*px/100, h*py/100)`, rotates, `sw = w*scale/100`, `sh = h*scale/100`; if `slot.image` draws it centered with aspect-preserving height; else draws `stripe`, `checker`, `chevron` patterns (or none for `'text'`) and optional stroked+filled text (`700 max(12, sh*0.18)px sans-serif`, centered, at `-sh*0.12`).
  - `readPng(blob)`: validates PNG signature + IHDR, rejects `w*h > 4,194,304` or side > 8192 (`'PNG maksimum 4 megapixel.'`), returns `createImageBitmap(blob)`.
  - UI: slot buttons, PNG resolution select 512/1024/2048, import PNG (≤ 16 MB, ≤ 4 MP), remove image, pattern/text/colors/transform inputs (px/py −100..200, scale 1..300, rotation −180..180, opacity 0..100), UV area inputs (percent → `/100`, validated with `slotRect`), slot view vs atlas view (`atlasView`: draws `target.canvas` then `paintAtlas()` then current slot outline), drag on canvas to move design (`px/py`), enable checkbox.
  - `paintAtlas()`: requires `target`; creates canvas `target.w × target.h`, for each enabled slot `slotRect` → `drawSlot(surface(), slot)` → `drawImage(surface, rect)`; later slots paint over earlier ones (overlaps painted in list order per note).
  - `lvApply`: requires `target` and `getTarget()?.identity === target.identity` (else "Tekstur tujuan berubah. Tutup dan buka kembali studio."), at least one enabled slot; `binding = applyLayer(paintAtlas(), 'Livery studio', binding)`; `dirty = false`; tells user to close and save YTD from the editor. `applyLayer` in `app.js` = `applyArtwork(layerCanvas, name, binding)`.
  - `lvZip`: PNG per enabled slot + `slot-mapping.json` `{ version: 1, atlas: {w,h}|null, slots (without image) }` → `ditasha-livery-slots.zip`.
  - `lvProjectSave`: `{ format:'ditasha-livery', version:1, slots: [{...s, png: dataURL|null}] }` → `ditasha-livery.json`.
  - `lvProjectOpen`: ≤ 40 MB JSON; validates format/version/6 slots, `slotRect`, transform ranges, hex colors, pattern enum, text ≤ 60 chars, boolean enabled; PNG data URL regex `^data:image/png;base64,[a-z0-9+/=]+$` decoded through `readPng`; on any error closes newly created bitmaps and keeps old slots; resets `binding = null`.
  - `run(fn)`: single-flight busy flag, disables all dialog controls while running, catches errors into toast + `#lvStatus`.
  - `button.onclick`: resolves `getTarget(binding)`, resets `binding` if identity changed, `refresh()`, `dialog.showModal()`.
- **Connections:** `asset-tools.js#zipFiles`; `src/app.js:2549-2569` supplies `getTarget` (builds a base canvas from the editor's texture layers excluding the previous livery binding) and `applyLayer: applyArtwork`; `unsavedItems()` returns one item when `dirty`.
- **Caveats:** The studio stores `dirty = true` on any `input` event inside the dialog, and clears it on successful `lvApply`, `lvProjectSave` (only if download succeeded), or `lvProjectOpen`. It does not itself modify meshes or YFT; comment says apply yields a layer in the editor's active texture and the YTD must be exported from the editor. `slotRect` rejects atlas coordinates outside 0–1.

#### `src/archives.js` (372 lines)

- **Purpose:** Pure-JS archive readers/writer: GTA V RPF7 (OPEN/unencrypted), OIV/ZIP, and an RPF7 rebuild function. Comments cite CodeWalker `RpfFile.cs` and the OpenIV package format spec 2.2 for binary layout references.
- **Exports:**
  - `openArchive(blob, name = blob.name || 'archive.rpf')` → `{ name, kind: 'RPF7'|'OIV'|'ZIP', entries, async extract(e) }`. Detects by first 4 bytes; RPF7 → `readRpf`, ZIP/OIV → `readZip`.
  - `writeRpf(files)` → `Uint8Array` (OPEN RPF7).
  - Internal: `bytes`, `inflate(data, expected)` (pako `Inflate({ raw: true, chunkSize: 65536 })`, enforces `length ≤ expected ≤ MAX_EXPORT` and exact final length), `unique(entries)` (case-insensitive duplicate check → `'Duplicate archive path: …'`), `readRpf`, `readZip`.
- **How RPF7 reading works:** Header (16 bytes): magic `0x52504637`, entry `count`, `namesLength`, `encryption` (must be `0` or `0x4e45504f` "OPEN", else "Encrypted RPF archives need GTA V encryption keys. Open an unencrypted OPEN RPF instead."). Limits: `0 < count ≤ 65535`, `0 < namesLength ≤ 1,048,576`. Table = `count*16` entries + names blob. Each entry: `h2 = u32(p+4)`; directory if `h2 === 0x7fffff00` (name offset is u32 at p, `start`/`count` at p+8/p+12, range checked); resource if high bit set (`h2 & 0x80000000`); file otherwise. File fields: `offset = (u24(p+5) & 0x7fffff) * 512`, `packed = u24(p+2)`, `size = resource ? packed : u32(p+8)`, `encrypted = resource ? /\.ysc$/i : u32(p+12) !== 0`, `sys = u32(p+8)`, `gfx = u32(p+12)`; big-resource sentinel `packed === 0xffffff` reads 16 bytes at `offset` and rebuilds `packed = big[7] + big[14]*256 + big[5]*65536 + big[2]*16777216`; range checks (`offset ≥ align(16+table.length)`, `offset + (packed||size) ≤ blob.size`, resource `packed ≥ 16`); uncompressed unencrypted stored files get a lazy `source` Blob slice (used for nested RPF browse). Names: cstrings ≤ 240 bytes, UTF-8 fatal. BFS from root with `visited` set (cycle/overlap detection), depth ≤ 32, `visited.size === count` ("RPF contains unreachable entries."), names joined with `safePath`, names must not contain `/`. `extract(e)`: must be in `entries`, not directory (`'Select an archive file.'`), not encrypted (`'Encrypted archive entry is not supported.'`), size and declared size ≤ `MAX_EXPORT`; resources: copies payload and rewrites the 16-byte header to RSC7 (`magic 0x37435352`, `version = ((sys >>> 28) << 4) + (gfx >>> 28)`, `sys`, `gfx`); packed non-resources: raw inflate to declared `e.size`; stored: raw bytes.
- **How ZIP/OIV reading works:** EOCD search in last 65,557 bytes; requires single disk, entries-on-disk == count, not 65,535, no ZIP64 offsets (`0xffffffff`), central directory ≤ 16 MB, `offset + size ≤ eocd` → else `'Multi-part, ZIP64 or oversized ZIP directory is not supported.'`. Central directory entries (signature `0x02014b50`): flags, method, name/extra/comment lengths, disk-start must be 0, names must be UTF-8 flag or ASCII-only, trailing `/` = directory, `safePath(filename)`, `encrypted = flags & 1`, rejects ZIP64 sizes/offsets, rejects symlink external attributes (`'ZIP symbolic links are not supported.'`), `p === size` final check, `unique`. `kind = /\.oiv$/i.test(name) ? 'OIV' : 'ZIP'`. `extract`: not encrypted (`'Password-protected ZIP files are not supported.'`), method 0 or 8 only (`'ZIP compression method is not supported.'`), size and packed ≤ `MAX_EXPORT`, local header check (signature, flags, method, name equality), `start + packed ≤ central-dir offset`, method 8 → `inflate(packed, e.size)`, final length + `crc32` check.
- **How `writeRpf(files)` works:** ≤ 65,534 files, unique, each `safePath`'d, `data instanceof Uint8Array`, running total ≤ `MAX_EXPORT`. Builds a case-insensitive directory tree; rejects file/folder path collisions. A file is treated as a resource when its first 4 bytes are `0x37435352`; rejects `.ysc` or `data.length ≥ 0xffffff` resources (`'Encrypted scripts / resources over 16 MB cannot be rebuilt.'`). BFS layout: for each directory (in `all` order), `start = all.length`, children sorted by name (`a.name < b.name`), appended to `all`; `all.length ≤ 65535`. Name table: UTF-8 `name + '\0'` for every entry, `namesLength ≤ 65535` (`'RPF filename table exceeds 64 KB.'`). File data written at 512-aligned offsets starting at `align(16 + all.length*16 + align(namesLength))`; `cursor ≤ MAX_EXPORT`. Header: magic, `all.length`, `align(namesLength)` (note: `namesLength` field holds the aligned length while the table starts immediately after the entries), encryption `0x4e45504f`. Directories: u32 name offset, `0x7fffff00`, start, count. Files: u16 name offset, packed (0 for non-resource, `data.length` for resource), sector = `offset/512` split into 3 bytes plus resource flag in the top bit of byte p+5; resource entries write the RSC7 header's `sys` (h+8) and `gfx` (h+12) fields; non-resource writes `data.length`; data copied verbatim (stored, never deflated).
- **Caveats:** RPF7 only OPEN/unencrypted; `.ysc` entries always considered encrypted and unreadable. Extraction is capped at `MAX_EXPORT` (128 MB) for both packed and unpacked size. `writeRpf` cannot write resources ≥ 16 MB or scripts. ZIP output for OIV exports from `archive-ui.js` uses `zipFiles` (stored, no compression). `namesLength` limit 64 KB (comment) vs check `<= 65535`; file name offsets are written as u16. `writeRpf` sorts names case-sensitively. EOCD check requires EOCD comment length to end exactly at blob end.

#### `src/archive-ui.js` (628 lines)

- **Purpose:** GTA V Explorer workspace UI (open/browse/extract/replace/add/remove/preview/code-edit/export archives, nested RPF browsing, OIV manifest display).
- **Exports:** `mountArchives({ nav, download, toast, preview, confirmDiscard, activate, viewers })` → `{ root, unsavedItems, previewHost, previewVisible, openFile, openCode }`.
- **How it works:** See §5.2.2. Notable internals: `list()`, `extract(e)`, `lock(on)`, `run(task)`, `render()`, `packageInfo()`, `load(file, nested)`, `viewerFiles()`, `closePreview()`, `inspect()`, `gather()`.
- **Connections:** `explorer-textures.js#companionTextures`, `project-context.js#setProject`, `explorer.js` (`folderArchive`, `sortEntries`, `hexPage`), `archives.js` (`openArchive`, `writeRpf`), `asset-tools.js` (`safePath`, `zipFiles`, `MAX_EXPORT`), `code-editor-ui.js#mountCodeEditor`, `code-text.js#MAX_CODE_BYTES`, `viewers.openModels`, `viewers.modelRoot`; `preview` callback = editor `loadFiles` in `app.js`.
- **Caveats:**
  - `lock(true)` disables buttons/inputs/selects in the archive root except those inside `.asset-viewer`, plus all nav buttons, so navigation is blocked during `run()`.
  - `archiveModelViewer` leaves `lock` on while `viewers.openModels` runs, then `lock(false)` → `render()` runs at the end of `run()`.
  - Replacement must keep the same extension; added files are capped at 64 MB each and 65,534 entries; all edited/added replacement bytes and export totals are bounded by `MAX_EXPORT` (export uses `MAX_EXPORT - 1 MB`).
  - Folder archives are read-only (`archiveEdit`, `archiveExport`, `archiveReplace`, `archiveRemove`, `archiveAdd` disabled).
  - `archiveExport` is enabled for RPF7 even with zero files, and for ZIP/OIV only when files exist.
  - `archiveInspect` rejects archive entries > 64 MB but folder files only slice the first 1 MB (no size check); preview data is always ≤ 1 MiB.
  - The "OIV has no assembly.xml" status message in `packageInfo()` is immediately overwritten by `render()`'s "Archive opened." when called from `load()`.
  - `archivePreview` for `glb` routes to the editor's `preview(files)` (Texture & Model), not the embedded 3D preview.
  - Nested RPF: child archive state lives on `stack`; edits in a child must be exported and replaced into the parent manually (status text).

#### `src/explorer.js` (64 lines)

- **Purpose:** Small archive-adapter and formatting helpers for the explorer UI.
- **Exports:**
  - `folderArchive(files)` — wraps a directory selection as an archive-like object. 1–65,534 files; strips the shared top-level folder (one root enforced: `'Choose one folder at a time.'`); `safePath(parts.join('/'))`; case-insensitive duplicate check; entries `{ name, size, encrypted: false, directory: false, file }`; `name: root || 'Local folder'`, `kind: 'Folder'`; `extract(entry)` validates membership/non-directory/≤ `MAX_EXPORT` and returns `Uint8Array(await entry.file.arrayBuffer())`.
  - `sortEntries(entries, field = 'name', descending = false)` — fields `name|type|size` (invalid → `'Invalid sort field.'`); `type` = extension after last dot or `''`; name uses `localeCompare('en', { numeric: true, sensitivity: 'base' })`, type uses `localeCompare(…, 'en')`, size numeric; ties broken by `a.name.localeCompare(b.name, 'en')`; multiplied by `-1` when descending.
  - `hexPage(bytes, start = 0, count = 4096)` — validates `Uint8Array`, integer `start ≥ 0`, integer `count` 1–4,096 (`'Invalid hex preview.'`); outputs 16-byte rows: 8-hex-digit offset, hex bytes padded to 47 chars, ASCII (32–126 printable, else `.`), joined by `\n`.
- **Connections:** used only by `archive-ui.js`.
- **Caveats:** Sorting is locale-based (`'en'`), not plain code-unit order. `hexPage` returns text only for the given window (`start + count` clamped to length).

#### `src/explorer-textures.js` (47 lines)

- **Purpose:** Pick the single best companion YTD for a model selected in the explorer so the 3D preview can texture it.
- **Exports:** `companionTextures(model, entries, explicit = '')` → array of entries (max 1 by construction).
- **How it works:** Lowercases the model path (`\` → `/`); `folder` = directory prefix; `stem` = path without extension and without a trailing `_hi`; `component` = regex `^([a-z]+)_(\d+)(?:_|$)` on the last `/`/`^`-separated segment. Candidates are non-encrypted `.ytd` entries. `explicit` (from the preview texture dropdown) returns only an exact-name match. Otherwise rank: 0 = name without `.ytd` equals `stem`; 1 = same folder and filename starts with `<comp>_diff_<index>_`; 2 = same folder and starts with `<comp>_diff_`; 3 = same folder; 4 = name starts with folder (prefix match); 5 = anything else (filtered out). Sorted by rank then name; the loop stops after the first accepted entry (`if (result.length >= 1) break`), skipping entries > 64 MB or where `total + size > 96 MB`.
- **Connections:** `archive-ui.js#viewerFiles` → `viewers.openModels(files, { page: 'archives' })`.
- **Caveats:** Comment: "Preview one dictionary at a time: sibling YTDs often contain alternative ped skins." Rank 4's `name.startsWith(folder)` compares the full relative path against the folder prefix, which is equivalent to "same folder or deeper prefix" (still filtered `rank < 5`). Only checks `encrypted` and `.ytd` extension; sizes from entry metadata.

#### `src/file-manager-ui.js` (900 lines)

- **Purpose:** Full File Manager workspace on top of the Electron `window.ditashaFiles` bridge: folder roots, tabs/history, list/grid browsing, category/gender/slot/model-only filters, previews (images, textures, 3D models with companion YTD variants and optional character body reference), thumbnail generation, SMB settings, and asset "sorting" plan/copy.
- **Exports:** `mountFileManager({ nav, activate, toast, openFile })` → `{ root }`.
- **How it works:** See §5.2.4. Important state: `location, offset, total, matchingFiles, picked, rootInfo, plan, busy, imageURL, serial, searchTimer, orderBy, descending, view, detailsOpen, modelOnly (true), history/historyIndex, tabs/activeTab, thumbnailGeneration, thumbnails, currentPageFiles, previewOptions, activeGender, activeSlot, folderPanelVisible, modelController, characterReference, withCharacter, pendingCharacter, activeTextureVariant`.
- **Connections:** `file-preview.js#createFilePreview` (two instances: `assetPreview` on `#fmImage`, `ytdPreview` on `#fmYtdCanvas`), `ui-icons.js#ICON_CODES` (CSS glyph icons), `project-context.js#setProject`; host API `window.ditashaFiles`; `openFile` callback (`tools-ui.js:155-164`).
- **Caveats:**
  - `controls()` disables all inputs while `busy` except `fmCancel`; `run()` is single-flight and maps errors to `#fmStatus` + toast.
  - `select()` returns early when `busy && !restore` (restore path used by `list()` to re-select the previous file).
  - `serial` guards async image/model/texture previews against stale selections; `thumbnailGeneration` guards thumbnail loops and `clearThumbnails()` revokes all object URLs.
  - `previewOptions.limit` is persisted with allowed values 50/100/250 (default 250) but page size (`previewPageSize` query param and pagination step) collapses to 250 vs 100; grid thumbnails/3D limit uses the exact value.
  - `withCharacter`/`pendingCharacter` ticket pattern guards conflicting async character-reference updates; clothing items are rejected as body references by filename regex.
  - `fmPlan` panel: sample display is limited to `plan.entries` (panel copy states max 100 sample files).
  - `fmCopy` requires a prior successful `fmPlan`; `plan` is invalidated by any navigation/filter/list change (`forgetPlan`).
  - `modelOnly` defaults to true and is sent as `modelOnly: true` in every query until toggled (filtering is done host-side).
  - `fmOpen` reads `api().read(picked.id)` and optional `data.companion`, wraps bytes in `File` and delegates to `openFile`.
  - `api()?.subscribe(...)` streams host progress messages into `#fmStatus`.
  - `fmNative` uses `api().filesApp({ action: 'open', folder: location })`; `fmGetFiles` uses `{ action: 'download' }`.

#### `src/file-preview.js` (319 lines)

- **Purpose:** Reusable, single-instance preview widget used by the File Manager (inspector, companion YTD preview, grid 3D thumbnails); also exposes hooks for face morph preview, texture-variant switching and a user-supplied character body reference.
- **Exports:** `createFilePreview(container)` → `{ show, clear }`.
- **`show(file, api, { snapshot = false, facePreview = false, morphPack = null, highPerformance = false, textureId = null } = {})`:**
  - `clear()` first (bumps `generation`, invokes previous `release`). `api.read(file.id)` → `{ data, name, companion? }`. Stale-generation checks after every await.
  - `.ytd|.dds`: decode via `decodeResource('ytd', buffer)` or `[readDds(buffer, name)]`; renders `<select>` of texture names + canvas (fit ≤ 512 px, `putImageData` from `t.out`); `release` clears canvas and removes root.
  - Models: `decodeResource(ext, buffer)`; companion YTD loaded when `textureId || data.companion` (uses `textureId` preferentially; failure ignored); `drawableView(drawables, defaultDrawableSelection(drawables))` → `lods[0]`; requires geometries (`'Geometri model tidak tersedia.'`).
  - Per geometry: `createSafeGeometry(g)` (skips invalid submeshes with `console.warn('[DITASHA 3D] Skipping invalid submesh:', …)`), embedded = `g.sourceEmbeddedTextures || drawable.embeddedTextures || []`, `resolveModelTexture(g.diffuseTexture, external, embedded, file.name)`, `resolveVehicleLivery`, `previewMaterialAlpha(g, t, file.name, modelPreviewAlpha(g))`, `createModelMaterial` with `map, color (0xffffff if map else 0xb6bfcc), roughness 0.8, side, transparent, alphaTest, depthWrite`, `setSurfaceMaps` (only if `g.uvs`), `setVehicleLivery` when livery and `geometry.hasAttribute('ditashaLiveryUv')`.
  - Camera framing from bbox (`PerspectiveCamera(35, 1, 0.001, 10000)`; position `center + (d*.85, d*.4, d*1.8)`, needs near `d/1000`, far `d*1000`). Lights: `HemisphereLight(0xffffff, 0x677182, 2)` and `DirectionalLight(0xffeee2, 3)` at `(3,5,4)`.
  - Renderer: `{ antialias: true, alpha: true, preserveDrawingBuffer: snapshot, powerPreference: highPerformance ? 'high-performance' : 'default' }`, `setPixelRatio(min(devicePixelRatio, 1.5))`, sRGB output.
  - `draw()`: no-op if host detached or zero-size; else `setSize`, aspect update, render. Triggered by OrbitControls `change` and a `ResizeObserver` on host, plus explicit calls.
  - `setCharacterModel(reference)`: removes old `bodyReference`; reads + decodes reference (`.ydd/.ydr` only, `'Referensi karakter harus YDD atau YDR.'`), optional companion YTD (failure tolerated), takes `drawableView(...).lods[0]`, builds `bodyReference` group of `createSafeGeometry` meshes with `MeshStandardMaterial({ map, color: 0xffffff|0xb9b6ad, roughness: 0.9, side: FrontSide, depthWrite: true })` (diffuse via `resolveModelTexture(g.diffuseTexture, referenceTextures, embedded, reference.name)`), adds to group, refits camera to the combined bbox, `draw()`, returns `true`; returns `false`/`draw()` when reference is null.
  - `applyFace(appearance)`: only for `faceMeshes` collected when `facePreview` and `/head|face|skin/i` matches `file.name + diffuseTexture`; applies `applyMorphPack(original, morphPack, appearance, indices)` when `morphPack` given (errors → null) or `deformFacePositions(original, appearance?.features, appearance?.shapeMix)`; validates length, finiteness, copies into the position attribute, recomputes normals + bounding sphere; returns `updated > 0`.
  - `setTextureVariant(textureId)`: request counter; reads + decodes the chosen YTD; for each binding, `resolveVariantDiffuse(g.diffuseTexture, variant, embedded, file.name, resolveModelTexture)`; skips bindings without a match ("Keep the current diffuse if the selected dictionary lacks a match."); swaps `mesh.material.map` to a fresh `DataTexture`, re-evaluates `previewMaterialAlpha`, sets `transparent/alphaTest/depthWrite/side/color=0xffffff/needsUpdate`; `draw()`; returns `true`.
  - Snapshot mode: awaits one `renderer.domElement.toBlob('image/png')` after the first `draw()` and returns it; otherwise returns `{ applyFace, supported: faceMeshes.length > 0, setTextureVariant, setCharacterModel }`.
  - `release`: disconnects observer, disposes controls, traverses group disposing geometry and materials (single material only: `o.material.dispose()`), disposes all `maps`, `renderer.dispose()`, `renderer.forceContextLoss()`, removes host.
  - Failure: if still current generation → `clear()` and `container.textContent = 'Preview tidak tersedia: ' + error.message`.
- **Connections:** `freemode-morph-pack.js#applyMorphPack`, `offline-face-deform.js#deformFacePositions`, `drawable-selection.js`, `preview-texture-material.js` (`previewMaterialAlpha`, `resolveVariantDiffuse`), `safe-model-geometry.js#createSafeGeometry`, `resource-client.js`, `asset-tools.js#readDds`, `model-material.js`, `vehicle-livery.js`, `vehicle-surface.js`. Used by `file-manager-ui.js` (inspector, YTD preview, thumbnails) and also imported elsewhere for previews with `facePreview`/`morphPack` options.
- **Caveats:**
  - `setTextureVariant` creates new `DataTexture`s on each switch and only disposes them on `release` (no cache reuse like the initial `textureMap`).
  - `bodyReference` meshes are disposed by the generic `release` traversal, but when replaced in `setCharacterModel` only `geometry.dispose()` and `material.dispose()` are called (its DataTextures stay in `maps` until release).
  - Character reference has no livery/surface maps (plain Standard material, `FrontSide`).
  - `supported` is false unless `facePreview` was requested and a head/face/skin submesh was found.
  - `toBlob` snapshot is taken synchronously after the first `draw()`; if the host has zero size at that moment, `draw()` returns early and the snapshot may be blank.

#### `src/converter.js` (141 lines)

- **Purpose:** Format conversion core used by the Converter workspace and (for `imageData`) by the model/texture viewers.
- **Exports:** `conversionModes`, `accepts(mode, name)`, `imageData(file, options = {})`, `convertFile(file, mode)`, `picturesToYtd(files, name)`.
- **How it works:** See §5.2.5. Internal `picture(t, mode)`.
- **Connections:** `texture-memory.js#MAX_YTD_INPUT_BYTES`, `resource-client.js#decodeResource`, `three` (`OBJLoader`, `STLLoader`, `GLTFExporter`), `resource.js` (`readYdd`, `readYdr`, `readYft`), `asset-tools.js` (`readDds`, `writeDds`, `createYtd`, `MAX_EXPORT`). UI in `src/tools-ui.js`; `imageData` imported by `src/viewers-ui.js`.
- **Caveats:**
  - GLB conversion calls `readYdd/readYdr/readYft` directly on the main thread (not via the resource worker) and exports only `d.geometries` (High LOD) with **no textures, rig or animation** (per UI copy: "GLB: mesh & UV saja; tanpa rig, animasi atau material GTA."). OBJ materials/MTL are not loaded, STL gets an empty `MeshStandardMaterial`.
  - Non-GLB outputs from a YTD or multi-texture input are named `<base>/<texture>.<mode>`; a single raster input is named `<base>.<mode>`.
  - `writeDds` writes uncompressed 32-bit BGRA/RGBA DDS with no mipmaps; YTD outputs from `createYtd` are uncompressed RGBA, single mipmap.
  - `picture` requires the browser to actually produce the requested MIME (`'Format gambar tidak tersedia.'` otherwise); quality 0.92 for jpg/webp (lossless PNG ignores it).
  - `imageData` raster limit: 16,777,216 pixels (`'Gambar maksimum 16 megapixel.'`); DDS/YTD limits come from `readDds` / `readYtd`.
  - `picturesToYtd` requires a valid dictionary name from the UI (`/^[a-z0-9_-]{1,64}$/`), while `createYtd` itself enforces texture names `/^[a-z0-9_+-]{1,120}$/` and unique names/hashes.
  - Batch total in `tools-ui.js` is capped at `MAX_EXPORT` (128 MB).

#### `src/asset-workshop-ui.js` (134 lines)

- **Purpose:** Pure DOM re-organisation ("Arrange existing controls without replacing nodes, IDs, listeners or editor state.") that gives the editor, model viewer, archive explorer and vehicle/debadge/native-build workspaces a consistent "workshop" layout.
- **Exports:** `mountAssetWorkshopUi()` (no return value, no arguments).
- **How it works:**
  - Adds class `asset-workshop-surface` to `main, .tool-workspace, .archive-workspace, .asset-viewer, .native-build-workspace, .debadge-workspace, .vehicle-workspace, .embedded-ide-workspace`.
  - `group(title, nodes, className)`: wraps non-empty nodes in `<section class="workshop-control-group …" aria-label=title>` with an `<h3>`; inserts before `nodes[0]`.
  - `cluster(title, nodes)`: wraps nodes in `<div class="workshop-tool-cluster" data-label role="group" aria-label>`.
  - Clusters: Paint (`brush, eraser, eyedropper, fillLayer, color, size`), Transform (`move, crop, addImage, replace`), History / zoom (`undo, redo, zoomOut, zoomLabel, zoomIn`); marks `.editor-layer-actions` as the "Layer" cluster; marks `.editor-commandbar .modeltools` as "Model / camera" and `.canvasoptions` as "Canvas"; adds `workshop-show-label` to `brush, eraser, move, crop, addImage, replace`.
  - Model viewer sidebar (`.model-viewer .tool-sidebar`): adds `vehicle-control-sidebar`; `fold(title, nodes, open)` converts a group into `<details class="workshop-fold" open=…>` with a `<summary>` (removes the `<h3>`). Folds: "Extra models & fragments" (`mvAddModels`, `mvModels`), "Preview & LOD" (`.viewer-options`, open), "Parts & visibility" (`mvShowAll` parent + `mvParts`), "Loaded textures & memory" (`mvTextureMemory`, `mvTextures`); removes the old H3 titles for parts/textures; moves the scene studio (`details.scene-studio`) to the end of the sidebar with `open = false`; prepends eyebrow, H2, "File & textures" group (`mvOpen` parent), the auto-repair `<details>` (adds class `texture-repair-panel`), extras fold, preview fold; places `#mvTextureDependencies` right after the repair panel; moves `#vehicleWorkshop` right after the preview fold.
  - Archive explorer: groups `.archive-actions` buttons into "Open & inspect" (`archivePreview, archiveModelViewer, archiveInspect, archiveCodeEditor, archiveNested`), "Copy & extract" (`archiveCopyName, archiveCopyPath, archiveExtract`), "Modify archive" (`archiveReplace, archiveAdd, archiveRemove`) with class `workshop-action-grid`.
  - Editor: groups `drawable`, `material`, `apply` labels into "Model & material"; removes `.inspector > .sectiontitle` when it contains "MODEL".
- **Connections:** called once from `src/app.js:2715` after all workspaces are mounted; relies on IDs created by `viewers-ui.js`, `archive-ui.js`, `app.js`, and on `#vehicleWorkshop` existing (created by `mountViewers` at mount time).
- **Caveats:** Purely structural; if expected IDs/nodes are absent it silently skips (`filter(Boolean)` / optional chaining). `cluster()` and `group()` insert before `nodes[0]`, so nodes from different parents get moved to `nodes[0]`'s parent. It must run after the viewer/archives are mounted or the folds won't be found. `fold` removes the `<h3>` created by `group`, so the section relies on `<summary>` text.

---

#### `src/map-meta.js` (99 lines)

- **Purpose:** read-only parser for Legacy META map resources (`.ymap` / `.ytyp`) used by the Photo Booth map studio.
- **Exports:** `readMapMeta(buffer)`.
- **How it works:** opens the buffer with `new Resource(buffer, 2, 64 MB)`, validates the META block table (≤4095 blocks, bounded offsets) and resolves RSC pointer-style references into typed blocks. For a map root (`MAP`) it returns `{kind:'ymap', entities, archetypes:[]}`; for a type root (`TYPES`) it returns `{kind:'ytyp', archetypes, entities:[]}`, where each archetype carries `hash`, `asset`, `texture`, `drawableDictionary`, `isMlo` and — for MLO archetypes — room entities and entity-set flags. Entities report `hash`, `position` (3 floats), `rotation` (4 floats), `scale` (x/z pair), `isMlo` and `lod`. Limits: ≤4096 items per array, ≤20,000 items total, finite transforms, `|position| ≤ 1e7`, positive scale ≤1000.
- **Connections:** dispatched by `src/resource-jobs.js` as worker job kind `map-meta`; called by `src/booth-map-studio.js` via `decode('map-meta', buffer)`.
- **Caveats:** Legacy layout only (based on CodeWalker `Meta.cs`/`MetaTypes.cs`, MIT); rejects truncated pointers, unsupported block/entity/archetype types and non-finite transforms with explicit errors. It is read-only — it never writes map metadata.

### 5.4 Rendering approach

**Three.js scenes and controls**

- `src/viewers-ui.js`: one module-scoped `THREE.Scene`, `PerspectiveCamera(40, 1, 0.01, 10000)` and `group = new THREE.Group()` reused across models; camera replaced/updated by `fitModel(axis)` (`Box3` over `group` + ped attachments + workshop light; `distance = max(extent) * 2.3`; near `distance/1000`, far `distance*1000`; axis offsets: front `(0,0,d)`, side `(d,0,0)`, top `(0,d,0.0001)`, orbit `(0.55d, 0.35d, d)`). `initRenderer()` is lazy and creates `WebGLRenderer({ powerPreference: 'high-performance', antialias: true, alpha: true, preserveDrawingBuffer: true })`, `outputColorSpace = SRGBColorSpace`, `setPixelRatio(min(devicePixelRatio, 2))`, `OrbitControls(camera, renderer.domElement)` with `enableDamping = true`, then delegates resize/render scheduling to `managePreview` (`src/performance.js`). WebGL failure → `'3D preview requires WebGL hardware acceleration.'` and `mvSnapshot` stays disabled.
- Lighting in the model viewer: `HemisphereLight(0xffffff, 0x526079, 2.5)` + `DirectionalLight(0xffffff, 3)` at `(3, 5, 4)`. No shadow maps.
- `src/debadge-ui.js` has its own `Scene` (background `0x171a20`), camera `PerspectiveCamera(40, 1, 0.001, 1000)`, hemisphere `(0xffffff, 0x69798c, 2.8)` + directional `3` at `(4,6,3)`, its own renderer and `OrbitControls` (`enableDamping`), and `managePreview` for on-demand rendering.
- `src/file-preview.js` creates a **new renderer per preview** (`PerspectiveCamera(35, …)`, Hemisphere `(0xffffff, 0x677182, 2)` + Directional `(0xffeee2, 3)` at `(3,5,4)`, `OrbitControls` **without** damping), `setPixelRatio(min(devicePixelRatio, 1.5))`, `preserveDrawingBuffer` only for snapshots, and fully disposes + `forceContextLoss()` on clear.
- Render-on-demand: `managePreview` (`src/performance.js:21-83`) schedules renders at most every 20 ms on `invalidate()` (controls change, document `click/input/change`), runs a `setAnimationLoop` that renders only when `dirty`, the container is visible (`!container.closest('[hidden]')`), the document is visible, and the frame interval for the active quality profile elapsed. Profiles (`eco` 30 fps/1.5 MP, `balanced` 60 fps/3 MP, `high` 60 fps/6 MP; persisted in `localStorage['ditasha.previewQuality']`) cap `devicePixelRatio` via `previewRatio()`. Handles `webglcontextlost`/`restored` with toasts. Exposes `invalidate`, `resize`.

**Geometry construction**

- Model viewer (`viewers-ui.js`) and debadge (`debadge-ui.js`) build `BufferGeometry` directly from decoded arrays: `position` (`g.positions`), `uv` (`g.uvs.slice()` in viewers / `g.uvs` in debadge), `uv1` (`g.uvs2.slice()`), index (`g.indices`), `normal` (`g.normals` or `computeVertexNormals()`). Viewers add optional per-UV-channel flip by mutating the copied UV attribute and attach `ditashaLiveryUv` from `g.uvs2` when a livery map is active. Vertex-point overlay is a child `THREE.Points(geometry, PointsMaterial({ color: 0xb2a2ff, size: 0.025, sizeAttenuation: true }))` sharing the geometry.
- `file-preview.js` uses `createSafeGeometry(g)` (`src/safe-model-geometry.js`), which validates finite XYZ triples, drops invalid vertices/triangles (including degenerate index triples), recomputes normals if missing, adds `uv`, `ditashaLiveryUv` (from `drawable.uvs2`), `normal`, bounding box/sphere, and throws if no valid triangles remain.

**Materials and texture binding**

- Textures are uploaded as `THREE.DataTexture(t.out, t.w, t.h, THREE.RGBAFormat)` straight from decoded RGBA bytes, not through a canvas — comment in `viewers-ui.js:505-506`: "Canvas premultiplication discards RGB where alpha is zero. Vehicle shaders often use those RGB values even though alpha is shader data." Settings: `flipY = false`, `wrapS = wrapT = RepeatWrapping`, `generateMipmaps = true`, `minFilter = LinearMipmapLinearFilter`, `magFilter = LinearFilter` (viewers only), `colorSpace = SRGBColorSpace` for `'color'` role, `NoColorSpace` for `'data'` role (normal/specular), and `channel = 0|1` (viewers) to bind UV1/UV2 sets. `mapCache` is a `Map<texture, Map<roleKey, DataTexture>>`; every created map is pushed to `maps` and disposed in `disposeModel`/`clearScene`/`release`.
- Base material comes from `createModelMaterial(g, options)` (`src/vehicle-surface.js`): `MeshStandardMaterial` when the drawable has no `BumpSampler/PlateBgBumpSampler`/`SpecSampler` references, otherwise `MeshPhongMaterial` with shininess/specular/normalScale derived from clamped shader parameters and a patched shader (RG-only normal reconstruction, masked specular strength `dot(texelSpecular.rgb, mask)`, shininess scaled by specular-map alpha).
- Alpha decisions: `modelAlphaMode(g, override)` (`src/model-material.js`) returns `'opaque'` for a hard-coded set of opaque vehicle shader names (hash names and `.sps` variants, checked against `shaderHash`/`shaderFileHash`), else `'blend'`. `modelPreviewAlpha(g, override)` adds ped cutout (`ped_hair_cutout_alpha`, `ped_default_cutout` → cutout 0.25), blended vehicle set (glass, lights, badges, decal, … → blend 0.001). Viewers use `transparent: !!map && alpha !== 'opaque'`, `alphaTest: t && alpha !== 'opaque' ? 0.02 : 0`; debadge uses `transparent: !!map && alpha === 'blend'`, `alphaTest: blend ? (modelPreviewAlpha(g)?.cutoff ?? 0.02) : 0`, `depthWrite: !map || alpha !== 'blend'`. File manager previews use `previewMaterialAlpha(g, t, file.name, modelPreviewAlpha(g))` (`src/preview-texture-material.js`), which inspects alpha byte statistics and filename heuristics (clothing fabrics stay opaque unless the shader is cutout) to choose `{ transparent, alphaTest, depthWrite, side }`.
- Livery: `setVehicleLivery(material, map)` injects `ditashaLiveryMap` sampled with the `ditashaLiveryUv` attribute (UV2) and alpha-mixes over `diffuseColor.rgb` after the base map is applied.
- Surface maps: `setSurfaceMaps(material, g.uvs ? surfaces : {}, textureMap)` binds `normalMap` and `specularMap` (with `NoColorSpace`) only on the Phong variant.
- Placeholder colour when no diffuse resolves: `0xb3bbc8` (viewers), `0xb6bec9` (debadge), `0xb6bfcc` (file preview).
- Selected-part feedback in debadge: three material slots on one mesh (`base`, `marked` with emissive `0xcf294b` × 0.9, `hidden` with `visible=false`) switched by triangle groups (`geometry.addGroup(start, count, materialIndex)`).
- GLB export (`vehicle-workshop.js`): `GLTFExporter` binary with `onlyVisible: true`, `maxTextureSize: 2048`, `Points`/`Line` stripped, no rig/skin export (plain mesh clone).

**Culling, framing, performance guards**

- Frustum culling is Three.js default (no custom culling in these files).
- Viewers: `renderer.setPixelRatio(min(devicePixelRatio, 2))`; `managePreview` render-on-demand + quality profiles; texture decode budget `MAX_DECODED_TEXTURE_BYTES = 1024 MB` (`texture-memory.js`); YTD input ≤ 256 MB, other textures ≤ 64 MB; model import ≤ 256 MB total, ≤ 64 files, ≤ 64 MB each, ≤ 2,000,000 vertices, ≤ 64 extra drawables; auto-search folder ≤ 1,000 files / 2 GB, index ≤ 100,000 textures, ≤ 4,096 parent relations; `disposeModel()` releases geometry, materials, textures, helpers and detaches studio gizmo before rebuilds; `OrbitControls` damping + `managePreview`'s frame cap.
- Debadge: `managePreview`, texture budget shared across YTDs (`MAX_DECODED_TEXTURE_BYTES`), ≤ 2 YFT / ≤ 8 YTD, parts > 100,000 rejected, selection history capped at 50, part list paginated at 100, `focusPart` frames the part bbox, `fit()` uses `distance = maxExtent * 2.2`.
- File preview: single owned WebGL context per container with `generation` token and `release()` → `forceContextLoss()`; `setPixelRatio ≤ 1.5`; `loadThumbnails` caps candidates to `previewOptions.limit` (50/100/250), renders thumbnails in temporary hosts one at a time, yields every `batch` items, aborts on generation/view change, object URLs revoked; `ResizeObserver`-driven `draw()` skips detached/zero-size hosts.
- Vehicle workshop GLB: `maxTextureSize: 2048`, `onlyVisible: true`, size ≤ `MAX_EXPORT`; project JSON ≤ 1 MB, ≤ 4,096 transforms.
- Converter: model GLB requires 1–1,000,000 vertices, output ≤ `MAX_EXPORT`; raster inputs ≤ 16 MP; batch totals ≤ `MAX_EXPORT`; YTD input ≤ 256 MB.

---

### 5.5 Gotchas and limits

**Model / texture viewer (`src/viewers-ui.js`)**

- Texture inputs: `'Textures: YTD up to 256 MB; DDS / images up to 64 MB.'`; decoded total `'Decoded texture limit: 1024 MB.'`; export-all `'Export exceeds 128 MB.'` (ZIP entries padded with 64 KB headroom).
- Model import: `'Total file model per impor maksimal 256 MB.'`, `'Maksimum 64 file model per impor. Pilih model utama dan tambahkan extra secara bertahap.'`, `'Choose YFT, YDD or YDR up to 64 MB.'`, `'Gabungan model melebihi 2 juta vertex.'`, `'Maksimum 64 drawable tambahan.'`.
- Texture search: `'Tidak ada YTD / DDS / gambar. Ekstrak YTD dari RPF dahulu.'`; folder limits `'Folder terlalu besar: pilih subfolder dengan maksimal 1.000 file tekstur / 2 GB.'`, `'Indeks melebihi 100.000 tekstur. Pilih folder lebih kecil.'`, `'Indeks melebihi 4.096 hubungan dictionary.'`, `'Metadata XML maksimum 2 MB.'`; auto-search is skipped unless `mvTextureAuto` is on and a library exists — unresolved or ambiguous names are recorded so they don't loop; manual `+ Textures` picks get `manualPriority` and override search results, folder search results never do.
- `'Model textures exceed 1024 MB.'` on `+ Textures`/drop merge.
- `'Pilih folder YTD / DDS / gambar. vehicles.meta atau gtxd XML ikut dibaca untuk relasi parent.'` — only XML text relationships, no binary YMT (`src/texture-parents.js`: plain XML only, no DOCTYPE/ENTITY).
- `'Geometri digunakan bersama pada part/LOD lain. Sembunyikan semua pemakai geometri itu sebelum ekspor.'` (native masked export).
- UI copy: "Preview geometri dan material statis. Animasi skeleton dan simulasi damage belum tersedia."; "Livery YFT terpisah ditambahkan lewat Extra; ini preview material statis."
- `'3D preview requires WebGL hardware acceleration.'` / `'WebGL unavailable.'` when WebGL init fails.
- `'Snapshot failed.'` if `toBlob` returns null.
- Empty livery alpha layers listed as `'Layer transparan: <name> — semua alpha 0; tidak ada piksel livery yang terlihat.'`.
- Missing texture message: "pilih YTD yang sesuai atau + Textures (gambar/DDS). Tekstur eksternal tidak selalu ada di arsip."

**Vehicle workshop / native masking / debadge**

- Panel copy: transforms & lightbar are only persisted to GLB/project, "belum ditulis sebagai part/siren YFT"; native export only deactivates triangles of the selected LOD's hidden main meshes, bones/collision/rig untouched, "Berlaku untuk LOD yang dipilih, bukan pencocokan otomatis semua LOD. Simpan sebagai file baru dan uji di game."
- `'Transform harus berupa angka terbatas; scale 0,001–100.'`; `'Buka kendaraan terlebih dahulu.'`; `'Buka model utama terlebih dahulu.'`; `'Pilih mesh terlebih dahulu.'`; `'GLB melebihi 128 MB.'`; `'Proyek maksimum 1 MB.'`; `'Proyek tidak cocok dengan model utama.'`; `'Muat drawable/LOD dan extra yang sama seperti proyek.'`; `'Lightbar proyek tidak valid.'`.
- `maskResourceGeometry`: `'Resource tidak valid.'`, `'Sembunyikan minimal satu mesh model utama dahulu.'`, `'Pilihan mesh tidak cocok dengan resource asli.'`, `'Mesh berbagi index buffer. Sembunyikan semua mesh yang memakai buffer yang sama sebelum ekspor.'`, `'Buffer bersama tidak konsisten.'`, `'Tidak ada perubahan visual.'`.
- `removeVehicleParts`: `'Select at least one part to remove.'`, `'Too many disconnected parts (maximum 100,000).'` (in `analyzeDebadge`), `'Selection does not belong to this original YFT.'`, `'Some YFT drawables could not be read. Export is blocked to avoid leaving unreviewed geometry.'`, `'Overlapping index buffer ranges cannot be edited safely.'`, `'This part shares an index buffer with another geometry. Select the corresponding part too, or leave it unchanged.'`, `'Removing every visible part of <level> is blocked. Keep the vehicle body.'`, `'Removing every visible part is blocked. Keep the vehicle body.'`.
- Debadge UI: `'Choose Legacy YFT and optional YTD files.'`, `'Choose one base YFT and its optional _hi.yft (maximum 64 MB each).'`, `'Load at most 8 YTD dictionaries at a time.'`, `'Load one vehicle family at a time.'`, `'YTD input exceeds 64 MB.'`, `'Select a badge or part first.'`; warnings in the UI: "This is a high-detail file. Load the base YFT too to edit its other LODs.", "Matching _hi.yft is not loaded. Export will only change the loaded file.", "Missing textures: … Add the matching YTD. Geometry can still be selected.", "Red shows the complete selected component. If a badge is joined to the body, selecting it also selects that connected body mesh…". Export copy: "Exports a copy using the original filename. Multiple YFTs are saved as a ZIP with their original stream names. Rig, materials, textures and collision stay intact." README in ZIP: replace matching YFTs in a **copy** of the existing resource; keep original YTD and metadata.
- Debadge undo history drops the oldest entry beyond 50; part list shows 100 at a time; selection is preserved across file/drawable/LOD switches.

**Livery studio (`src/livery.js`)**

- `'Area UV harus berada di dalam atlas (0–100%).'`, `'File harus PNG yang valid.'`, `'PNG maksimum 4 megapixel.'`, `'PNG maksimum 16 MB.'`, `'Pilih tekstur atlas terlebih dahulu.'`, `'Tekstur tujuan berubah. Tutup dan buka kembali studio.'`, `'Aktifkan minimal satu slot.'`, `'PNG gagal dibuat.'`, `'Proyek maksimum 40 MB.'`, `'Proyek livery tidak valid.'`, `'Transform proyek tidak valid.'`, `'Desain proyek tidak valid.'`, `'Status slot tidak valid.'`, `'Gambar proyek tidak valid.'`, `'Gambar proyek terlalu besar.'`.
- Comment: "Slot adalah area persegi pada atlas, bukan deteksi panel kendaraan otomatis. Atur area UV sesuai template model sebelum menerapkan."; "Slot yang tumpang tindih dilukis sesuai urutan daftar."; "Setelah diterapkan, ekspor YTD dari editor untuk membawa tekstur ke game. Tidak mengubah mesh atau rig kendaraan."
- `unsavedItems()` label: "Livery studio · desain belum diterapkan/disimpan".

**Archives / explorer**

- `'Archive is empty or truncated.'`, `'Supported archives: GTA V RPF7, OIV and ZIP.'`, `'Encrypted RPF archives need GTA V encryption keys. Open an unencrypted OPEN RPF instead.'`, `'Invalid RPF directory size.'`, `'Invalid RPF name offset.'`, `'Invalid RPF entry name.'`, `'Invalid RPF folder range.'`, `'Invalid RPF file range.'`, `'Invalid RPF resource size.'`, `'RPF root is not a directory.'`, `'RPF folder nesting is too deep.'`, `'Cyclic or overlapping RPF directory.'`, `'Invalid RPF filename.'`, `'RPF contains unreachable entries.'`, `'Duplicate archive path: …'`, `'Extracted file exceeds 128 MB.'`, `'Compressed file exceeds its declared size.'`, `'Invalid compressed archive data.'`, `'Select an archive file.'`, `'Encrypted archive entry is not supported.'`, `'File exceeds extraction limit of 128 MB.'`.
- ZIP: `'ZIP end record was not found.'`, `'Multi-part, ZIP64 or oversized ZIP directory is not supported.'`, `'Invalid ZIP directory entry.'`, `'Invalid ZIP entry length.'`, `'Multi-part ZIP entries are not supported.'`, `'ZIP filenames must use UTF-8 or ASCII.'`, `'ZIP64 or invalid file offset.'`, `'ZIP symbolic links are not supported.'`, `'ZIP directory size mismatch.'`, `'Password-protected ZIP files are not supported.'`, `'ZIP compression method is not supported.'`, `'ZIP local header mismatch.'`, `'ZIP filename mismatch.'`, `'ZIP file overlaps its directory.'`, `'ZIP checksum mismatch.'`.
- `writeRpf`: `'Select up to 65534 files for RPF.'`, `'Invalid RPF file data.'`, `'RPF exceeds 128 MB.'`, `'File/folder path collision.'`, `'Encrypted scripts / resources over 16 MB cannot be rebuilt.'`, `'Too many RPF directory entries.'`, `'RPF filename table exceeds 64 KB.'`, `'RPF output exceeds 128 MB.'`; sidebar note: "RPF7: OPEN / unencrypted. OIV & ZIP: Stored / Deflate. Extraction and rebuilt archives: up to 128 MB."
- `folderArchive`: `'Choose a folder with 1–65534 files.'`, `'Choose one folder at a time.'`, `'Duplicate folder path: …'`, `'Select a folder file.'`, `'File exceeds extraction limit of 128 MB.'`.
- Archive UI: `'Drop one RPF, OIV or ZIP archive.'`, `'Editor file limit is 64 MB.'`, `'Viewer file limit: 64 MB.'`, `'Archive entry limit reached.'`, `'Edited file data limit: 128 MB.'`, `'Existing path: <path>; use Replace file.'`, `'Added file limit: 64 MB.'`, `'Replacement limit: 64 MB.'`, `'Replacement must have the same extension.'`, `'Export limit: 128 MB. Extract individual files instead.'`, `'Code editor limit: 2 MB.'`, `'Archive inspection limit: 64 MB. Extract this file separately.'`, `'Archive has changed. Reopen the file.'`, `'This file is not UTF-8 text. Choose Hex to inspect binary data.'`, `'OIV has no assembly.xml; package cannot be installed by OpenIV.'`, `'Manifest is too large to display (limit: 1 MB).'`, `'Invalid assembly.xml.'`; nested archive status: "Nested archive opened. Export edits separately, then replace the RPF in its parent."
- Explorer textures comment: "Preview one dictionary at a time: sibling YTDs often contain alternative ped skins."; cap 64 MB per YTD / 96 MB total; returns at most one entry.

**File Manager / preview**

- `'File Manager tersedia di aplikasi desktop DITASHA Editor.'`; `'Maksimum 10 tab folder.'`; `'Minimum 1 tab…'` not present; `'Pilih file YDD/YDR karakter terlebih dahulu.'`; `'Ini item pakaian, bukan karakter. Pilih YDD model badan/freemode dulu.'`; `'Belum ada karakter referensi. Pilih YDD tubuh/freemode terlebih dahulu, lalu klik Jadikan referensi badan.'`; `'Referensi gagal: …'`; `'Gagal mengganti tekstur 3D: …'`; `'YTD gagal dimuat: …'`; `'Gambar tidak dapat dipreview.'`; `'Tidak ada file yang cocok.'`; `'Pemilihan output dibatalkan. Rencana tetap tersedia.'`.
- Preview: `'Preview tidak tersedia: <message>'`, `'Geometri model tidak tersedia.'`, `'Tidak ada submesh valid. Periksa format model dan decoder YDD/YDR.'`, `'Referensi karakter harus YDD atau YDR.'`, `'Mesh karakter tidak ditemukan pada referensi.'`; comment "An unavailable companion must not hide readable geometry."; "Derive cutout/blend from actual loaded YTD alpha; placeholder grey material remains opaque when a sampler has no matching texture."; "Keep the current diffuse if the selected dictionary lacks a match."; "One owned preview at a time; selecting a different file releases its WebGL context, controls, decoded resources and observer before displaying the next."
- Settings: `localStorage['ditasha-file-preview-options']` — thumbnail/page size ∈ {50,100,250}, batch ∈ {8,12,16}, GPU high-performance toggle; page size in queries is `250` or `100` only.
- FM copy in UI: sorting copies into a new folder with original names, pairs grouped, "Hasil belum menjadi resource siap ensure."; output folder must be outside the source; each run creates a new output folder; max 100 sample entries shown in the plan.

**Converter**

- `'YTD maksimum 256 MB; format lain 64 MB.'`, `'Format input tidak sesuai konversi.'`, `'Gambar maksimum 16 megapixel.'`, `'Format gambar tidak tersedia.'`, `'Model harus memiliki 1–1.000.000 vertex.'`, `'GLB melebihi 128 MB.'`, `'Input YTD harus gambar/DDS maksimum 64 MB.'`, `'Tekstur melebihi 128 MB.'`; UI: `'Nama YTD: a–z, angka, _ atau -.'`, `'Hasil batch melebihi 128 MB.'`; copy: "YTD / DDS: tanpa kompresi, satu mipmap. GLB: mesh & UV saja; tanpa rig, animasi atau material GTA."; "Hasil dapat disimpan satu per satu atau sebagai ZIP."
- `src/asset-tools.js`: `createYtd`: `'Pilih 1–4096 tekstur.'`, `'Dimensi/data tekstur tidak valid.'`, `'Nama tekstur harus a–z, angka, _, + atau -: …'`, `'Nama/hash tekstur duplikat: …'`, `'Hasil YTD melebihi 128 MB.'`; `readDds`: `'Header DDS tidak valid.'`, `'DDS cube/volume belum didukung.'`, `'Dimensi DDS tidak didukung.'`, `'DDS mendukung DXT1, DXT3, DXT5, BC7 FourCC atau RGBA/BGRA 32-bit.'`, `'Data DDS terpotong.'`, `'DDS pixel format belum didukung.'`; `zipFiles`: `'Batas ZIP tidak valid.'`, `'Jumlah file ZIP tidak valid.'`, `'Nama/path file tidak aman: …'`, `'File duplikat: …'`, `'Data ZIP tidak valid.'`, `'Hasil ZIP melebihi X MB.'` (stored entries, UTF-8 flag, CRC32).

**Cross-cutting**

- `decodeResource` transfers the `ArrayBuffer` to the worker; callers keep pristine copies (`original = input.slice(0)` in debadge, fresh `arrayBuffer()` per read elsewhere). Resource jobs time out at 45 s (180 s for `optimize-ytd`).
- `src/project-context.js`: `setProject(workspace, name)` stores a sanitized 100-char basename and dispatches `ditasha:project` only on change; workspaces used by these files: `archives`, `files`, `vehicles`, `modelviewer`, `compressor` (via `openModels`/debadge/archive-ui/file-manager).
- `scene-studio.js` embeds the vehicle workshop project in its own project files (`vehicle: getVehicle?.()`), applies it with `loadVehicle(p.vehicle, true)` for validation then `loadVehicle(p.vehicle)` on open, and calls `markVehicleSaved?.()` on save.
- `asset-workshop-ui.js` runs once at startup and must run after mounts to find `#vehicleWorkshop`, `.scene-studio`, etc.

---

## 6. Photo Booth

This section documents the existing read-only implementation of the Photo Booth, character/clothing/freemode workshops, emote/YCD stack, and tools workspace. All paths are relative to `C:\Users\Administrator\Documents\Ditasha Editor`; line counts refer to the current files. Behavior and limits are taken from code and UI strings, not from assumptions.

### 6.1 Photo Booth architecture and data flow

#### 6.1.1 Entry point, ownership, and lifecycle

- `src/photo-booth-ui.js` (3510 lines) exports `mountPhotoBooth({ nav, activate, download, toast })` and returns `{ root, setActive(value), importFiles }`.
- `src/tools-ui.js` mounts it as `photoBooth = mountPhotoBooth({ nav, activate, download, toast })`; `activate(next)` toggles `photoBooth.root.hidden`, calls `photoBooth.setActive(next === 'photobooth')`, and maps the page id `'photobooth'` to the workspace label “Photo Booth” (`src/tools-ui.js`).
- `mountPhotoBooth` creates a nav button, inserts the large workspace `root` after the nav, appends `#pbExportDialog` to the body, and lazily initializes WebGL in `ensure()`.
- `setActive(true)` calls `ensure()`, starts the first-activation emote-vault restore (`vaultRestoring = guard(loadSavedEmotes).finally(...)`), attaches the transform gizmo, calls `setControls()` and `resize()`, and starts `requestAnimationFrame(tick)`.
- `setActive(false)` cancels the movie, closes `#pbExportDialog`, exits fullscreen (`setExpanded(false)`), detaches the gizmo, marks actors/playback stopped, resets the rAF timer, and stops the loop.
- Fullscreen mode toggles `.pb-expanded` on `.pb-stage`; `minimizePeds`, `minimizeEmote`, and `showFullscreenEmotes` hide non-essential chrome; `Escape` collapses the stage. `#pbEmotePlay` proxies to `#pbPlay`.
- `#pbClear` empties the booth (stage, decoded assets, textures, external clips, catalog, selection, filters, motion) but does **not** clear the emote vault or the preset library.

#### 6.1.2 Renderer, scene, camera, lights, and studio

`ensure()` in `src/photo-booth-ui.js` lazily builds:

- `THREE.WebGLRenderer` with `antialias`, `alpha`, `preserveDrawingBuffer`, `localClippingEnabled`, sRGB output, and `PCFSoftShadowMap` shadows.
- `Scene`, `stage` group, `HemisphereLight` (intensity 2), key `DirectionalLight` (`0xfff1df`, intensity 3, shadows, 1024 map, bias `-0.0005`, normalBias `0.02`), fill `DirectionalLight` (`0xcbdcff`, intensity 1.5), `GridHelper` floor, and studio via `changeStudio()`.
- `PerspectiveCamera(35)`, `OrbitControls`, `TransformControls` (helper from `getHelper()`), pointer-down raycast for actor selection while moving, `ResizeObserver`, and a `webglcontextlost` handler.

`render()`:

- Clear color comes from `#pbBackground` / `#pbTransparent`.
- Floor/grid is visible only when the grid toggle is checked, not transparent, and the studio is `plain`; the studio group is hidden when transparent.
- For custom map studios a clipping plane (`studioClipPlane`) is applied, offset 1.5 behind the target.
- Gizmo visibility follows the transform controls; camera FOV/roll come from `movie.view`; light position comes from `shadowAngle`, `distance`, and `height`; light intensities are scaled by `#pbLight`.
- Shadow color/bias/radius/mode update from the movie view: `hard` → `BasicShadowMap`, `pcf` → `PCFShadowMap`, otherwise `PCFSoftShadowMap`; `shadowSize` updates the shadow map size.
- `createBoothViewCulling()` updates `#pbCullStats`.
- When `movie.view.fisheye` is true, rendering goes through `fisheyeRenderer.render(...)`; otherwise `renderer.render(scene, camera)`.

`fit(direction)` computes the bounds of a `Box3` corner cloud with `fitPhotoshoot(..., zoom = 0.98)`; `#pbFront` / `#pbBack` call it with `(0,0,-1)` / `(0,0,1)`.

Studio catalogue (`src/booth-studio.js`, `src/booth-locations.js`):

- `BOOTH_STUDIOS`: `catalogue` (“Studio Katalog · warm”), `loft` (“Editorial Loft · daylight”), `neon` (“Neon Gallery · midnight”), the seven `LOCATION_STUDIOS`, and `plain` (“Polos / grid”).
- `createBoothStudio(id)` validates the id, delegates location ids to `createBoothLocation(id)`, returns an empty `Group` for `plain`, and otherwise builds original procedural geometry (cyclorama, floor, set pieces, glowing softbox faces, neon/warm materials). `disposeBoothStudio(root)` disposes geometries, materials, and material textures, then removes the root. No game or remote assets are used.
- `LOCATION_STUDIOS`: `hood`, `living`, `office`, `police`, `beach`, `bedroom`, `bathroom`. `createBoothLocation(id)` builds each set from stylised primitives (`mesh`, `box`, `cyl`, `ball` helpers; canvas sign textures skipped when `document` is absent; plants, windows, chairs, desks, and location-specific dressing such as the beach sand/water/palms, hood road/buildings, bathroom tiles/fixtures, bedroom furniture, living-room sofa, police/office desks and signs). All meshes cast and receive shadows except signs.
- `changeStudio(preparedStudio)` in `photo-booth-ui.js`: value `custom:<packId>:<index>` builds the map studio with `buildMapStudio(...)` (or uses a pre-built `preparedStudio`); otherwise `createBoothStudio(value)`. It disposes the old studio, adds the new one, applies studio settings, reports vertices/warnings, and merges warnings into the issue list. `applyStudioSettings()` handles `#pbStudioCutaway`, `#pbStudioY` (`|y| ≤ 50`), and `#pbStudioYaw` (`|yaw| ≤ 360`).
- `importStudio(inputs)` accepts up to 16 studio packs, total ≤2000 files and ≤512 MB, label ≤80 characters; expands with `expandStudioFiles`, prepares each with `prepareStudioPack({ id: crypto.randomUUID(), label, files }, decodeResource)`, refreshes `updateStudioOptions()`, and selects `custom:<id>:0`. `#pbGtaStudio` calls `installedStudioFiles()`.

#### 6.1.3 Assets, actors, rigging, and scene rebuild

Asset records created by `importFiles` carry fields like `{ id, name, kind, category, matte, visible, referenceOnly, rigChoice, file, offset, yaw, owner, motion, scale, attach, hiddenSlots, ... }`. Kinds: `ped`, `vehicle`, `vehicle-part`, `clothing`, `accessory`, `object`.

Actor rules (`src/booth-actors.js`):

- `createActorMotion()` → `{ pose: 'relaxed', clip: '', time: 0, playing: false, speed: 1 }`.
- `actorForAsset(assets, asset)`: `ped`/`vehicle`/`object` act for themselves; `vehicle-part` resolves to its owner vehicle; all other kinds resolve to their owner ped, falling back to the asset itself.
- `advanceActorMotion(motion, delta, duration = 4)` advances only when `motion.playing`, clamps each call to `0.1 s`, multiplies by `speed`, and wraps `time` modulo `duration`. Invalid delta/duration throws `'Waktu animasi tidak valid.'`.
- `validateActorMotion(motion)` requires a known `BOOTH_POSES` id or `'clip'`, finite `time ≥ 0`, and speed `0.1–3`.

`rebuild({ fitCamera = true })` in `src/photo-booth-ui.js` assembles the stage:

- Builds one `THREE.Group` per actor in `actorFrames`; clears `rigReport` (`skinned`, `static`, `transfers`, `sources`), `textureReport`, `liveGrip`, and attachment status.
- `family = freemodeFamily(owner.name) || freemodeFamily(a.name)`; rig candidates are sorted with `referenceOnly` drawables first, then by rig length.
- `weightSources` are the owner's ped/reference-only drawables in the same freemode family attached to High LOD skinned geometry.
- `referenceOnly` assets are skipped for staging; GLB assets add `gltf.scene`; drawable selection (`drawable === -1` = all) is honoured.
- Unskinned clothing on a ped can receive weights via `transferSkinWeights`; rig selection calls `selectBoothRig(..., { choice: owner.rigChoice || 'auto', allowApproximate: auto, modelName })`.
- Skinned meshes bind a new `THREE.Skeleton` with identity matrices and `frustumCulled = false`; static meshes stay static; meshes get `userData.boothNative = true`. Unskinned geometry with a `boneIndex` attaches to `rig.bones[g.boneIndex]`.
- `applyMorphPack` is applied only for ped owners on geometry whose name matches `/head|face/i` (asset/geometry/diffuse name), using the owner's stored appearance and morph pack.
- Geometry attributes built: position, normal, UV/UV1, index, skin index/weight. Textures are selected from asset-local `boothOwner`, then override keyed by `JSON.stringify([dictionary || '', name])`, then `resolveBoothTexture(...)`; missing textures add warnings like `'<asset>: tekstur <name> belum ditemukan'` and appear in `textureReport`.
- Material creation uses `previewMaterialAlpha(g, t, a.name, modelPreviewAlpha(g))` and `createModelMaterial` (white or `0xa7b1c0`, roughness 0.75, alphaTest/transparent/depthWrite), `setSurfaceMaps(surfaceReferences(g))`, and vehicle livery through `liveryReference(g)` / `ditashaLiveryUv` / `setVehicleLivery`; `vehiclePreviewIndices` removes geometry weighted to hidden vehicle bones.
- Attachments: non-ped/vehicle/vehicle-part/object assets with `attach !== 'auto'` resolve a bone in the owner's non-rigid visible roots with `findBoothAttachmentBone(roots, a.attach)`. If `grip` is true, `createBoothGrip(a.root, bone, actorFrame)` stores `a.liveGrip`; otherwise `bone.attach(a.root)`. Status becomes `'Terikat · ' + bone.name`; a missing bone shows `'Belum terikat: pilih pemilik ped / skeleton tangan yang cocok'` and hides rigid props.
- Applies per-asset offsets/scale/yaw/pitch/roll, computes `baseHeight = boothHeight(photoshootPoints([frame]))`, rescales to `targetHeightCm` if set (clamped 0.01–100), calls `syncGrips()`, sets cast/receive shadows, tracks `animatedMeshes`, calls `applyPreviewLooks()`, and caches rest transforms with `captureBoothRest(stage)` (excluding bones under rigid props).
- Refreshes pickers, clips, pose select, asset list, controls, issues, and status; finally calls `fit()` or `render()`.

#### 6.1.4 Import pipeline and external bridges

`importFiles(files, assetKind, category = 'auto', options = {})`:

- Validates `options.targetActorId` must be a ped; `referenceOnly` requires a current actor; `object` only accepts `.glb`.
- Splits models (`.ydd|ydr|yft|glb`) and textures (`.ytd|dds|png|jpg|jpeg|webp`).
- Limits: max **1000 texture files**, `MAX_BOOTH_MODELS = 100` models, **1 GB** model bytes total, **64 MB** per model, **5,000,000 vertices** (`MAX_BOOTH_VERTICES`).
- Optional vehicle metadata is parsed by `vehicleModManifest` from `.meta` files (≤2 MB each); texture-parent files are detected with `isTextureParentFile` and `parseTextureParents` (≤2 MB, ≤4096 relations).
- `.glb` goes through `parseGlb`: ≤64 MB, magic `0x46546c67`, URL modifier allows only `blob:`/`data:` (embedded resources), `GLTFLoader.parseAsync`. Other formats go through `decodeResource(ext, arrayBuffer)` + `defaultDrawableSelection(drawables)`.
- `options.singleActor` (used by the freemode character import): first non-`.yft` file is primary; other files become `accessory` if the name matches `/hair_|teef_|\.yft$/i`, otherwise `clothing`; all are owned by the primary with zero offset. `.yft` in ped imports becomes accessory/other owned by the matching-stem primary. `groupBoothVehicles` groups mod parts and assigns offsets.
- Textures load through `loadVehicleTextures([file], refs, { decode, image: imageData, existing: textures })`; vehicle scope comes from `vehicleTextureTarget`, otherwise `outfitTextureTarget`; merged with `mergeVehicleTextures`; each texture is tagged with `boothOwner`. Total decoded texture bytes capped at **1024 MB**.
- On success: saves motion, pushes assets, selects the first new `ped`/`vehicle`/`object`, loads motion, rebuilds, and reports warnings. On failure: disposes pending GLBs.

UI inputs feeding `importFiles`:

- `#pbPed` → `ped`; `#pbVehicle` → `vehicle`; `#pbVehiclePart` → `vehicle-part`; `#pbClothes` → `clothing`; `#pbAccessory` → `accessory`; `#pbProp` → `accessory` with category `'prop'` (forces `grip = true` and `attach = 'SKEL_R_Hand'`).
- `OUTFIT_CATEGORIES` buttons (`data-import-outfit`) pass their type/category.
- Folder inputs: `#pbVehicleFolderInput` (ydd/ydr/yft/ytd/glb/meta → vehicle), `#pbFolderInput` (model/textures → clothing with `#pbImportCategory`), `#pbObjectInput` → object, `#pbInput` → selected kind/category.
- `#pbReplaceYtdInput` → `chooseReplacementYtd` / `replaceBoothTextureScope` (rejects warnings, 1024 MB, 1000 files; clears `textureOverride`, rebuilds).
- A dynamically created vehicle-texture folder button plus hidden directory input imports `vehicle-texture` files (textures + `isTextureParentFile`).
- `#pbTextureInput` → `texture`; drag/drop on root calls `importFiles([...files], kind, #pbImportCategory.value)`.

External bridges:

- `ditasha:character-to-booth`: imports `baseFiles` as a `ped` with `singleActor: true`, verifies `freemodeFamily(owner.name)` matches `preset.gender`, imports clothing files targeting that owner, stores `owner.characterPresetId`, `characterAppearance`, `characterMorphPack`, rebuilds, and invokes `onComplete`.
- `ditasha:clothing-outfit-to-booth`: requires a current ped owner, imports clothing, collects `outfitLayerWarnings`, invokes `onComplete`.
- `#pbSavedOutfits` uses `window.ditashaClothing` (`listOutfits`, `list`, `previewRead`), `resolveOutfitEntries`, and `freemodeImportName`.
- `#pbSavedCharacters` uses `window.ditashaCharacters.list()`.
- `mountFreemodeCharacter({ container: root.querySelector('.pb-assets'), guard, importFiles, setStatus })` is mounted from `src/freemode-character.js`.

#### 6.1.5 Pose and emote playback (procedural, GLB, YCD, clocks, loop)

Procedural poses (`src/photo-booth-pose.js`):

- `BOOTH_POSES` ids/labels: `relaxed`, `catalog`, `wave`, `walk`, `dance`, `rest`.
- `boothBoneRole(name)` normalises the bone name, detects side (`skel/left/mixamorigleft` vs `skelr/right/mixamorigright`), and maps roles: `Arm` (upperarm/leftarm/rightarm, excluding forearm), `Forearm` (forearm/lowerarm), `Thigh` (thigh/upleg), `Calf` (calf/lowerleg/leftleg/rightleg), `head` (`skelhead`, `^head$`, `mixamorighead`), `chest` (spine2/spine3/spine02).
- `boothPoseAngles(pose, time)` throws `'Pose tidak dikenal.'` / `'Waktu pose tidak valid.'`; `rest` returns `{}`; other poses return per-role angles in degrees, driven by constant offsets or sine waves (`wave` right forearm, `walk` legs/arms, `dance` arms/chest/head).
- `captureBoothRest(root)` caches rest quaternion/position/scale plus role per bone.
- `applyBoothPose(bones, pose, time, worldBasis)` restores rest transforms first, then applies rotations. Arm bones aim toward an elbow-derived target direction in world basis using a quaternion delta, with local-axis rotation fallback.

Clip binding (`src/photo-booth-ui.js`):

- `clipsFor(actor)` combines GLB animations from the owner's non-rigid assets (`id = a.id + ':' + i`, label `a.name + ' / ' + clip.name`) with `externalClips` imported from GLB/YCD emotes.
- `updateClips()` filters by `#pbClipSearch`, rebuilds `#pbClip`, calls `clipPicker.sync()`, hides `#pbClipField` when empty, increments `emoteGeneration`, and starts `emoteBinding = bindClips(...)`; binding failures are appended to `emoteIssues` (capped at 200).
- `bindClips(clips, actor, generation, hydrated, refresh)` selects clips for pose `'clip'`; resolves each through `emoteCatalog.peek(selected)` or `emoteCatalog.load(selected)`; stops/uncaches old mixers; restores the rest pose once via `applyBoothPose(rest, 'rest', 0)` (comment: resetting every frame bypasses the cached property mixer and erases constant YCD translations/paused rotations); roots are GLTF scenes or `userData.boothRig` holders of the owner's non-rigid assets; `boundClip = selected.ycd ? ycdAnimationClip(selected.ycd, root) : selected.clip`; tracks whose node name does not exist under the root are filtered out; creates `THREE.AnimationMixer(root)` with `userData.actor = owner.id`, plays the action, and sets `#pbTime.max` to the clip duration (or 4); calls `applyPose()` / `setControls()` on refresh.
- `settleEmotes()` awaits the pending `emoteBinding` chain and rethrows `emoteBindingError`.

`applyPose()`:

- For every actor, gathers bones under its frame.
- If pose is `'clip'`: actors with no own mixers get `applyBoothPose(bones, 'rest', 0)`, plus `applyFacialEmotePreview(...)` when the selected clip is a native YCD (`chosen.nativeYcd || chosen.ycd`); then `mixer.setTime(m.time)`.
- Otherwise mixers stop and `applyBoothPose(bones, m.pose, m.time, actorFrameWorldQuaternion)` runs.
- `stage.updateMatrixWorld(true)`, `syncGrips()`, `loadMotion({ controls: false })`; updates `#pbRigStatus` (skinned/static/transfer counts + up to two source names; YCD bound count or facial-preview note; static-pose hint), `#pbTime`, `#pbTimeLabel`, play button text/aria, `syncEmoteHeader()`, then `render()`.

Clocks and loop:

- `tick(now)` (rAF) stops when `!active`; reschedules itself; when `!busy && !movie.playing && now - last > 33`, computes a delta clamped to `0.1 s`, advances every actor whose `motion.playing` is true via `advanceActorMotion(motion, delta, clipDuration || 4)`, and, if any actor moved, sets `playbackAt = now` and calls `applyPose()`.
- `catchUpPlayback(now = performance.now())` is anchored to wall-clock `playbackAt`, clamps elapsed to `1000 ms`, and steps each actor in increments of at most `0.1 s` (keeping `actor.motion.time`).
- `#pbPlay.onclick`: toggles `playing`; when starting it calls `catchUpPlayback`, refreshes clips if pose is `'clip'`, resets `last = 0`, saves motion, applies pose, and sets `playbackAt`.
- `#pbPlayAll`: saves motion, sets all actors `playing = true`, resets `last`, calls `updateClips()`, `applyPose()`, and `playbackAt = performance.now()`. `#pbPauseAll` first catches up playback, then stops all actors and applies pose.
- `#pbTime.oninput` pauses and seeks; `#pbSpeed` is 0.1–3 and saves motion; `#pbPose` change stops playback, resets time, saves motion, refreshes clips, applies pose, and updates controls; quick-pose buttons dispatch change and Play; `#pbResetPose` returns to `relaxed` and calls `fit()`.
- Playback loop is wrapped per actor: `advanceActorMotion` wraps time modulo clip duration or 4 s; `mixer.setTime` handles GLB/YCD clip evaluation, including YCD loopRange/clamped sampling (`src/ycd.js`).

YCD/emote stack:

- `src/ycd.js`: read-only GTA V Legacy YCD decoder (`readYcd`) and `ycdAnimationClip(source, root)` conversion to Three tracks.
- `src/emote-catalog.js`: lazy decoded-source catalogue, fingerprint dedup, and LRU cache for active playback.
- `src/emote-import.js`: expands `.ycd`/`.glb` files and `.zip` archives into eligible emote files.
- `src/emote-vault.js`: IndexedDB saved-emote vault with SHA-256 IDs, chunk storage, and integrity verification.

`decodeEmote` / `importEmoteFiles` in `photo-booth-ui.js`:

- `decodeEmote(file, prefix)` (≤64 MB): `.ycd` → `readYcd(arrayBuffer)` → entries `{ ycd, clip: { name, duration, tracks: [] }, id: prefix + ':' + i, label: file.name + ' / ' + clip.name }`, plus `warnings`, `values`, `memoryBytes`; `.glb` → `parseGlb`, requires 1–256 animations, entries `{ clip, id, label }`, `memoryBytes`, `values`, then disposes the GLB.
- `importEmoteFiles(inputs)` uses `expandEmoteFiles`, assigns prefix `'external:' + ++clipSerial` per file, calls `emoteCatalog.add(file, prefix)`, skips duplicates, pushes `externalClips`, refreshes `clipFiles` from `emoteCatalog.sources`, and autosaves via `emoteVault.save(file, decoded.source.key)` when `#pbEmoteAutoSave` is checked; warnings are capped at 200. On the first new clip it clears search, sets pose `'clip'`, time 0, `playing = false`, sets the current actor's `motion.clip`, refreshes clips, applies pose, and refreshes controls.
- Vault UI: `#pbEmoteSaveAll`, `#pbEmoteLoadSaved` (`loadSavedEmotes`, 2000 files / 512 MB), `#pbEmoteClearSaved` (confirm then `emoteVault.clear()`), `#pbEmoteFolderInput`, and `#pbEmoteAutoSave` persisted at `localStorage['ditasha.emote.autoSave']`; `vaultStatus()` renders counts.
- Emote picker (`src/booth-emote-picker.js`) hides the native `#pbClip` `<select>` and shows `details#pbClipPicker` with a grid of up to 90 options per page (9×10), `role="radiogroup"`/`radio`, `aria-checked`, pagination, Escape/arrow navigation, outside-click close, and resync via select `change` and `MutationObserver`; the native select remains the source of truth.
- Facial fallback (`src/booth-facial-emote-preview.js`): `emotePreviewKind(label)` matches labels containing `cough` variants; `canPreviewFacialEmote` requires a head/chest role; `applyFacialEmotePreview` is a small deterministic rest-relative head/chest pulse. Code comments explicitly state it is a labelled fallback, not a GTA facial-morph decoder or accurate YCD retargeting.

#### 6.1.6 Movie timeline, camera keyframes, video export, and PNG export

Timeline model (`src/booth-movie.js`, 130 lines):

- `MOVIE_DEFAULTS`: `fov 35`, `roll 0`, `fisheye false`, `fill 1`, `ambient 1`, `keyColor '#fff1df'`, `fillColor '#cbdcff'`, `height 5`, `distance 5`, `shadowBias -0.0005`, `normalBias 0.02`, `shadowSize 1024`, `shadowMode 'soft'`, `shadowRadius 1`, `power 1`, `shadowAngle 37`, `shadowStrength 1`, `shadows true`.
- Ranges: `fov 10–175`, `roll ±180`, `fill 0–4`, `ambient 0–4`, `height 0.1–30`, `distance 0.1–30`, `shadowBias ±0.02`, `normalBias 0–0.2`, `shadowRadius 0–5`, `power 0.3–3`, `shadowAngle 0–360`, `shadowStrength 0–1`.
- `validateMovieFrame(f)` validates `position` and `target` as three finite values with `|n| ≤ 10000`, distance ≥0.001, numeric ranges, hex colors, booleans, shadow size 512/1024/2048, shadow mode `soft|pcf|hard`.
- `validateMovie(s)` requires version 1, `duration 1–120`, `fps 24|30`, size `1280x720|1920x1080|1080x1920|1080x1080`, interpolation `linear|smooth|cut`, `time ∈ [0,duration]`, at most 64 keys with strictly increasing times inside the duration, and valid key frames/views.
- `setMovieKey(keys, time, frame)` replaces keys within `1e-5`, caps at 64, sorted by time.
- `sampleMovie(keys, time, mode = 'smooth')`: clamps outside the key range; `cut` uses the previous key; linear/smooth (`u = u²(3−2u)`) interpolates numbers (roll and shadowAngle angle-wrapped), colors per channel, and position/target; discrete fields (`fisheye`, `shadows`, `shadowSize`, `shadowMode`) change at the next marker.

Movie panel (`src/booth-movie-ui.js`, 309 lines):

- `mountBoothMovie({ root, getFrame, applyFrame, sample, layout, notify, exportVideo })` appends `#pbMoviePanel` and manages duration/fps/size/interpolation, playhead/scrub, markers, add/update/delete key, preview play using rAF + wall clock, camera/lens and light/shadow fields, an animate-emote checkbox, export/cancel with `AbortController`, and progress/status.
- Keys are quantized to frame time on add/update; delete removes keys within half a frame; duration change is rejected if any key lies past the new duration (`'Durasi 1–120 detik. Hapus/pindahkan titik di luar durasi baru terlebih dahulu.'`).
- `snapshot()` validates current settings; `restore(state)` restores fields and applies the view; `seek(t)` samples keys, applies the camera frame, and calls `sample(t, old, animate)`; export calls `exportVideo({ settings: snapshot(), animate, signal, progress, seek })`. Returns getters plus `snapshot/restore/seek/pause/cancel/toggle/setTime/status`.

Bridge in `photo-booth-ui.js`:

- `getMovieFrame(defaults)` returns `{ ...(defaults ? MOVIE_DEFAULTS : movie.view), position, target, power, shadowAngle, shadowStrength, shadows }` from DOM/camera.
- `applyMovieFrame(frame, draw)` sets camera/target (nudging Z if coincident), light/shadow values, FOV, uses a `movieApplying` guard, and renders.
- `sampleMovieActors(at, previous, animate)` stores `movieBase = motion.time - previous * speed`, computes `phase = (base + at * speed) mod duration` (clip duration or 4), stops playback flags, and calls `applyPose()`.
- `exportMovie({ settings, animate, signal, progress, seek })` disables controls, resizes the renderer to the movie size, calls `recordBoothVideo({ canvas, duration, fps, signal, progress, frame: t => seek(t) })`, and downloads `ditasha-photo-booth-video.webm`.

Video encoding (`src/booth-video.js`, `src/booth-webm.js`, `src/webm-duration.js`):

- `recordBoothVideo` validates duration `1–120 s` and fps `24|30`; if `VideoEncoder`/`VideoFrame` exist, uses WebCodecs VP8 (`isConfigSupported`, 8 Mbps, `latencyMode: 'realtime'`, `ceil(duration*fps)` frames in microseconds, keyframe every `fps*2`, queue backpressure when >3, abort checks, 120 MB cap), then `muxBoothWebm(chunks, { width, height, fps, duration })`. Otherwise it falls back to `recordRealtimeVideo`.
- Realtime fallback needs `canvas.captureStream` and `MediaRecorder`; codec preference `video/webm;codecs=vp9`, `vp8`, `webm`; `captureStream(0)` + `track.requestFrame`; 8 Mbps; aborts if `document.hidden` (`visibilitychange`) with `'Ekspor dihentikan karena jendela disembunyikan...'`; caps at 120 MB; schedules frames at `start + next * 1000 / fps`; patches duration with `fixWebmDuration`.
- `muxBoothWebm` writes EBML header, Info (TimecodeScale 1e6, Duration ms, `DITASHA` app strings), Tracks (`V_VP8` + dimensions), and SimpleBlock clusters (5 s max cluster span, monotonic timestamps, first chunk must be keyframe, total ≤120 MB, dimensions 1–1920, seek-less).
- `fixWebmDuration(input, seconds)` validates seconds `(0,120]` and bytes ≤128 MB, walks EBML headers to Segment/Info, rejects WebMs containing a SeekHead (`0x114d9b74`), reads TimecodeScale and existing Duration, patches a 4/8-byte Duration in place or inserts a float64 Duration and rewrites Info/Segment VINT sizes.
- Fisheye (`src/booth-fisheye.js`) lazily builds a 512 px `WebGLCubeRenderTarget` (Linear filters, no mipmaps, LinearSRGB), `CubeCamera(0.001, 1000)`, `ShaderMaterial`, and a fullscreen quad. The equidistant shader maps pixel radius to angle `r * fov * 0.5`; outside the circle it outputs `outsideAlpha`; it renders the six cube faces from the view camera and then the quad. `dispose()` releases target, geometry, and material.

PNG export (`exportPhoto` in `photo-booth-ui.js`):

- Runs under `guard`; awaits `settleEmotes`, pauses movie/actors, applies pose, saves camera aspect/position/target, sets `capturing = true`, forces `pixelRatio 1`, resizes renderer and camera aspect to the target size, renders, calls `renderer.domElement.toBlob(..., 'image/png')`, and downloads `ditasha-photo-booth.png`; status is `'Foto tersimpan.'` / `'Simpan dibatalkan.'`; `finally` always restores via `resize()`.
- `exportSizes`: `portrait` (`1080x1350`, `3000x4000`), `landscape` (`1920x1080`, `4000x3000`), `square` (`2048x2048`, `3000x3000`). `#pbCapture` pauses actors, selects orientation from the current `#pbSize`, and opens `#pbExportDialog`; `#pbExportConfirm` calls `exportPhoto(size)`; `#pbStageCapture` proxies `#pbCapture`.

Legacy standalone Photoshoot (`src/photoshoot.js`, `src/photoshoot-framing.js`): an older dialog separate from the Photo Booth workspace; see §6.1.9 and the per-file reference in §6.3.

#### 6.1.7 Preset library storage and scene snapshot/restore

`src/booth-library.js` (425 lines):

- `validateBoothScene(record)`:
  - Optional `movie` validated with `validateMovie`; `version === 1`; `assets` array of 1..`MAX_BOOTH_MODELS` (100); `textureFiles` ≤1000 and `clipFiles` ≤2000; total source files ≤512 MB.
  - Studio: built-in `BOOTH_STUDIOS` id or `^custom:[a-z0-9-]{1,80}:\d{1,4}$`; background `^#[0-9a-f]{6}$`; light 0.3–3; booleans for transparent/floor/shadows; size one of `1080x1350`, `1920x1080`, `2048x2048`, `3000x4000`, `4000x3000`, `3000x3000`; shadowStrength 0–1; shadowAngle 0–360; `packs` ≤16 with unique `id` matching `^[-a-z0-9]{1,80}$`, label ≤80, non-empty files (ymap/ytyp/ydr/ydd/ytd; YTD ≤256 MB, others ≤64 MB), total ≤2000 files; a custom studio id must reference an existing pack or validation fails with `'Sumber studio preset hilang.'`; `studioY |≤50|`, `studioYaw |≤360|`, `cutaway` boolean.
  - Per asset: `file` ≤64 MB; extension glb/ydd/ydr/yft; valid `kind`; `object` must be `.glb` with `ownerIndex: null`; `offset` 3 finite values `|≤100|`; scale 0–100; yaw/pitch/roll `|≤360|`; category in allowed list or `OUTFIT_CATEGORIES`; rigChoice `auto|reference|freemode-male|freemode-female`; referenceOnly boolean; targetHeightCm 1–1000; textureOverride string ≤2048; textureParents array ≤4096 with names `^[a-z0-9_(). -]{1,128}$`; matte/groupCollapsed/grip booleans; label ≤60; vehicleOffBones ≤64 strings ≤128; vehicleModel/vehicleSlot/vehicleBone strings ≤128; vehicleAlt boolean; `validateActorMotion`; `motion.clip` string ≤256; `hiddenSlots` ≤64 strings ≤64; `oldId` safe integer; `ownerIndex` null or a valid non-self index whose kind is `vehicle` for `vehicle-part`, otherwise `ped`.
  - `textureFiles` ≤1000, each ≤256 MB, ext ytd/dds/png/jpg/jpeg/webp; `textureOwners` same length with null or valid asset index; `clipFiles` ≤2000, each ≤64 MB, ext glb/ycd, name prefix `^external:\d+$`.
- `mapSourceFiles(record, fn)` maps asset/texture/clip/pack file references.
- `createBoothLibrary(provider = indexedDB)`: IndexedDB database `ditasha-photo-booth-library` version 2 with stores `scenes` (keyPath `id`) and `sourceChunks` (keyPath `[bundle, file, part]`, index `bundle`); `CHUNK_BYTES = 1 MB`.
- `save(record, onProgress)`: validates; deduplicates identical `File` objects by identity; streams each file as 1 MB `ArrayBuffer` chunks into `sourceChunks` with progress; verifies byte lengths; stores metadata only after all chunks commit, with `_binary = { version: 1, bundle, files: [{ name, type, size, lastModified, parts }] }`; discards the previous bundle after the new metadata commits; on any failure discards the new bundle and maps quota/IO errors to a user-facing message, leaving the old preset intact. Returns the id.
- `list()` returns `{ id, name, updated, thumbnail }` sorted newest first. `get(id)` hydrates: legacy Blob presets are validated directly; binary presets validate `_binary` version/bundle/files (≤5100 files, each ≤256 MB, total ≤512 MB), reconstruct `File`s after verifying every chunk length (error `'<name>: data preset tidak lengkap. Preset tidak dihapus.'`), remap `$boothFile` refs, and validate. `remove(id)` deletes metadata and bundle chunks.
- Handles `onversionchange`, `onblocked`/`onerror` with `'Tutup jendela DITASHA lain lalu coba lagi.'`.

UI (`photo-booth-ui.js`):

- `snapshotScene()` (version 1): pauses movie, `saveMotion()`, renders a 160×200 PNG thumbnail data URL, serializes assets with `oldId`/`ownerIndex`, texture file/owner indices, clip files, studio settings (including custom pack files), movie snapshot, and name.
- `restoreScene(record)`: validates via `validateBoothScene`, decodes assets (`parseGlb`/`decodeResource`), enforces the vertex cap, remaps owners and clip ids, reloads textures (`loadVehicleTextures`/`mergeVehicleTextures`), rebuilds a new emote catalog with alias remapping, restores studio packs and stages `buildMapStudio` for custom studios, and swaps state only after success. Then restores DOM controls/studio, `loadMotion`, `rebuild`, `resize`, `fit`, `movie.restore(record.movie || defaults)`, and `settleEmotes()`. Status: `'Preset dibuka · N peringatan tekstur/emote…'` or `'Preset dibuka. Pose tiap ped dipertahankan; playback dijeda.'`. On failure it disposes the staged studio and pending GLBs.
- `refreshLibrary()` lists records filtered by `#pbLibrarySearch` with 128 px thumbnails and buttons “Buka preset” (`data-library-load`) and “Hapus preset” (`data-library-remove`); `#pbLibrarySave` saves `snapshotScene()` with progress then refreshes.

#### 6.1.8 Custom map studio

`src/booth-map-studio.js` (282 lines):

- `expandStudioFiles(inputs)`: accepts a `.zip` ≤512 MB (via `openArchive`, extracts entries matching `\.(ymap|ytyp|ydr|ydd|ytd)$`, YTD ≤256 MB, others ≤64 MB) or loose files with the same filter/limits; errors if >2000 files or >512 MB total (`'Studio maksimal 2000 file / 512 MB.'`, `'Pilih resource studio dengan YMAP/YTYP, model dan YTD (maksimal 512 MB).'`).
- `prepareStudioPack(pack, decode)`: decodes every `.ymap`/`.ytyp` via `decode('map-meta', buffer)` into `{ ...pack, maps: [{ name, entities }], archetypes }`; ≤256 maps and ≤50,000 archetypes; requires at least one map.
- `studioEntityMatrix(e)` composes position/quaternion (inverted for MLOs)/scale and conjugates by rotation X `-π/2` for the Z-up game basis.
- `buildMapStudio(pack, index, decode, { maxTextureBytes = 256 MB, cutawayPlane })`: maps archetype hashes (ambiguous archetype throws); recursively visits LOD 0/5 entities (MLO children, max 2048 instances, cycle/size >8 error, dynamic entity sets warned); matches `.ydr`/`.ydd` by `hashName(stem)` against archetype asset or `drawableDictionary` (ambiguous/missing → warnings like `'Model <hex> ambigu|belum tersedia'`); requires at least one instance; decodes unique models with a 4,000,000 source-vertex cap; gathers `modelTextureReferences`; matches `.ytd` dictionaries by archetype texture hash or model stem; decodes `texture-index` filtered to referenced names then `texture-set` within the 256 MB decoded texture budget, tagging textures with their dictionary; builds shared geometry/material caches, High LOD (or first) geometry, resolves diffuse/embedded textures, warns `'Tekstur <name> belum tersedia.'`, applies alpha through `modelPreviewAlpha`/`modelAlphaMode` and `createModelMaterial` (DoubleSide, transparent blend, alphaTest cutoff), `setSurfaceMaps`, emissive materials for shader hashes `emissive`, `emissive_alpha`, `emissive_additive` (white emissive, intensity 0.8), and optional cutaway clipping (`clippingPlanes`, `clipShadows`); total vertices ≤4,000,000; centers X/Z on the bounding box and grounds Y; returns root with `userData = { decodedBytes, vertices, warnings, studioMap: true }`; disposes caches on error.

#### 6.1.9 Extras and supporting utilities

- `src/booth-textures.js`: `resolveBoothTexture(name, textures, embedded, assetId, ownerId, sourceName, parents)` priority: asset-local (`boothOwner === assetId`) → same owner (`boothOwner === ownerId`) → unscoped (`boothOwner == null`, with embedded textures). `replaceBoothTextureScope(state, ownerId, file, decoded)` replaces files/owners/textures for a scope and throws `'YTD tidak berisi tekstur yang dapat dibaca.'` on empty decode. `vehicleTextureTarget(file, candidates, textures, parents)` uses `textureDictionaryFamily`, returns null for `vehshare`, then unique family match, parent chain (`textureParentChain`), unique same-folder match, or diffuse-texture references. Other ped scopes never leak into a lookup.
- `src/booth-rig.js`: `freemodeFamily(name)` (`mp_f_freemode` → `'female'`, `mp_m_freemode` → `'male'`), `nativeSkinRequirement(skin)` (`max used index + 1`), `selectBoothRig(ownRig, skin, candidates, { family, choice = 'auto', allowApproximate = false, modelName })`. Order: own skeleton (`auto`), candidate skeletons (`auto`/`reference`), then freemode reference templates by gender/choice. Name/tag remapping only when `ownRig` exists; validates all weighted indices; warns on approximate head (“Auto Head Skeleton” remapping `head_*` weights to template `SKEL_Head`) and last-resort approximate fallback; never silently maps unrelated numeric indices.
- `src/booth-weight-transfer.js`: `transferSkinWeights(targetPositions, source, { maxDistance = 0.09, cellSize = 0.09, minCoverage = 0.995 })` — spatial hash of source vertices, nearest-source-vertex four-influence copy, normalises weights; returns `null` if limits/types fail (targets >150,000, sources >300,000, maxDistance >0.25, minCoverage <0.95), if any target vertex has no source within maxDistance, or coverage < `minCoverage`.
- `src/booth-vehicles.js`: `vehicleModManifest(sources)` (custom XML reader rejecting >2 MB, DOCTYPE/ENTITY, >50,000 nodes, depth >64; extracts kit visible mods and variation vehicle→kit links), `groupBoothVehicles(pending, existing, manifest)` (classifies mod parts via manifest or `_hi` base, assigns `vehicleSlot`/`vehicleBone`/`vehicleOffBones`/`vehicleAlt`, disables duplicate non-alt parts in one owner+slot, spaces new vehicles by 1.5), `vehiclePreviewIndices(g, rig, hiddenNames)` (drops triangles whose three vertices are fully weighted to hidden bones).
- `src/booth-outfits.js`: `MAX_BOOTH_MODELS = 100`, `MAX_BOOTH_VERTICES = 5,000,000`, `MAX_BOOTH_MODEL_BYTES = 1 GB`, `OUTFIT_CATEGORIES` (17 categories with labels and kinds), `outfitCategory(name, requested = 'auto', kind = 'clothing')`, `outfitLabel(id)`, `boothVertexCount(asset)` (referenceOnly counts 0), `outfitTextureTarget(...)` (matches folder-batch textures to models by stem/folder, identity key, referenced names, single candidate, or fallback).
- `src/booth-attachments.js`: `isRigidBoothProp(asset)` (`category === 'prop' || grip === true`), `findBoothAttachmentBone(roots, name)` (exact name, or right/left hand via tags 57005/18905 or `rightHand`/`leftHand` patterns), `createBoothGrip(root, bone, frame)` (anchor group under actor frame, copies the hand's world matrix relative to the frame), `updateBoothGrip({ anchor, bone })`.
- `src/booth-clipping-check.js`: `outfitLayerWarnings(assets, ownerId)` emits conservative Indonesian warnings for category pairs `tops/torso`, `vest/tops`, `pants/shoes`, `hat/hair` among visible non-referenceOnly assets of the owner; category-based risk only, not geometric proof.
- `src/booth-transform.js`: `boothHeight(points)`, `setBoothHeight(actor, cm)` (finite 1–1000 cm, `actor.baseHeight > 0`, resulting scale 0.01–100), `setBoothElevation(actor, cm)` (`|cm| ≤ 10000`, sets `offset[1] = cm / 100`).
- `src/booth-look.js`: `applyBoothMatte(root, enabled)` reversible preview matte override; caches original roughness/metalness/envMapIntensity/clearcoat/sheen/specular in `material.userData.boothOriginalLook`, forces roughness 1 and the other parameters to 0, restores on disable; never changes texture alpha/pixels.
- `src/booth-view-culling.js`: `createBoothViewCulling()` returns `(root, camera, enabled = true) → { visible, total }`; sets `frustumCulled` only on visible non-skinned meshes, counts via a synthetic `Frustum`, and never sets `visible = false` so off-screen shadow casters remain.
- `src/booth-props.js`: `GTA_HAND_PROPS` (12 `[model, label]` pairs) — identifiers only; no geometry/textures are bundled.
- `src/photoshoot.js` / `src/photoshoot-framing.js`: older standalone Photoshoot dialog (own WebGL renderer, 2D compositing canvas, presets `ped` angles `[-28,0,28]` and `clothing` `[-28,180,28]`, three/single layout, sizes 1920×1080 / 2048×1152 / 3000×2000, title/caption ≤100/160, background/logo images ≤20 MB and ≤32 MP, front direction, elevation ±40, zoom 50–600%, PNG export `ditasha-photoshoot.png`). `photoshootPoints` collects only vertices used by non-degenerate visible triangles inside drawRange; `fitPhotoshoot` projects them into the camera basis, computes projected bounds with 0.94 margin and depth, and clamps distance ≥ `depth + 0.001`.

### 6.2 Major section outline of `src/photo-booth-ui.js`

`src/photo-booth-ui.js` is the central 3510-line module; approximate line ranges from the current file:

- **76–101** — `export function mountPhotoBooth({ nav, activate, download, toast })`; nav button, large `root.innerHTML` workspace template, export dialog, `nav.after(root)`.
- **103–175** — fullscreen/minimise helpers (`minimizePeds`, `minimizeEmote`, `showFullscreenEmotes`, `setExpanded`), stage chrome.
- **~177–240** — central state: renderer/scene/camera/controls/stage/floor/studio/gizmo; `assets`, `textures`, `maps`, `rest`, `mixers`, `externalClips`, `emoteIssues`, `animatedMeshes`, `time`, `token`, `selectedActor`, `actorFrames`, `textureFiles`, `textureOwners`, `clipFiles`, `clipSerial`, `emoteCatalog = createEmoteCatalog({ decode })`, `emoteBinding`, `emoteGeneration`, `emoteBindingError`, `studioPacks`, `currentStudioId = 'catalogue'`, `studioClipPlane`, `library = createBoothLibrary()`, `emoteVault = createEmoteVault()`, `fisheyeRenderer = createBoothFisheye()`, `movie = mountBoothMovie({...})`.
- **241–321** — `vaultStatus`, `loadSavedEmotes`, emote-vault controls (`#pbEmoteSaveAll`, `#pbEmoteLoadSaved`, `#pbEmoteClearSaved`, `#pbEmoteAutoSave`, folder input).
- **323–427** — movie bridge: `getMovieFrame`, `applyMovieFrame`, `sampleMovieActors`, `exportMovie`.
- **429–651** — actor/view helpers: `actors`, `currentActor`, `saveMotion`, `loadMotion`, `syncEmoteHeader`, `actorPicker`, `syncPedFields`, `applyPreviewLooks`, `syncGrips`, `updateTransform`, `updateIssues`, `setStatus`, `guard`.
- **653–963** — controls and studio: `setControls`, `syncStageActor`, `attachTransform`, `selectPed`, `updateStudioOptions`, `changeStudio`, `applyStudioSettings`, `importStudio`, `setExpanded`, `chooseStudio`.
- **965–1219** — rendering: `ensure`, `resize`, `render`, `fit`, `textureMap`, `nativeRig`, `clearStage`.
- **1220–1539** — `rebuild({ fitCamera })`: staging, rigs, materials, textures, attachments, transforms, rest capture, UI refresh.
- **1540–1727** — clip/pose pipeline: `clipsFor`, `updateClips`, `bindClips`, `settleEmotes`, `applyPose`.
- **1728–2265** — asset list and GLB parsing: `assetList`, `disposeGlb`, `parseGlb`.
- **2266–2698** — `importFiles` (and related import validation/grouping).
- **2699–2817** — `propCatalog`, `chooseReplacementYtd`.
- **2818–2995** — `decodeEmote`, `importEmoteFiles`.
- **2996–3058** — `catchUpPlayback` and playback controls (`pbPlay`, `pbResetPose`, `pbTime`, `pbPlayAll`, `pbPauseAll`, size/speed/pose handlers).
- **3059–3194** — `exportPhoto`, `exportSizes`, `exportSizeOptions`, `previewExportSize`, export dialog wiring, and the rAF `tick`.
- **3195–3510** — preset library (`refreshLibrary`, `snapshotScene`, `restoreScene`), library save/refresh/search handlers, import/character/outfit bridges, settings/light/background handlers, drag/drop, and the final return `{ root, setActive, importFiles }`.

### 6.3 Per-file reference — Photo Booth modules

Assigned files: every `src/booth-*.js`, `src/photo-booth-pose.js`, `src/photo-booth-ui.js`, `src/photoshoot*.js`, and `src/webm-duration.js` (28 files).

#### `src/booth-actors.js` (28 lines)

- **Purpose:** actor motion defaults, owner resolution, time stepping, and motion validation.
- **Exports:** `createActorMotion()`, `actorForAsset(assets, asset)`, `advanceActorMotion(motion, delta, duration = 4)`, `validateActorMotion(motion)`.
- **How it works:** `createActorMotion` returns `{ pose: 'relaxed', clip: '', time: 0, playing: false, speed: 1 }`. `actorForAsset` returns `ped`/`vehicle`/`object` assets as their own actor, maps `vehicle-part` to its owner vehicle, and maps all other kinds to their owner ped (falling back to self). `advanceActorMotion` advances only if `playing`, clamps each delta to 0.1 s, multiplies by speed, and wraps modulo duration (`'Waktu animasi tidak valid.'` on bad inputs). `validateActorMotion` requires a `BOOTH_POSES` id or `'clip'`, finite `time ≥ 0`, and speed 0.1–3.
- **Connections/caveats:** imported by `photo-booth-ui.js` for playback and by `booth-library.js` via `validateActorMotion`. `clip` string and `playing` boolean are not validated here (scene validation checks `motion.clip` length).

#### `src/booth-attachments.js` (51 lines)

- **Purpose:** attach rigid props/accessories to ped hand bones without polluting animation roots.
- **Exports:** `isRigidBoothProp(asset)`, `findBoothAttachmentBone(roots, name)`, `createBoothGrip(root, bone, frame)`, `updateBoothGrip({ anchor, bone })`.
- **How it works:** rigid prop = `category === 'prop' || grip === true`. Bone search matches exact name, or for hand names/side patterns (`SKEL_R_Hand`/`SKEL_L_Hand`/`rightHand`/`leftHand`) also accepts userData tags 57005 (right) / 18905 (left) or `rightHand`/`leftHand` bone names. `createBoothGrip` creates an anchor `Group` named `'Rigid prop grip'` under the actor frame and parents the prop root to it; `updateBoothGrip` copies the hand bone's world matrix relative to the actor frame each sync, keeping prop skeletons outside the actor's animation hierarchy.
- **Connections/caveats:** used in `rebuild` and `syncGrips` in `photo-booth-ui.js`; only bones, and the hand shortcut is limited to the listed name/tag patterns. A missing bone makes rigid props hidden and shows `'Belum terikat: pilih pemilik ped / skeleton tangan yang cocok'`.

#### `src/booth-clipping-check.js` (13 lines)

- **Purpose:** conservative clothing-layer overlap hints.
- **Exports:** `outfitLayerWarnings(assets, ownerId)`.
- **How it works:** considers visible, non-`referenceOnly` assets owned by `ownerId`; emits warnings for category pairs `tops/torso`, `vest/tops`, `pants/shoes`, `hat/hair` (Indonesian warning strings).
- **Connections/caveats:** called from the outfit-to-booth bridge in `photo-booth-ui.js`; category-based only — overlap is a risk hint, not proof of triangle clipping (stated in comment).

#### `src/booth-emote-picker.js` (85 lines)

- **Purpose:** accessible paginated emote grid over the native clip `<select>`.
- **Exports:** `mountEmotePicker(select)` → `{ sync, panel }`.
- **How it works:** hides the native select and inserts `details#pbClipPicker.pb-emote-picker` after it; builds up to 90 buttons per page (9×10 grid) with `role="radiogroup"`/`radio` and `aria-checked`; selecting a button sets the select value, dispatches `change`, and closes. Pagination buttons are hidden for ≤90 options. Summary shows the selected option text or `'Pilih emote'`; Escape closes; arrow keys move focus; outside pointerdown closes; listens to select `change` and a `MutationObserver` to redraw; opening jumps to the current selection's page.
- **Connections/caveats:** native select remains the single source of truth; used by `photo-booth-ui.js` (`clipPicker.sync()` after `updateClips`). Button labels use the text after the last `' / '`. Comment/implementation leaves the document-level pointerdown listener attached.

#### `src/booth-facial-emote-preview.js` (36 lines)

- **Purpose:** tiny labelled fallback gesture for facial-only “cough” emote labels.
- **Exports:** `emotePreviewKind(label)`, `canPreviewFacialEmote(bones, label)`, `applyFacialEmotePreview(bones, label, time)`.
- **How it works:** `emotePreviewKind` matches `cough|coughing` variants; `canPreviewFacialEmote` requires both the cough label and a head/chest role; the preview restores head/chest rest quats, uses a `sin(time*π*5)^2` pulse to bend head 0.16 rad and chest 0.07 rad about the forward axis, adds a tiny sideways head sine, and updates matrices.
- **Connections/caveats:** invoked by `applyPose` when a native YCD clip is selected for an actor without its own mixer. Comments explicitly state this is not a GTA facial morph decoder or accurate YCD retargeting.

#### `src/booth-fisheye.js` (58 lines)

- **Purpose:** equidistant circular fisheye post-process for Photo Booth camera/video.
- **Exports:** `createBoothFisheye()` → `{ render(renderer, world, view, fov, alpha), dispose() }`.
- **How it works:** lazily creates a 512 px `WebGLCubeRenderTarget` (Linear filters, no mipmaps, LinearSRGB), `CubeCamera(0.001, 1000)`, a `ShaderMaterial`, and a fullscreen quad. `render` copies the view camera position/quaternion/near/far to the cube camera, renders the cubemap, then runs the fragment shader mapping screen radius `r` to angle `r * fov * 0.5`; pixels outside the unit circle receive `outsideAlpha`; tone-mapping/color-space chunks are included. `dispose` releases target, quad geometry, and material.
- **Connections/caveats:** used in `render()` when `movie.view.fisheye` is true. Heavier than normal rendering (six cube faces per frame at 512 px, no MSAA on the target).

#### `src/booth-library.js` (425 lines)

- **Purpose:** preset validation and chunked IndexedDB persistence for Photo Booth scenes.
- **Exports:** `validateBoothScene(record)`, `createBoothLibrary(provider = indexedDB)` → `{ list, save, get, remove }`.
- **How it works:** `validateBoothScene` enforces `version 1`, 1–100 assets, movie/studio/asset/texture/clip/file field ranges (see §6.1.7), owner-index consistency (vehicle-part→vehicle, others→ped, never self), allowed extensions, and total ≤512 MB. IndexedDB `ditasha-photo-booth-library` v2 stores metadata in `scenes` (keyPath `id`) and binary files in `sourceChunks` (keyPath `[bundle, file, part]`, index `bundle`) in 1 MB chunks. `save` validates, deduplicates `File`s by object identity, writes all chunks with progress, verifies byte lengths, commits scene metadata with `_binary { version: 1, bundle, files }`, then discards the previous bundle; failures abort the new bundle and keep the old preset. `get` hydrates legacy Blob records or validates `_binary` metadata (≤5100 files, each ≤256 MB, total ≤512 MB), reads every chunk verifying exact length, rebuilds `File`s, remaps `$boothFile` refs, then validates. `remove` deletes metadata and chunks. Handles `versionchange` close and blocked/error messages.
- **Connections/caveats:** used by `snapshotScene`/`restoreScene`/`refreshLibrary` in `photo-booth-ui.js`; imports `validateMovie` and `validateActorMotion`. Failed save leaves previous preset intact; incomplete presets report `'<name>: data preset tidak lengkap. Preset tidak dihapus.'`; concurrent-window lock error `'Tutup jendela DITASHA lain lalu coba lagi.'`; validation is strict about studio sizes/ids and asset owner indexes.

#### `src/booth-locations.js` (249 lines)

- **Purpose:** built-in stylised location studio geometry.
- **Exports:** `LOCATION_STUDIOS`, `createBoothLocation(id)`.
- **How it works:** `LOCATION_STUDIOS` lists `hood`, `living`, `office`, `police`, `beach`, `bedroom`, `bathroom` (labels “Hood · urban block”, “Ruang tamu”, “Kantor”, “Kantor polisi”, “Pantai”, “Ruang tidur”, “Kamar mandi”). Each set is built from original Three.js primitives via helpers (`mesh`, `box`, `cyl`, `ball`, `sign`, `plant`, `window`, `chair`, `desk`): beach sand/water/sky/foam/sun/palms/umbrella/towel; hood road/buildings/windows/road lines/lamp/postbox/basketball hoop/sign “THE BLOCK”; bathroom tiles/sink/mirror/shower/bathtub/toilet/sign “STUDIO BATH”; bedroom bed/pillows/nightstand/lamp/wardrobe/window/plant; living sofa/rug/table/window/plant/lamp/shelf/sign “HOME / STUDIO”; police and office share desks/windows with police blue stripe, “POLICE / BRIEFING” sign, badge, noticeboard vs office shelves/books, “CREATIVE OFFICE” sign, plants. All meshes except signs cast/receive shadows.
- **Connections/caveats:** delegated from `createBoothStudio` in `booth-studio.js`; `sign` skips canvas texture creation if `document` is absent. Decorative geometry only (no game/remote assets, collision, or map accuracy).

#### `src/booth-look.js` (26 lines)

- **Purpose:** reversible preview-only matte look for materials.
- **Exports:** `applyBoothMatte(root, enabled)`.
- **How it works:** traverses materials, caches originals in `material.userData.boothOriginalLook`; when enabled forces roughness 1, metalness/envMapIntensity/clearcoat/sheen/specular to 0; when disabled restores cached values; sets `needsUpdate`.
- **Connections/caveats:** called by `applyPreviewLooks` in `photo-booth-ui.js` when `asset.matte` is toggled. Changes material params only — never texture pixels or alpha.

#### `src/booth-map-studio.js` (282 lines)

- **Purpose:** builds a renderable studio from GTA resource files (YMAP/YTYP + YDR/YDD + YTD).
- **Exports:** `expandStudioFiles(inputs)`, `prepareStudioPack(pack, decode)`, `studioEntityMatrix(e)`, `buildMapStudio(pack, index, decode, { maxTextureBytes = 256 MB, cutawayPlane })`.
- **How it works:** detailed in §6.1.8: ZIP/loose expansion with size/count caps; `map-meta` decode; archetype hash mapping; LOD 0/5 entity traversal with MLO recursion (depth 8, cycle detection, warning for dynamic entity sets); model lookup by hashed stem vs archetype asset/drawableDictionary; texture dictionary resolution via `texture-index`/`texture-set` filtered by referenced names under the 256 MB budget; shared caches; High/first LOD; material/alpha/emissive handling; optional cutaway clipping plane; centering/grounding; `userData { decodedBytes, vertices, warnings, studioMap }`; caches disposed on error.
- **Connections/caveats:** imports helpers from `archives.js`, `model-material.js`, and texture utilities; used by `changeStudio` and `prepareStudioPack` in `photo-booth-ui.js` (and `importStudio`). Limits and warnings listed in §5.5, §6.1.8 and §7.4; missing/ambiguous models/textures are warnings, not fatal (unless zero instances); only High/first LOD is rendered.

#### `src/booth-movie.js` (130 lines)

- **Purpose:** camera/light keyframe timeline model and validation.
- **Exports:** `MOVIE_DEFAULTS`, `validateMovieFrame(f)`, `validateMovie(s)`, `setMovieKey(keys, time, frame)`, `sampleMovie(keys, time, mode = 'smooth')`.
- **How it works:** defaults/ranges listed in §6.1.6; validates frames (position/target 3 finite values `|≤10000|`, distance ≥0.001, numeric ranges, hex colors, booleans, shadow size/mode) and movies (version 1, duration 1–120, fps 24/30, sizes `1280x720|1920x1080|1080x1920|1080x1080`, interpolation, time in range, ≤64 strictly increasing keys). `setMovieKey` replaces near-duplicate keys within `1e-5` and sorts. `sampleMovie` clamps outside keys, supports `cut`, `linear`, `smooth` (`u²(3−2u)`), wraps roll/shadowAngle angles, interpolates color channels and vectors, and holds discrete lens/shadow fields until the next key.
- **Connections/caveats:** imported by `booth-movie-ui.js` and `booth-library.js`; `photo-booth-ui.js` uses `MOVIE_DEFAULTS`. Comment: original timeline code, no CodeWalker/Rockstar source copied; no audio.

#### `src/booth-movie-ui.js` (309 lines)

- **Purpose:** UI controller for the Photo Booth video camera/keyframe panel.
- **Exports:** `mountBoothMovie({ root, getFrame, applyFrame, sample, layout, notify, exportVideo })`.
- **How it works:** appends hidden `#pbMoviePanel`; owns duration/FPS/size/interpolation/time/keys/view/recording/raf state. Buttons add/update/delete keys (quantized to frame time, delete within half a frame), markers list keys, transport plays preview using rAF and wall clock, camera/lens/light/shadow fields edit `view`, animate-emote checkbox, export calls `exportVideo` with `AbortController` and progress/status; controls disabled while recording. `snapshot()` validates settings before returning; `restore(state)` repopulates fields; `seek(t)` samples keys, applies frame, and calls `sample(t, previous, animate)`; returns getters (`view`, `playing`, `recording`, `visible`, `size`, `time`) and methods (`snapshot`, `restore`, `seek`, `pause`, `cancel`, `toggle`, `setTime`, `status`).
- **Connections/caveats:** mounted by `photo-booth-ui.js` with its movie bridge callbacks; `layout()` callback hides/shows surrounding stage chrome. Duration change is rejected if keys lie past the new duration; export requires at least one key (per `snapshot` validation).

#### `src/booth-outfits.js` (114 lines)

- **Purpose:** Photo Booth outfit categories and vertex/texture target helpers.
- **Exports:** `MAX_BOOTH_MODELS = 100`, `MAX_BOOTH_VERTICES = 5,000,000`, `MAX_BOOTH_MODEL_BYTES = 1 GB`, `OUTFIT_CATEGORIES` (17 `[id, label, kind]` entries: prop, tops, undershirt, pants, shoes, bags, vest, torso, mask, hair, hat, glasses, ears, wrist, jewelry, decals, other), `outfitCategory(name, requested = 'auto', kind = 'clothing')`, `outfitLabel(id)`, `boothVertexCount(asset)`, `outfitTextureTarget(file, candidates, fallback, textures = [], references = () => [])`.
- **How it works:** `outfitCategory` respects an explicit non-auto requested category; otherwise maps GTA slot tokens (`jbib`→tops, `accs`→undershirt, `lowr`→pants, `feet`→shoes, `hand`→bags, `task`→vest, `uppr`→torso, `teef`→jewelry, `hair`→hair, `berd`→mask, `decl`→decals, `p_head`→hat, `p_eyes`→glasses, `p_ears`→ears, `p_lwrist`/`p_rwrist`→wrist) and names starting `w_`/`prop_` for accessories to `'prop'`, else kind-based fallback. `outfitLabel` resolves labels. `boothVertexCount` counts native geometry vertices and returns 0 for referenceOnly/missing. `outfitTextureTarget` pairs batch textures to a model by exact stem+folder, identity key, referenced texture names, single candidate, then fallback.
- **Connections/caveats:** imported by `photo-booth-ui.js`, `booth-library.js`, `booth-character` flows. Category mapping is filename/heuristic based.

#### `src/booth-props.js` (16 lines)

- **Purpose:** hand-prop identifier catalogue.
- **Exports:** `GTA_HAND_PROPS` (12 `[model, label]` pairs).
- **How it works:** static list only; comments state the identifiers are references and geometry/textures must come from user-owned files.
- **Connections/caveats:** imported by `photo-booth-ui.js` for the prop picker/catalogue (`propCatalog`). It is not a loader.

#### `src/booth-rig.js` (141 lines)

- **Purpose:** chooses and remaps a skeleton for imported skinned meshes.
- **Exports:** `freemodeFamily(name)`, `nativeSkinRequirement(skin)`, `selectBoothRig(ownRig, skin, candidates = [], { family, choice = 'auto', allowApproximate = false, modelName = '' } = {})`.
- **How it works:** imports `freemode-reference.json`. `freemodeFamily` detects `mp_f_freemode`/`mp_m_freemode`. `nativeSkinRequirement` computes `max(used weighted index) + 1`. `selectBoothRig`: without skin, returns own rig, else first candidate rig, else `[]`, with `source: 'rigid'`; with skin, option order is own skeleton (only `choice === 'auto'`), candidate rigs (`auto` or `reference`), then freemode reference template for the gender/choice. Name/tag remapping is only performed when `ownRig` exists; every weighted index must map; special warned remaps for “Auto Head Skeleton” (`head_*` weights to template `SKEL_Head`); last-resort warned approximate fallback uses a candidate/template rig without inventing index meaning. Returns `{ rig, indices, source, required, ... }` with a warning when approximate.
- **Connections/caveats:** used by `rebuild` in `photo-booth-ui.js` with `allowApproximate: choice === 'auto'`. Never silently binds unrelated numeric indices; without the mesh's own rig name/tag mapping is skipped; head fallback loses facial sub-bones.

#### `src/booth-studio.js` (159 lines)

- **Purpose:** built-in studio catalogue and geometry factory.
- **Exports:** `BOOTH_STUDIOS`, `createBoothStudio(id)`, `disposeBoothStudio(root)`.
- **How it works:** `BOOTH_STUDIOS` built-in ids plus `LOCATION_STUDIOS` and `plain`. Unknown id throws `'Studio tidak dikenal.'`. Location ids delegate to `createBoothLocation`; `plain` returns an empty group; `catalogue`, `loft`, and `neon` build original local procedural sets (cyclorama, floor, props, glowing softboxes, neon/warm materials) using `MeshStandardMaterial` with roughness 0.85. `disposeBoothStudio` disposes geometry, materials, and material textures then removes the root.
- **Connections/caveats:** imported by `photo-booth-ui.js` and `booth-library.js` (for allowed studio ids). No game/remote assets; cleanup must go through `disposeBoothStudio`.

#### `src/booth-textures.js` (80 lines)

- **Purpose:** Photo Booth texture-scope resolution and replacement helpers.
- **Exports:** `resolveBoothTexture(name, textures, embedded, assetId, ownerId, sourceName, parents = [])`, `replaceBoothTextureScope(state, ownerId, file, decoded)`, `vehicleTextureTarget(file, candidates, textures = [], parents = [])`.
- **How it works:** `resolveBoothTexture` tries asset-local textures (`boothOwner === assetId`), then same-owner (`boothOwner === ownerId && boothOwner !== assetId`), then unscoped (`boothOwner == null`) with embedded textures, using `resolveModelTexture(..., textureNameMatches, textureParentChain)`. `replaceBoothTextureScope` throws `'YTD tidak berisi tekstur yang dapat dibaca.'` on empty decode, then swaps files/owners/texture records for the owner scope. `vehicleTextureTarget` uses `textureDictionaryFamily`; returns `null` for `vehshare` so shared vehicle dictionaries never inherit a ped scope; then picks by unique family match (vehicle root), inherited parent chain, unique nearby folder, or diffuse texture references.
- **Connections/caveats:** imported by `photo-booth-ui.js` for asset/texture import and replacement. Scope isolation is deliberate: other ped scopes never enter a lookup.

#### `src/booth-transform.js` (24 lines)

- **Purpose:** actor height and elevation setters.
- **Exports:** `boothHeight(points)`, `setBoothHeight(actor, cm)`, `setBoothElevation(actor, cm)`.
- **How it works:** `boothHeight` measures the Y extent of provided points. `setBoothHeight` requires finite `cm` in 1–1000 and `actor.baseHeight > 0`, computes `cm / 100 / baseHeight`, rejects scales outside 0.01–100, and sets `actor.scale` plus `actor.targetHeightCm`. `setBoothElevation` requires `|cm| ≤ 10000` and writes `actor.offset[1] = cm / 100`.
- **Connections/caveats:** used by `updateTransform`/controls in `photo-booth-ui.js`; errors are Indonesian; requires prior measurement of `baseHeight`.

#### `src/booth-vehicles.js` (139 lines)

- **Purpose:** parse vehicle/mod metadata and trim hidden vehicle geometry for preview.
- **Exports:** `vehicleModManifest(sources)`, `groupBoothVehicles(pending, existing, manifest)`, `vehiclePreviewIndices(g, rig, hiddenNames)`.
- **How it works:** includes a small tolerant XML reader (`<Kits>`, `<variationData>`) that rejects >2 MB, DOCTYPE/ENTITY, >50,000 nodes, depth >64, mismatched/truncated XML; extracts kit visible mods (model, bone, slot/type, turnOffBones) and variation vehicle→kits. `groupBoothVehicles` classifies pending models as `vehicle-part` when the manifest or `_hi` name pairs them with a unique root vehicle; sets `vehicleAlt` when there is no manifest info; disables duplicate non-alt parts per owner+slot; spaces newly added vehicles by 1.5 units. `vehiclePreviewIndices` returns filtered triangle indices dropping triangles whose three vertices are fully weighted to hidden bones (weight > 0.999).
- **Connections/caveats:** imported by `photo-booth-ui.js` for `.meta` parsing and `rebuild`. Read-only metadata; unknown mods fall back to `_hi` stem matching; only fully-hidden triangles are dropped.

#### `src/booth-video.js` (151 lines)

- **Purpose:** exports the Photo Booth video recorder, preferring WebCodecs and falling back to MediaRecorder.
- **Exports:** `recordBoothVideo({ canvas, duration, fps, frame, signal, progress })`.
- **How it works:** validates `duration 1–120` and `fps 24|30`. WebCodecs path: requires `VideoEncoder`/`VideoFrame`, configures `vp8` at canvas size, 8 Mbps, `latencyMode: 'realtime'`, checks `isConfigSupported`, encodes `ceil(duration * fps)` frames with microsecond timestamps, forces a keyframe every `fps * 2`, waits when encode queue >3 (5 ms backoff), checks abort, caps chunks at 120 MB, then `muxBoothWebm(chunks, { width, height, fps, duration })`. Fallback `recordRealtimeVideo` requires `canvas.captureStream` and `MediaRecorder`, picks the first supported of `video/webm;codecs=vp9`, `vp8`, `video/webm`, uses `captureStream(0)` + `track.requestFrame` at 8 Mbps, aborts if `document.hidden` (visibilitychange listener) or signal aborts, caps at 120 MB, schedules frames at `start + next * 1000 / fps`, and calls `fixWebmDuration`.
- **Connections/caveats:** called by `exportMovie` in `photo-booth-ui.js`; imports `muxBoothWebm` and `fixWebmDuration`. No audio; realtime fallback is timing-sensitive and stops when the window is hidden; errors: `'Perekam video tidak tersedia di browser ini.'`, `'Encoder WebM tidak tersedia.'`, `'Ekspor dihentikan karena jendela disembunyikan...'`.

#### `src/booth-view-culling.js` (24 lines)

- **Purpose:** toggles Three.js frustum culling and reports visibility statistics.
- **Exports:** `createBoothViewCulling()` returning a function `(root, camera, enabled = true) → { visible, total }`.
- **How it works:** traverses visible non-skinned meshes, sets `mesh.frustumCulled = enabled`, and tests each mesh against a synthetic `Frustum` from the camera projection/view to count visible vs total.
- **Connections/caveats:** used by `render()` to update `#pbCullStats`; skinned meshes are skipped. Never sets `visible = false` because off-screen objects still need to cast shadows (comment).

#### `src/booth-webm.js` (128 lines)

- **Purpose:** minimal seek-less WebM muxer for ordered VP8 chunks.
- **Exports:** `muxBoothWebm(chunks, { width, height, fps, duration })`.
- **How it works:** validates options (width/height 1–1920, fps 24/30, duration 1–120), chunk list, monotonic timestamps within duration, first chunk keyframe, total ≤120 MB. Writes EBML header, Info (`TimecodeScale` 1e6, `Duration` in ms, app strings `DITASHA`), Tracks (`V_VP8`, dimensions), and clusters with SimpleBlocks; starts a new cluster when timestamps exceed a 5000 ms span.
- **Connections/caveats:** called from `booth-video.js`; VP8 only, no Cues/SeekHead (non-seekable), dimensions capped at 1920, 120 MB cap.

#### `src/booth-weight-transfer.js` (66 lines)

- **Purpose:** conservative skin-weight transfer for meshes already aligned in GTA model space.
- **Exports:** `transferSkinWeights(targetPositions, source, { maxDistance = 0.09, cellSize = 0.09, minCoverage = 0.995 } = {})`.
- **How it works:** validates target/source vertex counts (targets ≤150,000, sources ≤300,000), rig non-empty, skin arrays length `vertices * 4`, finite `cellSize > 0`, `maxDistance ∈ (0, 0.25]`, `minCoverage ∈ [0.95, 1]`; otherwise returns `null`. Hashes weighted source vertices into spatial cells; for each target finds nearest weighted source vertex within `maxDistance`; copies its four influences, normalises weights, and returns `{ indices, weights, rig, coverage }` only if every target vertex matched and coverage ≥ threshold, else `null`.
- **Connections/caveats:** called from `rebuild` for unskinned clothing on a ped. Single nearest source vertex (no triangle interpolation); all-or-nothing; assumes aligned model space and never reorders bones (comments).

#### `src/photo-booth-pose.js` (140 lines)

- **Purpose:** procedural pose definitions and rest-state application for bones that lack clips.
- **Exports:** `BOOTH_POSES`, `boothBoneRole(name)`, `boothPoseAngles(pose, time)`, `captureBoothRest(root)`, `applyBoothPose(bones, pose, time, worldBasis)`.
- **How it works:** `BOOTH_POSES` holds ids and Indonesian labels for `relaxed`, `catalog`, `wave`, `walk`, `dance`, `rest`. `boothBoneRole` maps normalized bone names to side-specific arm/forearm/thigh/calf/head/chest roles. `boothPoseAngles` validates pose/time, returns `{}` for `rest`, and otherwise returns axis-angle degrees, with sines for wave/walk/dance. `captureBoothRest(root)` stores rest quaternion/position/scale + role per bone. `applyBoothPose` restores all rest transforms, then applies rotations; arm bones aim the elbow direction using the actor's world basis quaternion delta with fallback axis rotation.
- **Connections/caveats:** used by `photo-booth-ui.js` (`applyPose`, `bindClips` rest reset, `captureBoothRest`) and `booth-actors.js` (`BOOTH_POSES`). Unknown bones get no role; angles are hand-authored approximations, not GTA animation retargeting.

#### `src/photo-booth-ui.js` (3510 lines)

- **Purpose:** the complete Photo Booth workspace: scene lifecycle, import, actors, rigging, textures, emotes, studio, movie, export, and preset library.
- **Exports:** `mountPhotoBooth({ nav, activate, download, toast })` returning `{ root, setActive(value), importFiles }`.
- **How it works:** see §6.1 for data flow and §6.2 for the line-level section outline. Major internal functions include `ensure`, `render`, `fit`, `resize`, `textureMap`, `nativeRig`, `clearStage`, `rebuild`, `clipsFor`, `updateClips`, `bindClips`, `settleEmotes`, `applyPose`, `assetList`, `disposeGlb`, `parseGlb`, `importFiles`, `propCatalog`, `chooseReplacementYtd`, `decodeEmote`, `importEmoteFiles`, `catchUpPlayback`, `tick`, `exportPhoto`, `snapshotScene`, `restoreScene`, `refreshLibrary`, `getMovieFrame`, `applyMovieFrame`, `sampleMovieActors`, `exportMovie`, `changeStudio`, `importStudio`, `updateStudioOptions`, `applyStudioSettings`, `actorPicker`, `selectPed`, `updateTransform`, `applyPreviewLooks`, `syncGrips`, `saveMotion`, `loadMotion`, `updateIssues`, `guard`, `setControls`, and `setExpanded`.
- **Connections/caveats:** imports nearly every `booth-*` module, `photo-booth-pose.js`, `ycd.js`, `freemode-character.js`, emote modules, `clothing-outfit-files.js`, `freemode-morph-pack.js`, `freemode-character-source.js`, `texture-parents.js`, `gta-install-ui.js`, `archives.js`, `resource-client.js` (`decodeResource`), `vehicle-surface.js`, `vehicle-textures.js`, `vehicle-livery.js`, `model-material.js`, `preview-texture-material.js`, `drawable-selection.js`, `converter.js` (`imageData`), `texture-memory.js`, `ui-icons.js`, Three.js, `OrbitControls`, `TransformControls`, and `GLTFLoader`. Caveats: `#pbClear` leaves vault/library untouched; `guard` serializes vault restore and imports and rejects when busy; `parseGlb` permits embedded-only resources; many hard limits are listed per module in §6.3 and summarised in §7.4.

#### `src/photoshoot-framing.js` (70 lines)

- **Purpose:** visible-vertex framing for the legacy Photoshoot dialog and Photo Booth `fit()`.
- **Exports:** `photoshootPoints(roots)`, `fitPhotoshoot(points, direction, up, aspect, fov, zoom)`.
- **How it works:** `photoshootPoints` updates world matrices, traverses visible meshes, honours `drawRange`, collects only vertices referenced by non-degenerate triangles, and transforms them to world space (`'Tidak ada mesh untuk difoto.'` when empty). `fitPhotoshoot` builds the camera basis from `direction`/`up`/aspect/fov, projects points to find the projected center and half-extents, sets distance = max projected extent / 0.94 margin / zoom (`zoom` supplied as a fraction where applicable), computes depth as half the Z extent, and clamps distance ≥ `depth + 0.001` so camera never passes through geometry.
- **Connections/caveats:** imported by `photoshoot.js` and `photo-booth-ui.js`. Ignores invisible meshes and unused vertices; zoom only pulls the camera closer up to the depth floor.

#### `src/photoshoot.js` (343 lines)

- **Purpose:** legacy standalone multi-angle “Photoshoot” dialog (not the Photo Booth workspace).
- **Exports:** `mountPhotoshoot({ container, id, getSource, download, toast })`.
- **How it works:** appends a launch button; clicking requires a visible mesh in `getSource().objects` or toasts `'Buka model ped atau pakaian dan pasang teksturnya terlebih dahulu.'`. Lazily creates a reusable `#photoshootDialog` with its own `WebGLRenderer`, lights, camera, and 2D compositing canvas. Controls: preset `ped` (`angles [-28,0,28]`) or `clothing` (`[-28,180,28]`), layout `three`/`single`, sizes 1920×1080 / 2048×1152 / 3000×2000, title/caption (max 100/160), colors, transparent, background image, logo image (PNG/JPG/WebP ≤20 MB, ≤32 MP via `createImageBitmap`), front direction (`camera`/`+Z`/`−Z`/`+X`/`−X`), elevation −40..40, zoom 50–600%, per-angle sliders −180..180, reset. `open(source)` clones objects, removes `Points`/`Line` guides, decomposes matrices, clones materials via `copyVehicleSurface`/`copyVehicleLivery`, forces `wireframe = false`, gathers `photoshootPoints`, and renders. `render()` fills background/cover image unless transparent, computes panel width/top margin/height (single uses 0.96 width), renders each angle with a cloned camera oriented via `fitPhotoshoot`, copies renderer output into the 2D canvas, draws fitted title/caption and top-left logo, and shows status `'W × H · PNG'`. `psExport` converts canvas to PNG blob and downloads `ditasha-photoshoot.png` (status `'Photoshoot tersimpan.'` / `'Simpan dibatalkan.'`); closing clears cloned materials and cancels pending work.
- **Connections/caveats:** imports `photoshoot-framing.js`, vehicle surface/livery helpers; dialog is reused; `busy` blocks close/cancel during export; zoom >100% may crop.

#### `src/webm-duration.js` (121 lines)

- **Purpose:** adds a finite Duration to seek-less MediaRecorder WebM output.
- **Exports:** `fixWebmDuration(input, seconds)`.
- **How it works:** validates seconds `(0, 120]` and input bytes ≤128 MB; parses EBML variable-width IDs/sizes (`vint`), locates Segment and Info, rejects any file containing a SeekHead (`0x114d9b74`), reads `TimecodeScale` and any existing Duration; patches a 4- or 8-byte float Duration in place or inserts a new float64 Duration element and adjusts the Info/Segment VINT size fields.
- **Connections/caveats:** called by the realtime fallback in `booth-video.js`. Handles only simple seek-less WebM; malformed/truncated headers throw Indonesian errors; no cluster remuxing.

---

## 7. Characters, clothing, emotes, and tools

### 7.1 Characters, clothing, and freemode flows

#### 7.1.1 Appearance interchange and Character Maker

- `src/character-appearance.js` bridges editor character data to/from `illenium-appearance` JSON. `faceFeatureNames` has 20 entries (including the code's `chinBoneLenght` spelling) and `overlayNames` has 12. `toIlleniumAppearance(character)` requires `gender: 'male'|'female'`, maps to model `mp_m_freemode_01`/`mp_f_freemode_01`, and outputs `headBlend` (`shapeFirst`, `shapeSecond`, `skinFirst`, `skinSecond`, `shapeMix` default 0.5, `skinMix` default 0.5, third 0), `faceFeatures` keyed by feature name, `headOverlays` `{ style, opacity: style ? 1 : 0, color: 0, secondColor: 0 }`, `eyeColor`, `hair: { style: 0, color: hairColor, hightlight: 0, texture: 0 }`, plus empty `components`, `props`, and `tattoos`. `fromIlleniumAppearance(data)` validates the freemode model, reads `headBlend`, `eyeColor`, `hair.color`, named `faceFeatures` and `headOverlays`, and returns `{ gender, appearance: { shapeFirst, shapeSecond, skinFirst, skinSecond, shapeMix, skinMix, eyeColor, hairColor, features[], overlays[] } }`. The comment states this is data interchange for `illenium-appearance`, not an approximation of GTA morph rendering.
- `src/character-maker-ui.js`: `mountCharacterMaker()` requires `window.ditashaCharacters` and `window.ditashaClothing`, appends hidden `section.ditasha-character-maker`, and adds a `.cm-launch` “Character Maker” button to `.workspace-nav .workshop-nav`. The form has preset select/name (max 80)/gender, “import freemode folder”, base YDD select from the Clothing Library (filtered by gender and head/uppr/jbib components), outfit select from `listOutfits` filtered by gender, New/Save/Remove, Export/Import JSON.
  - Preview uses `createFilePreview` with `show(model, api, { facePreview: true, morphPack })` and controller `applyFace(appearance)`. Sliders: `shapeFirst`, `shapeSecond`, `skinFirst`, `skinSecond` 0–45; `shapeMix`, `skinMix` 0–1 step 0.01; `eyeColor` 0–31; `hairColor` 0–63; 20 face features −1..1; 12 overlays 0–255.
  - Morph section: extracts neutral/target head geometry from two YDDs (`extractHeadGeometry`), builds deltas with `makeMorphTarget(neutral, target, channel)` for `feature:0..19` and `parent:first|second`, merges targets when vertex counts match, downloads `ditasha-morph-<channel>.json`; load morph JSON ≤16 MB, version 1, targets ≤128, vertexCount > 0; clear morph resets.
  - `read()` returns preset `{ id, name, gender, outfitId, baseModel, morphPack, appearance }`; `fill(preset)` populates; `refresh()` lists presets/packs and prioritises built-in packs `'DITASHA Freemode Library'` / `'DITASHA Built-in Freemode'`.
  - `[data-send]` saves the preset, resolves body entries through `resolveCharacterBodyEntries` and outfit entries through `resolveOutfitEntries`, dispatches `ditasha:character-to-booth` with `{ preset, files, baseFiles, morphPack, onComplete }`, expects `{ success, error }`, then hides the host. Escape closes. Illenium JSON export is `ditasha-<name>-illenium.json`; import is capped at 1 MB.

#### 7.1.2 Morph targets and preview deformation

- `src/freemode-morph-generator.js`: `extractHeadGeometry(file)` accepts `.ydd` ≤64 MB, calls `decodeResource('ydd', buffer)`, `drawableView(data, defaultDrawableSelection(data))`, selects High LOD or the first LOD, then picks the geometry whose name + `diffuseTexture` matches `/head|face|skin/i`; otherwise throws `'Geometri kepala tidak dikenali. Generator menolak model non-kepala.'`. Returns `{ positions, indices, name }`. `makeMorphTarget(base, target, key, { tolerance = 1e-7 } = {})` accepts keys `feature:0..19` or `parent:first|second`, requires equal vertex counts and identical index order, zeroes deltas below tolerance, requires at least one changed coordinate, and returns `{ version: 1, vertexCount, indexSignature: topologySignature(indices), targets: [{ key, deltas }], details: { base, target, changedCoordinates } }`.
- `src/freemode-morph-pack.js`: `topologySignature(indices)` is an FNV-1a hash formatted as `"length:hex8"`. `validateMorphPack(pack, vertexCount, indices = null)` checks version 1, vertex count, optional index signature (when `indices` provided), ≤128 targets, valid keys, and `deltas.length === vertexCount * 3` with all finite values. `applyMorphPack(positions, pack, appearance, indices = null)` validates, derives channel weights from `appearance.features[0..19]` clamped −1..1 and `shapeMix` (default 0.5) for `parent:first = 1 − mix`, `parent:second = mix`, then adds `delta * weight` into a new `Float32Array`.
- `src/offline-face-deform.js`: `deformFacePositions(positions, features, blend = 0.5)` is preview-only; returns `null` if length is invalid (not %3 or <9), any value is non-finite, or the bounding box is degenerate (<1e-5). It normalises coordinates into a 0..1 bbox, applies smoothstep masks for central face/nose/eyes/cheeks/jaw/lips, computes offsets from feature indices 0, 1, 2, 6, 7, 9, 12, 13, 14, 15 with blend bias `(blend − 0.5) * 0.08`, and returns a `Float32Array`. Comments: not Rockstar's head-blend algorithm; never edits source YDD or exports deformed meshes.

#### 7.1.3 Freemode character panel in Photo Booth and base body resolution

- `src/freemode-character.js`:
  - `FREEMODE_PARTS` (8): `head` (ped, slot 0), `hair` (accessory, 2), `uppr` (clothing, 3), `lowr` (clothing, 4), `feet` (clothing, 6), `accs` (clothing, 8), `jbib` (clothing, 11), `teef` (accessory, 7).
  - `freemodePart(file)` matches `part_(?:diff_)?###_...\.(ydd|ytd|glb)` at start or after `/`; returns `{ file, part, drawable, texture: extension === 'ytd', gender }`, deriving gender from the path (`mp_f` vs `mp_m`).
  - `validateAppearance(value)` parses JSON if needed, converts a numeric model hash to a name via `hashName`, requires a freemode model, accepts ≤20 components, each `component_id` integer 0–11, `drawable` 0–65535, `texture` 0–255, rejects duplicate component ids; a defined `hair.style` is validated and replaces component 2; returns the data.
  - `mountFreemodeCharacter({ container, guard, importFiles, setStatus })` appends `details.pb-freemode-character` with heading “Karakter freemode · kepala & rambut” and inserts `#pbFreemode` after `#pbPed`. A `webkitdirectory` folder input scans up to 6000 files / 2 GB; per-part selects list drawables and matched textures; importing JSON appearance (≤2 MB) sets selects. Add requires the head part, builds files with categories from `FREEMODE_PARTS`, adds a matching `mp_[mf]_freemode_01.yft` skeleton if present, and calls `importFiles(files, 'ped', 'auto', { rigChoice: 'freemode-' + gender, singleActor: true })`.
- `src/freemode-character-source.js`: `resolveCharacterBodyEntries(packs, baseModel, gender)` requires components `['head','uppr','hand','lowr','feet']`; finds the pack and original `.ydd` by `relativePath` with matching gender, else throws `'Model dasar freemode tidak ditemukan atau salah gender.'`; prefers the original model if its component matches, otherwise drawable 0 or the lowest drawable; ensures the chosen original is included; adds matching `.ytd` files for the same component/drawable and variant missing or `'a'`; appends a matching `.yft` skeleton if present; returns `[{ packId, entry }]`.

#### 7.1.4 Clothing normalization, catalog, outfit resolution

- `src/clothing-normalize.js`:
  - `normalizeCollectionName(input)` does NFKD accent stripping, lowercases, replaces non-alphanumerics with `_`, collapses/trims underscores; empty input throws `'Isi nama collection.'`; prefixes `ditasha_` if the name does not start with a letter or matches a reserved DOS device name; truncates to 40 chars; runs `safePath`.
  - `normalizeClothingEntries(entries, { gender, defaultSlot = 'auto', slots })` validates `defaultSlot`, uses model regex `slot_index[_suffix][_alternate]` and texture regex `slot_(diff|tex|texture)_index[_variant][_race]`. Each entry is path-sanitised with `safePath`, duplicate paths rejected, non-ydd/ytd/yld skipped, ped prefixes (`a_[mf]_` etc.) rejected; sex is determined from path or `gender` (explicit `mp_[mf]_freemode_01` basename wins); slot comes from explicit `entry.slot` → named → hints.names consensus → dir/base regex → `defaultSlot`. YDD models without an alternate are sorted; YTD/YLD/alternative rows attach via `entry.modelPath`, content-key intersection, same scope/index/prefix/dir/suffix, comparable stem, or single-model-in-dir fallback. A single match is required or errors `'Pasangan ambigu; pilih model untuk: '` / `'Model pasangan belum ditemukan: '` are emitted; errors also for missing slot, multiple YLD, >26 texture variants. Output paths: `(female|male)/<slot>_<NNN>[_u|_r].ydd`, textures `slot_diff_NNN_<a..z>[_race].ytd`, alternatives `slot_NNN_suffix_<i+1>.ydd`, cloth `.yld`; returns `{ entries, errors, models }`.
- `src/clothing-catalog-ui.js`: `mountClothingCatalog({ openPreview })` requires `window.ditashaClothing`, adds `.fm-clothing-launch` “Clothing Catalog” to `.file-manager .fm-commandbar` (with fallback) and hidden `section.clothing-catalog` to body. Filters: gender `all|male|female`, search, pack; categories `all, jbib, accs, lowr, feet, teef, task, berd, hand, decl, p_head, p_eyes, p_ears, hair, head, uppr`. `draw()` renders `.ydd` cards (component/drawable, name, pack/gender, texture count, “+ Ke Outfit” / “✓ Dipilih untuk Outfit”, texture variant picker, “Buka di 3D Editor”). Selection rejects `unknown` gender, clears on gender change, and stores `{ packId, relativePath, textureVariant }` per component. “Buka di 3D Editor” reads the model + matching YTD (`textureVariant`) via `previewRead` and calls `openPreview(files)`. Pack actions: import (`prompt` name → `import(name)`), import folder (`importFolder(name)`), rename (`rename(id, label)`), delete confirm (`remove(id)`). Outfit actions: save (`saveOutfit({ name, gender: outfitGender, slots: [...outfitSlots.values()] })`), show (`prompt` index → `listOutfits()`, verify files exist, load slots), remove (`removeOutfit(id)`). Send to booth uses `resolveOutfitEntries` + `previewRead` + `freemodeImportName` and dispatches `ditasha:clothing-outfit-to-booth` with `{ files, onComplete }`; status notes “3D thumbnail pending”.
- `src/clothing-outfit-files.js`: `resolveOutfitEntries(packs, slots)` throws `'Outfit kosong.'` when no slots; per slot finds pack and `.ydd` by `relativePath`, throws `'Model outfit tidak ditemukan di Clothing Library: <component>'` if missing; adds matching `.ytd` files for the component/drawable and optional `textureVariant`; returns `[{ packId, entry }]`. `freemodeImportName(entry)` validates the name and returns it unchanged if it starts with `mp_[mf]_freemode_01^` or contains `.`; otherwise prefixes `mp_m_freemode_01^` / `mp_f_freemode_01^` only for male/female names matching `^(?:p_)?[a-z]+_(?:diff_)?\d{3}[_.]`.

#### 7.1.5 Clothing pack analysis and build

- `src/clothing-pack.js` (176 lines): constants `MAX_PACK_BYTES = 512 MB`, `MAX_PACK_FILE_BYTES = 256 MB`, `MAX_PACK_FILES = 5000`.
  - `clothingInfo(name)` derives gender (`Female`/`Male`/`Unknown` from the freemode prefix), slot display name (Head, Mask, Hair, Torso, Legs, Bag, Shoes, Accessories, Undershirt, Armor, Decal, Top, Hat, Glasses, Ears, Left wrist, Right wrist), index, `slotCode`, `collection` (from the `^` prefix lowercased, otherwise gender), `variant` (`_diff_###_<letters>_`), and `key`.
  - `analyzePack(entries, mode)` returns `{ errors, warnings, models, textures, ymts, metas, slots }`: max file count/size, addon local index ≥128 warnings, variants a–z, `safePath`, duplicates, YDD requiring `mp_[mf]_freemode_01` prefix, missing texture-pair warnings, addon requiring YMT + `.meta`, replace mode rejecting YMT/meta, >128 models/collection warnings (props exempt), >26 variants warnings, total >512 MB−1 MB error.
  - `buildPack(entries, { name, mode = 'replace', note, version = 1, optimization })` validates name regex `^[a-z][a-z0-9_-]{0,63}$`, runs `analyzePack` and rejects on errors, accepts only `.meta` containing `<ShopPedApparel`, generates `fxmanifest.lua` (`files` + `data_file 'SHOP_PED_APPAREL_META_FILE'`), `README.txt`, `ditasha-pack.json`, and zips entries under the 512 MB limit. It does not create a YMT itself.
  - `importPath(path)` normalises import path strings.

#### 7.1.6 Ped source packaging, legacy rig reader, and attachment preview

- `src/ped-files.js`: `planPedFiles(files)` accepts 1–256 files, validates `safePath`, extensions `.ydd|.yft|.ytd|.ymt`, duplicate names, size 1..(YTD ? 256 MB : 64 MB), total ≤127 MB (1 MB ZIP headroom), requires at least one YDD else a YFT (`'Pilih minimal satu YDD atau YFT untuk model.'`), sets `preview` to models (YDD or YFT fallback) + YTDs, returns `{ entries, total, preview }`. `packagePedFiles(plan)` zips entries via `zipFiles`.
- `src/ped-files-ui.js`: `mountPedFiles({ container, openModels, download, toast, getObjects })` prepends `details.ped-files` (“Ped files · YDD / YFT / YTD / YMT”) with Import, Save source bundle, Export rig source GLB. Import validates through `planPedFiles`, calls `openModels(next.preview, { ped: true })`, lists entries (YMT labelled “metadata asli”; YFT with YDD labelled “skeleton asli”), enables save; save packages `ditasha-ped-sources.zip`; rig export clones `getObjects()` into a Group, strips `Points`/`Line`, exports binary GLB (`onlyVisible`, `maxTextureSize 4096`) within `MAX_EXPORT` as `ditasha-ped-rig-source.glb` and hints loading it into “Rig ped”. Returns `{ root }`.
- `src/ped-skin.js`: `readPedRig(r, drawable)` parses the legacy GTA skeleton layout (skeleton pointer drawable+24, data pointer skeleton+32, parents pointer skeleton+56, bone count `u16` at skeleton+94, ≤1024). Each 80-byte record contributes rotation quaternion (0/4/8/12), position (16/20/24), scale (32/36/40), parent `i16` from the parents table or at +50; validates finite values, parent bounds, parent ≠ self, non-zero rotation/scale; composes `Matrix4` and premultiplies `makeRotationX(-π/2)` and its inverse; name at +56 or `bone_i`; `tag` `u16` at +68; detects cycles; returns `[{ name, tag, parent, matrix }]`. `readPedWeights(r, g, data, count, stride, offsets)` requires `offsets[1]` and `offsets[2]`, supports `offsets[2]` ∈ {8,9} (u8) and `offsets[1]` ∈ {7,8,9}; reads palette pointer `g+104`, count `u16` `g+114` ≤1024; builds `Uint16Array` indices and `Float32Array` weights (4 influences), validates finite weights 0..1.001 and palette bounds, normalises sums, throws `'Photo skin contains unweighted vertices.'`; read-only metadata.
- `src/ped-attachments.js` (547 lines): standalone attachment previewer, separate from the Photo Booth.
  - `MAX_FILE = 64 MB`. `attachmentTexture(attachment, geometry)` picks embedded + dictionary textures: index when `texture !== ''`, else exact normalized name match (strips extension), else a single non-normal/spec color texture fallback, else embedded; never guesses normal/spec as color; hair dictionaries own their textures. `hairTexturePixels(texture, removeBlack)` returns `Uint8ClampedArray` and optionally alphas out RGB ≤8 pixels. `validateAttachments(attachments)` allows max 8, unique geometry/vertices/indices and texture bytes, source/decoded ≤`MAX_EXPORT` 128 MB, vertices ≤2,000,000, indices ≤6,000,000.
  - `mountPedAttachments({ scene, container, prefix, toast, hasBase, onChange, download })` creates `details.ped-attachments` (heading “Clothing & accessories · YDD / YDR” or “Vehicle mods · import lokal” in vehicle mode) before `.layerinspector` or appended; adds a `THREE.Group`; imports YDD/YDR plus optional YTD, or YTD-only replacement; kinds clothing/accessory/hair/vehicle. Geometry comes from `drawables[drawable].lods[0].geometries`; texture becomes a canvas `CanvasTexture` (`flipY=false`, SRGB, Repeat); material is `MeshStandardMaterial` DoubleSide roughness 0.75 with `transparent`/`depthWrite`/`alphaTest` from `alphaMode` (`opaque`/`cutout`/`blend`) and `alphaCutoff` default 0.25, plus `removeBlack`. Per-attachment controls: drawable, texture, alphaMode, alphaCutoff 0–1, removeBlack, visible, X/Y/Z (±1000), RX/RY/RZ (±3600), scale 0.01–100, “Ganti YTD rambut”, “Hapus YTD rambut”, “Reset posisi”, “Hapus attachment”; warnings for missing textures/UV/fallback; “Hapus semua attachment”; GLB export `ditasha-attachments.glb` via `GLTFExporter` (binary, onlyVisible, maxTextureSize 4096) ≤128 MB. Returns `{ group, setMode(vehicle), clear(), setWireframe(value) }`.
  - Comments: static preview only; attachments do not follow the skeleton; exported GLB is not a GTA resource.

#### 7.1.7 Halfped workflow cross-reference

The halfped/head flow lives in the native build workspace (`src/native-build-ui.js`, §7.3.5): workflow tab “Kepala / halfped & rambut” sets `halfMode = true` and runs the `garment` task with `headOptions.enabled`, optional hair, head/hair slots, fit/weights (surface transfer or rigid), scale/offset/rotation, optional native YDD replacement, and reference template. Code/UI notes: `.package` Sims files are not imported directly; export GLB/FBX/OBJ/Blender from Sims 4 Studio first; head/hair slots must match the user's collection/YMT and server config; surface transfer is not automatic facial reconstruction; verify eyes, jaw, and neck seam; hair rigid-follows head and does not generate squash hats or physics.

#### 7.1.8 Per-file reference — Character, clothing, freemode (15 files)

#### `src/character-appearance.js` (39 lines)

- **Purpose:** `illenium-appearance` JSON interchange.
- **Exports:** `faceFeatureNames`, `overlayNames`, `toIlleniumAppearance(character)`, `fromIlleniumAppearance(data)`.
- **How it works:** maps gender to freemode model, head blend, named features, overlays, eye/hair colors into/out of illenium shape; validates freemode model on import.
- **Connections/caveats:** imported by `character-maker-ui.js` for export/import JSON. Comment: interchange only, no GTA morph rendering approximation.

#### `src/character-maker-ui.js` (308 lines)

- **Purpose:** full-screen Character Maker editor for appearance presets, outfits, and morph packs.
- **Exports:** `mountCharacterMaker()`.
- **How it works:** requires `window.ditashaCharacters`/`window.ditashaClothing`; preset CRUD, freemode folder import, base YDD/outfit pickers, live preview (`createFilePreview.show(..., { facePreview: true, morphPack })`, `applyFace`), appearance sliders, morph extraction/download/import/clear, illenium JSON export/import, Send to Booth dispatch.
- **Connections/caveats:** dispatches `ditasha:character-to-booth` consumed by `photo-booth-ui.js`. Morph JSON ≤16 MB, version 1, ≤128 targets; illenium import ≤1 MB; expects `{ success, error }` callback; built-in pack names prioritised.

#### `src/clothing-catalog-ui.js` (228 lines)

- **Purpose:** Clothing Library browser and outfit composer UI.
- **Exports:** `mountClothingCatalog({ openPreview })`.
- **How it works:** requires `window.ditashaClothing`; launch button, hidden section, gender/search/pack filters, 17 category filters, `.ydd` cards with texture variant picker and outfit selection, 3D preview opening, pack import/folder/rename/remove, outfit save/show/remove, send-to-booth dispatch.
- **Connections/caveats:** dispatches `ditasha:clothing-outfit-to-booth`; uses `resolveOutfitEntries`/`previewRead`/`freemodeImportName`; unknown-gender items cannot join outfits; gender change clears selection; status notes “3D thumbnail pending”.

#### `src/clothing-normalize.js` (259 lines)

- **Purpose:** canonical collection-name and clothing filename normalization.
- **Exports:** `normalizeCollectionName(input)`, `normalizeClothingEntries(entries, { gender, defaultSlot = 'auto', slots })`.
- **How it works:** normalises collection names (accent stripping, lowercase, `_`, `ditasha_` prefix for invalid/reserved names, 40-char cap, `safePath`); parses model/texture names, infers sex/slot, pairs YTD/YLD/alternatives to YDD models, emits canonical paths and errors.
- **Connections/caveats:** used by `ymt-creator.js` (`scanClothing`); requires unambiguous pairing; rejects ped prefixes, duplicates, >26 variants, multiple YLD, missing slots; error strings quoted in §7.1.4.

#### `src/clothing-outfit-files.js` (29 lines)

- **Purpose:** resolves saved outfit slots into importable files and freemode import names.
- **Exports:** `resolveOutfitEntries(packs, slots)`, `freemodeImportName(entry)`.
- **How it works:** finds each slot's pack and `.ydd`, adds matching `.ytd` variant files, throws on empty outfit or missing model; prefixes only local male/female clothing names.
- **Connections/caveats:** used by `clothing-catalog-ui.js`, `character-maker-ui.js`, and `photo-booth-ui.js`; relies on pack structure and `safePath`.

#### `src/clothing-pack.js` (176 lines)

- **Purpose:** clothing pack analyzer and ZIP builder.
- **Exports:** `MAX_PACK_BYTES`, `MAX_PACK_FILE_BYTES`, `MAX_PACK_FILES`, `clothingInfo(name)`, `importPath(path)`, `analyzePack(entries, mode)`, `buildPack(entries, { name, mode = 'replace', note, version = 1, optimization })`.
- **How it works:** derives gender/slot/index/collection/variant, validates YDD naming, texture pairing, addon/replace rules, limits, `<ShopPedApparel>` meta; writes `fxmanifest.lua`, `README.txt`, `ditasha-pack.json` and zips.
- **Connections/caveats:** called from `tools-ui.js` for pack mode and `fivem-tools-ui.js` (`getPack`). Does not generate YMT; name regex strict; warnings for addon index ≥128, >128 models/collection (props exempt), >26 variants.

#### `src/freemode-character.js` (247 lines)

- **Purpose:** Photo Booth panel for importing freemode parts (head/hair/clothing/accessories) and appearance JSON.
- **Exports:** `FREEMODE_PARTS`, `freemodePart(file)`, `validateAppearance(value)`, `mountFreemodeCharacter({ container, guard, importFiles, setStatus })`.
- **How it works:** file regex splits parts; folder scan up to 6000 files / 2 GB; JSON appearance ≤2 MB; per-part selects; Add requires head; calls `importFiles` with `rigChoice` and `singleActor`.
- **Connections/caveats:** mounted by `photo-booth-ui.js`; JSON validation includes hash→name model conversion and hair style override; `.package` not supported (native build note).

#### `src/freemode-character-source.js` (35 lines)

- **Purpose:** resolves base freemode body models and skeleton for Character Maker.
- **Exports:** `resolveCharacterBodyEntries(packs, baseModel, gender)`.
- **How it works:** requires head/uppr/hand/lowr/feet; chooses original or drawable 0/lowest; adds matching YTDs and optional `.yft`; returns `[{ packId, entry }]`.
- **Connections/caveats:** used by `character-maker-ui.js`; throws `'Model dasar freemode tidak ditemukan atau salah gender.'` when base model is missing or wrong gender.

#### `src/freemode-morph-generator.js` (32 lines)

- **Purpose:** extracts head geometry from a YDD and creates morph-target deltas from a neutral/target pair.
- **Exports:** `extractHeadGeometry(file)`, `makeMorphTarget(base, target, key, { tolerance = 1e-7 } = {})`.
- **How it works:** YDD ≤64 MB → `decodeResource('ydd')` → `drawableView` → High/first LOD → geometry matching `/head|face|skin/i` by name/diffuse; returns positions/indices/name. `makeMorphTarget` validates key (`feature:0..19`, `parent:first|second`), identical vertex counts and index order, tolerance-zeroed deltas, ≥1 changed coordinate; returns version 1 JSON with topology signature and details.
- **Connections/caveats:** used by `character-maker-ui.js`; throws `'Geometri kepala tidak dikenali. Generator menolak model non-kepala.'` for non-head meshes; `topologySignature` comes from `freemode-morph-pack.js`.

#### `src/freemode-morph-pack.js` (46 lines)

- **Purpose:** validates and applies morph packs during preview/render.
- **Exports:** `topologySignature(indices)`, `validateMorphPack(pack, vertexCount, indices = null)`, `applyMorphPack(positions, pack, appearance, indices = null)`.
- **How it works:** FNV-1a signature `length:hex8`; validation of version 1, vertex count, optional signature, ≤128 targets, valid keys, finite delta arrays; application adds channel-weighted deltas (`features[0..19]` clamped −1..1; `shapeMix` default 0.5 splits `parent:first`/`parent:second`) into a new `Float32Array`.
- **Connections/caveats:** imported by `photo-booth-ui.js` (`rebuild` applies only on ped head/face geometry) and `character-maker-ui.js`; strict length/keys; no smoothing/normalization of results.

#### `src/offline-face-deform.js` (31 lines)

- **Purpose:** lightweight offline face feature preview deformation.
- **Exports:** `deformFacePositions(positions, features, blend = 0.5)`.
- **How it works:** rejects invalid lengths (<9 or not %3), non-finite values, or degenerate bbox (<1e-5) with `null`; normalises coords to bbox 0..1; smoothstep region masks (central/nose/eyes/cheeks/jaw/lips); offsets using features 0, 1, 2, 6, 7, 9, 12, 13, 14, 15 and blend bias `(blend − 0.5) * 0.08`; returns `Float32Array`.
- **Connections/caveats:** preview only; comment says not Rockstar's head-blend algorithm, never edits source YDD or exports deformed meshes.

#### `src/ped-attachments.js` (547 lines)

- **Purpose:** legacy/standalone 3D widget for previewing and exporting clothing/accessory/hair/vehicle attachments.
- **Exports:** `MAX_FILE` (64 MB), `attachmentTexture(attachment, geometry)`, `hairTexturePixels(texture, removeBlack)`, `validateAttachments(attachments)`, `mountPedAttachments({ scene, container, prefix, toast, hasBase, onChange, download })` → `{ group, setMode(vehicle), clear(), setWireframe(value) }`.
- **How it works:** creates `details.ped-attachments` with import controls (YDD/YDR + optional YTD, or YTD-only replacement), drawable select, texture select, alpha mode/cutoff/removeBlack, visibility, transform sliders, hair texture replace/remove/reset, per-item delete, delete-all, and GLB export. Builds textures via canvas `CanvasTexture`, `MeshStandardMaterial` DoubleSide roughness 0.75 with alpha mode mapping, adds to a dedicated `THREE.Group`.
- **Connections/caveats:** mounted by the vehicle/model editor workspaces, not the Photo Booth. Static preview (no skeleton following); GLB (`ditasha-attachments.glb`) is not a GTA resource; ≤8 attachments, 2M vertices, 6M indices, ≤128 MB source/decoded; never substitutes normal/spec maps as color; `validateAttachments` checks unique geometry/vertices/indices and texture bytes.

#### `src/ped-files.js` (41 lines)

- **Purpose:** plans and packages ped source files for saving.
- **Exports:** `planPedFiles(files)`, `packagePedFiles(plan)`.
- **How it works:** 1–256 files, `safePath`, allowed ydd/yft/ytd/ymt, duplicate-name rejection, per-file size limits (YTD 256 MB, others 64 MB), total ≤127 MB, requires YDD or YFT; `preview` = models + YTDs; `packagePedFiles` zips via `zipFiles`.
- **Connections/caveats:** used by `ped-files-ui.js`; 127 MB total leaves headroom under a 128 MB ZIP cap; errors if no YDD/YFT.

#### `src/ped-files-ui.js` (92 lines)

- **Purpose:** ped source import/save UI plus rig-source GLB export.
- **Exports:** `mountPedFiles({ container, openModels, download, toast, getObjects })` → `{ root }`.
- **How it works:** prepends `details.ped-files`; Import runs `planPedFiles` then `openModels(preview, { ped: true })`, lists files (YMT “metadata asli”, YFT with YDD “skeleton asli”); Save downloads `ditasha-ped-sources.zip`; rig export clones `getObjects()`, strips Points/Line, exports binary `ditasha-ped-rig-source.glb` with `onlyVisible`/`maxTextureSize 4096` under `MAX_EXPORT`.
- **Connections/caveats:** depends on callback `getObjects()` for currently previewed roots; hints the rig GLB for “Rig ped”; export capped by `MAX_EXPORT`.

#### `src/ped-skin.js` (95 lines)

- **Purpose:** read-only parser for legacy GTA ped skeleton and skin-weight data.
- **Exports:** `readPedRig(r, drawable)`, `readPedWeights(r, g, data, count, stride, offsets)`.
- **How it works:** reads skeleton pointers/count, 80-byte bone records, validates finite transforms/parent indices/cycles, composes matrices with −90° X basis conversion, reads names/tags. Weight reader handles 4-influence palettes, validates weight types, weight range 0..1.001, palette bounds, normalises sums; unweighted vertices throw `'Photo skin contains unweighted vertices.'`.
- **Connections/caveats:** used by `decodeResource`/resource parsing layer; strict validation, no guessing for unsupported layouts.

### 7.2 Emotes and YCD modules

Pipeline:

- `src/emote-import.js` expands user input (`.ycd`/`.glb`/`.zip`) into eligible files under explicit count/size limits.
- `src/emote-catalog.js` deduplicates by SHA-256 fingerprint, stores lazy source metadata/entry stubs, and decodes/caches full clips when selected. `photo-booth-ui.js` `decodeEmote` supplies the decoder (YCD `readYcd` or GLB `parseGlb`), and `importEmoteFiles` adds entries to `externalClips` and the `#pbClip` picker.
- `src/emote-vault.js` persists imported emote files in IndexedDB, allowing restore on first activation of the Photo Booth (`loadSavedEmotes`) when the vault contains records.
- `src/ycd.js` parses GTA V Legacy YCD and converts a selected YCD clip to a Three.js `AnimationClip` (`ycdAnimationClip`) whose tracks target bones matched by integer `userData.tag`. Playback then runs through the normal `AnimationMixer` path described in §6.1.5: rest-pose reset once, per-actor mixer, `mixer.setTime(time)` each frame, duration/loop handled by `advanceActorMotion` and the clip’s `loopRange`.

YCD format and conversion specifics:

- Adapted from CodeWalker `Clip.cs` (MIT, Neodymium 2016); read-only.
- `readYcd(buffer)` accepts raw uncompressed layout or RSC7 (`0x37435352`, resource pages 46/128 MB); clear errors for RSC8, FXAP escrow, archives (PK/Rar!/7z), and XML.
- Animation blocks (≤256): frames/limit 1..16384, duration (single-frame → 1/30 s, otherwise ≤600 s), bones ≤2048, bone tags `u16` + track flags. Clip dictionaries (≤4096 entries, pointers chains, ≤256 clips, cycle detection) support type 1 single animation and type 2 lists (single-source only; multi-source skipped with warning). Clips return `{ name, duration, animation, start, end, rate, held, loopRange }`; held clips with zero-length/1-frame data use 1/30 s.
- Sequence decoding handles channel types 0–8 (quantized/raw quats, static/raw floats, quantized ints, lookup tables, delta-compressed frames, cached components) with group-per-bone budgets (`values ≤ 8e6`). Sample budget `samples * tracks ≤ 2e6`.
- `ycdAnimationClip(source, root)`: maps bone tags via `userData.tag`; sample count = `duration * rate * (frames-1) / anim.duration`, capped at 16384 (held clips use 2); emits only position and rotation tracks for matched bones (skips UV, facial, root-motion, and prop tracks); converts positions `[x, z, −y]` and quaternions `(x, z, −y, w)` with hemisphere continuity. Track names are `bone.uuid + '.position'` / `'.quaternion'`; clip name is `source.name`. For loop clips it samples `start + ((time * rate) % (end - start))`; otherwise `min(end, start + time * rate)`.

#### 7.2.1 Per-file reference — Emote / YCD files (4 files)

#### `src/emote-catalog.js` (130 lines)

- **Purpose:** lazy emote source catalogue, fingerprint dedup, and bounded playback cache.
- **Exports:** `createEmoteCatalog({ decode, fingerprint = sha256, maxFiles = 2000, maxBytes = 512 MB, maxEntries = 32768, maxValues = 16e6, maxCacheBytes = 192 MB })` → `{ add, load, peek, sources, entries, stats }`.
- **How it works:** `add(file, prefix)` enforces ≤64 MB, computes fingerprint, returns `{ duplicate: true, source, entries: [], warnings: [] }` for duplicates, enforces file/byte limits, decodes, records entry metadata (`lazyPrefix`, `sourceIndex`, `nativeYcd`) plus clip stub `{ name, duration, tracks: [] }`, and returns `{ source, entries, warnings, duplicate: false }`. `load(selected)` pins prefixes from selected entries’ `lazyPrefix`, uses an inflight map, caches per prefix, evicts non-pinned entries when over value/byte budgets, or throws `'Emote yang aktif bersamaan melebihi cache playback...'`. `peek(selected)` returns the loaded map only when all required prefixes are resident. `stats()` returns `{ files, clips, sourceBytes, residentFiles }`.
- **Connections/caveats:** created in `photo-booth-ui.js` with its `decode` callback; imported by `emote` UI paths and `restoreScene` (rebuilt with alias remapping). Decode errors propagate; limits are strict.

#### `src/emote-import.js` (30 lines)

- **Purpose:** expands direct files and ZIP archives into emote source files.
- **Exports:** `expandEmoteFiles(inputs)`.
- **How it works:** accepts `.ycd`/`.glb` and `.zip` via `openArchive`; extracts archive entries matching those extensions; limits ≤64 MB each, ≤512 MB total, ≤2000 files. Errors: `'Impor emote maksimal 2000 file / 512 MB; satu file maksimal 64 MB.'`, `'ZIP emote maksimal 512 MB.'`, `'Isi ZIP emote melebihi batas sumber.'`, `'Tidak ada file animasi YCD/GLB. Daftar emote Lua saja tidak berisi animasi 3D.'`.
- **Connections/caveats:** imported by `importEmoteFiles` in `photo-booth-ui.js`; Lua-only emote lists produce no animation; ZIP entries are materialised as `File`s in memory.

#### `src/emote-vault.js` (119 lines)

- **Purpose:** IndexedDB vault for saved emote files.
- **Exports:** `createEmoteVault(provider = indexedDB)` → `{ list, save, load, clear }`.
- **How it works:** database `ditasha-emote-vault` version 1 with stores `files` (keyPath `id`) and `chunks` (keyPath `[id, part]`); chunk size 2 MB. `save(file, key)` validates Blob `.ycd|.glb` ≤64 MB and SHA-256 hex id, dedups existing id in a transaction, enforces 2000 files / 512 MB (aborts the transaction), writes chunks then metadata `{ name, size, type, lastModified }`. `load(record)` validates id/size/name, reassembles chunks verifying exact lengths, constructs a `File`, and re-verifies SHA-256 against the id (`'checksum emote tersimpan tidak cocok.'`); incomplete data throws `'data emote belum lengkap; sumber tersimpan tidak dihapus.'`. `clear()` clears both stores. Closes on `versionchange`; blocked/open failures report `'Tutup jendela DITASHA lain lalu muat ulang emote.'`.
- **Connections/caveats:** used by `photo-booth-ui.js` (`loadSavedEmotes`, `#pbEmoteSaveAll`, `#pbEmoteClearSaved`, autosave); checksum verified on every load; per-file 64 MB, total 2000 files / 512 MB.

#### `src/ycd.js` (436 lines)

- **Purpose:** GTA V Legacy YCD decoder and Three.js animation clip converter.
- **Exports:** `readYcd(buffer)` → `{ clips, warnings, animations, values, memoryBytes }`; `ycdAnimationClip(source, root)`.
- **How it works:** see §7.2 pipeline and specifics. Validates RSC7/raw layout, animation/clip dictionaries, bone tags/track flags, budgets, durations/rates; evaluates channel sequences (wraps/slerps quaternions) and exposes `evaluate` internally; `readYcd` throws `'…details: warnings'` when no clips decode; `ycdAnimationClip` samples matched bones and builds Three tracks with coordinate-system conversion and loop/clamp sampling.
- **Connections/caveats:** used via `decodeEmote` in `photo-booth-ui.js`; imports `Resource`/archive helpers. Legacy RSC7 only (not RSC8/console); single-animation clips only; multi-source type 2 skipped; no facial morph channels; UV/facial/root-motion/prop tracks ignored; hard caps listed in §7.2 and §7.4.

### 7.3 Tools

The tools group covers workspace orchestration (including the converter and clothing-pack builder), YMT/FiveM tools, the Asset Compressor, Logo → Prop 3D, the weapon design studio, and the Blender-based native build UI.

#### 7.3.1 Workspace orchestration, converter, and packing (`src/tools-ui.js`)

- `mountTools({ download, toast, preview, confirmDiscard, onVehicleBuild, getSessionFiles, selectSessionFile })` creates the top workspace nav (`editor`, `converter`, `pack`) and hidden `section.tool-workspace`, then mounts: `mountViewers`, `mountArchives`, `mountGtaTool` for `moddrop` and `weapons` (AddonWeaponsBuilder), `mountPhotoBooth`, `mountLogoProp`, `mountVehicleWorkspace` (plus a `nativeHost` div for embedded native UI), `mountEmbeddedIDE`, `mountFileManager` (openFile routing: `.rpf/.zip/.oiv` → archives, `.ydd/.ydr/.yft` → vehicles/modelviewer, otherwise converter preview), `mountCraft`, `mountHome`, `mountFivemTools({ getPack: () => pack })`, and `mountCompressor`. It returns `{ getVehicleSource, activate, attachNative, unsavedItems, isActive }`.
- `activate(next)`:
  - Rejects while busy; remaps `'textureviewer'` → `'editor'`.
  - `attachNative(element, mode)` appends the native build dialog to `document.body` when mode is `ped` or empty, otherwise to `nativeHost`, toggling `.embedded-native`.
  - Redirects `'code'` to `archives.openCode()` if `window.ditashaIDE` is absent.
  - Hides/shows all workspace roots, sets `document.body.dataset.workspace`, and updates `#workspaceLabel` per page (compressor, files, rig, home, editor, pack, archives, vehicles, textureviewer, modelviewer, code, fivemtools, moddrop, weapons, photobooth, logoprop, creative studio names).
  - Calls `setActive` on photoBooth/logoProp/gtaTools, plus `craft.activate`, `ide.activate`, and `homepage.refresh`.
  - Moves `viewers.modelRoot` among compressor host, vehicles host, archives preview host, and model home; toggles `explorer-embedded`/`compressor-embedded`; toggles viewer vehicle controls, `setAttachmentMode`, sidebar heading “Kendaraan” vs “Model viewer”, and hides `.material-preview`/`.ped-files` in vehicle mode; returns the viewer to the home host for non-converter/pack pages.
  - For converter/pack pages, toggles `convertSettings`/`packSettings`/`packFilter`/`slotFilter`/`toolFolder`, headings, empty-state text, run label (`'Build pack ZIP'` vs `'Convert'`), file-input `accept`, and moves the viewer into `#packViewer` in pack mode.
  - Conversion mode buttons are generated from `conversionModes` with icons; `updateHint` updates ARIA, `#conversionHint`, and hides `#dictionaryName` unless mode is `ytd`.
- Converter/pack state: `queue`, `pack` entries `{ path, data, file }`, `outputs`, `selection`, `busy`, `revision`, `savedRevision`, `buildVersion`, `packOptimizationReport`.
- `add(files)`:
  - Pack branch accepts `.ydd/.ytd/.ymt/.yld/.meta`; enforces `MAX_PACK_FILES` (5000), `MAX_PACK_FILE_BYTES` (256 MB), `MAX_PACK_BYTES − 1 MB`; imports path via `importPath(webkitRelativePath || name)`; rejects case-insensitive duplicates; reads bytes; requires RSC7 magic `0x37435352` (`'Resource RSC7 tidak valid: '`) for ydd/ytd/yld; requires `.meta` XML parsed with root `ShopPedApparel` (`'File harus shop apparel XML: '`); pushes `{ path, data, file }` and calls `touch()`.
  - Converter branch accepts files ≤64 MB and queue ≤256 files / `MAX_EXPORT` (128 MB); rejects `'Batch maksimum 256 file / 128 MB.'`; skips non-clothing files in pack mode with a toast.
- `render()`:
  - Filters pack rows by search, gender (`all|male|female|unknown`), and slot (`All`, `Head`, `Mask`, `Hair`, `Torso`, `Legs`, `Bag`, `Shoes`, `Accessories`, `Undershirt`, `Armor`, `Decal`, `Top`, `Hat`, `Glasses`, `Ears`, `Left wrist`, `Right wrist`, `Other`), grouping rows by `gender · slot` (converter groups under `FILES`); shows counts and sizes.
  - Pack analysis uses `analyzePack(pack, mode)` to render stats (Models, Textures, YMT, Shop meta), errors, warnings, optimization warnings, and slot model counts (`panduan 128 per tipe/collection; varian a–z` vs prop limit text); run is disabled on errors or empty queue.
  - Converter rows flag unsupported names with `'Input tidak sesuai: ' + name` via `!accepts(mode, name)`.
- Queue actions: `previewSelection()` finds the matching `.ytd` in the pack by `clothingInfo.key`, builds a cached `File` (WeakMap), and calls `preview(files, { reuse: true })`. `toolClear` uses `confirmDiscard('pack', [{ name: 'Clothing pack · ' + packName }])` when dirty. Pack setting inputs call `touch()` when the pack is non-empty. `#packPath.onchange` validates `safePath`, requires the path to start with `stream/` and retain its extension, and ignores addon mode.
- `#toolRun`:
  - Pack: if optimization is enabled, each `.ytd` goes through `decodeResource('optimize-ytd', data.slice().buffer, { maxSize })`; each result is recorded in `packOptimizationReport` (`changed`, `repacked`, allocation, before/after/input/output bytes, details), or failures keep the original with warning `'File asli dipertahankan: ...'`; calls `buildPack(entries, { name, mode, note, version: buildVersion, optimization: report })`; downloads `<name>-v<version>.zip`; records `savedRevision`, increments `buildVersion`; status `'Pack tersimpan.'` with memory before → after in MB and “N files kept original” (or `'Optimasi dimatikan.'`).
  - Converter: `ytd` mode validates `#dictionaryName` against `^[a-z0-9_-]{1,64}$` (`'Nama YTD: a–z, angka, _ atau -.'`) and calls `picturesToYtd(files, name)`; otherwise calls `convertFile(file, mode())` per queued file, rejects total output > `MAX_EXPORT` (`'Hasil batch melebihi 128 MB.'`), renders outputs with per-file save buttons, and `#saveAll` zips them as `ditasha-converted.zip`.
- A capture-phase global `drop` handler calls `add` only when the active page is converter/pack. `unsavedItems()` aggregates pack dirty state, `fivemTools`, `logoProp`, `gtaTools`, `compressor`, `archives`, and `viewers`.

#### 7.3.2 YMT Creator and FiveM tools

- `src/ymt-creator.js` (475 lines):
  - `COMPONENTS` (12): `head, berd, hair, uppr, lowr, hand, feet, teef, accs, task, decl, jbib`. `PROPS` (11): `p_head, p_eyes, p_ears, p_mouth, p_lhand, p_rhand, p_lwrist, p_rwrist, p_hip, p_lfoot, p_rfoot`. `YMT_MAX_BYTES = 128 MB`.
  - `collectionName(name)` validates `^[a-z][a-z0-9_]{0,39}$` after `normalizeCollectionName`; `hashValues(text)` accepts ≤4096 chars and uses `joaat`/`hashName` to return `{ unsigned, signed, hex }`.
  - `scanClothing(entries, options)` (default `autoRename: true`) first normalizes entries with `normalizeClothingEntries`, then runs `scanCanonicalClothing` and remaps the plan paths back to original entries/sources; merges errors and sets `plan.models` / `plan.normalized`.
  - Canonical scan rules: 1–5000 files; `^` prefixes must match `mp_[mf]_freemode_01(_suffix)?`; model regex `^((?:p_)?[a-z]+)_(\d{3})(?:_([ur]))?(?:_([1-9]\d?))?\.(ydd|yld)$`; texture regex `_diff_(\d{3})_([a-z])(?:_(race))?\.ytd$`; validates slots; suffix rules (`_u` needs `_uni`, `_r` needs race, props have no suffix); errors for duplicates, missing main YDD, missing variant-a YTD, gaps in variant letters, alternative numbering gaps, YLD suffix mismatch, >128 drawables per collection slot, non-sequential drawable indices (must start 000/001/002 without gaps), >255 props per sex; output paths `stream/mp_<sex>_freemode_01[_p_]<collection>^<local>`; warning `'Output YMT masih XML. Konversi dengan CodeWalker/YMTEditor sebelum dipasang di FiveM.'`.
  - `variationXml(plan, sex)` emits `<CPedVariationInfo>` XML: `availComp`, `aComponentData3` (`propMask` 17 for `_r`, else 1; `numAlternatives`; `aTexData` with race `texId` and distribution 255; `clothData ownsCloth`), `compInfos`, `propInfo` (`numAvailProps`, `aPropMetaData` with `anchorId`, `propId`, `texData`, `aAnchors` list), `dlcName` hash; formatted by `formatXml`.
  - `buildYmtDocuments(plan)` requires error-free plan; per present sex emits `stream/mp_<sex>_freemode_01_<collection>.ymt.xml` and matching `.meta` with `<ShopPedApparel>` (`pedName`, `dlcName`, `fullDlcName`, `eCharacter`); adds `fxmanifest.lua` (`files` + `data_file 'SHOP_PED_APPAREL_META_FILE'`), `README.txt` (“REQUIRES CONVERSION BEFORE USE”, CodeWalker RPF Explorer import steps, explicit limits: freemode component/prop metadata only; no creature metadata, custom ped skeletons, binary YMT, or internal renaming), and `ditasha-ymt-report.json`.
  - `buildYmtResource(plan)` (async) requires total data ≤128 MB − 1 MB and entries with real `file`/`data` (`'Nama saja tidak memiliki data file; pilih file asli untuk ZIP resource.'`), zips `collection/<output>` files plus docs.
  - `resourceManifest({ client, server, shared, nui, dependencies })` builds `fxmanifest.lua` (`cerulean`, `gta5`, author `Ditasha-Workshop`), ≤200 entries per section, path regex `^[a-zA-Z0-9_./@+*-]+$`, NUI produces `ui_page`, `files`, and a comment to add NUI assets.
- `src/fivem-tools-ui.js` (407 lines): `mountFivemTools({ nav, activate, download, toast, confirmDiscard, getPack })` adds nav button `data-page="fivemtools"` “YMT & FiveM Tools”, hidden `section.fivem-tools-workspace` after nav, three tabs (YMT Creator, Hash calculator, Manifest generator). YMT panel: collection default `ditasha_clothes`, gender `m|f`, default slot, `.ydd/.ytd/.yld` file/folder inputs, “Dari Clothing pack” (`getPack()`), paste-names textarea ≤1 MB, Undo (8 snapshots), Clear (confirm when dirty), summary/status/findings (cap 100), rows table (source, gender/slot/output, per-row slot select, pairing select from `plan.models`, remove), output document select, read-only XML, save single doc / Metadata ZIP `collection-metadata-XML.zip` / Resource ZIP `collection-resource-XML.zip`, revision tracking and status `'Tersimpan: ... · YMT XML tetap perlu konversi binary.'`. `inspectFiles` decodes non-YLD files via `decodeResource('clothing-hints', buffer, { extension })` (YTD 256 MB, others 64 MB) storing `hints`/`inspectionWarning`; `refresh()` rebuilds via `scanClothing`, warns about uninspected files, blocks docs on errors, and disables Resource save if any entry lacks file/data. Hash panel uses `hashValues` (default “adder”); manifest panel fields `ftClient` (`client.lua`), `ftServer` (`server.lua`), `ftShared`, `ftDependencies`, `ftNui` → `resourceManifest`, read-only `#ftManifest`, save `fxmanifest.lua`. Drag/drop root adds YDD/YTD/YLD; `unsavedItems()` returns `[{ name: 'YMT Creator · <collection>' }]` when entries exist and revision differs from saved.

#### 7.3.3 Asset Compressor

- `src/compressor-plan.js` (43 lines): `COMPRESSOR_MAX_BYTES = 25 GB`, `COMPRESSOR_MAX_FILES = 50000`, `COMPRESSOR_YTD_BYTES = 256 MB`, `COMPRESSOR_SIZES = [256, 512, 1024, 2048, 4096]`. `assetKind(path, fallback = 'vehicle')` heuristically classifies clothing/mlo/ped/vehicle by path keywords/extensions. `textureCap(entry, profiles)` returns `entry.maxSize || profiles[entry.kind]`. `previewCompanions(entry, entries)` finds `.ytd` files in the same directory matching the model stem (`.ydd/.ydr/.yft`, `_hi` stripped) or clothing `prefix^slot_index_diff_` prefix, sorted by path.
- `src/compressor-ui.js` (474 lines): `mountCompressor({ nav, activate, viewers, toast })` adds nav button `data-page="compressor"` “Asset Compressor”, hidden workspace section, and requires desktop bridge `window.ditashaCompressor` with `begin(entries)`, `write({ id, index, bytes, reason, metrics })`, `finish({ id, cancelled })`, `reveal(jobId)`; if missing it shows `'Kompresi folder tersedia pada aplikasi desktop DITASHA.'`.
  - Queue UI: add files/folder, default import kind `#acImportKind` (`vehicle|mlo|clothing|ped`), per-kind profiles default `{ mlo: 2048, vehicle: 2048, clothing: 1024, ped: 1024 }` selectable from `COMPRESSOR_SIZES`, search/filter (`all|mlo|vehicle|clothing|ped|ytd`), 80-row pages, selected-file controls (`acKind`, `acOverride` 0=inherit or fixed size, `acPreserve`, `acRemove`), center 3D preview through `viewers.openModels([model, ...pairedYtd ≤256 MB], { page: 'compressor' })`, YTD variant select `#acVariant`, `#acPreviewTools` toggling `.compressor-tools-open`.
  - `add(files)`: validates `safePath` (control chars, reserved names, trailing dot/space, `.`/`..` rejected), skips `.ditasha-compressor` directories and `DITASHA-compressed-*`; dedups case-insensitively (identical size+lastModified skipped; conflicting path throws `'Path bertabrakan: ...'`); enforces 50,000 files / 25 GB (`'Batch melebihi 25 GB / 50.000 file'`); atomic on error.
  - `#acRun`: `api.begin(entries.map(({ path, file }) => ({ path, file })))`; only `.ytd` files are optimized — skip if `preserve`, keep file >256 MB unchanged, otherwise call `decodeResource('optimize-ytd', buffer, { maxSize: textureCap(e, profiles) })`; use optimized bytes only if the result is changed/repacked and is smaller or has smaller GPU allocation, else preserve original with reason; call `api.write({ id, index, bytes, reason, metrics })`; update progress/summary/failures; `api.finish({ id, cancelled: stop })`; on error finish as cancelled; output/report paths `.ditasha-compressor/report.json` and the output folder; cancel via stop flag. Returns `{ root, host, add, unsavedItems() }` (`'Asset Compressor · batch sedang berjalan'` while busy).
  - Stated limits: external YTD Legacy compression, one file per process; YDD/YFT/YDR/embedded textures/rig/YMAP/YTYP/YBN/metadata/scripts/folder structure copied intact; not polygon reduction or game-limit enforcement; DXT lossy; sources never overwritten.

#### 7.3.4 Logo → Prop 3D

- `src/logo-prop.js` (315 lines) — pure image-to-geometry pipeline:
  - `removeLogoBackground(pixels, width, height, { mode = 'keep', color = [255,255,255], tolerance = 30 })`: validates pixel length and ≤4 megapixels, mode `keep|edge|color`, tolerance 0–150, RGB color. `keep` returns a copy; `color` clears alpha for every matching pixel globally; `edge` flood-fills connected matching pixels starting from image borders and clears their alpha. A pixel matches when its alpha is 0 or its Euclidean RGB distance to `color` is ≤ tolerance.
  - `logoContours(alpha, width, height, { threshold = 128, tolerance = 0.65 })`: grid ≤256×256, alpha length match, threshold 1–255, tolerance 0–2. Builds directed boundary edges for pixels with alpha ≥ threshold, traces closed loops (max 262144 steps, `'Kontur tidak tertutup.'`), simplifies collinear points and Douglas–Peucker-style points, discards loops with |area| <2, caps at 512 loops (`'Logo terlalu berisik...'`), treats positive-area loops as outer shapes and negative-area loops as holes assigned to the smallest containing outer shape; errors if nothing visible (`'Tidak ada bagian logo yang terlihat...'`) or total points >16000 (`'Kontur terlalu rumit...'`). Returns `[{ outer, holes }]`.
  - `buildLogoGeometry(alpha, gridWidth, gridHeight, options)`: options `{ width = 2 (0.05–20), depth = 0.08 (0.001–1), mode = 'logo'|'board', threshold, tolerance }`. Board mode uses the full rectangle contour. Scales to width; rejects height >20 m (`'Tinggi prop maksimal 20 meter; kurangi lebar atau crop gambar.'`). Builds `Shape`/`Path` holes with Y-flip; `ExtrudeGeometry` with `bevelEnabled: false`, one step, `curveSegments: 1`, material 0 (front/back) and 1 (sides), and a UV generator mapping top UVs into grid coordinates and side walls 0..1; rejects >180000 positions (`'Mesh melebihi 60.000 segitiga; kurangi detail.'`). Computes bbox/sphere and returns `{ geometry, width, height, depth, islands, holes }`.
  - `logoMeshPayload(result)`: repacks positions as `[x, −z, y]`, returns UVs and per-triangle material indices from geometry groups: `{ positions, uvs, materials }`.
- `src/logo-prop-ui.js` (390 lines) — workspace UI:
  - `mountLogoProp({ nav, activate, download, toast, confirmDiscard })` adds nav button `data-page="logoprop"` “Logo → Prop 3D”, hidden `section.logo-prop-workspace`, and returns `{ root, setActive, unsavedItems }`.
  - `init()` lazily creates `WebGLRenderer` (antialias, preserveDrawingBuffer, SRGB) with `managePreview`, `OrbitControls`; scene background `#20242f`, `HemisphereLight` intensity 3, `DirectionalLight` intensity 3, `GridHelper`. Inputs: mode (`logo`/`board`), background mode (`keep`/`edge`/`color`), bg color, tolerance 0–150, alpha threshold 1–255, width 0.05–20 m, depth in cm (converted `/100`), side color, detail 96/160/256, texture size 512/1024/2048; Fit/Front/wireframe/grid controls; export name default `ditasha_logo`.
  - Image import (`lpInput`, PNG/JPG/WebP): ≤16 MB, ≤8192 px and ≤16 megapixels via `createImageBitmap`; clicking the preview samples a raw source pixel into the background color and switches mode to `edge`; reset returns to `keep`.
  - `rebuild()` is debounced 120 ms: resizes image canvas to texture size, calls `removeLogoBackground`, fills board-mode background with side color via `destination-over`, downsamples to detail size, extracts alpha, calls `buildLogoGeometry(alpha, w, h, { mode, width, depth, threshold })`, replaces the mesh with a `CanvasTexture` (SRGB) front `MeshStandardMaterial` (`map`, roughness 0.7, `alphaTest 0.1`) and a side color material, updates wireframe, fits the camera from the geometry bounding sphere (`front` option for straight-on), and shows stats `W × H × D m · N segitiga · X bagian · Y lubang`. On error, `valid = false`, the mesh is hidden, and the status shows the error.
  - Export name regex `^[a-z][a-z0-9_]{2,47}$` excluding reserved DOS names. `lpPng` downloads the processed canvas as `<name>_diffuse.png`; `lpGlb` exports binary GLB `<name>.glb` via `GLTFExporter` and clears dirty if revision unchanged. Dirty discard uses `confirmDiscard('logo', ...)`.
  - Native export: uses `window.ditashaNative` (`state()`, `setup()`, `pick('engine'|'output')`, `start({ mode: 'logo', name, inputs: { output }, logo: { ...logoMeshPayload(result), texture: <base64 PNG>, sideColor: [r,g,b] normalized } })`, `cancel()`, `reveal()`); `poll()` every 800 ms while running/ownRun updates engine/status/log/cancel/reveal. Missing desktop API errors with `'Ekspor GTA tersedia di aplikasi desktop DITASHA.'`; busy engine `'Engine sedang dipakai; tunggu proses sebelumnya.'`.
  - UI notes: native output contains YDR + native YTYP, embedded texture, test spawn command; it is a decoration prop without collision, placeable in YMAP/MLO; Blender + Sollumz must be installed; a 2D image does not create MLO interiors or sculpted detail.

#### 7.3.5 Weapon design studio and native build UI

`src/weapon-studio.js` (544 lines):

- Exports `WEAPON_REFERENCES` (8 entries: Pistol, Combat Pistol, AP Pistol, Micro SMG, SMG, Carbine Rifle, Assault Rifle, Pump Shotgun — labels, weapon codes, model stems `w_*`, sketch kinds), `createWeaponSketch(kind = 'pistol')` (original generic blockout “Sketsa generik” with Body, Grip, Top rail, Muzzle; non-pistols add Stock and Magazine), and `mountWeaponStudio({ root, download, toast, confirmDiscard })` → `{ setActive, unsavedItems }`.
- `mountWeaponStudio` inserts `.wd-layout` after `.gt-heading` inside the AddonWeaponsBuilder page and moves the existing `.gt-cards` and `.gt-layout` into a nested `details.wd-engine` (“Build DLC · AddonWeaponsBuilder”), so the weapons engine stays available below the studio.
- Scene: background `#20242f`, lights, `GridHelper`, `assembly` group, camera FOV 40, `OrbitControls`, `TransformControls` with translate/rotate/scale, `managePreview`. Controls: reference select (info text only; does not load GTA assets), Import GLB/OBJ/YDR (+YTD), add part/attachment (`wdPart`), generic sketch, object select, material select, transform mode, delete, color picker + apply, texture PNG/JPG/WebP, UV repeat 0.1–10 and offsets ±10 + apply, Fit/Side/wireframe/grid, UV preview canvas + save UV PNG, export name default `ditasha_weapon`, Save GLB, Save texture PNG.
- Import (`wdImport`/`wdPart` → `wdInput` accepting `.glb,.obj,.ydr,.ydd,.ytd`): total ≤128 MB, model ≤64 MB. GLB via `GLTFLoader` with URL modifier allowing only `data:`/`blob:`; OBJ via `OBJLoader`; YDR/YDD via `decodeResource` + `loadVehicleTextures` over `.ytd`, High LOD geometries (`drawableLevel(d, 'High')`), `CanvasTexture` SRGB, `MeshStandardMaterial` (map or color `0x9da9bc`, roughness 0.5, metalness 0.5, DoubleSide), names from `diffuseTexture`, group rotated X `-π/2`. Whole-model import replaces the assembly after `discard()`/`confirmDiscard('file', ...)`; part import appends. Sketch button replaces the assembly with `createWeaponSketch` for the chosen reference kind.
- `accept(object)` validates finite positions, clones materials/maps, and enforces limits: if `vertices + used > 500000` or `assembly.children.length >= 64`, throws `'Model kosong atau melebihi 500 ribu vertex / 64 part.'`.
- Editing: object select (`targets()` = assembly children + meshes), material select (all/one), gizmo mode, delete, apply color (`wdColor`), texture import (PNG/JPG/WebP ≤16 MB, ≤16 MP, downscaled to max 2048 → `CanvasTexture` SRGB applied to editable materials, resetting color to white), UV repeat/offset applied to all maps with `RepeatWrapping`, UV wireframe drawn to canvas and saved as `<name>_uv.png`, texture saved as `<name>_texture.png`.
- Export: GLB binary `<name>.glb` via `GLTFExporter` ≤128 MB; name regex `^[a-z][a-z0-9_]{2,47}$`. `unsavedItems` is `['Desain senjata · <name>']` when dirty.
- Caveats: generic sketch is not a GTA weapon copy; exported GLB keeps shape, material, texture, and transforms only — skeleton/rig, muzzle/magazine, animations, and GTA metadata still require Blender/Sollumz; the engine DLC section expects a source GTA weapon and does not convert a raw GLB into a game-ready weapon.

`src/native-build-ui.js` (850 lines):

- `mountNativeBuild({ toast, activate, attach, confirmDiscard, download, getVehicleSource })` inserts `#openNativeBuild` “Rig ped” before `#openUpdates`, appends dialog `.native-build-workspace#nativeBuildDialog` to the body, and returns `{ open, root, unsavedItems }`. It mounts `mountDebadge`, `setProject`, and `mountNativePreview`; debadge delegates to the vehicle workspace.
- Layout: left aside engine details moved into `details.nb-engine-details` (“Engine Blender & Muto”), center `previewRoot`, right actions headings “Model & rig” / “Ekspor & validasi”.
- Engine UI: `#nbSetup` “Download & set up” (Blender 5.2.2 + Sollumz + Muto, about 410 MB download and 3 GB free, offline afterwards), progress, `[data-pick]` file pickers (`api().pick(kind)` returns `{ id, name }` stored in `inputs[kind]`; kinds engine/output/ped/vehicle/donor/carcols/variations/vehicles/reference/hair/clip), `#nbEngine`, `#nbProbe`, doc links via `api().docs(...)`, hidden `#nbMode` (`ped|debadge|strobo|parts|garment`), output folder. Workflow tabs: `#nbWorkflowPed` (“Full ped rig”), `#nbWorkflowHead` (“Kepala / halfped & rambut” → garment + `halfMode`), `#nbWorkflowGarment` (“Skin clothing”), plus `open(value)`.
- Modes/workflows:
  - `ped`: auto-rig; `nbPedName` default `ditasha_ped`; `pedOptions` sent: reference `auto/mp_m/mp_f`, height 0–3 m (0 = model size), fingers, face, handTemplate, faceTemplate, headParts (checkboxes on by default).
  - `garment`: skin clothing; reference body, `maxDistance` 0.005–1 default 0.25, construction details (source `import|generate`, body mesh name, lower 0–1 default 0.45, upper 0–1 default 0.85, gap 0.001–0.05 default 0.005, color, native YDD flag, slot default `mp_m_freemode_01^jbib_000_u`).
  - `head`/halfped: `headOptions` enabled only when `halfMode && task === 'garment'`: gender `mp_m|mp_f`, fit, weights `surface|rigid`, scale, offset, rotation, hair scale/offset, native YDD, collection, head slot default `head_046_r`, hair slot default `hair_000_u`, head distance default 0.12; hair picker `data-pick="hair"`, clear hair, reference pick (`data-head-reference` proxies to `[data-pick="reference"]`), default Muto reference `data-head-default`.
  - `debadge`: `mountDebadge`; `nbAnalyze` → `debadge_analyze`.
  - `strobo`: donor siren 1–20 transfer (`donorSirenId`), donor YFT/carcols, target variations/vehicles, siren id 1–254 default 100, transform fields; preview via `strobo_preview`.
  - `parts`: rigid donor parts injection; donor pick `#nbPartsDonor`, candidate checkboxes (`dataset.eligible`, disabled if false; name/faces/reason), target bone select (`chassis` + `report.targetBones`), rotations ±360; `nbPartsAnalyze`/preview via `parts_preview`; transform fields moved between `#nbStrobo .studio-fields` and `#nbPartTransform`.
  - Shared: source inspect/preview button (`ped_preview`), `nbProbe` → `probe`, preview load via `ped_preview`/`parts_preview`/`strobo_preview`/`debadge_analyze`; clip settings `#nbUseClip`, CodeWalker `.ycd.xml` pick `clip`, `clipIndex` 0–255 (single skeletal clip 0.1–16 s, max 16 preview samples).
- `start(task)` calls `api().start({ mode: task, name, pedOptions, headOptions, inputs, selected, offset, scale, rotation, targetBone, maxDistance, clothing: { source, body, lower, upper, gap, color (RGB normalized), native, slot }, useClip, clipIndex, sirenId, donorSirenId })`, then `refresh()` polls `api().state()` every 700 ms while running; `api().cancel()`, `api().reveal()`, `api().save(stagedId)`, `api().discard(stagedId)`, `api().preview(id, pose)`.
- Preview (`mountNativePreview`): `preview.load(data, { preserveCamera })`, `setTransform(offset, scale, rotation)`, `updateSelection`, `setMode`, `clear`, `loadButton`, `onPick`, `onTransform` (updates nbX/Y/Z); poses `rest|arms|legs|head`; preview shown only for ped/garment when previewId matches report mode and preview is ready; `loadPreview` has serial guards; auto-starts `loadPreview(state.previewId)` when a new previewId arrives with `report.ok`.
- `draw()` renders status (stripping Traceback/newlines), log, progress, engine text, and report sections: engine versions (Blender/Sollumz/native/Muto), `transferQuality` (halfPed vs clothing), `pedOptions`, `sourceQuality` (meshes/vertices/triangles/armatures/missingUV/missingTextures/unappliedTransforms + dimensions + details), `rigging.steps` labels (strip/orient/markers/fit/weights/gta_rest/validate/export → FINISHED/SKIPPED/perlu diperiksa), `quality` (vertices/bones/unweighted/overFour/unnormalized/invalidWeights), `saveReview` button (“Salin .blend untuk koreksi”), error block with “Full error details”/“Save error report” (`ditasha-native-error.json`), warnings, and candidate lists for `parts_preview` (`report.candidates`, `targetBones`) and `debadge_analyze`/`strobo_preview` (`report.candidates` name/faces; empty text `'Tidak ada badge terdeteksi dari nama...'`).
- Handlers: `pick` for ped refreshes state (clears preview/report/reviewId/output, opens rig settings); for vehicle/donor clears candidates and preview. `nbSave` requires `stagedId` + preview readiness; `nbDiscard` uses `confirmDiscard('file', [{ name: 'Hasil rig belum disimpan' }])`; controls disable while running/requesting/staged. `nbPedName.oninput` calls `setProject('rig', value)`.
- `open(value)` guards workflow switches while staged/running (toasts `'Simpan atau buang hasil preview sebelum mengganti workflow.'`, `'Finish or save the native build first.'`, `'Selesaikan proses atau simpan hasil preview sebelum mengganti operasi.'`); debadge attaches its root and calls `activate('vehicles')`; sets `halfMode`, `#nbMode`, `attach(dialog, mode)` (`attach(el, '')` top-level; ped/garment → `'ped'` project), `activate('rig'|'vehicles')`. `mode()` updates titles/visibility/run/save labels: ped “Auto rig ped” / “Buat preview rig” / “Simpan hasil ped”; garment “Skin clothing · reference weights” / “Buat clothing & preview” / “Simpan clothing skinned”; halfped “Kepala / halfped & rambut” / “Fit kepala & buat preview rig” / “Simpan hasil halfped”; parts “Inject rigid vehicle parts”; strobo “Strobo dari donor”.
- Returns `{ open, root, unsavedItems }` (debadge unsaved items, running native build, or staged preview warning).
- Caveats from UI text: requires desktop `window.ditashaNative`; `.package` Sims files are not imported; source inputs are never overwritten (results go to a new subfolder); model must be humanoid A/T pose (OBJ + MTL/textures same folder); preview supports direct base-color textures only and simplifies complex shaders; LODs are automatic but children/extreme proportions need marker/weight checks; garment construction creates an open-edged shell without seams/thickness/simulation; native YDD replacement keeps the old YMT/collection; halfped slots must match the user's collection/YMT and server config; output must be tested in FiveM before production.

#### 7.3.6 Per-file reference — Tools files (9 files)

#### `src/ymt-creator.js` (475 lines)

- **Purpose:** generates YMT XML, shop-apparel `.meta`, `fxmanifest.lua`, documentation/report files, and ZIP resources from clothing entries; also generic FiveM manifests.
- **Exports:** `COMPONENTS`, `PROPS`, `YMT_MAX_BYTES`, `normalizeCollectionName` (re-export), `collectionName(name)`, `hashValues(text)`, `scanClothing(entries, options)`, `buildYmtDocuments(plan)`, `buildYmtResource(plan)`, `resourceManifest({ client, server, shared, nui, dependencies })`.
- **How it works:** see §7.3.2. Normalization pass (`autoRename` default true) → canonical scan with strict naming/variant/index/suffix checks → per-sex `<CPedVariationInfo>` XML and `<ShopPedApparel>` meta → manifests/docs/report; resource ZIP requires real file bytes; generic manifest generator validates ≤200 paths per section.
- **Connections/caveats:** used by `fivem-tools-ui.js` and `clothing-normalize.js`. XML must still be converted in CodeWalker/YMTEditor; metadata limited to freemode components/props (no creature metadata, custom skeleton, binary YMT, internal renaming); `YMT_MAX_BYTES` 128 MB minus 1 MB; warning string and resource error quoted in §7.3.2.

#### `src/fivem-tools-ui.js` (407 lines)

- **Purpose:** UI for the YMT Creator, joaat hash calculator, and `fxmanifest.lua` generator.
- **Exports:** `mountFivemTools({ nav, activate, download, toast, confirmDiscard, getPack })` → `{ root, unsavedItems }`.
- **How it works:** nav button/workspace section with three tabs; YMT queue editing (`scanClothing`), file/folder/paste/clothing-pack import, hint decoding via `decodeResource('clothing-hints', ...)`, per-row slot/pairing selectors, XML document preview, single-document/Metadata ZIP/Resource ZIP saves, revision tracking; hash panel (`hashValues`, default `adder`); manifest panel fields → `resourceManifest` → read-only output + save `fxmanifest.lua`; drag-drop of YDD/YTD/YLD; unsaved indicator.
- **Connections/caveats:** imports `ymt-creator.js`, `clothing-pack.js` helpers, `safePath`, icons, download/toast helpers. Undo stack max 8; paste names ≤1 MB; findings cap 100; Resource ZIP disabled when any entry lacks real file data; errors block document generation; inspection per-file caps YTD 256 MB else 64 MB.

#### `src/compressor-plan.js` (43 lines)

- **Purpose:** pure planning/classification helpers for the Asset Compressor.
- **Exports:** `COMPRESSOR_MAX_BYTES`, `COMPRESSOR_MAX_FILES`, `COMPRESSOR_YTD_BYTES`, `COMPRESSOR_SIZES`, `assetKind(path, fallback = 'vehicle')`, `textureCap(entry, profiles)`, `previewCompanions(entry, entries)`.
- **How it works:** constants in §7.3.3; keyword/extension classification (clothing/mlo/ped/vehicle or fallback); cap lookup (`entry.maxSize || profiles[kind]`); companion YTD discovery by same-folder model stem (strip `.ydd/.ydr/.yft` and `_hi`) or clothing `prefix^slot_index_diff_` prefix sorted by path.
- **Connections/caveats:** imported by `compressor-ui.js` and the resource/compressor layer; heuristic, not binary inspection.

#### `src/compressor-ui.js` (474 lines)

- **Purpose:** Asset Compressor workspace front end and job orchestration.
- **Exports:** `mountCompressor({ nav, activate, viewers, toast })` → `{ root, host, add, unsavedItems }`.
- **How it works:** requires `window.ditashaCompressor` (`begin/write/finish/reveal`); workspace UI with queue/selection/profiles/filters/preview; `add(files)` safe-path/dedup/limit validation; `#acRun` optimizes external YTDs through `decodeResource('optimize-ytd', buffer, { maxSize })`, keeps the original when optimization is absent, not smaller, or has worse GPU allocation, writes outputs to the external API, handles cancel/errors, and reports `.ditasha-compressor/report.json` + output folder.
- **Connections/caveats:** uses `viewers.openModels` for source preview and `compressor-plan.js`; only YTDs are compressed; non-YTD content is copied intact; desktop-only message when API missing; unsaved item while batch runs.

#### `src/logo-prop.js` (315 lines)

- **Purpose:** image background removal, contour tracing, extrusion, and mesh payload for Logo → Prop 3D.
- **Exports:** `removeLogoBackground(pixels, width, height, options)`, `logoContours(alpha, width, height, options)`, `buildLogoGeometry(alpha, gridWidth, gridHeight, options)`, `logoMeshPayload(result)`.
- **How it works:** see §7.3.4; background modes keep/edge flood-fill/color; directed-edge loop tracing with simplification and hole nesting; `ExtrudeGeometry` with custom UV generator and two material groups; payload converts to Y-up positions with per-triangle material indices.
- **Connections/caveats:** consumed by `logo-prop-ui.js`; all caps/errors listed in §7.3.4 and §7.4; no bevels; board mode produces a full rectangle.

#### `src/logo-prop-ui.js` (390 lines)

- **Purpose:** Logo → Prop 3D workspace (preview, PNG/GLB export, native GTA prop export).
- **Exports:** `mountLogoProp({ nav, activate, download, toast, confirmDiscard })` → `{ root, setActive, unsavedItems }`.
- **How it works:** lazy Three.js preview, image import limits, pixel sampling, debounced rebuild using `logo-prop.js`, CanvasTexture front/alpha + side material, stats/status, camera fit, name validation, PNG/GLB downloads, dirty discard, and desktop `window.ditashaNative` export with polling (`poll()` every 800 ms), status/log updates, cancel/reveal.
- **Connections/caveats:** imports `logo-prop.js`, Three.js/OrbitControls/GLTFExporter, `managePreview`; native output is a static collisionless prop for YMAP/MLO; desktop Blender+Sollumz required; no MLO interiors/sculpted detail from a 2D image; name regex + DOS reserved checks.

#### `src/weapon-studio.js` (544 lines)

- **Purpose:** AddonWeaponsBuilder weapon design studio built into the GTA tools page.
- **Exports:** `WEAPON_REFERENCES`, `createWeaponSketch(kind = 'pistol')`, `mountWeaponStudio({ root, download, toast, confirmDiscard })` → `{ setActive, unsavedItems }`.
- **How it works:** embeds `.wd-layout` and nests the existing engine UI in `details.wd-engine`; Three scene + transform gizmo; import GLB/OBJ/YDR/YDD (+YTD); part append/replace; generic blockout; material color/texture/UV editing; UV preview/save; GLB/texture export per §7.3.5.
- **Connections/caveats:** uses `decodeResource`, `loadVehicleTextures`, `drawableLevel('High')`, GLTFLoader/OBJLoader/GLTFExporter, `managePreview`; limits 128 MB total / 64 MB model / 500k vertices / 64 parts; GLB embedded-only; texture ≤16 MB/16 MP scaled to 2048; output is a design file, not game-ready; engine section does not convert raw GLB into a GTA weapon.

#### `src/native-build-ui.js` (850 lines)

- **Purpose:** desktop Blender/Muto/Sollumz native build workspace (“Rig ped”) for ped, garment, halfped, debadge, strobo, and rigid parts tasks.
- **Exports:** `mountNativeBuild({ toast, activate, attach, confirmDiscard, download, getVehicleSource })` → `{ open, root, unsavedItems }`.
- **How it works:** injects header button and dialog; engine setup/probe/docs/pickers; workflow modes and option payloads; calls `window.ditashaNative` (`setup`, `pick`, `docs`, `start`, `state`, `preview`, `cancel`, `reveal`, `save`, `discard`); 700 ms polling; native preview with transform/selection/pose; detailed report rendering (transfer quality, source quality, rigging steps, quality metrics, errors with JSON error report, warnings, candidates); staged save/discard; workflow-switch guards.
- **Connections/caveats:** mounts `mountDebadge` and `mountNativePreview`; requires desktop API; `.package` not accepted; ~410 MB download / 3 GB free for Blender 5.2.2 + Sollumz + Muto, offline afterwards; output never overwrites input; halfped/garment slots must match collection/YMT/server; staged/running state blocks new tasks; error report downloads `ditasha-native-error.json`.

#### `src/tools-ui.js` (814 lines)

- **Purpose:** top-level tools workspace orchestrator, converter, clothing-pack queue/builder, and host for all tool UIs.
- **Exports:** `mountTools({ download, toast, preview, confirmDiscard, onVehicleBuild, getSessionFiles, selectSessionFile })` → `{ getVehicleSource, activate, attachNative, unsavedItems, isActive }`.
- **How it works:** see §7.3.1. Owns workspace nav/routing, model-viewer reparenting/embedding, native dialog embedding (`nativeHost`), converter queue (256 files / 128 MB / 64 MB each), pack queue (5000 files / 512 MB / 256 MB each, RSC7 and `<ShopPedApparel>` checks), analysis/filtering, paired YTD preview, YTD optimization during pack build, ZIP builds, converter batch outputs, `#packPath` validation, global drop handling, and aggregated unsaved state.
- **Connections/caveats:** mounts every sibling workspace; `activate` refuses while busy; pack build requires zero `analyzePack` errors; converter ytd dictionary regex; pack path edits must stay under `stream/` and keep extension; optimization failures keep original with warning; drop handler active only for converter/pack pages.

### 7.4 Gotchas and limits stated in code

#### Photo Booth, presets, studio, legacy Photoshoot

- **Asset/import limits:** max **100 models**, **5,000,000 vertices**, **1 GB** total model bytes, **64 MB** per model; max **1000 texture files**, **1024 MB** decoded textures, **4096** texture-parent relations; `.meta`/parent XML ≤2 MB and rejects DOCTYPE/ENTITY (`src/booth-outfits.js`, `src/photo-booth-ui.js`, `src/booth-vehicles.js`).
- **GLB:** ≤64 MB, magic `0x46546c67`, only `blob:`/`data:` URLs (no external resources) (`src/photo-booth-ui.js` `parseGlb`).
- **Emote display:** `emoteIssues` capped at **200**; emote picker pages **90** options (`src/photo-booth-ui.js`, `src/booth-emote-picker.js`).
- **Preset library:** total source data ≤**512 MB**; **1–100 assets**; texture files ≤1000; clip files ≤2000; studio packs ≤16, label ≤80, ≤2000 studio files, YTD ≤256 MB else ≤64 MB; studio size must be one of `1080x1350`, `1920x1080`, `2048x2048`, `3000x4000`, `4000x3000`, `3000x3000`; light 0.3–3; shadow angle 0–360, strength 0–1; `studioY |≤50|`, `studioYaw |≤360|`; asset offset ±100, scale `(0,100]`, yaw/pitch/roll ±360, targetHeight 1–1000 cm, textureOverride ≤2048, label ≤60, hiddenSlots ≤64, vehicleOffBones ≤64; object assets must be standalone `.glb`; source files stored as 1 MB chunks; a failed save leaves the previous preset intact; unreadable source files abort save with a re-import message (`src/booth-library.js`).
- **Custom map studio:** ZIP ≤512 MB; total ≤2000 files / ≤512 MB; YTD ≤256 MB, other files ≤64 MB; ≤256 maps, ≤50,000 archetypes; ≤2048 instances; MLO recursion depth ≤8 with cycle detection; 4,000,000 vertices; decoded textures ≤256 MB; only LOD 0/5 top-level entities and High/first LOD geometry; dynamic entity sets not included; missing/ambiguous models and textures are warnings (`src/booth-map-studio.js`).
- **Legacy Photoshoot:** background/logo images ≤20 MB and ≤32 MP; zoom >100% can crop; single-angle uses full panel width; dialog reused and must be cleaned on close (`src/photoshoot.js`, `src/photoshoot-framing.js`).
- **Weight transfer:** 150k target / 300k source vertices; `maxDistance ≤ 0.25`; `minCoverage ≥ 0.95`; all target vertices must match or returns `null`; copies only the nearest source vertex, no triangle interpolation (`src/booth-weight-transfer.js`).
- **Rig selection:** name/tag remapping needs the mesh's own rig; approximate auto-skeleton and head-only remaps emit warnings and lose facial sub-bone motion; never silently maps unrelated indices (`src/booth-rig.js`).
- **Rendering helpers:** clipping warnings are category risks only; matte changes material params, not texture alpha; frustum culling never hides meshes (off-screen shadow casters stay); facial cough preview is explicitly not GTA facial morph decoding; fisheye renders a 512 px cube per frame (heavier) (`src/booth-clipping-check.js`, `src/booth-look.js`, `src/booth-view-culling.js`, `src/booth-facial-emote-preview.js`, `src/booth-fisheye.js`).
- **Clear vs. persistence:** `#pbClear` does not erase saved emotes or saved presets.

#### Emotes, YCD, vault, video

- **Catalog:** per file ≤64 MB; max **2000 files / 512 MB**; `maxEntries 32768`, `maxValues 16e6`, `maxCacheBytes 192 MB`; over-budget active sets throw `'Emote yang aktif bersamaan melebihi cache playback...'` (`src/emote-catalog.js`).
- **Import expansion:** `.zip` ≤512 MB; extracted total ≤512 MB, ≤2000 files, ≤64 MB each; Lua-only emote lists error because they contain no YCD/GLB (`src/emote-import.js`).
- **Vault:** `.ycd/.glb` ≤64 MB; 2 MB chunks; 2000 files / 512 MB; SHA-256 ids and checksums re-verified on load; incomplete sources are not deleted (`'data emote belum lengkap; sumber tersimpan tidak dihapus.'`); other open DITASHA windows block the DB (`src/emote-vault.js`).
- **YCD decoder:** Legacy RSC7/raw uncompressed only; rejects RSC8, FXAP escrow, archives, XML; ≤64 MB; ≤256 animations; frames/limit 1..16384; single animation ≤600 s; bones ≤2048; clip dictionaries ≤4096 entries / ≤256 clips; only clip type 1 and single-source type 2 (multi-source skipped with warning); start/end 0..3600, rate 0..16, duration 0..3600; sample budget ≤2,000,000; value budget ≤8,000,000; conversion max 16,384 samples; only position/rotation tracks for matched bone tags (UV/facial/root-motion/props skipped); coordinates `[x,z,−y]` and quaternions `(x,z,−y,w)` (`src/ycd.js`).
- **Movie timeline:** duration 1–120 s; fps 24/30; sizes `1280x720|1920x1080|1080x1920|1080x1080`; ≤64 strictly increasing keys; camera-target distance ≥0.001; FOV 10–175, roll ±180, light ranges as in §6.1.6; discrete fields (fisheye/shadows/shadowSize/shadowMode) switch at the next marker; no audio (`src/booth-movie.js`, `src/booth-movie-ui.js`).
- **Video encoding:** max **120 s**, 24/30 fps, **120 MB** chunk cap, 8 Mbps VP8 WebM; WebCodecs queue backpressure; realtime fallback requires visible window (hidden tab stops export) and `MediaRecorder`/`captureStream`; muxer caps dimensions at 1920 and produces a seek-less file; `fixWebmDuration` rejects SeekHead-containing WebMs and only patches simple Info (`src/booth-video.js`, `src/booth-webm.js`, `src/webm-duration.js`).
- **PNG export:** temporarily forces `pixelRatio 1` and target size, always restores rendering state in `finally`; PNG only; fixed `exportSizes` (`src/photo-booth-ui.js`).

#### Characters, clothing, freemode, native build

- **Appearance interchange:** does not emulate GTA morph rendering (`src/character-appearance.js`); offline face deformation is preview-only and never exported or saved to the YDD (`src/offline-face-deform.js`).
- **Morph pipeline:** head extractor accepts only `.ydd` ≤64 MB with a head/face/skin geometry, rejecting non-head models; morph targets require equal vertex counts and identical index order, keys `feature:0..19` or `parent:first|second`, tolerance `1e-7`, ≥1 change; packs version 1, ≤128 targets; morph JSON load ≤16 MB (`src/freemode-morph-generator.js`, `src/freemode-morph-pack.js`, `src/character-maker-ui.js`).
- **Freemode appearance JSON:** ≤2 MB; ≤20 components; `component_id` 0–11; drawable 0–65535; texture 0–255; no duplicate component ids; numeric model hash normalised via `hashName`; hair style replaces component 2 (`src/freemode-character.js`).
- **Freemode folder import:** ≤6000 files / 2 GB; head part required; `.package` Sims files unsupported (`src/freemode-character.js`, `src/native-build-ui.js`).
- **Base body resolution:** requires head/uppr/hand/lowr/feet; wrong gender/missing model throws (`src/freemode-character-source.js`).
- **Clothing normalizer:** rejects ped prefixes, duplicate paths, ambiguous/unpaired models, multiple YLD, missing slots, >26 texture variants; prefixes reserved/invalid collection names with `ditasha_`; 40-char limit (`src/clothing-normalize.js`).
- **Clothing pack:** 5000 files / 512 MB / 256 MB per file; addon requires YMT + `.meta`; replace rejects YMT/meta; only `<ShopPedApparel>` meta; name regex `^[a-z][a-z0-9_-]{0,63}$`; warnings for addon index ≥128, >128 models/collection (props exempt), >26 variants; does not create YMT (`src/clothing-pack.js`).
- **Ped files/attachments:** ped bundles 1–256 files, total ≤127 MB, YTD ≤256 MB, others ≤64 MB, duplicate names rejected, require YDD or YFT; rig GLB export capped by `MAX_EXPORT`; attachments max 8, 2M vertices, 6M indices, 128 MB source/decoded; attachments are static preview and not GTA resources (`src/ped-files.js`, `src/ped-files-ui.js`, `src/ped-attachments.js`).
- **Native build:** desktop `window.ditashaNative` required; Blender 5.2.2 + Sollumz + Muto recommended (Blender 4.2+ for vehicle); setup ~410 MB download and 3 GB free, offline afterwards; inputs are never overwritten (results go to a new subfolder); model must be humanoid A/T-pose (OBJ + MTL/textures same folder); preview handles direct base-color textures only and simplifies complex shaders; LODs automatic but children/extreme proportions need marker/weight checks; garment construction produces an open-edged shell without seams/thickness/simulation; native YDD replacement keeps old YMT/collection; halfped slots must match collection/YMT/server config; test in FiveM; staged/running state blocks new tasks; error report saveable as JSON (`src/native-build-ui.js`).

#### Tools

- **YMT Creator:** 1–5000 files; max 128 drawables per collection slot; drawable indices start `000` and are sequential with no gaps; variants start at `a` with no gaps; alternatives `_1..` sequential with matching suffix; `_u` requires `_uni`; `_r` requires race; props max 255 per sex; resource data cap `YMT_MAX_BYTES` (128 MB − 1 MB); resource ZIP requires real file bytes (names alone rejected); XML requires CodeWalker/YMTEditor conversion; freemode component/prop metadata only (no creature metadata, custom skeletons, binary YMT, internal renaming); manifest path regex and ≤200 entries per section (`src/ymt-creator.js`).
- **FiveM tools UI:** hash input ≤4096 chars; paste-names ≤1 MB; findings cap 100; undo history 8; inspection limits YTD 256 MB else 64 MB; resource save blocked when any entry lacks file/data (`src/fivem-tools-ui.js`).
- **Asset Compressor:** 25 GB / 50,000 files; per YTD 256 MB; profiles 256/512/1024/2048/4096; only external YTDs are optimized, one file per process; YDD/YFT/YDR/embedded textures/rig/YMAP/YTYP/YBN/metadata/scripts/folder structure copied intact; no polygon reduction or game-limit changes; DXT lossy; originals never overwritten; rejects control chars, reserved names, trailing dot/space, `.`/`..`; skips `.ditasha-compressor` and `DITASHA-compressed-*`; identical-path conflicts throw; desktop API required (`src/compressor-plan.js`, `src/compressor-ui.js`).
- **Logo prop:** background removal ≤4 MP; contour grid ≤256×256; threshold 1–255; tolerance 0–2; max 512 loops; ≤16,000 points; ≤60,000 triangles (180,000 positions); width 0.05–20 m; height ≤20 m; depth 0.001–1 m; UI image ≤16 MB, ≤8192 px, ≤16 MP; name regex + reserved DOS names; native export needs desktop Blender + Sollumz; output is a static prop without collision, and a 2D image creates no MLO interior or sculpted detail (`src/logo-prop.js`, `src/logo-prop-ui.js`).
- **Weapon studio:** total import ≤128 MB; model ≤64 MB; ≤500k vertices / 64 parts; GLB embedded-only; texture PNG ≤16 MB / ≤16 MP downscaled to 2048; UV repeat 0.1–10 and offsets ±10; GLB export ≤128 MB, name regex `^[a-z][a-z0-9_]{2,47}$`; generic sketch is not a GTA asset; exported GLB is design-only, not game-ready (`src/weapon-studio.js`).
- **Tools workspace/converter:** converter queue max 256 files / 128 MB, per file 64 MB, total converted output ≤128 MB; YTD dictionary name `^[a-z0-9_-]{1,64}$`; pack replace-mode path edits must stay under `stream/` and retain the extension; queue edits blocked while busy; drop handling only on converter/pack pages; pack optimization failures keep the original file with warning; pack build blocked by any analysis error (`src/tools-ui.js`).

---

## 8. Texture pipeline: import, editing, preview, export

### 8.1 Data flow: import → decode → layered editing → 2D/3D preview → export

#### Import

| Input               | Entry point                                                                                                                | Mechanism                                                                        |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| YTD                 | `decodeResource('ytd', buffer, {maxDecodedBytes})` (`src/app.js:849`, also via `indexTextureFiles` in `texture-search.js`) | Worker job → `readYtd` (`src/resource.js`)                                       |
| YDD / YDR / YFT     | `decodeResource('ydd'\|'ydr'\|'yft', buffer)` (`src/app.js:858`)                                                           | Worker job → `readYdd` / `readYdr` / `readYft`                                   |
| DDS                 | `readDds(arrayBuffer, name)` (`src/asset-tools.js`, used at `src/app.js:864`)                                              | Parses DDS header, DXT1/3/5/BC7 or RGBA/BGRA 32-bit, single mip only             |
| PNG/JPG/WebP        | `imageTexture(file)` (`src/app.js:799–830`)                                                                                | `createImageBitmap` → 2D canvas → `getImageData`; validated max **8192×8192 px** |
| Parent dictionaries | `parseTextureParents` (`src/texture-parents.js`) via `indexTextureFiles`                                                   | XML `vehicles.meta` / `gtxd.meta` / `*.xml`                                      |

- `src/resource-client.js` wraps all `decodeResource` calls in a **serialized promise queue**, posts the `ArrayBuffer` (transfer list `[buffer]`) to a module Worker created from `new URL('resource-worker.js', document.baseURI)`; if `Worker` is unavailable, falls back to synchronous `performResourceJob`. Default timeout **45 s**, **180 s** for `optimize-ytd`; worker is terminated on error/timeout. Results for `ytd` are revived with `reviveResource` (restores `Resource.prototype`).
- `src/resource-jobs.js` caps input: **256 MB** (`MAX_YTD_INPUT_BYTES`) for `texture-index`, `texture-set`, `textures`, `ytd`, `optimize-ytd`, `clothing-hints`; **64 MB** otherwise. Kinds: `map-meta`, `debadge-read`, `optimize-ytd`, `debadge-write`, `texture-index`, `clothing-hints`, `ytd`, `texture-set` (tolerates per-item errors), `textures`, `mask`, `ydd`, `ydr`, `yft`.
- `ui/resource-worker.js` is not hand-written: it is an esbuild IIFE bundle (~403 KB, minified) produced from `src/resource-worker.js` by `scripts/build-ui.cjs` (`npm run build:ui`; runs on `prestart`). `ui/app.js` is bundled from `src/app.js` the same way.

#### Decode (`src/resource.js`)

- RSC7 header: magic `0x37435352` (`RSC7`), version check (encrypted files rejected: `File bukan resource RSC7. File terenkripsi belum didukung.`). Raw-deflate via `pako.Inflate`. Pointer mapping: `0x50000000` = system, `0x60000000` = graphics segments. Limits: strings ≤1024 bytes, lists ≤4096 entries.
- Texture pixel decode (`decodeTexture`) supports:
  - **DXT1** `0x31545844`, **DXT3** `0x33545844`, **DXT5** `0x35545844`
  - **BC4** `0x31495441` (ATI1), **BC5** `0x32495441` (ATI2)
  - **BC7** `0x20374342` via `tex-decoder`
  - A8 / L8 / A8L8 (format IDs **28 / 50 / 51**)
  - RGBA/BGRA 32-bit (format IDs **21 / 22 / 32 / 33**; channel swap applied for IDs ≤22)
  - Max **8192×8192 / 16 MP**; `readYtd` version **13**, decoded limit default **1024 MB** (`maxDecodedBytes`).
  - YTD/YDD structures: `readYdd` version **165** (component name map: head/hair/uppr/lowr/hand/feet/teef/accs/task/decl/jbib × 256 variants × u/r, plus `clothingAssetHints`); `readYdr` version **165**; `readYft` version **162** (fragment pose/children/assembly).
  - `shaderInfo`: `DiffuseSampler` → `TextureSampler` → `vehicle_licenseplate` `PlateBgSampler` → `DiffuseSampler2`; numeric params: `bumpiness`, `specMapIntMask`, `specularIntensityMult`, `specularFalloffMult`; embedded textures ≤128 MB.
  - `drawableBones`, `rigidGeometry` (GTA↔Three basis conversions), `readDrawables` (LODs High/Medium/Low/Very low; limits **2M vertices, 6M indices, 1M verts/buffer, 3M indices/buffer, 4096 geometries**; vertex types 0/1/3/4/5/6/7/8/9/10; half-float; packed int8 normals).
- `src/safe-model-geometry.js` (`createSafeGeometry`) sanitizes decoded geometry before Three.js use: finite positions (`|v| < 1e8`), drops invalid verts/triangles, requires ≥3 valid verts and ≥1 triangle, optional `uv`/`normal`/`uvs2` (`ditashaLiveryUv`), computes normals if missing, bounding-sphere check.
- `src/drawable-selection.js` picks which drawables to show: `defaultDrawableSelection` returns `-1` (all) only when >1 distinct component slots exist (including `head`); `selectedDrawables`, `drawableLevel` (fallback `lods[0]`), `drawableView` merges LODs ordered High/Medium/Low/Very low.
- `src/fragment-assembly.js`: `fragmentPose` reads 12-float rows at ptr 168 (count byte at +16); `fragmentChildren` uses hard-coded wheel bone-tag sets (front/rear/right), transform matrices from offset 256 with 4th column zeroed and M44=1, mirrors right wheels (scale x/z = −1), pristine donor fallback; `assembleFragments` merges Pristine children into body LODs and marks `assembledVehicle`.

#### Texture-to-model binding

- `src/model-material.js`: `normalize`, `textureDictionaryFamily` (strips `_hi` suffix; preserves copy suffix `(1)`), `textureDependency` (`script_rt_` = runtime; `vehicle_generic_*`, `vehiclelights`, `plate\d` = shared; else asset), `isSharedDictionary` (`vehshare`), `textureParentChain` (unique parent only; stops on conflict/cycle; max **32** links), `textureNameAliasMatches`, `textureNameMatches` (name / hash / hash_name).
- `resolveModelTexture` precedence: owned dictionary latest → `manualPriority` → parent chain → embedded → single match → shared `vehshare`. Alias fallback only when no exact match.
- Shader hash sets `opaqueVehicle` / `blendedVehicle` / `cutoutPed` (normal + `.sps` variants); `modelAlphaMode`, `modelPreviewAlpha` (ped cutout **0.25**, vehicle opaque, vehicle blend **0.001**).
- `src/editor-material.js`: `resolveEditorDiffuse`, `editorTextureMatches` (respects per-mesh `previewDiffuseOverride` set by "Pasang tekstur ke objek" preview binding in `src/app.js:976–992`).
- `src/preview-texture-material.js`: `textureAlphaStats`, `previewMaterialAlpha` (heuristics: smallDetail regex `eyelash|lash|brow|haircard|decal|tattoo`; opaqueFabric regex `^(jbib|uppr|lowr|hand|feet|accs|task)_(diff_)?\d`; returns `{transparent, alphaTest, depthWrite, side}`), `resolveVariantDiffuse` wrapper.
- `src/material-preview.js`: `previewAlpha`, `defaultPreviewSettings` (cutout **0.25**, `removeBlack: false`, spreads `material.userData.previewAlphaDefault`, `automatic: true`), `mountMaterialPreview` UI (scope `Semua bagian` or per mesh+slot key). `apply()` restores source maps, optionally clones texture with `hairTexturePixels(..., true)` for **preview-only** black-background removal, applies alpha settings, tracks settings across rebuilds when `automatic`. Returns `{apply, clear, setMeshes}`.

#### Layered 2D editing and projection

- Layer model in `src/editor.js`: `makeCanvas`, `initLayers`, `makeLayer` (x/y/w/h/angle/opacity/blend/mask/lock/visible/color adjust `DEFAULT_COLOR_ADJUST`), compositing helpers (`renderLayers`, `drawUV`, `alignLayer`, `snapshot`/`restore`, etc.). `src/app.js:1080–1114` `renderComposite()` sets `current.previewPixels = composeProjectionLayers(current.layers, current.w, current.h)` (fast exact path) and otherwise falls back to canvas 2D rendering.
- **Projection pipeline** (3D decal/stamp onto texture atlas):
  1. Geometry: `projectionTargets` (`src/sticker-projection.js`) scopes `mesh`/`texture`/`all`; `projectionGeometry` builds `DecalGeometry` filtered by projector-facing test; `projectionResolution` picks bake resolution, **min 2048**, max **8192 / 16 MP** (error `'Resolusi tattoo maksimal 16 megapiksel...'`).
  2. Rasterize: `projectTexture` (`src/project-texture.js`) projects world-space samples into UV space, alpha-weighted bilinear sampling, 3-iteration edge padding (`edgeWeights`, distance ≤2.25 px), traversal guard `visits > 64,000,000`, errors `'Proyeksi terlalu rumit...'` and `'PNG tidak mengenai UV tekstur...'`. `repeatedUVTriangles` (`src/uv-repeat.js`) translates whole triangles across UV tiles (max **64** tiles) so tattoos cross atlas seams.
  3. Surface wrapping: `surfacePoint`, `surfaceFacing`, `fitSurfaceRadius` (`src/surface-projection.js`) — cylindrical wrap via median radius heuristic (samples every `ceil(count/20000)`), so decals follow necks/limbs past 90°.
  4. 3D UI: `mountStickers3D` (`src/stickers-3d.js`) — image (≤20 MB, per-image ≤16 MP, total assets ≤32 MP) or text stamps; max **16 items**; raycasts visible meshes for target/side/point/normal; projector `Object3D.lookAt`; size 1–80 %, depth 10–300 %, rotation ±180°, opacity 1–100 %; text via `drawStampText` (fonts `Arial/Georgia/Verdana/Courier New`; 1–500 chars, ≤8 lines, integer 12–512 px, `#rrggbb`; max 8192 / 16 MP). Preview uses `previewTextureLayer(binding,{pixels,skin})`; commit calls `addTextureLayer` creating a canvas layer with `projectionPixels` + `preserveSourceAlpha = skin` (skin names `/^(sbase|head_diff|uppr_diff|lowr_diff|body_diff)/i`). Returns `{group, clear}`; overlay meshes hidden on bake.
  5. Composite: `composeProjectionLayers` (`src/projection-composite.js`) — exact RGBA compositing from `originalPixels` + `projectionPixels`; returns `null` unless all layers are full-canvas, unrotated, unmasked, source-over, no color adjust; supports `preserveSourceAlpha` (keeps original RGB bytes where alpha = 0).
- Other 2D sources: `applyArtwork` (`src/app.js:152–193`) adds image layers; YTD layers via "Tambah gambar / YTD" modal (`openYtdLayers`, `src/app.js:1985+`); crop tools, transform sync, selection, guides in `app.js`.

#### 2D/3D preview

- **2D**: main canvas composites via `composeProjectionLayers` fast path or 2D canvas; `src/canvas-studio.js` mounts DOM controls (blend mode, lock, mask hide/reveal/clear, align, snap **8 px**, auto-select, save/open project, status) and returns `{sync, root, snap, autoSelect}`. Project files use `src/canvas-project.js` format `ditasha-canvas` v1 (validate/serialize/decode, `pngDimensions`; limits **64 layers**, **33,554,432 decoded pixels / 128 MB**, **64 MB** JSON/file, PNG-only base64).
- **3D model viewport** (`src/app.js:130–150`): Three.js `WebGLRenderer` (antialias, `preserveDrawingBuffer`, pixel ratio ≤2, sRGB output), `OrbitControls`, `managePreview` from `performance.js`. `applyTexture()` creates a `DataTexture` from `previewPixels` (or `CanvasTexture`), `flipY=false`, `RepeatWrapping`, mipmaps, anisotropy ≤16, sRGB. Textures are resolved per-geometry via `resolveModelTexture` and applied with `modelPreviewAlpha`.
- **Scene editing** (`src/scene-studio.js` + `src/scene-state.js`): `mountSceneStudio` provides TransformControls (W/E/R translate/rotate/scale shortcuts on the viewport `keydown` listener, world/local toggle), snapping **0.1** units / **15°** / **0.1** scale, numeric fields, undo/redo history max **40**, reset, visibility, camera FOV **15–100**, lighting presets neutral/warm/cool with intensity **0.1–3**, background color, PNG/JPG/WebP backdrops (≤32 MB, ≤16 MP each, max **8** props, total ≤16 MP, resized ≤2048, max texture `PlaneGeometry`, `alphaTest 0.02`), save/open `.json` scene ≤64 MB. Returns `{root, refresh, selectedObject, captureSession, resetSession, restoreSession, detach, cleanCapture, unsavedItems}`. Scene signature resets state when model changes; optional vehicle save/load hooks; `managedTransforms` skips re-writing externally managed transforms.
  - `scene-state.js`: `snapshotObject` (rotations in degrees), `validTransform` (pos/rot ±10000, scale 0.001–100, bool visible), `writeObject`, `validateSceneProject` (`ditasha-scene` v1: source signature must match, ≤4096 objects with exact keys, ≤8 PNG base64 props, camera fov 15–100, lighting presets + intensity 0.1–3, background hex or null).
- **Native engine preview** (`src/native-preview.js` + `src/motion-preview.js`, mounted by `src/native-build-ui.js`): standalone WebGL viewport for engine-produced preview payloads (`version 1`, `basis: 'gta-z-up'`), with modes `debadge`, `parts`, `strobo`, `ped`. Payload limits: ≤4096 meshes, ≤32 PNG data-URL textures (≤3 MB each), ≤**250,000 triangles**, positions finite & divisible by 9, UV count exact. Each mesh becomes `MeshStandardMaterial` (`DoubleSide`, roughness 0.7; `transparent` when `alpha === 'blend'`, `alphaTest 0.02`); donor meshes (kind `donor`) go in a separate group with a gizmo for placement; GTA basis converted `(x, z, -y)` and `nativeOffsetFromThree` maps Three → native offset `[x, -z, y]` clamped ±20. Walk-test/GTA clip animation is a base64 Float32 frame buffer (`decodeMotion`: version 1, floatCount %3, fps 1–60, 4–16 frames, ≤16 MB, coordinates finite, GTA→Three basis `[x, z, -y]`; `sampleMotion` linear interpolates and loops; `createMotionClock` anchors time across speed changes). Playback at ~30 fps, rest-pose restore in `stopMotion`, timeline scrub 0–1000. `setTransform(offset, scale 0.1–5, rotation ±360°)`.

#### Export

| Target                        | Path                                                                                                                                                                                                                                   | Format written                                                                                                                                                                                                        |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PNG from editor               | `pngExport` (`app.js:916–926`) → `png(copyCanvas)`: `canvas.toBlob('image/png')` → `download`                                                                                                                                          | PNG                                                                                                                                                                                                                   |
| YTD from editor               | `ytdExport` (`app.js:927–963`): `writeYtd(resource, textures)`; if `ytdMode === 'dxt'`, passes buffer through `decodeResource('optimize-ytd', {maxSize: 8192})`                                                                        | **BGRA mode**: uncompressed RGBA format 21, BGRA byte order, stride `w*4`, 1 mipmap. **DXT mode**: `optimizeYtd` recompresses to BC1/BC3 + full mip chain (or preserves original if not smaller)                      |
| YTD unchanged textures        | `writeYtd` (`src/resource.js`)                                                                                                                                                                                                         | Unchanged textures retain native compressed blocks + mipmaps; changed textures rewritten uncompressed RGBA format 21; limits **512 MB** graphics / **768 MB** resource                                                |
| YTD from scratch / pics → YTD | `createYtd` (`src/asset-tools.js`) via `src/converter.js`                                                                                                                                                                              | Fresh Legacy YTD (version 13), 1–4096 textures, name regex `^[a-z0-9_+-]{1,120}$` after stripping extension, lowercased, sorted by hash, RGBA→BGRA format 21, single system+graphics page, ≤**128 MB** (`MAX_EXPORT`) |
| DDS                           | `writeDds(t)` / `readDds` (`src/asset-tools.js`)                                                                                                                                                                                       | DDS with DXT1/3/5/BC7 FourCC or RGBA/BGRA 32-bit; rejects cube/volume `caps` and mipmap count >1; max 8192 / 16 MP                                                                                                    |
| ZIP packs                     | `zipFiles(files)` (`src/asset-tools.js`)                                                                                                                                                                                               | Stored (uncompressed) ZIP, UTF-8 names, ≤65535 entries, ≤512 MB / `MAX_EXPORT` default                                                                                                                                |
| Paths                         | `safePath` (`src/asset-tools.js`)                                                                                                                                                                                                      | Rejects unsafe chars, `..`, trailing dot/space, Windows reserved names; max **240**                                                                                                                                   |
| Models (YFT/YDD/YDR)          | Not rewritten here; `maskResourceGeometry` (`src/vehicle-resource.js`) collapses hidden visual triangles to degenerate indices and raw-deflates, preserving pointers/rig/collision; DebADge worker jobs `debadge-read`/`debadge-write` | RSC7 re-deflated original layout                                                                                                                                                                                      |

**Compression note:** `src/texture-compress.js` implements `resizeTexture` (area-weighted; alpha-weighted unless `dataMap`) and a CPU BC encoder producing only **BC1 (8-byte, opaque)** and **BC3 (16-byte, alpha)** blocks with 3-iteration endpoint fitting; BC4/BC5/BC7 are **decode-only**. `src/texture-optimize.js` (`optimizeYtd(buffer, {maxSize})`, valid sizes 256–8192) decodes with bounded mip decode for huge atlases, marks `dataMap` for BC4 or names `/normal|bump|spec|mask|rough|metal/i`, resizes to ≤maxSize, recompresses the mip chain to BC1/BC3, keeps the result only if smaller, dedupes aliased payloads, and repacks one graphics page; returns `{bytes, changed, repacked, before, after, allocation, details}`; preserves original if GPU allocation would grow or nothing changed. Memory constants in `src/texture-memory.js`: `MAX_DECODED_TEXTURE_BYTES = 1 GiB`, `MAX_YTD_RESOURCE_BYTES = 768 MB`, `MAX_YTD_GRAPHICS_BYTES = 512 MB`, `MAX_YTD_INPUT_BYTES = 256 MB`; `textureThumbnail` nearest-neighbor (used for gallery thumbs).

**Texture search (multi-file dictionaries):** `src/texture-search.js` — `textureFilePath`, `mergeTextureSearchFiles`, `indexTextureFiles` (caller-supplied files only; ytd/dds/png/jpg/jpeg/webp; limits **1000 files / 2 GB**, **100k entries**, **4096 parent relations**; YTD indexed via `decode('texture-index')`; non-YTD entry name = basename), `planTextureSearch` (owned dictionary → parent chain → shared `vehshare` → any; unique=selected, multiple=ambiguous, none=absent), `loadSearchTextures` (groups by file, `decode('texture-set')` or `image()`, **1 GiB** decoded budget, collects per-file errors). Parent parsing in `src/texture-parents.js`: `isTextureParentFile` (`vehicles.meta`, `gtxd.meta`/`.xml`, XML variants), `parseTextureParents` (plain XML only; rejects `DOCTYPE`/`ENTITY`; max 2 MB; ≥4096 relations cap; regex parse of `<txdRelationships><item><child>/<parent>`).

### 8.2 Per-file reference

#### `src/editor.js` (319 lines)

- **Purpose:** Core 2D layer model and canvas compositing helpers for the texture editor.
- **Exports:** `DEFAULT_COLOR_ADJUST`, `makeCanvas`, `initLayers`, `makeLayer`, `renderLayers`, `drawUV`, `alignLayer`, `snapshot`/`restore` helpers.
- **Mechanics:** Each texture gets `layers[]` of `{canvas, x, y, w, h, angle, opacity, blend, visible, locked, mask, colorAdjust, kind, name, projectionPixels?, preserveSourceAlpha?}` plus `selected` index; `alignLayer` uses rotated bounds (test: 20×10 rotated 90° in 100×100 → x=85); `renderComposite` in `app.js` calls `composeProjectionLayers`.
- **Connections:** Used by `app.js`, `canvas-studio.js`, `canvas-project.js`, `editor-material.js`; tests `manual-studio.test.mjs`, `projection-composite.test.mjs`, `uv-repeat.test.mjs`.
- **Caveats:** Colors stored as `Uint8ClampedArray` RGBA; projection layers bypass canvas rendering only when composite preconditions pass.

#### `src/editor-material.js` (23 lines)

- **Purpose:** Map current editor selection to the diffuse texture shown on a mesh during preview.
- **Exports:** `resolveEditorDiffuse`, `editorTextureMatches`.
- **Mechanics:** `editorTextureMatches` compares dictionary + name; honors `mesh.userData.previewDiffuseOverride = {name, dictionary}` assigned by `bindPreviewTexture` (`app.js:981`) which never alters YDD sampler names. Preview-only override; reset via `resetPreviewTexture`.

#### `src/project-texture.js` (157 lines)

- **Purpose:** World-space projector → UV atlas rasterizer.
- **Exports:** `projectTexture(meshes, projector, size, sourceImage, width, height, …options)` → RGBA `Uint8ClampedArray`.
- **Mechanics:** Triangulates meshes in projector space, UV-maps via barycentrics, samples source with alpha-weighted bilinear filtering, 3-iteration edge padding (`edgeWeights`, distance ≤2.25 px) to prevent seams. Options include `radius` (cylindrical wrap from `fitSurfaceRadius`).
- **Limits/Errors:** `visits > 64,000,000` → `'Proyeksi terlalu rumit...'`; no UV hit → `'PNG tidak mengenai UV tekstur...'`.
- **Connections:** Called by `stickers-3d.js` (bake + preview), tests `project-texture`, `surface-projection`, `uv-repeat`.

#### `src/projection-composite.js` (73 lines)

- **Purpose:** Exact CPU compositing path for projection layers.
- **Exports:** `composeProjectionLayers(layers, w, h)`.
- **Mechanics:** Requires every layer: full-canvas position/size, `angle === 0`, no mask, `blend === 'source-over'`, no color adjust, and (for projection layers) `originalPixels` + `projectionPixels`. Layers with `projectionPixels` blend source-over with optional `preserveSourceAlpha` (preserves untouched source RGB even where alpha is 0/1). Returns `null` if any precondition fails (caller falls back to canvas rendering).
- **Tests:** `projection-composite.test.mjs` verifies byte-exact untouched pixels incl. hidden RGB at alpha 0–1.

#### `src/surface-projection.js` (42 lines)

- **Purpose:** Fit a cylinder radius/axis to mesh geometry around a projector for wrap-around decals.
- **Exports:** `surfacePoint`, `surfaceFacing`, `fitSurfaceRadius(meshes, projector, size)`.
- **Mechanics:** Samples mesh vertices (stride `ceil(count/20000)`), measures radial distance around the projector forward axis, returns median; `surfaceFacing` tests normals against projector direction.
- **Connections:** Used by `stickers-3d.js` cylinder mode; `tests/surface-projection.test.mjs` (neck cylinder radius ≈1 ±0.01).

#### `src/sticker-projection.js` (49 lines)

- **Purpose:** Choose projection targets, bake resolution and decal geometry.
- **Exports:** `projectionResolution(w, h, minSize?)`, `projectionTargets`, `projectionGeometry`.
- **Mechanics:** `projectionResolution`: upsizes so min side ≥2048 ratio-preserved (512×256 → 2048×1024), never downscales existing detail, allows override (min 0 returns input), throws `'Resolusi tattoo maksimal 16 megapiksel...'` if result > 8192 side or 16 MP (8192×8192 throws). `projectionTargets(scene, scope)` filters meshes (`mesh`/`texture`/`all`) by same atlas, visible parents and materials. `projectionGeometry` builds `THREE.DecalGeometry` and filters triangles not facing the projector.
- **Connections:** Used in `stickers-3d.js`; tests `sticker-projection.test.mjs`.

#### `src/canvas-project.js` (115 lines)

- **Purpose:** Serialize/validate editor projects (`ditasha-canvas` v1).
- **Limits:** ≤**64 layers**; ≤**33,554,432 decoded pixels** (128 MB RGBA); JSON/file ≤**64 MB**; layer data must be PNG base64 only; `pngDimensions` reads PNG IHDR to validate before allocating.
- **Connections:** Used by `canvas-studio.js` save/open; test `manual-studio.test.mjs`.

#### `src/canvas-studio.js` (109 lines)

- **Purpose:** Mounts Canvas Studio panel controlling layer blend/lock/mask/align/snap and project save/open.
- **Exports:** `mountCanvasStudio(...)` → `{sync, root, snap, autoSelect}`.
- **Mechanics:** Snap grid **8 px**, auto-select toggle; mask hide/reveal/clear actions; align left/center/right/top/middle/bottom via `alignLayer`; save/open project using `canvas-project.js`; updates status text.
- **Connections:** Instantiated in `src/app.js`.

#### `src/uv-repeat.js` (15 lines)

- **Purpose:** Remap triangles with out-of-[0,1] UVs onto repeated atlas tiles.
- **Exports:** `repeatedUVTriangles(triangle)` → array of triangles (0..1).
- **Mechanics:** Translates whole triangles by integer tile offsets; seam-crossing triangle split into 2 copies; does not mutate input; **max 64 tiles**; rejects non-finite values or unsafe integers.
- **Connections:** Used by `projectTexture`; `tests/uv-repeat.test.mjs`.

#### `src/stamp-text.js` (43 lines)

- **Purpose:** Render validated text to a canvas stamp for 3D decals.
- **Exports:** `STAMP_FONTS`, `validateStampText`, `drawStampText`.
- **Mechanics:** Local fonts `['Arial','Georgia','Verdana','Courier New']`; validation: 1–500 chars, ≤8 lines, integer size 12–512 px, `#rrggbb` color; drawing: padding 0.3×size, line height 1.4×size, max 8192×8192 / 16 MP.
- **Connections:** `stickers-3d.js` text items.

#### `src/drawable-selection.js` (45 lines)

- **Purpose:** Default and explicit drawable (component) selection and LOD merging for models.
- **Exports:** `defaultDrawableSelection(drawables)`, `selectedDrawables`, `drawableLevel`, `drawableView(drawables, index)`.
- **Mechanics:** `-1` (all drawables merged) returned only when >1 distinct component slots exist and includes `head`; else single selection. `drawableLevel` falls back to `lods[0]`; `drawableView` merges LODs ordered High/Medium/Low/Very low.
- **Connections:** `app.js`, `viewers-ui.js`, `weapon-studio.js`.

#### `src/safe-model-geometry.js` (73 lines)

- **Purpose:** Defensive conversion of decoded model geometry to Three.js `BufferGeometry`.
- **Exports:** `createSafeGeometry(geometry)`.
- **Mechanics:** Validates finite positions (`|v| < 1e8`), drops invalid vertices/triangles and remaps indices; requires ≥3 valid vertices and ≥1 triangle; optional `uv`, `normal`, `uvs2` → renamed `ditashaLiveryUv`; computes normals if missing; checks bounding sphere is finite/in range.
- **Connections:** `file-preview.js` (both preview paths).

#### `src/resource.js` (884 lines)

- **Purpose:** Core RSC7 resource reader/writer: texture dictionaries (YTD), drawables (YDD), fragments (YFT), rigid models (YDR), plus hashing/helper decoding.
- **Exports:** `pageSize`, `Resource` class, `decodeTexture`, `indexYtd`, `readYtd`, `writeYtd`, `nameHash`, `shaderInfo`, `drawableBones`, `rigidGeometry`, `readDrawables`, `readYdd`, `clothingAssetHints`, `readYdr`, `readYft`, `requireGeometry`.
- **Mechanics/limits:** see §8.1. `Resource` maps `0x50000000` (system) / `0x60000000` (graphics) pointers; `nameHash` = Jenkins one-at-a-time over lowercase name. `indexYtd` returns lightweight names/dims for search; `readYtd` version 13; `writeYtd` preserves untouched compressed textures and mip counts, rewrites changed ones as format 21 BGRA with `w*4` stride, `mipLevels=1`; checks 512 MB graphics / 768 MB resource caps.
- **Connections:** imported by `resource-jobs.js`, `resource-client.js`, `asset-tools.js`, `converter.js`, `vehicle-resource.js`, `app.js`, `texture-search.js` indirectly.
- **Caveats:** Encrypted resources unsupported; 4096-entry list caps enforced.

#### `src/resource-client.js` (48 lines)

- **Purpose:** Main-thread client that dispatches resource decode jobs to the Web Worker with queueing and timeout.
- **Exports:** `decodeResource(kind, buffer, options)`.
- **Mechanics:** Serial promise chain; worker URL `new URL('resource-worker.js', document.baseURI)` (resolves to bundled `ui/resource-worker.js`); posts `{id, kind, buffer, options}` with transfer `[buffer]`; **45 s timeout**, **180 s for `optimize-ytd`**; on timeout/error terminates worker, rejects, and lazily spawns a new worker next job; fallback to `performResourceJob` synchronously when `typeof Worker === 'undefined'`.
- **Caveats:** Input buffer is transferred/detached; callers passing `base.buffer` (`app.js:940`, `app.js` calls `base.buffer` without reusing `base` afterwards) lose `base`.

#### `src/resource-jobs.js` (48 lines)

- **Purpose:** Pure dispatch layer shared by worker and fallback.
- **Exports:** `performResourceJob(kind, buffer, options)`, `reviveResource(data)`.
- **Mechanics:** Validates `buffer instanceof ArrayBuffer`; enforces 256 MB input cap for texture-index/texture-set/textures/ytd/optimize-ytd/clothing-hints else 64 MB; switches on kind calling `readYtd`/`writeYtd`/`optimizeYtd`/`indexYtd`/`readYdd`/`readYdr`/`readYft`/`maskResourceGeometry`/`debadge`/`clothing` modules; `texture-set` runs `readYtd` per item with per-item error tolerance; `reviveResource` reattaches `Resource.prototype` after structured clone.
- **Caveats:** `optimize-ytd` returns `{bytes: ArrayBuffer, changed, repacked, before, after, allocation, details, preservedReason}`; buffers inside result are transferred.

#### `src/resource-worker.js` (16 lines)

- **Purpose:** Worker entry that bridges `onmessage` to `performResourceJob`.
- **Mechanics:** `self.onmessage = async ({data}) => { try { const result = await performResourceJob(...); collect transferable ArrayBuffers recursively; self.postMessage({id, data: result}, transferList); } catch (e) { self.postMessage({id, error: e.message || String(e)}); } }`.
- **Caveats:** Errors cross the boundary as message strings only (no stack).

#### `ui/resource-worker.js`

- **Purpose:** Generated esbuild IIFE bundle (minified, ~403 KB) of `src/resource-worker.js` + dependencies, loaded as module worker path relative to `document.baseURI`.
- **Mechanics:** Built by `scripts/build-ui.cjs` during `npm run build:ui` (also `prestart`).
- **Caveats:** Do not edit directly; regenerate via build script after changing `src/resource-worker.js` or `resource.js`.

#### `src/asset-tools.js` (291 lines)

- **Purpose:** Format helpers and pack creation: fresh YTD creation, DDS read/write, ZIP writer, safe paths, hashing.
- **Exports:** `MAX_EXPORT`, `safePath`, `hashName`, `createYtd`, `writeDds`, `readDds`, `crc32`, `zipFiles`.
- **Mechanics/limits:**
  - `safePath`: rejects/rewrites unsafe path chars, `..`, trailing dot/space, Windows reserved names; max 240 chars.
  - `hashName` = Jenkins one-at-a-time lowercased (matches `nameHash`).
  - `createYtd(textures)`: Legacy YTD (version 13), 1–4096 textures, names stripped of extension, lowercased, matched `^[a-z0-9_+-]{1,120}$`, sorted by hash; pixels RGBA → BGRA format 21; one system page + one graphics page; total ≤128 MB (`MAX_EXPORT`).
  - `writeDds(t)` / `readDds(buffer, name)`: DDS with DXT1/3/5/BC7 FourCC or RGBA/BGRA 32-bit; rejects cube/volume caps and mipmap count >1; max 8192 / 16 MP.
  - `zipFiles(files, limit?)`: stored (no compression) ZIP, UTF-8 filenames, ≤65535 entries, total ≤512 MB (default `MAX_EXPORT` = 128 MB), CRC32 per entry.
- **Connections:** `converter.js`, `viewers-ui.js`, `ymt-creator.js`, `tools-ui.js`, `vehicle-workshop.js`, `vehicle-livery.js`, `vehicle-surface.js`, `app.js`; tests `asset-tools.test.mjs`, `editor-ytd-export.test.mjs`.

#### `src/texture-compress.js` (154 lines)

- **Purpose:** CPU texture resampling and BC1/BC3 block compression.
- **Exports:** `resizeTexture`, `compressTexture`.
- **Mechanics:** `resizeTexture(src, w, h, {dataMap})` — area-weighted box filter; if `!dataMap`, performs alpha-weighted color averaging to avoid dark fringes; `dataMap` uses unweighted channel-wise averaging. `compressTexture(pixels, w, h, {alpha})` — 4×4 blocks; opaque → **BC1** (8 bytes/block, min/max endpoints, 3 iterations of least-squares endpoint fitting, 2-bit indices); alpha → **BC3** (16 bytes/block: 8-byte alpha block + BC1 color block).
- **Caveats:** No BC4/BC5/BC7 encoder here (decode only).
- **Connections:** `texture-optimize.js`.

#### `src/texture-memory.js` (20 lines)

- **Purpose:** Central memory limits and cheap thumbnail helper.
- **Exports:** `MAX_DECODED_TEXTURE_BYTES` (**1 GiB**), `MAX_YTD_RESOURCE_BYTES` (**768 MB**), `MAX_YTD_GRAPHICS_BYTES` (**512 MB**), `MAX_YTD_INPUT_BYTES` (**256 MB**), `textureBudgetLabel`, `textureThumbnail(t, size=96)`.
- **Mechanics:** `textureThumbnail` samples nearest-neighbor from `t.out` into `size×size` (preserves alpha); used to render gallery thumbnails without huge canvases (`large-ytd.test.mjs`: 192 MB texture → 96×96 thumb and 4 bytes preserved).
- **Caveats:** `MAX_YTD_INPUT_BYTES` also re-exported/imported by `resource-jobs`, `debadge-ui`, `converter`.

#### `src/texture-optimize.js` (202 lines)

- **Purpose:** Recompress/resize a YTD when exporting in DXT mode.
- **Exports:** `optimizeYtd(buffer, {maxSize})`.
- **Mechanics:**
  - Valid `maxSize` 256..8192.
  - Decodes via `readYtd`, bounded-mip decode for huge atlases to check decoded footprint.
  - `dataMap` = BC4 format OR name matching `/normal|bump|spec|mask|rough|metal/i` → resized unweighted; since only BC1/BC3 encoders exist, data maps are re-encoded as BC1/BC3 (potentially lossy for normals/spec — see caveats).
  - Resizes textures larger than `maxSize` (area filter), recompresses whole mip chain (halving until 1×1) to **BC1** (opaque) / **BC3** (alpha) with `compressTexture`.
  - Keeps each recompressed texture only if strictly smaller than its previous payload; unchanged textures retain native blocks.
  - Deduplicates aliased payloads (two texture entries pointing to same pointer).
  - Repacks single graphics page (pointer fixups); if repacked allocation exceeds original, returns original unchanged (`preservedReason`).
  - Returns `{bytes, changed, repacked, before, after, allocation, details}`.
- **Connections:** `resource-jobs.js` `optimize-ytd` kind (180 s timeout); `app.js:940` export; tests `editor-ytd-export.test.mjs`.

#### `src/texture-parents.js` (23 lines)

- **Purpose:** Express parent-dictionary relationships from meta/XML files.
- **Exports:** `isTextureParentFile(name)`, `parseTextureParents(text)`.
- **Mechanics:** Recognizes `vehicles.meta`, `gtxd.meta`, their `.xml` forms; parser is **plain XML only**, rejects `<!DOCTYPE`/`<!ENTITY`, input ≤**2 MB**, caps at **4096** relations; regex extracts `<txdRelationships>...<item><child>…</child><parent>…</parent></item>` pairs.
- **Connections:** `texture-search.js`, `viewers-ui.js`.

#### `src/texture-search.js` (137 lines)

- **Purpose:** Index a user-selected set of dictionary/image files, plan lookups, load matched textures.
- **Exports:** `textureFilePath`, `mergeTextureSearchFiles`, `indexTextureFiles`, `planTextureSearch`, `loadSearchTextures`.
- **Mechanics/limits:**
  - `indexTextureFiles(files, …)`: only caller-supplied files; supported extensions ytd/dds/png/jpg/jpeg/webp; caps **1000 files / 2 GB total**, **100k entries**, **4096 parent relations**; YTD indexed via worker kind `'texture-index'` (names + dims, no full decode); non-YTD files get entry name = basename.
  - `mergeTextureSearchFiles` merges new files into an existing index session.
  - `planTextureSearch(index, requests…)`: owned dictionary → parent chain (`textureParentChain`) → shared `vehshare` → any dictionary; classification `selected` (unique), `ambiguous` (multiple), `absent` (none).
  - `loadSearchTextures(selected, {…})`: groups selected requests by file, calls `decodeResource('texture-set', buffer)` for YTD (tolerates per-texture errors) or `image()` for bitmaps; enforces **1 GiB decoded budget** (`MAX_DECODED_TEXTURE_BYTES`); collects per-item errors.
- **Connections:** `viewers-ui.js`; uses `texture-parents.js`, `model-material.js`.

#### `src/stickers-3d.js` (560 lines)

- **Purpose:** Full 3D decal/stamp editor (image and text) onto model surfaces, with preview and bake into 2D layers.
- **Exports:** `mountStickers3D({getTextureSize, addTextureLayer, previewTextureLayer, …})` → `{group, clear}`.
- **Mechanics:**
  - Assets: image ≤20 MB, per-image ≤16 MP, total ≤32 MP; text via `drawStampText`; max **16** items.
  - Interaction: raycast visible meshes → target mesh/side/point/normal; projector `Object3D.lookAt`; controls: size 1–80 % of reference length, depth 10–300 %, rotation −180..180°, opacity 1–100 %; optional cylinder wrap via `fitSurfaceRadius`.
  - Bakes via `projectionGeometry` + `projectTexture` at `projectionResolution`, skin detection by name (`/^(sbase|head_diff|uppr_diff|lowr_diff|body_diff)/i`) passed from app; preview via `previewTextureLayer(binding,{pixels,skin})`; commit creates canvas layer (`applyArtwork` → `addTextureLayer`) with `projectionPixels` + `preserveSourceAlpha = skin`, hides overlay meshes during bake.
  - Asset bitmap is flipped (`createImageBitmap(blob, {imageOrientation:'flipY'})`).
- **Connections:** instantiated at `app.js:194–268`; preview path calls `composeProjectionLayers(current.layers minus active projection, ...)`, adds projection pixels, `applyTexture()`.
- **Caveats:** Only targets non-UV textures; rendering of `group` included in photoshoot objects (`app.js:2466`).

#### `src/fragment-assembly.js` (145 lines)

- **Purpose:** Read YFT fragment hierarchy and assemble complete vehicles from pristine child fragments.
- **Exports:** `fragmentPose`, `fragmentChildren`, `assembleFragments`.
- **Mechanics:** pose matrix rows at ptr 168 (12 floats) + count byte at +16; children transforms at offset 256, matrices converted to affine (4th column zeroed, M44=1), right-side wheels mirrored (scale x/z = −1); detects wheel bone tags (front/rear/right sets); falls back to pristine donor fragment when child missing; `assembleFragments` merges Pristine children into body LODs and sets `assembledVehicle = true`.
- **Tests:** `fragment-assembly.test.mjs`.
- **Connections:** used by `readYft` model loading path.

#### `src/scene-state.js` (75 lines)

- **Purpose:** Serialize/validate Scene Studio object transforms and scene projects.
- **Exports:** `transformKeys`, `snapshotObject`, `validTransform`, `writeObject`, `validateSceneProject`.
- **Mechanics:** `snapshotObject` stores position/rotation(deg)/scale per axis + `visible`; `validTransform` bounds pos/rot ±10000, scale 0.001–100, bool visible; `writeObject` applies snapshot preserving independent scale axes and rotations; `validateSceneProject` enforces `ditasha-scene` v1 (source signature, ≤4096 objects, ≤8 PNG base64 props, camera fov 15–100, lighting presets `neutral|warm|cool` + intensity 0.1–3, background hex or null).
- **Connections:** `scene-studio.js`; tests `manual-studio.test.mjs`.

#### `src/scene-studio.js` (589 lines)

- **Purpose:** Full Scene Studio UI: transform gizmo, numeric transforms, undo/redo, lighting/background/backdrop props, save/open scene JSON.
- **Exports:** `mountSceneStudio(...)` → `{root, refresh, selectedObject, captureSession, resetSession, restoreSession, detach, cleanCapture, unsavedItems}`.
- **Mechanics:** TransformControls W/E/R (the viewport `keydown` listener maps `w/e/r` to translate/rotate/scale mode, stops propagation, and ignores input/select/textarea targets — checked with `e.target instanceof Element` so synthetic non-Element targets do not throw — plus Ctrl/Meta chords), world/local space, snapping 0.1 units / 15° / 0.1 scale, numeric fields, history max **40**; environment controls (FOV 15–100, lighting presets neutral/warm/cool intensity 0.1–3, background hex, backdrop props PNG/JPG/WebP ≤32 MB, ≤16 MP each, max 8 props, total ≤16 MP, resized ≤2048, `alphaTest 0.02`); save/open `.json` ≤64 MB validated by `validateSceneProject`; scene signature resets state on model change; `cleanCapture(cb)` temporarily hides gizmo/props for clean PNG capture.
- **Connections:** `app.js` instantiation; `selectedObject()` used for preview texture binding; `cleanCapture` used for PNG snapshots.

#### `src/model-material.js` (187 lines)

- **Purpose:** Resolve diffuse texture per model geometry and infer alpha rendering mode.
- **Exports:** `normalize`, `textureDictionaryFamily`, `textureDependency`, `isSharedDictionary`, `textureParentChain`, `textureNameAliasMatches`, `textureNameMatches`, `resolveModelTexture`, shader hash sets, `modelAlphaMode`, `modelPreviewAlpha`.
- **Mechanics/limits:** precedence owned→manualPriority→parent chain (max 32, cycle/conflict stop)→embedded→single match→`vehshare`; alias fallback only if no exact; `_hi` suffix family normalization; shared dictionaries `vehicle_generic_*`, `vehiclelights`, `plate\d`, `vehshare`; shader hashes checked with and without `.sps`; alpha modes: ped cutout 0.25, vehicle blend 0.001, vehicle opaque.
- **Connections:** `app.js`, `file-preview.js`, `booth-map-studio.js`, `viewers-ui.js`, `preview-texture-material.js`, `texture-search.js`.
- **Caveats:** Shader hash lists are hard-coded (only known native shaders).

#### `src/preview-texture-material.js` (47 lines)

- **Purpose:** Choose preview alpha/transparency/material side from geometry + texture heuristics.
- **Exports:** `textureAlphaStats(t)`, `previewMaterialAlpha(geometry, texture, fileName, fallback?)`, `resolveVariantDiffuse(...)`.
- **Mechanics:** `previewMaterialAlpha`: small-detail names (`eyelash|lash|brow|haircard|decal|tattoo`) get cutout (`alphaTest > 0`, not transparent); opaque fabric `^(jbib|uppr|lowr|hand|feet|accs|task)_(diff_)?\d` forced opaque; returns `{transparent, alphaTest, depthWrite, side}`.
- **Connections:** `file-preview.js`.

#### `src/material-preview.js` (164 lines)

- **Purpose:** Material preview panel (per-mesh/per-sampler alpha settings, including optional preview-only black-background removal for hair textures).
- **Exports:** `previewAlpha(settings, hasAlpha?)`, `defaultPreviewSettings(material)`, `mountMaterialPreview(...)` → `{apply, clear, setMeshes}`.
- **Mechanics:** `previewAlpha`: cutout → `{transparent:false, alphaTest: cutoff, depthWrite:true}`; blend → `{transparent:true, alphaTest: cutoff, depthWrite:false}`; opaque → `{transparent:false, alphaTest:0, depthWrite:true}`; without alpha data, blend degrades to opaque. `defaultPreviewSettings`: cutout 0.25, `removeBlack:false`, spreads `material.userData.previewAlphaDefault`, `automatic:true`. UI scope `Semua bagian` or individual mesh+slot key. `apply()` disposes previous clones/restores original maps, clones texture with `hairTexturePixels(..., true)` when `removeBlack`, applies alpha settings; settings persist across rebuilds while `automatic`.
- **Tests:** `material-preview.test.mjs`.
- **Connections:** `app.js`.

#### `src/motion-preview.js` (78 lines)

- **Purpose:** Decode, sample, and time native preview motion buffers.
- **Exports:** `decodeMotion(motion, floatCount)`, `sampleMotion(motion, seconds, output)`, `createMotionClock()`.
- **Mechanics:** `decodeMotion`: version 1, `floatCount` safe int, multiple of 3, ≥3; fps finite 1–60; frames 4–16; total bytes ≤16 MB; each frame base64 length exactly `ceil(floatCount*4/3)*4`; floats finite; converts GTA→Three basis `[x, z, -y]`; returns `{frames, fps, label, kind}`. `sampleMotion`: loops modulo frame count, linear interpolation. `createMotionClock`: elapsed seconds with anchor on `seek(value, now)` and `setSpeed(value, now)` so speed changes don't jump pose; `at(now)` extrapolates.
- **Connections:** `native-preview.js`; `tests/motion-preview.test.mjs`.

#### `src/native-preview.js` (433 lines)

- **Purpose:** Standalone 3D previewer for engine-generated preview payloads (debadge donor placement, strobo/parts placement, ped weight-test/GTA clip playback).
- **Exports:** `nativeOffsetFromThree(position)` → `[x, -z, y]` rounded to 1e-3 clamped ±20; `mountNativePreview({container, toast, onPick, onTransform})` → `{load, clear, setTransform, updateSelection, setMode, loadButton}`.
- **Mechanics:** DOM controls `nbPreviewLoad`, `nbPreviewFit`, `nbMotionPlay`, speed select 0.5/1/1.5×, seek range 0–1000, `nbPreviewPlace`, `nbPreviewRemoved`, `nbViewport`, status. Scene: background `0x202128`, HemisphereLight + DirectionalLight; WebGLRenderer antialias/preserveDrawingBuffer/sRGB; OrbitControls; TransformControls translate only. `load(data, {preserveCamera})`: clears, validates `version===1`, `basis==='gta-z-up'`, meshes ≤**4096**; textures ≤**32** PNG data URLs each ≤**3 MB**; geometry positions length%9 finite, uvs exact, total triangles ≤**250,000**; coordinate conversion `(x, z, -y)`; material `MeshStandardMaterial` (`DoubleSide`, roughness 0.7, `transparent` when `alpha === 'blend'`, `alphaTest 0.02`); donor meshes into donor group recentered around `donorAnchor`; stale-load guard via `serial` revision; decodes motion with expected floatCount = sum position array lengths; stores rest positions; enables motion UI; initial `setTransform([0,0,0],1)`; `fit()` unless preserveCamera.
- **Coordinate transforms:** `setTransform(offset, scale, rotation)` validates offset |v|≤20 finite, rotation |v|≤360, scale 0.1–5; basis quaternion from X −90°, native Euler deg XYZ conjugated; position `(offset[0], offset[2], -offset[1]) + anchor·q·scale`; gizmo drag recomputes native offset relative donorAnchor and calls `onTransform(offset)`.
- **Picking/modes:** ignores drags >5 px, gizmo drags, non-left; raycast `base.children` visible; `strobo`/`parts` + `placing` places donor at hit point offset; `debadge` calls `onPick(candidate)` if `userData.candidate`; `ped` shows mesh name + source/rig warning; otherwise "bukan kandidat badge dari analisis engine". Modes: `debadge` (selected candidates highlighted emissive `0xc73249`, hideable with "Lihat tanpa badge"), `parts` (donor children filtered by name, selected highlighted `0x334477`, bounding box recentered via geometry translate + anchor shift), `strobo` (donor visible, no parts filter), `ped` (mesh picking info).
- **Motion:** play/stop toggles rAF loop (~30 fps cap, pauses when hidden/not laid out), `drawMotion` samples clock, updates seek slider/time text, writes per-mesh position slices into buffers, recomputes normals/bounding spheres; seek input stops loop, sets clock position, draws; speed change anchors clock; `stopMotion` restores rest positions & button text; status notes "tidak mengubah file game/animasi native".
- **Caveats:** Gizmo is translate-only; `load` errors propagate; motion floatCount must exactly equal base mesh position float count or throws.

### 8.3 Gotchas, limits and caveats

**Global limits**

- Worker input caps: 256 MB for texture/YTD/optimize/clothing-hints; 64 MB other kinds.
- Worker timeouts: 45 s default; 180 s optimize-ytd; worker terminated on timeout/error (queue rejects and respawns).
- YTD limits: 8192×8192 / 16 MP per texture; read decoded default 1 GiB (`MAX_DECODED_TEXTURE_BYTES`); resource ≤768 MB; graphics page ≤512 MB; input ≤256 MB; createYtd/zip default export ≤128 MB, zip hard cap 512 MB and 65535 entries.
- Model decode limits: 2M vertices, 6M indices, 1M verts/buffer, 3M indices/buffer, 4096 geometries, textures embedded ≤128 MB; YFT/YDD/YDR 4096 list cap; strings ≤1024; pointer segments 0x50000000/0x60000000.
- Resource versions: YTD v13, YDD/YDR v165, YFT v162; encrypted files rejected.

**Format/compression pitfalls**

- Decode supports DXT1/3/5, BC4, BC5, BC7, A8/L8/A8L8, RGBA/BGRA (21/22/32/33); **encode only BC1 (opaque) or BC3 (alpha)**. `optimizeYtd` cannot produce BC4/BC5/BC7; normal/spec data maps decoded from BC4/BC5 may be re-encoded as BC1/BC3 if optimized.
- `writeYtd` rewrites **changed** textures as uncompressed format 21 BGRA (stride `w*4`, 1 mip) — output can balloon vs. original compressed; `optimize-ytd` is the way to get DXT1/5+mips, and it refuses to replace when allocation grows (`preservedReason`).
- `decodeResource` **transfers** the input buffer (`[buffer]`), detaching the caller's ArrayBuffer.
- Worker error messages are plain strings; `texture-set` tolerates per-file decode errors (mixed dictionaries keep readable maps).
- BC5 decodes independent R/G → RGB `[R,G,0,255]` (opaque); native blocks preserved if untouched.
- DDS: no mipmaps >1, no cube/volume; `writeDds` emits single-mip RGBA/BGRA or compressed FourCC.

**Projection pitfalls**

- `composeProjectionLayers` returns `null` whenever layers aren't full-canvas/unrotated/unmasked/source-over/no color adjust — any mask, rotation, non-source-over blend, color-adjust or cropped layer falls back to the slower canvas path and loses byte-exact preservation.
- `projectTexture` errors `'Proyeksi terlalu rumit...'` past 64M visits and `'PNG tidak mengenai UV tekstur...'` if no UV hit; hidden/back-facing/other-material meshes excluded.
- `projectionResolution` refuses >16 MP / 8192 side.
- `repeatedUVTriangles` caps tiling at 64 tiles and rejects non-finite/unsafe ints.
- `stamp-text.js`: local fonts only; max 500 chars / 8 lines / 512 px; padding 0.3×, line height 1.4×.

**Scene/project pitfalls**

- `validateSceneProject` requires source signature match and exact object keys; scene project limit 64 MB JSON, 4096 objects, 8 props; backdrops total ≤16 MP; FOV 15–100; intensity 0.1–3.
- Canvas project limit 64 layers, 33,554,432 decoded pixels (128 MB), 64 MB file; PNG-only layer data.
- `texture-parents` rejects DTD/ENTITY; XML only; 4096 relation cap; 2 MB cap.
- `texture-search` caps 1000 files / 2 GB / 100k entries; `loadSearchTextures` 1 GiB decoded budget; ambiguous plans must be resolved manually.
- `safePath` max 240 chars, rejects Windows reserved names, `..`, trailing dot/space.

**Preview quirks**

- Model preview alpha heuristics can misclassify unusual shader/name combos; per-mesh overrides exist (`previewDiffuseOverride`; `material-preview` `removeBlack` is preview-only and clones textures).
- `native-preview`: ≤4096 meshes, ≤32 textures (≤3 MB each), ≤250k triangles; motion frames 4–16 @ fps 1–60 max 16 MB, floatCount multiple of 3 exact match to base vertex float count; basis conversions `[x,z,-y]` and `nativeOffsetFromThree [x,-z,y]` ±20; gizmo translate-only; motion preview never mutates files.
- Gallery/thumbnails use `textureThumbnail` nearest-neighbor 96×96 to avoid allocating huge canvases; huge YTDs open/edit/save without expanding untouched DXT/mips.
- `optimizeYtd` uses bounded-mip decode for huge atlases before full decode; result accepted only if smaller; dedupes aliased payloads.
- Main 3D viewport pixel ratio ≤2, anisotropy ≤16; photoshoot includes stickers group.

---

## 9. Build, packaging, scripts, tests, and docs

### 9.1 Build and packaging pipeline

#### 9.1.1 `package.json` scripts

| Script                    | Command                                                                                                                                                           | Notes                                                                                                                                     |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `start`                   | `electron .`                                                                                                                                                      | `prestart` runs `build:ui` automatically.                                                                                                 |
| `prestart`                | `npm run build:ui`                                                                                                                                                | Auto hook before `start`.                                                                                                                 |
| `build:ui`                | `node scripts/build-ui.cjs`                                                                                                                                       | esbuild bundles → gitignored `ui/app.js`, `ui/resource-worker.js`, `ui/code-editor.js`, `ui/code-worker.js`; copies Monaco licence files. |
| `prepare:freemode`        | `node scripts/prepare-freemode.cjs`                                                                                                                               | Unpacks `assets/mp_freemode.zip` → `assets/freemode-reference/mp_freemode/` (PowerShell `Expand-Archive`).                                |
| `prepare:ide`             | `node scripts/prepare-ide.cjs`                                                                                                                                    | Downloads/verifies pinned VSCodium Code-OSS reh-web tarball → `ide-runtime/`.                                                             |
| `prepare:craft`           | `node scripts/prepare-craft.cjs`                                                                                                                                  | Downloads/verifies 10 creative web engines → `craft-runtime/<id>/`; OpenCut delegated to `prepare-opencut.cjs`.                           |
| `build:win`               | `prepare:freemode && prepare:ide && prepare:craft && build:ui && electron-builder --win nsis portable --x64 --publish never && node scripts/update-blockmaps.cjs` | Full Windows pipeline. Does **not** run `npm test` itself.                                                                                |
| `test`                    | `node --test tests/*.test.cjs tests/*.test.mjs`                                                                                                                   | 106 files. Python files are only run indirectly (see §9.2).                                                                               |
| `format` / `format:check` | `prettier --write .` / `prettier --check .`                                                                                                                       | `.prettierrc.json`: singleQuote, trailingComma all, printWidth 100.                                                                       |

Dependencies: `monaco-editor 0.57.0`, `pako 3.0.2`, `tex-decoder 2.0.0`, `three 0.186.1`. Dev: `electron 44.5.1`, `electron-builder 26.15.3`, `esbuild 0.28.2`, `prettier 3.9.9`. No `engines` field; CI uses Node 22 or 24. `"discordApplicationId": ""` (empty by design, see `docs/DISCORD_ACTIVITY.md`).

#### 9.1.2 electron-builder config (`package.json#build`)

- `appId: com.ganomabi.assetstudio`, `productName: DITASHA-Editor`, copyright 2026 Ditasha-Workshop; output dir `release/`.
- `files`: `electron/**/*.cjs`, `ui/**/*`, `assets/icon.ico`, `package.json`, `electron/**/*.py`, `config/craft-engines.json`.
- `extraResources` (outside app.asar):
  - `ide-runtime` → `ide-runtime/**/*`
  - `ide-runtime/node_modules` → `ide-runtime/node_modules/**/*` (separate mapping because electron-builder skips a top-level `node_modules` dir — see `docs/EMBEDDED_IDE.md` and `tests/ide-packaging.test.cjs`)
  - `craft-runtime` → `craft-runtime/**/*`
  - `assets/freemode-reference` → `freemode-reference/**/*`
- `win`: targets `nsis`, `portable` (x64 on CLI), `icon: assets/icon.ico`, `signExecutable: false`.
- `portable`: `artifactName: DITASHA-Editor.exe`, `useZip: true`.
- `nsis`: `artifactName: DITASHA-Setup.exe`, `oneClick:false`, `perMachine:false`, `allowElevation:false`, `allowToChangeInstallationDirectory:true`, desktop + start-menu shortcuts, `shortcutName: "DITASHA Editor"`, `deleteAppDataOnUninstall:false`, `runAfterFinish:true`.

#### 9.1.3 Prepare steps in depth

- **`scripts/build-ui.cjs`** (node, esbuild): bundles 4 entries, minified, `loader: { '.ttf': 'dataurl' }`: `src/app.js → ui/app.js`, `src/resource-worker.js → ui/resource-worker.js`, `src/code-editor-core.js → ui/code-editor.js`, `node_modules/monaco-editor/esm/vs/editor/editor.worker.js → ui/code-worker.js`. Then `copyFileSync` of `node_modules/monaco-editor/{LICENSE,ThirdPartyNotices.txt}` → `ui/assets/MONACO-LICENSE.txt`, `ui/assets/MONACO-THIRD-PARTY.txt`. All outputs are gitignored (`/ui/app.js` etc.), so any `scripts/smoke-*.cjs` run needs a prior `npm run build:ui`.
- **`scripts/prepare-ide.cjs`** (node): reads `scripts/ide-runtime.json` (name "VSCodium Code - OSS Web Host", version **1.140.06880**, size **94,038,270** bytes, sha256 pinned). If `ide-runtime/DITASHA-RUNTIME.json` matches sha256 and `inspectRuntime(dest,'win32')` passes → re-copies licence notices and exits ("ready"). Else downloads `spec.url` (300 s timeout) or streams `DITASHA_IDE_ARCHIVE` env path, enforces size cap + sha256, lists tar entries rejecting absolute/backslash/drive/`..` paths, extracts to temp, runs `inspectRuntime(staged,'win32')` (from `electron/embedded-ide.cjs`), writes `DITASHA-RUNTIME.json`, replaces `ide-runtime/`, copies `assets/licenses/{CODE-OSS-LICENSE.txt,VSCODIUM-LICENSE.txt}`.
- **`scripts/prepare-craft.cjs`** (node): reads `config/craft-engines.json` (10 engines: photocraft v0.9.0, vectorcraft v0.11.0, filmcraft v0.8.0, lightcraft v0.8.0, effectcraft v0.10.0, pdfcraft v0.8.0, wordcraft v0.7.0, gridcraft v0.7.0, deckcraft v0.7.0, opencut v0.1.0 `build: ditasha-local-2` commit `cf5e79e…`). Per engine: if `craft-runtime/<id>/DITASHA-ENGINE.json` matches sha256+build and `index.html` exists → skip; else `opencut` → `prepare-opencut.cjs#prepareOpenCut`; otherwise download zip (300 s timeout), enforce `bytes` cap + sha256, `tar -tf` listing safety check, extract, pick shallowest `**/index.html` dir as web root, copy `assets/licenses/craft/<id>.md` → `DITASHA-NOTICES.md`, write `DITASHA-ENGINE.json`, replace target. Processes 3 engines concurrently (bounded download/decompress memory).
- **`scripts/prepare-opencut.cjs`** (node): downloads pinned OpenCut Classic source zip (size+sha256), extracts, copies `src` + `public` into `integrations/opencut/source/` (gitignored), runs `npm ci --no-audit --no-fund` then `npm run build` inside `integrations/opencut` (needs npm on the runner), copies upstream LICENSE → `OPENCUT-LICENSE.txt`, notices, concatenates all licence files found in `node_modules` → `THIRD-PARTY-NOTICES.txt`, writes `DITASHA-ENGINE.json`.
- **`scripts/prepare-freemode.cjs`** (node): target `assets/freemode-reference/mp_freemode`; skips if both `mp_m_freemode_01/head_000_r.ydd` and `mp_f_freemode_01/head_000_r.ydd` exist. If `assets/mp_freemode.zip` is missing → prints `::warning::No freemode ZIP provided. Windows EXE will NOT contain built-in freemode character models.` and exits **0**. On non-win32 → exits 1 unless pre-extracted. Otherwise PowerShell `Expand-Archive -Force` (300 s timeout) and asserts both head YDDs exist.
- **`scripts/update-blockmaps.cjs`** (node): imports `buildBlockMap` from `app-builder-lib/out/targets/blockmap/blockmap` (transitive of electron-builder, not a declared dep) and writes external gzip blockmaps `release/DITASHA-Setup.exe.blockmap` and `release/DITASHA-Editor.exe.blockmap` without touching the EXEs. Exports `generate(directory)`. Consumed by the differential updater (`electron/differential-update.cjs`, `electron/updater.cjs`) and by `smoke-differential-update.cjs`.
- **`scripts/checksum.cjs`** (node): writes `release/DITASHA-Editor.exe.sha256` and `release/DITASHA-Setup.exe.sha256` in `"<hex>  <name>\n"` format and prints them; the updater's sidecar fallback and the release workflow's draft assets depend on this exact naming/format.

#### 9.1.4 GitHub workflows (`.github/workflows/`)

| Workflow                              | Triggers                                                                                                                                                                                                                                                                       | What it does                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `release.yml`                         | push `main`, tags `v*`, dispatch; Node 24; `contents: write`; concurrency `ganomabi-release`                                                                                                                                                                                   | `npm ci` → `format:check` (**`continue-on-error: true`**, non-blocking) → `npm test` → `npm run build:win` → **differential verification** (`gh release download` previous `DITASHA-Setup.exe` + `.sha256` from the latest release, sets `DITASHA_PREVIOUS_SETUP`/`DITASHA_PREVIOUS_VERSION`, runs `npx electron scripts/smoke-differential-electron.cjs`, 8 min) → `npx electron scripts/smoke-tools.cjs` (5 min) → `npx electron scripts/smoke-logo-prop.cjs` (4 min) → `npx electron scripts/smoke-character-workshops.cjs` (5 min) → `node scripts/smoke-setup.cjs` (8 min) → `node scripts/check-packaged-ide.cjs` + `npx electron scripts/smoke-embedded-ide.cjs` with `DITASHA_IDE_RUNTIME=release/win-unpacked/resources/ide-runtime` → `node scripts/smoke-portable-update.cjs` with `DITASHA_CI_GITHUB_TOKEN` (8 min) → `node scripts/checksum.cjs` → upload `DITASHA-Editor-Windows-x64` (both EXEs, `*.sha256`, `*.blockmap`) and `DITASHA-Editor-UI-QA` (`release/qa/*.png`, `*-result.json`, always) → publish GitHub Release: tag must match `package.json` version when triggered by tag; requires the 6 files (`DITASHA-Editor.exe`, `.sha256`, `.blockmap`, `DITASHA-Setup.exe`, `.sha256`, `.blockmap`); creates or uploads to a **draft**, then `gh release edit --draft=false --latest --notes-file docs/RELEASE_NOTES.md`. |
| `studio-preview.yml`                  | push/PR branch `codex/embedded-code-oss`, dispatch; Node 24                                                                                                                                                                                                                    | `format:check` → `npm test` → `build:ui` → `smoke-workspace-polish.cjs` (3 min) → `smoke-tools.cjs` (5 min) → `smoke-file-manager.cjs` (3 min, asserts `release/qa/file-manager-result.json` exists) → `smoke-compressor.cjs` (4 min, asserts `compressor-result.json`) → `node scripts/smoke-gta-tools.cjs` (8 min) → `npm run prepare:craft` (15 min) → `smoke-craft.cjs` (10 min, asserts `creative-engines-result.json`) → `npm run prepare:ide` → `smoke-embedded-ide.cjs` with `DITASHA_IDE_RUNTIME=ide-runtime` → `npm run build:win` → `node scripts/smoke-setup.cjs` (8 min) → `check-packaged-craft.cjs` → `check-packaged-ide.cjs` → `smoke-embedded-ide.cjs` against packaged runtime → `checksum.cjs` → upload `DITASHA-Studio-Windows-Preview` (portable exe+sha+blockmap), `DITASHA-Installer-Windows` (Setup exe+sha+blockmap), `DITASHA-Studio-UI-QA` (always). Separate `native` job: `npx electron scripts/smoke-native-setup.cjs` (30 min).                                                                                                                                                                                                                                                                                                                                                                                  |
| `character-workshops-check.yml`       | push `codex/character-workshops`, dispatch; Node 24                                                                                                                                                                                                                            | `format:check`, `npm test`, `build:ui`, `smoke-tools.cjs` (6 min), `smoke-character-workshops.cjs` (5 min), upload `Character-Workshop-UI-QA` (`release/qa/*`). `native` job: `smoke-native-setup.cjs --character-only` (30 min).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `logo-prop-check.yml`                 | push `codex/logo-prop-studio`, `codex/logo-texture-fix`, dispatch; Node 24                                                                                                                                                                                                     | `format:check`, `npm test`, `build:ui`, `smoke-logo-prop.cjs` (4 min), upload `Logo-Prop-UI-QA` (`release/qa/logo-prop-*`). `native` job: `smoke-native-setup.cjs --logo-only` (30 min).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `clothing-library-check.yml`          | PR touching `electron/clothing-library.cjs`, `electron/main.cjs`, `electron/preload.cjs`, `src/clothing-catalog-ui.js`, `src/app.js`, `ui/clothing-catalog.css`, `ui/index.html`, `tests/clothing-library.test.cjs`, the workflow; push `feature/clothing-library-v2`; Node 22 | `npm ci`, `node --test tests/clothing-library.test.cjs`, `npm test`, `npm run build:ui`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `ditasha-v2-package.yml`              | push `feature/clothing-library-v2` (paths `src/**`, `electron/**`, `tests/**`, `scripts/**`, `package*.json`, workflow), dispatch; Node 22                                                                                                                                     | `npm test`, `npm run build:win`, PowerShell asserts `release/DITASHA-Editor.exe` + `release/DITASHA-Setup.exe` exist, uploads them as `ditasha-v2-windows-test-build` (7-day retention).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `restore-reference-update-format.yml` | push touching the workflow file itself, dispatch; Node 24; `contents: write`                                                                                                                                                                                                   | `npm ci`, `npm run format`, commits "style: format restored baseline for v1.75.3 release" and pushes to `main` as `github-actions[bot]`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |

---

### 9.2 Testing architecture

#### 9.2.1 Layers

1. **`node --test` unit/wiring tests** (`tests/*.test.cjs|mjs`, 106 files, run by `npm test`, Node 24/22, no Electron). They import `src/*.js` (ESM) and `electron/*.cjs` (CJS) directly with `node:test` + `node:assert/strict`, use `tests/fixtures/*.mjs` plus fixtures exported from other test files, build synthetic RSC7 buffers in memory, and use temp dirs (`fs.mkdtemp(os.tmpdir())`). A subset (≈20 `*.test.cjs`: file-manager-_, home-_-banners, file-preview-*, character-maker-layout, ui-updates) are **source-text assertion tests**: they `fs.readFileSync` `src/*.js` / `ui/**` / `electron/*.cjs` and `assert.match` on regexes — they pass without running the UI and break on harmless refactors. `ui-updates.test.cjs` runs real renderer code in `node:vm` with a DOM stub built from `ui/index.html` ids. `native-build.test.cjs` shells out to `python`/`python3` to run three Python check scripts (below), so `npm test` needs Python on PATH.
2. **Electron smoke suites** (`npx electron scripts/smoke-*.cjs`, run only in GitHub Actions, never by `npm test`): they boot Electron 44, create a `BrowserWindow` (`sandbox:true, contextIsolation:true, nodeIntegration:false, backgroundThrottling:false`, usually `show:true`, 1500×950), `loadFile('ui/index.html')` (requires `build:ui` output), optionally register real main-process modules (`registerCraftEngines`, `registerFileManager`, `registerAssetCompressor`, `registerEmbeddedIDE`, `registerNativeBuild`, `createGtaTools`) with mocked dialogs, and then drive the **real production renderer** by evaluating functions injected through `executeJavaScript`.
3. **Renderer-injected UI check modules** (`scripts/*-ui-checks.cjs`, 24 files incl. stale `studio-ui-checks.cjs`): each does `module.exports = async function checkX(fixtures) {…}` with only DOM globals. The smoke script serialises the function (`'(' + require('./x.cjs').toString() + ')(' + JSON.stringify(fixtures) + ')'`), so fixtures must be JSON-safe (byte arrays are sent as `[...new Uint8Array(...)]`). The checks stub `window.ditashaDesktop` themselves (`saveExport`, `openDonation`, …) and throw `Error('message')` on failure (messages extracted from every module are summarized in §3).
4. **Host-driven booth QA modules** (`scripts/booth-*-qa.cjs`, 12 files): 9 take `(win, fixtures, fs, path)` and call `win.webContents.executeJavaScript` themselves (used for pixel comparison, `capturePage`, real mouse `sendInputEvent` drags, screenshots); 3 (`booth-textures-qa`, `booth-preset-codec-qa`, `booth-vehicles-qa`) are plain renderer-injected functions.
5. **Real-binary / real-network smoke scripts** run with plain `node` (or `electron` for the updater's Chromium `net.fetch`): `smoke-setup.cjs` (NSIS installer), `smoke-portable-update.cjs` (real GitHub download + EXE replacement), `smoke-differential-update.cjs` (real HTTP Range server + production updater), `smoke-gta-tools.cjs` (downloads AddonWeaponsBuilder), `smoke-native-setup.cjs` (downloads ~410 MB Blender 5.2.2 LTS + Sollumz 2.9.0 + Muto Ped Rig 0.3.2 and runs Blender headless on `scripts/smoke-native-preview.py` + `tests/*-blender.py`).

#### 9.2.2 Fixtures (`tests/fixtures/`, 12 files, all ESM `.mjs`)

Synthetic GTA V Legacy RSC7 resources built in memory (no user/binary assets committed). Imported by both unit tests and smoke scripts (via `await import(...)`).

| Fixture                  | Exports / purpose                                                                                                                         |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `bc5-ytd.mjs`            | `bc5YtdFixture({broken,w,h})` — YTD with ATI2/BC5 G-normal/G-alpha blocks, optional broken entry.                                         |
| `booth-glb.mjs`          | `boothGlbFixture()` (async) — rigged/skinned GLB generated with Three's `GLTFExporter` (polyfills `FileReader`); `boothVehicleFixture()`. |
| `booth-ped.mjs`          | `boothPedFixture({missingRig,paletteBone})` — native YDD ped/skinned quad with skeleton metadata.                                         |
| `booth-ycd.mjs`          | `boothYcdFixture({encoding:'quantized'                                                                                                    | 'raw',cached,segments,variant,...})` — entirely synthetic 2-bone YCD clip. |
| `component-ydd.mjs`      | `componentYddFixture(model, names)` — fullped component YDD (lowr/teef/head drawables).                                                   |
| `large-ytd.mjs`          | `largeYtdFixture(count=3)` — three 4K DXT1 textures with 2K mips (192 MB decoded, ~30 MB native).                                         |
| `livery-yft.mjs`         | `liveryYftFixture(model,{embedded,shader,primary})` — vehicle fragment with paint/livery/glass/ped shader variants.                       |
| `logo-prop.mjs`          | `logoPropFixture()` — 32×32 PNG + `logo` job payload from `src/logo-prop.js` (also used by `prepare-logo-native.mjs`).                    |
| `studio-meta.mjs`        | `studioMetaFixture(kind='ymap'                                                                                                            | 'ytyp',{hash,x,badPointer})` — native META ymap/ytyp.                      |
| `surface-yft.mjs`        | `surfaceYftFixture(model,{falloff})` — vehicle_mesh fragment with normal/specular samplers.                                               |
| `vehicle-dictionary.mjs` | `keyedVehicleDictionary()` — YTD whose lookup key differs from label, one broken unrelated map.                                           |
| `wheel-yft.mjs`          | `wheelYftFixture(drawableBuffer,{damaged,pose})` — wraps a drawable in six physics children (wheels).                                     |

Additional shared fixtures are **exported from `.test.mjs` files**, so importing them also executes those files' top-level assertions: `format.test.mjs` (`testYdd`, `testYtd`, `testYdr`, `testYft`; top-level asserts, no `test()` calls), `viewer-format.test.mjs` (`viewerModel`; 5 tests), `vehicle-preview.test.mjs` (`alphaYtd()`, `fragmentYft()`, `opaqueVehicleModel()`, `bc7Ytd()`), `debadge.test.mjs` (`debadgeFixture()`).

#### 9.2.3 Timing sensitivities and flakiness

- **Watchdogs**: `smoke-craft.cjs` 540 s (60 s per-engine view/boot/bounds loop, 700 ms settle before pixel sample, `sleep(400)` per capture, 250 ms per boot poll); `smoke-file-manager.cjs` 120 s (250/200/120 ms sleeps); `smoke-compressor.cjs` 180 s (45 s per-step wait, 100 ms poll, 200 ms layout settle); `smoke-embedded-ide.cjs` 120 s (300 ms poll up to 60 s for `.monaco-workbench .part.editor`); `smoke-native-setup.cjs` 25-minute state poll (1 s interval; one-time engine install); `smoke-setup.cjs` 180 s per child process; `smoke-portable-update.cjs` 2-minute poll; `smoke-tools.cjs` has **no internal timeout** (workflows cap at 5–6 min).
- **Renderer polling**: injected UI modules use `wait()` loops with 15 s deadlines (some 20 s, e.g. `offline-studio-ui-checks`) at 25–100 ms intervals; many fixed `sleep(30–500)` for DOM/layout/animation settling.
- **Fixed-wait pixel comparisons** (potentially sensitive to slow GPU/compositor): `photo-booth-ui-checks.cjs` compares `canvas().toDataURL()` before/after pose/time changes; `booth-extras-qa` compares render data URLs; `booth-stage-qa` draws the WebGL canvas to a 2D canvas to locate neon landmarks and drags TransformControls with real mouse events; `smoke-craft` requires `>15` distinct colours in `capturePage()` bitmap and `crossOriginIsolated` + `isSecureContext`; `smoke-tools` passes `requireWebgl: true` so it needs working WebGL.
- **Known past flakes / explicit workarounds** (from code comments and `docs/RELEASE_NOTES.md`): v1.76.0 release note — "Fix Photo Booth QA checks to view single-sided +Z fixtures from the back camera direction, so the automated smoke suite no longer fails on otherwise valid previews" (`booth-textures-qa.cjs`, `booth-vehicles-qa.cjs` comments say the same about their single-quad/single-triangle fixtures). `booth-stage-qa.cjs` is host-driven specifically to "keep a stable compositor frame after the renderer's long regression batch". `smoke-tools.cjs` disables `#pbEmoteAutoSave` right after load because its scenarios use transient catalogs (the persistent-profile behaviour is verified separately in `smoke-character-workshops.cjs`). `release.yml` keeps `format:check` non-blocking (`continue-on-error: true`) for the "preserved V2 baseline". `ui-icons-checks.cjs` awaits `document.fonts.load('18px "Ditasha Uicons"')` so font-load timing matters.
- **Environment-dependent suites**: `smoke-craft` needs `craft-runtime/` (else asserts `records.every(installed)` fails); `smoke-embedded-ide` hard-fails without `DITASHA_IDE_RUNTIME` ("missing engines and unsupported hosts must not count as a pass"); `smoke-native-setup` needs network + Blender download and Python; `smoke-gta-tools` requires `win32` + network; `smoke-setup` requires a built `release/DITASHA-Setup.exe` and writes a marker into the real `%APPDATA%\GANOMABI Asset Studio`; `smoke-portable-update` requires a real published stable release newer than `package.json` and `DITASHA_CI_GITHUB_TOKEN`; `smoke-differential-electron` requires `DITASHA_PREVIOUS_SETUP`/`DITASHA_PREVIOUS_VERSION` (real previous installer + `.sha256`).

---

### 9.3 Per-script reference

#### 9.3.1 Build / prepare / packaging (8)

| Script                          | Run as                                                                         | What it does / asserts                                                                                                                                                                                                                                                                                                          |
| ------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `build-ui.cjs`                  | `node` (`npm run build:ui`, `prestart`, `build:win`)                           | esbuild-minifies 4 entries → `ui/{app.js,resource-worker.js,code-editor.js,code-worker.js}` with `.ttf → dataurl`; copies Monaco LICENSE + ThirdPartyNotices to `ui/assets/`. No assertions; sets `process.exitCode=1` on error.                                                                                                |
| `prepare-ide.cjs`               | `node` (`prepare:ide`, `build:win`)                                            | See §9.1.3. Downloads VSCodium reh-web per `ide-runtime.json` (or `DITASHA_IDE_ARCHIVE`), enforces size+sha256, rejects unsafe tar paths, `inspectRuntime` check, writes receipt + licences.                                                                                                                                    |
| `prepare-craft.cjs`             | `node` (`prepare:craft`, `build:win`)                                          | See §9.1.3. 10 engines from `config/craft-engines.json`, 3 at a time; sha256/size/tar-safety/index.html/notices; skips already-verified `DITASHA-ENGINE.json`.                                                                                                                                                                  |
| `prepare-opencut.cjs`           | `node` (required by `prepare-craft.cjs`; exports `prepareOpenCut(spec, root)`) | See §9.1.3. Fetches pinned OpenCut Classic source zip, copies `src`/`public` to `integrations/opencut/source`, runs `npm ci` + `npm run build`, writes licenses/third-party notices/receipt. Throws on any failed command/sha/size/path.                                                                                        |
| `prepare-freemode.cjs`          | `node` (`prepare:freemode`, `build:win`)                                       | See §9.1.3. Extracts `assets/mp_freemode.zip` into `assets/freemode-reference/`; missing ZIP = warning + exit 0; missing male/female `head_000_r.ydd` after extract = throw.                                                                                                                                                    |
| `prepare-logo-native.mjs`       | `node` ESM (imported by `smoke-native-setup.cjs`)                              | Writes `release/qa/logo-native-fixture.json` = `{mode:'logo', name:'ditasha_test_logo', logo: logoPropFixture().logo}` for the native logo IPC export test.                                                                                                                                                                     |
| `prepare-texture-roundtrip.mjs` | `node` ESM (imported by `smoke-native-setup.cjs`)                              | Builds 2-texture YTD via `createYtd`, runs `optimizeYtd`, pads native graphics allocation to 64 MB + deflates → `optimizeYtd` again; asserts `changed===0 && repacked && allocation.before===64MB && after<before`; writes `release/native-qa/native-repacked.ytd` + `expected.json` for `tests/texture-allocation-blender.py`. |
| `update-blockmaps.cjs`          | `node` (`build:win` tail; exports `generate`)                                  | Generates external gzip `.blockmap` for `DITASHA-Setup.exe` and `DITASHA-Editor.exe` in `release/` via `app-builder-lib`'s `buildBlockMap`.                                                                                                                                                                                     |
| `checksum.cjs`                  | `node` (release workflows)                                                     | Writes `release/<name>.sha256` (`"<sha256>  <name>\n"`) for `DITASHA-Editor.exe` and `DITASHA-Setup.exe` and logs them.                                                                                                                                                                                                         |

#### 9.3.2 Electron smoke suites (13)

| Script                               | Run as                                 | What it does / asserts                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------------ | -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `smoke-tools.cjs` (27 KB, 704 lines) | `npx electron`                         | Mega-suite over `ui/index.html` in a fresh `persist:tools-regression-<ts>` partition. Imports fixtures from `tests/format.test.mjs`, `tests/viewer-format.test.mjs`, `tests/vehicle-preview.test.mjs`, `tests/debadge.test.mjs`, `tests/fixtures/*`. Sequence after disabling `pbEmoteAutoSave`: (1) `home-ui-checks` at 1500×950 / 1024×768 / 800×600 (`interactions` only at 1500; snapshots via `DITASHA_SNAPSHOT:` console messages → `release/qa/<name>.png`); (2) reload → `workspace-ui-checks`; (3) `ui-icons-checks`; (4) `tools-ui-checks` incl. asserting exported clothing ZIP contains 1 DXT5 512×256 10-mip YTD and `ditasha-pack.json` shows memory savings; (5) `archive-ui-checks` (RPF/OIV; host re-opens saved RPFs and asserts `textures/test.ytd` present); (6) `viewers-ui-checks` (`requireWebgl: true`, hair/face/ped alpha/black/transparent/bc7/opaque vehicle fixtures); (7) `offline-studio-ui-checks`; (8) `explorer-preview-ui-checks` with inline RPF + invalid-YTD RPF; host re-opens saved RPF and asserts `-- edited offline` survived; (9) `manual-studio-ui-checks`; (10) `debadge-ui-checks` — host parses exported YFT and asserts indices `0,1,2,0,2,3,4,4,4`; (11) `large-ytd-ui-checks` — host asserts saved YTD keeps DXT1/mips/RGBA mirror pixel, DXT export smaller with RGBA→DXT1 13 mips; (12) `wheel-yft-ui-checks`; (13) `vehicle-livery-ui-checks`; (14) `ped-alpha-ui-checks`; (15) `vehicle-surface-ui-checks`; (16) `fullped-ui-checks`; (17) `gta-tools-ui-checks`; (18) `photo-booth-ui-checks` + 12 `booth-*-qa` modules (3 injected, 9 host-driven) + screenshots `photo-booth-asset-groups.png`, `photo-booth-vehicle-resource.png`; (19) reload → `fivem-tools-ui-checks`. On success prints one `PASS: {json}` line; on failure writes `release/qa/failure.png` and exits 1. |
| `smoke-workspace-polish.cjs`         | `npx electron`                         | Loads `ui/index.html`; injects `layout.ydd` (testYdd), `layout.ytd` (testYtd) and a canvas-generated 1536×1024 `layout-texture.png`; asserts texture selected at width 1536. For widths 1500/1100/1000 × modes 2d/3d/2d: texture fits `#canvasarea` (not clipped), 3D viewport/canvas width match within 3 px, `#photoshoot` label not clipped, preview inside window, left panel minimize toggle reclaims space (`width<=50`, `aria-expanded=false`), `#stampType` choice buttons switch to `text` and back. For archive page widths 1500/1000/800: grid has 2 columns (no empty column), inline details collapse without becoming vertical or changing file-list width, left files track collapses and center grows >100 px, center not outside window. Then themes (`midnight`,`light`,`midnight`) at 1500/1100/850: `workspace-complete-ui-checks` + screenshots `workspace-{photobooth,compressor,files}-{width}.png`; final `workspace-polish-{3d,2d}.png`; writes `release/qa/workspace-polish-result.json`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `smoke-craft.cjs`                    | `npx electron`                         | Temp `userData`, real `protocol.registerSchemesAsPrivileged('ditasha-craft')`, `registerCraftEngines({root: DITASHA_CRAFT_RUNTIME                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |     | craft-runtime})`with`showSaveDialogSync`stub; stubs IDE/Discord/update IPC. Asserts 10 engine records all`installed`; home snapshots 1500/1024/800 with no overflow and 10 `.home-suite-card`; per engine: click nav, wait ≤60 s for a `WebContentsView`, wait for canvas + loader hidden, `isSecureContext`, `crossOriginIsolated`, no error, child bounds width >300, external `fetch`to example.com rejected,`localStorage`round-trip after returning Home (same view instance retained), ≥15 colours in captured bitmap, OpenCut real WebM export/pixel/persistence via`craft-opencut-check.cjs`, PhotoCraft real PSD save + PNG export pixel via `craft-photo-check.cjs`, close-engine releases view. Global 540 s timeout; writes `release/qa/creative-engines-result.json`, `engine-<id>.png`, `creative-<id>.png`. |
| `smoke-file-manager.cjs`             | `npx electron`                         | Temp `source/` with 1×1 PNGs (two `logo.png` in different dirs), clothing `.ydd`/`.ytd`, vehicle `.yft`/`.ytd` (fixtures `fragmentYft()`, `alphaYtd()`); `output/`; `registerFileManager` + `createFilesApp` (win32, `files-stable:` protocol spy). Runs `file-manager-ui-checks`; asserts exactly one native URL opened with `cmd=files-stable.exe -Directory "<realpath(source)>"`; asserts one output dir `DITASHA-Sorted-*` with `ditasha-sort-report.json` `copied=2, failed=0`, copied and source bytes identical to PNG; screenshots at 1500/1024/800 in Grid and List asserting no horizontal overflow; writes `release/qa/file-manager-result.json`; 120 s timeout.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `smoke-compressor.cjs`               | `npx electron`                         | Temp resource folder with 6 files (clothing ydd + 1024×512 random YTD, fxmanifest, `keep.ytd`, unsupported `broken.ytd`, `room.ymap`), `registerAssetCompressor`. Directory picked via `webContents.debugger` `DOM.setFileInputFiles`; asserts 6 queue rows; oversized 26 GB fake file cancels whole import with notice `dibatalkan seluruhnya`; per-file preserve checkbox; 512 profile; embedded `.model-viewer` preview for YDD; runs native batch; asserts `.ditasha-compressor/report.json` `completed`, 6 files, outputBytes<inputBytes, packed YTD is 512×256, sources untouched, sidecars byte-identical, broken preserved, preserved reason mentions `pengaturan file`; layout 1024×768 & 1600×1000 (no overflow, settings don't overlap preview); cancel folder → `dibatalkan`; batch cancel → `Dihentikan` with a `pending` entry in a second `cancelled` report; writes `release/qa/compressor-result.json`; 180 s timeout.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `smoke-character-workshops.cjs`      | `npx electron`                         | Fresh partition `persist:character-workshops-<ts>`; data = `boothGlbFixture`, `viewerModel`, `testYtd`, `zipFiles(test.ycd + client/list.lua "error()")`; runs `character-workshop-ui-checks`; host calls `native-build.validateJob(result.headPayload)`; screenshots 1500/1100/850; then destroys window and opens a new one with `{restoreOnly:true}` to prove persisted emote source/catalog survives app reopen; writes `release/qa/character-workshops-result.json`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `smoke-logo-prop.cjs`                | `npx electron`                         | Runs `logo-prop-ui-checks` with `logoPropFixture().png` bytes; host calls `native-build.validateJob(result.nativePayload)`; screenshots `release/qa/logo-prop-{1500,1100,850}.png`; writes `logo-prop-result.json`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `smoke-embedded-ide.cjs`             | `npx electron`                         | Requires `DITASHA_IDE_RUNTIME` env (extracted server-web engine). `registerEmbeddedIDE` with fake `ipcMain` map and real `WebContentsView`; `choose(runtime)` → `installed:true`; `start` → `status:'ready'`; `layout({140,40,760,560})` bounds equal; waits ≤60 s for real `.monaco-workbench .part.editor` + `.activitybar`; asserts `nodeIntegration:false`, `sandbox:true`, `window.ditashaIDE === undefined`; `layout(null)` + new layout does **not** recreate the contents (`id` unchanged); saves `release/qa/embedded-code-oss.png`; 120 s timeout.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `smoke-differential-electron.cjs`    | `npx electron` (release.yml)           | Replaces `globalThis.fetch` with Electron `net.fetch` (production Chromium stack) and awaits `require('./smoke-differential-update.cjs').run()`; `app.quit()` / `app.exit(1)`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `smoke-native-setup.cjs`             | `npx electron` (workflows' native job) | Temp root; `registerNativeBuild` with stub app/ipc/dialog; `call('setup')` → waits ≤25 min for `status==='success'`; re-registers a fresh instance → `start({mode:'probe'})` and asserts persisted state (`report.engine.sollumz`, `native`, `muto`), reads `native-engine.json`; imports `prepare-texture-roundtrip.mjs` and `prepare-logo-native.mjs`; runs Blender headless (`--background --disable-autoexec --python-exit-code 2 --python <script>`) with `managedEnv(managedRoot)` on: default list `scripts/smoke-native-preview.py`, `tests/ped-review-blender.py`, `tests/garment-skin-blender.py`, `tests/clothing-native-blender.py`, `tests/texture-allocation-blender.py`, `tests/logo-native-blender.py`; `--character-only` → `tests/clothing-native-blender.py` + `tests/half-ped-blender.py`; `--logo-only` → `tests/logo-native-blender.py` (logo & half-ped get 300 s, others 120 s). Finally runs the logo job from `release/qa/logo-native-fixture.json` through native-build IPC (`pick('output')`, `start`), asserts `status==='success'`, `report.roundTrip`, output `stream/ditasha_test_logo.ydr` starts with `RSC7`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |

#### 9.3.3 Node / CLI smoke, QA & audit helpers (7)

| Script                           | Run as                                                                                          | What it does / asserts                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| -------------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `smoke-setup.cjs`                | `node` (release.yml, studio-preview.yml)                                                        | Installs `release/DITASHA-Setup.exe` silently twice (`/S /D=<tmp>/Editor with spaces`), asserts installed `DITASHA-Editor.exe` exists, asserts `%LOCALAPPDATA%/ganomabi-asset-studio-updater/installer.exe` hash equals the Setup EXE (NSIS cache for differential updates), launches installed EXE with `DITASHA_SETUP_SMOKE_ROOT` and checks `installed-ready.json` (`ready`, version == package.json, executable path) , asserts user marker `%APPDATA%/GANOMABI Asset Studio/installer-ci-preset.json` survived; writes `release/qa/installer-result.json`. 180 s timeout per child.                                                                                                                                             |
| `smoke-portable-update.cjs`      | `node` (release.yml, `DITASHA_CI_GITHUB_TOKEN`)                                                 | Windows-only. Copies `release/DITASHA-Editor.exe` into temp dir `"Ditasha's portable test "` (apostrophe/space test), launches it with `DITASHA_UPDATE_SMOKE_ROOT`, polls ≤2 min `result.json`/`helper/install.json`/`failure.txt`, asserts `workspaceReady`, `version`, `target`, new `pid != oldPid`, `staleRuntime===false`, `.previous` removed, `downloaded > 1,000,000`.                                                                                                                                                                                                                                                                                                                                                       |
| `smoke-differential-update.cjs`  | `node` directly or via `smoke-differential-electron.cjs`; exports `run(directory='release')`    | For each of `DITASHA-Setup.exe` and `DITASHA-Editor.exe`: copies as fake "base", flips 1 byte at offset 512, builds gzip blockmaps with `buildBlockMap`, serves files over local HTTP with real `Range`/206 handling, creates production `createPortableUpdater` with `fetcher` bridging `https://github.com/kaminarifoxu/Ditasha-Editor/releases/download/…` to localhost; asserts `status==='ready'`, reconstructed SHA matches target, `mode==='differential'`, `fullTransfers===0`, `totalBytes < nextSize/10`. If `DITASHA_PREVIOUS_SETUP` set: verifies its sidecar `.sha256`, runs against real previous installer with `requireSavings:false`. Writes `release/qa/differential-update-result.json`.                          |
| `smoke-gta-tools.cjs`            | `node` (studio-preview.yml, Windows only)                                                       | `createGtaTools` with temp root; `tools.install('weapons', null, {download:true})` (official AddonWeaponsBuilder; network); runs `scan`/`plan`/`build` on `w_pi_pistol.ydr/.ytd` from `tests/format.test.mjs`; asserts log contains `PISTOL`, `built.success`, a `dlc.rpf` exists with magic `0x52504637` and a `content.xml` entry; asserts source hashes unchanged; writes `release/qa/gta-tools-native-result.json`.                                                                                                                                                                                                                                                                                                              |
| `audit-vehicle-textures.mjs`     | `node scripts/audit-vehicle-textures.mjs <folder> <model stems...>`                             | Read-only local audit (used for `docs/VEHICLE_TEXTURE_AUDIT.md`). For each stem reads `<stem>.yft` + `<stem>.ytd` (size caps `MAX_YTD_INPUT_BYTES` / 64 MB), prints JSON: sha256s, drawables, texture count, decoded MB, default-layer mesh count, layer references, empty livery layers, missing texture refs with source classification, normal/specular surface availability, native material parameter count, parser warnings. Throws on missing args or folder parts in stems.                                                                                                                                                                                                                                                  |
| `qa-browser.cjs`                 | `node` (optional local only; **unreferenced** by CI/package.json)                               | Needs `playwright-core` + `@sparticuz/chromium` (not app deps). Launches headless Chromium (`--allow-file-access-from-files`), sets `window.ditashaDesktop = {}`, opens `file://ui/index.html`, waits for `window.ditashaWorkspace`; imports `viewerModel` from `tests/viewer-format.test.mjs`, `testYtd` from `tests/format.test.mjs`, `writeRpf` from `src/archives.js`, builds a 4-entry RPF (car.ydd patched as fragment, two YTDs, fxmanifest.lua); injects `explorer-preview-ui-checks.cjs` via `page.evaluate`; captures `DITASHA_SNAPSHOT:` screenshots; re-opens the saved RPF with `openArchive` and asserts the edited `fxmanifest.lua` contains `-- edited offline`; on failure saves `release/qa/explorer-failure.png`. |
| `verify-external-rig-assets.cjs` | `node` CLI + exported `inventory(root)` (tested by `tests/verify-external-rig-assets.test.cjs`) | Walks folders from env `DITASHA_MP_OVERHAUL_DIR` / `DITASHA_AMBIENT_FEMALE_DIR`, records `.ydd/.yft/.ytd/.ymt` files (relative path, ext, bytes, sha256; rejects >256 MB files, >10,000 assets, skips symlinks), writes report to `DITASHA_RIG_REPORT` or `rig-verification-report.json`. Explicitly `rigVerified:false` — "hashes and presence only".                                                                                                                                                                                                                                                                                                                                                                               |

#### 9.3.4 Renderer-injected UI check modules (24; run via `executeJavaScript(fn.toString())`)

| Script                                          | Consumed by                         | What it asserts (representative messages)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ----------------------------------------------- | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `home-ui-checks.cjs`                            | `smoke-tools` (3 sizes)             | 13 `.home-workspace-card` incl. `logoprop`/`fivemtools`/`moddrop`/`weapons`/`photobooth`; `data-workspace==='home'`; no horizontal overflow; cards >150 px wide inside window; editor commandbar no overflow and **no overlapping controls** at 1500/1024/800; at 1500 commandbar height <140; snapshots `home-<size>`, `workshop-toolbar-<size>`, `workshop-<page>-<size>`; at 1500: 10 `.home-suite-card`, DESIGN=3/MOTION=3/OFFICE=4/ALL=10 studio filters, brand returns home, workspace search opens/filters/navigates, empty state, session counter from loaded files.                                                                                                                                                 |
| `workspace-ui-checks.cjs`                       | `smoke-tools`                       | Workspace shell mounted; nav is a vertical rail; vehicle placement unchanged; settings available; theme + density preferences applied; Discord prefs saved, project name sent, can be disabled and follows workspace.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `workspace-complete-ui-checks.cjs`              | `smoke-workspace-polish`            | For 9 pages (photobooth, compressor, fivemtools, files, modelviewer, converter, pack, moddrop, weapons): every sidebar panel has `.workspace-panel-toggle`, collapses (`aria-expanded=false`, children hidden, restore button >20 px & inside window, stage not clipped) and restores; `#openWorkspacePanels` dialog lists panel checkboxes, "restore all" checks all. Also native-build asides, debadge sidebar/inspector, photo booth 2 settings sections fold (<75 px), `#pbTransformMode` choice buttons fire one change event, disabled select/optgroup/fieldset disables choices, `#pbViewport` >220 px.                                                                                                               |
| `tools-ui-checks.cjs`                           | `smoke-tools` (+ `qa-browser`)      | Stubs `saveExport`/`openDonation`; donation link is `https://saweria.co/itsaminarii` next to Updates and opens desktop browser; converter has 6 format buttons; PNG→YTD/BMP/GLB outputs verified (signatures); clothing pack: valid replacement allowed, auto-optimize defaults, type filter, unsaved state, preview, settings start collapsed; captures `clothingZip`.                                                                                                                                                                                                                                                                                                                                                      |
| `archive-ui-checks.cjs`                         | `smoke-tools`                       | Opens RPF/OIV archives, lists entries, marks replacement unsaved, preserves parent edits on nested navigation, cancel export keeps dirty state, saved archive still dirty, add/remove file, cancel switch restores workspace, OIV install instructions, extract-all export, viewer restored after preview, invalid archive doesn't replace workspace.                                                                                                                                                                                                                                                                                                                                                                        |
| `explorer-preview-ui-checks.cjs`                | `smoke-tools`, `qa-browser`         | Inline 3D preview in Explorer (right side, file list stays, 3D inline & adequately sized), editor toolbar visible, texture+model tools together, Photoshop-style tools, mode bar placement in 2D/3D, eyedropper & undoable fill, manual YTD pairing, reload stays in Explorer, texture-failure archive doesn't discard valid model, offline Monaco edit applied and RPF saved (host verifies `-- edited offline`).                                                                                                                                                                                                                                                                                                           |
| `viewers-ui-checks.cjs` (44 KB, 109 msgs)       | `smoke-tools` (`requireWebgl:true`) | Viewer/editor: PNG decal projection onto 3D surface and 2D update, no stale opaque tattoo beneath adjusted tattoo, preview doesn't modify saved layer, rotation slider sync, decal photoshoot includes sticker, movable tattoo controls, undo/redo restore pre/post textures, 3D PNG updates canvas, ped/hair/face diffuse reloads, second YTD visibly replaces diffuse, invalid model handling, texture replacement, 2K atlas path, hair alpha, etc.                                                                                                                                                                                                                                                                        |
| `offline-studio-ui-checks.cjs` (25 KB, 60 msgs) | `smoke-tools`                       | Livery studio: open, livery reaches 2D atlas, update replaces (no duplicate) layer, movement updates atlas, invalid slot ZIP rejected, slot transforms persist in project, PNG slot import renders, GPU quality & diagnostics; vehicle tab follows GTA V Explorer, dedicated vehicle workspace, mesh list, no vehicle tools in model viewer, model survives workspace switch, lightbar positioned above roof, photoshoot, livery/diffuse editing.                                                                                                                                                                                                                                                                            |
| `manual-studio-ui-checks.cjs`                   | `smoke-tools`                       | Canvas Studio: color slider label, layer color adjustment affects exported pixels, redo, mask undo/redo, locked layer can't be masked, project JSON includes masks/blend, canvas project pixels unchanged, canvas alignment, invalid project doesn't mutate workspace; Scene Studio: outliner, gizmo mode, move, undo/redo.                                                                                                                                                                                                                                                                                                                                                                                                  |
| `debadge-ui-checks.cjs`                         | `smoke-tools`                       | Visual debadge: viewport size, real raycast selects unnamed badge (not body), selection undo/redo, canceled export keeps dirty selection, save keeps dirty flag, **never calls Sollumz/Blender**, native export keeps filename, bad import keeps current vehicle, back restores workshop.                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `large-ytd-ui-checks.cjs`                       | `smoke-tools`                       | Thumbnails not full-texture-sized (no 192 MB allocation), editor doesn't downscale 4096 texture, switching large textures works, YTD export locks while compressing; returns edited `data` + `dxtData`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `wheel-yft-ui-checks.cjs`                       | `smoke-tools`                       | Complete vehicle (6 wheel instances) is default choice, pristine/damaged individual choices retained, assembled vehicle opens in Photoshoot.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `vehicle-livery-ui-checks.cjs` (13 KB, 24 msgs) | `smoke-tools`                       | Primary diffuse visible before livery; UV2/transparent-out2layers GPU rendering (`toDataURL` pixel comparisons); resolved slot reported; shared YTD doesn't alter vehicle-owned pixels; photoshoot clone keeps livery shader; manual replacement vs automatic recovery; paint4 layer; shared dependency identified/repaired; shared source retained; dictionary hash preserved; broken entry reported but readable maps still bind; texture memory budget displayed; extra fragments collapsed; sidebar ≥ width.                                                                                                                                                                                                             |
| `vehicle-surface-ui-checks.cjs`                 | `smoke-tools`                       | Flat RG normal reconstructs lighting, RGB specular mask affects lighting, RG normal affects lighting, Surface Photoshoot present, parent metadata selects diffuse & counts shown, normal map appears in texture editor without replacing diffuse, mirror edits pixels and refreshes linear GPU maps, explicit per-object binding, reset restores native binding.                                                                                                                                                                                                                                                                                                                                                             |
| `ped-alpha-ui-checks.cjs`                       | `smoke-tools`                       | Head skin atlas keeps opaque preview; `ped_hair_cutout_alpha` brow keeps alpha despite head diffuse name; transparent brow not solid; explicit opaque override; reset restores.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `fullped-ui-checks.cjs`                         | `smoke-tools`                       | Component ped auto-selects all drawables (lowr/teef/head), viewer doesn't drop geometry, visibility groups, individual selection, restore, editor assembles fullped, combined UV card, UV card switches component, YTD load doesn't hide fullped, diffuse resolved.                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `fivem-tools-ui-checks.cjs`                     | `smoke-tools`                       | YMT/FiveM tools: workspace activation & width, names-only gates, YMT XML well-formed with 12 component indices + texture distribution, female YMT generated, prop anchors match slots, canceled save not shown as saved, metadata ZIP, texture letter gap normalization, undo, state retained across workspace switch, collection normalization, resource ZIP naming.                                                                                                                                                                                                                                                                                                                                                        |
| `gta-tools-ui-checks.cjs`                       | `smoke-tools`                       | ModDrop/Weapons are isolated workspaces; TRIUM removed; engine dropdown removed; empty source blocks run; weapon fields/result/output dir; separate source state; female fallback; ModDrop request routed to right engine; settings persisted; no page overflow.                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `logo-prop-ui-checks.cjs`                       | `smoke-logo-prop`                   | 3D preview exists, GLB valid, edge removal preserves enclosed artwork, workspace keeps geometry, preview not collapsed; returns `{report, nativePayload}`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `character-workshop-ui-checks.cjs`              | `smoke-character-workshops`         | Persistent emote source survives reopen & catalog lists clip; weapon GLB contains imported part + material edit; UV PNG signature; freemode head indexed as one actor; ZIP adds playable entry without executing Lua; duplicate source not persisted twice; layout (head viewport center, settings side); returns `{headPayload, report}`; `restoreOnly` mode re-verifies after window reopen.                                                                                                                                                                                                                                                                                                                               |
| `photo-booth-ui-checks.cjs` (30 KB, 78 msgs)    | `smoke-tools`                       | Main Photo Booth scenario: defaults 1920×1080 landscape; ≥10 prop catalog; empty booth blocks capture; native ped import binds GTA skin, pose changes pixels; GLB clip animates native bones; YCD batch (2 valid + broken) → 3 options + issue report with `broken.ycd` and `peringatan`; YCD advances clock, paused frame stable, playback guarded by tags; two characters keep independent pose/clip/timeline; emote search keeps clip; YCD preset/restore; rigid bone target persists; skeletonless fixture stays rigid with diagnostics; missing-rig paletteBone 40/124 cases; replacement YTD; fullped auto-assemble; capture/save via stubbed `saveExport`; two-character shots; studio/HDR/fov; transparent PNG; etc. |
| `studio-ui-checks.cjs`                          | **none (stale)**                    | Old 1.19 studio home: 9 `.studio-tool-card`, `[data-studio-filter]`, `#studioToolSearch`, `#studioNoResults`, `#studioContinue`, `#studioMotionToggle`, `.studio-art-core` animation. None of these ids exist in current `ui/index.html` → dead code (see §6).                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `ui-icons-checks.cjs`                           | `smoke-tools`                       | `document.fonts.load('18px "Ditasha Uicons"')` loaded (offline Flaticon font); 10 action buttons have `.di-icon[aria-hidden=true][data-glyph]` + `aria-label` + `title`; `#brush` keyboard focusable with visible label; export format label not hidden; `#openUpdates` contains `#appVersion` + `#updateBadge`; `#expand3d` swaps icon expand↔compress; Flaticon attribution present.                                                                                                                                                                                                                                                                                                                                       |
| `file-manager-ui-checks.cjs`                    | `smoke-file-manager`                | Stubs file-manager APIs: navigation, root vs descendants visibility, source path/count, destination, filter-aware plan (images), full plan, manual ordering, folder tree, tab category, fits workspace, no horizontal overflow.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `tools-ui-checks.cjs` note                      | —                                   | Also designed to run in browser QA; uses `wait()` on `#toolStatus`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |

#### 9.3.5 Booth QA modules (12; all invoked from `smoke-tools.cjs`)

| Script                           | Mode                               | What it asserts                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| -------------------------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `booth-textures-qa.cjs`          | renderer-injected                  | Replace ped YTD (`preview_repair` red vs blue): replacement doesn't change other ped, old YTD source dropped, rendered pixels change (compared from back view), failed replacement keeps working texture, owner/source persisted.                                                                                                                                                                                                                                                                    |
| `booth-preset-codec-qa.cjs`      | renderer-injected                  | Mixed `bc5YtdFixture({broken:true})`: partial texture warning visible, BC5 map kept, other ped's YTD not discarded, ATI2 remains unsupported.                                                                                                                                                                                                                                                                                                                                                        |
| `booth-vehicles-qa.cjs`          | renderer-injected                  | Vehicle resource from `testYft`+`testYtd`: multi-YFT pack not split into independent cars, HI/mod default visibility, group movement, HI doesn't overlap base, base doesn't overlap HI alternative (back-view pixel diff), part preset keeps hierarchy/visibility.                                                                                                                                                                                                                                   |
| `booth-stage-qa.cjs`             | host `(win, glb, fs, path)`        | Fullscreen stage anchored at window origin, ped panel on left with live controls, shared actor selection, minimize/reopen; neon studio landmarks found by reading composited pixels (cyan/magenta detection); translation gizmo X axis rendered, real mouse drag moves selected ped (Canvas `getBoundingClientRect` before/after), studio doesn't move with ped via gizmo or numeric position; fullscreen emote controls mounted/synced, emote player minimize keeps clock running, pause works.     |
| `booth-extras-qa.cjs`            | host `(win, fixtures, fs, path)`   | Ped yaw changes render; matte toggle; native YFT vehicle + GLB vehicle independent actors; vehicle yaw; ped matte doesn't affect vehicle; shadows toggle changes pixels + strength/angle; studio presets save/load (`living`, shadow .4/120, ped matte/yaw 45); native prop `paletteBone:124` stays rigid (`0 mesh GTA skinned · 1 mesh statis/rigid`), no skeleton warning, auto-attaches to `SKEL_R_Hand`, grip L/R switches bones, owner change keeps hand attachment; screenshots all 7 studios. |
| `booth-map-studio-qa.cjs`        | host `(win, {ped, zip}, fs, path)` | ZIP studio (2 ymap + ytyp + ydr + ignored lua) becomes separate studio options; imported studio doesn't move with ped; studio sources/settings persist in presets.                                                                                                                                                                                                                                                                                                                                   |
| `booth-storage-qa.cjs`           | host `(win, glb)`                  | Preset/library storage uses IndexedDB byte chunks, not disk-backed Blobs; legacy preset migration; chunked source bytes unchanged; stored preset has no Blob refs; failed save doesn't replace preset or leak staged chunks; unreadable source keeps previous preset; replacement/removal free chunk leaks.                                                                                                                                                                                          |
| `booth-emote-report-qa.cjs`      | host `(win, glb, fs, path)`        | Emote warnings don't flood viewport, emote details bounded, single-source list present, details survive rebuild.                                                                                                                                                                                                                                                                                                                                                                                     |
| `booth-gta-grid-qa.cjs`          | host `(win, glb, fs, path)`        | Emote picker has 3 button columns; button enables clip pose; grid selection doesn't leak between peds; installed OPEN RPF imports; encrypted RPF fails safely; viewport culling present; grid visible in expanded fullscreen player.                                                                                                                                                                                                                                                                 |
| `booth-library-scale-qa.cjs`     | host `(win, glb)`                  | Duplicate source skipped; 101-model style catalog limit/header unchanged; large catalog selection persisted.                                                                                                                                                                                                                                                                                                                                                                                         |
| `booth-vehicle-materials-qa.cjs` | host `(win, glb)`                  | Object groups listed with filename label & selection; Photo Booth keeps base + UV2 livery; vehicle YTD isn't attached to selected ped; per-material automatic reset restores maps.                                                                                                                                                                                                                                                                                                                   |
| `booth-movie-qa.cjs`             | host `(win, glb, fs, path)`        | Cinema ped import; camera markers; FOV interpolation; preview clock advances; cancelled video export changes no camera and produces no output; export restores preview; WebM duration/dimensions valid and non-static; fisheye produces non-empty circular mask then restores.                                                                                                                                                                                                                       |

#### 9.3.6 Helper modules & config in `scripts/`

| Script                               | Run as                                                                               | What it does                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ------------------------------------ | ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `craft-opencut-check.cjs`            | module required by `smoke-craft` (`checkOpenCut({contents, initialize})`)            | Executes JS inside the OpenCut engine page: `initialize` clicks `[data-testid="new-project"]`, asserts no online Sounds/Captions catalogs; then sets 320×180 canvas, imports a solid `#ed2830` PNG, clicks "add to timeline", saves project, exports **WebM (low, no audio)**, asserts success + byteLength>1000 + magic `1a 45 df a3`, decodes via `<video>`, draws to 2D canvas, asserts centre pixel red (R>150,G<100); closes and reopens project asserting 1 asset + 1 timeline element.                                                                                                                                                                                                                                                                                                       |
| `craft-photo-check.cjs`              | module required by `smoke-craft` (`checkPhoto({contents, host, temp, setSavePath})`) | Writes 32×32 `#ef2030` PNG; attaches debugger, enables `Page.setInterceptFileChooserDialog`, sends Ctrl+O, waits for real file chooser, feeds fixture via `DOM.setFileInputFiles`; Ctrl+S with stubbed save path → `will-download` completes, file starts `8BPS` (layered PSD); Ctrl+Alt+Shift+W then Enter → PNG export `89504e47…`, re-decodes in host and asserts pixel `[239,32,48,255]` at (16,16).                                                                                                                                                                                                                                                                                                                                                                                            |
| `smoke-native-preview.py`            | Blender (`--python`), via `smoke-native-setup`                                       | Exercises `electron/native_bridge.py`: requires Sollumz; builds fragment armature/drawables; `preview_scene` (badge faces highlighted only, source geometry untouched, donor siren mesh included, total triangles), `badge_candidates`/`debadge` (shared mesh data preserved), `transfer_sirens` (preview matches native position within 1e-4, duplicates rejected), `transfer_rigid_parts` (rotation/scale/offset match, donor untouched, LODs independent, skinned donor ineligible), `export_vehicle` → `_hi.yft` + main `.yft`, re-import contains ≥4 drawable faces; prints `PASS_PED_PREVIEW_GEOMETRY`, `PASS_BADGE_PREVIEW_GEOMETRY`, `PASS_BADGE_GEOMETRY`, `PASS_SIREN_PREVIEW_GEOMETRY`, `PASS_PREVIEW_NATIVE_POSITION_MATCH`, `PASS_SIREN_TRANSFER`, `PASS_RIGID_PART_NATIVE_ROUNDTRIP`. |
| `ide-runtime.json`                   | data (read by `prepare-ide.cjs`, `tests`/docs)                                       | Pinned "VSCodium Code - OSS Web Host" 1.140.06880 win32-x64 tarball URL, sha256 `2d4dd1ec…`, size 94,038,270.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| (config) `config/craft-engines.json` | data (read by `prepare-craft.cjs`, `tests/craft-engines.test.cjs`)                   | 10 engine specs: id/version/url/sha256/bytes (opencut also `build`, `commit`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |

---

### 9.4 Per-test-file reference

#### 9.4.1 Core resource formats & decoding (9)

| File                           | Summary                                                                                                                                                                                                                                                                                                                       |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `format.test.mjs`              | No `test()` calls; synchronous fixture builder + assertions at import: BGRA/DXT1/DXT3/DXT5 YTD decode & round-trip, YDD triangle/UV (no V flip), YDR root vs YFT `+48` fragment, absent UVs, version/format rejection, duplicate fragment pointer dedupe, YDR fallback pointer. Exports `testYdd, testYtd, testYdr, testYft`. |
| `viewer-format.test.mjs`       | `viewerModel` export + LODs/parts/diffuse refs, non-finite vertex & malformed low-LOD rejection, lazy folder browsing, explorer sorting/hex inspection preserves bytes, empty OPEN RPF & nested stored RPF lazy.                                                                                                              |
| `native-normals.test.mjs`      | Native authored normals survive decode/round-trip (uses `format.test.mjs`).                                                                                                                                                                                                                                                   |
| `bc5-ytd.test.mjs`             | ATI2/BC5 independent RG tables decode with opaque alpha and preserve unmodified blocks; edge clipping/truncation rejection; mixed dictionaries keep readable maps.                                                                                                                                                            |
| `large-ytd.test.mjs`           | 192 MB decoded 3×4K DXT1 dictionary opens/edits/saves without expanding untouched DXT/mips; decoded/GPU budget limits reject oversized before allocating.                                                                                                                                                                     |
| `safe-model-geometry.test.mjs` | Valid indexed triangle accepted; invalid vertices drop only affected triangles; all-invalid fails with actionable error; invalid UVs don't affect position bounds.                                                                                                                                                            |
| `drawable-selection.test.mjs`  | Fullped component hashes select whole body; repeated clothing slots/unknown dictionaries stay individual; assembled LOD uses drawable maps and falls back to high LOD.                                                                                                                                                        |
| `fragment-assembly.test.mjs`   | Complete vehicle = six wheel instances + placeholder donors + damaged choices; fragment default pose beats local bind translation (uses `fixtures/wheel-yft.mjs`).                                                                                                                                                            |
| `ytd-groups.test.cjs`          | YDD groups multiple YTD variants and hides matching YTD from grid; same filename in different folders not grouped (`electron/ytd-groups.cjs`).                                                                                                                                                                                |

#### 9.4.2 Archives, tools, packing, clothing & debadge (13)

| File                                  | Summary                                                                                                                                                                                                                                            |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `archives.test.mjs`                   | RPF OPEN directories/resources/nested archives round-trip; encrypted/corrupt RPF rejection; stored ZIP/OIV bytes+checksums; deflated ZIP size/CRC/bounds; traversal/name mismatch/password/unsupported method rejection.                           |
| `asset-tools.test.mjs`                | New YTD multi-texture/alpha round-trip; DDS RGBA/BGRA, DXT decode, truncated/DX10 rejection; ZIP path/collision/CRC validation; clothing grouping/pairing; add-on requires existing metadata and preserves files.                                  |
| `code-text.test.mjs`                  | Code editor preserves UTF-8/BOM/CRLF without executing; rejects binary, malformed UTF-8, oversized (>2 MB).                                                                                                                                        |
| `stamp-text.test.mjs`                 | Text stamps validate multiline (≤8), fonts, bounded bitmap size.                                                                                                                                                                                   |
| `ymt-creator.test.mjs`                | YMT metadata groups male/female freemode components, prop anchors, races, alternatives, cloth; rejects gaps/conflicts/missing models/mismatched skin suffixes; prefix precedence & collection identity.                                            |
| `compressor-plan.test.mjs`            | Batch profiles keep independent per-file caps; preview pairing separates resources vs clothing collections with variants.                                                                                                                          |
| `compressor.test.cjs`                 | `electron/asset-compressor.cjs`: preserves paths/source bytes/originals, failed/pending report entries; lossless native copy never overwrites; accepts lower GPU allocation even if disk grows; rejects traversal/Windows aliases/case collisions. |
| `clothing-library.test.cjs`           | `electron/clothing-library.cjs`: identifies male upper clothing, persists custom packs, rejects texture-only/duplicate sources, preview bytes after reload, rename persisted. Runs standalone in `clothing-library-check.yml`.                     |
| `clothing-normalize.test.mjs`         | Name/index/letter normalization for screenshot collections, arbitrary flat files paired by internal diffuse names, ambiguity handling, no input mutation (uses `format.test.mjs`).                                                                 |
| `clothing-optimize.test.mjs`          | Optimizer writes BC1/BC3 full mip chains preserving names/hashes; resize keeps aspect, lowers memory, never upscales; already-compressed pixels repack allocation without re-encode; alpha-weighted borders avoid bleed.                           |
| `clothing-outfit-files.test.mjs`      | Saved outfits select chosen YTD variant from same pack, reject deleted/wrong-type references, resolve components without matching wrong component texture, preserve gender from folders.                                                           |
| `debadge.test.mjs`                    | `debadgeFixture()` export; welded seams vs separate unnamed badge selection; only selected index bytes change; blanks/unsafe shared buffers refused; unreadable geometry blocks export while missing textures still allow.                         |
| `verify-external-rig-assets.test.cjs` | `scripts/verify-external-rig-assets.cjs#inventory` finds YDD/YFT/YTD/YMT in temp tree, 64-char sha256, relative paths.                                                                                                                             |

#### 9.4.3 Editor, texture editing, projection & material preview (18)

| File                                | Summary                                                                                                                                                                                                                                                               |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `editor-color-adjust.test.mjs`      | Layer color adjustments normalize bounds → deterministic CSS filters; `drawLayers` applies per-layer filters and restores canvas state.                                                                                                                               |
| `editor-image-size.test.mjs`        | Texture editor accepts up to 8192×8192; rejects beyond edge.                                                                                                                                                                                                          |
| `editor-material.test.mjs`          | Partial ped atlas doesn't silently replace a different head sampler; embedded hair diffuse resolves without YTD, external replacement wins.                                                                                                                           |
| `editor-material-fallback.test.mjs` | Preview override wins while loaded; missing override falls back to original diffuse sampler; unresolved without diffuse; no override normal.                                                                                                                          |
| `editor-ytd-export.test.mjs`        | Exported edited BGRA textures → DXT1/DXT5 with mipmaps without downscaling; max optimiser size keeps dimensions + adds mips.                                                                                                                                          |
| `material-preview.test.mjs`         | Ped cutout uses texture alpha + depth write, blend/opaque explicit; brow/lash shader keeps atlas alpha despite head diffuse name and survives clone.                                                                                                                  |
| `preview-texture-material.test.mjs` | Eyelash cards use cutout; opaque fabric stays opaque; switching YTD doesn't assign unrelated single texture; transparent vs opaque decisions differ.                                                                                                                  |
| `photoshoot.test.mjs`               | Vehicle framing fills each angle; hidden parts/collapsed triangles don't shrink; opaque vehicle variants stay solid while glass/decals keep alpha; ped defaults can't override solid vehicle shader.                                                                  |
| `project-texture.test.mjs`          | Projection crosses UV islands, avoids back faces; double-sided backs can receive tattoo; bilinear PNG sampling preserves transparent edges; UV gutter; curved neck spanning UV.                                                                                       |
| `projection-composite.test.mjs`     | Tattoo compositing preserves untouched bytes (hidden RGB, low alpha); removal restores original; manual edits/non-default color adjustments fall back to canvas pipeline.                                                                                             |
| `sticker-projection.test.mjs`       | Upsizes low-res atlases without downsampling; crosses meshes on same atlas, avoids unrelated/hidden; deep curved neck rejects far side.                                                                                                                               |
| `surface-projection.test.mjs`       | Cylindrical tattoo follows neck past 90° without planar side cut.                                                                                                                                                                                                     |
| `uv-repeat.test.mjs`                | Negative/positive atlas tiles translate whole triangles preserving seams; invalid/excessive repeats bounded; UV guide skips UV-less meshes and brings negative islands to canvas; 3D stamp on negative tile matches base; boundary crossing.                          |
| `manual-studio.test.mjs`            | Alignment uses rotated bounds; scene transforms keep independent scale axes; scene projects reject mismatched assets/duplicates/external backdrop URLs/invalid cameras; canvas projects restrict blend modes & embedded PNG dims.                                     |
| `motion-preview.test.mjs`           | Basis-preserving interpolation & looping without mutating frames; malformed/oversized/non-finite buffers rejected; rate change keeps pose and seek resumes.                                                                                                           |
| `offline-face-deform.test.mjs`      | Neutral input preserves mesh exactly; nose/jaw/lips sliders deform smoothly; invalid/degenerate geometry refused.                                                                                                                                                     |
| `texture-parents.test.mjs`          | Vehicle metadata resolves nearest parent maps without guessing; cycles/conflicts bounded, entity input rejected, commented relationships ignored.                                                                                                                     |
| `texture-search.test.mjs`           | Shared dictionaries augment index, copied high filenames keep ownership; folder indexing reads names without RGBA, decodes only requested maps under budget; prefers model dictionary, resolves hashes, refuses ambiguous/approximate; corrupt dictionaries reported. |
| `explorer-textures.test.mjs`        | Explorer finds differently named sibling YTDs with bounded extraction; normalizes references/hashed names; ped preview picks one matching variant.                                                                                                                    |

#### 9.4.4 Vehicles (5)

| File                        | Summary                                                                                                                                                                                                                                                                  |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `vehicle-livery.test.mjs`   | paint4/5/6/7 resolve second diffuse via UV2 without guessing; paint3 keeps primary + secondary from own dictionary; PlateBgSampler; layered livery (uses `fixtures/livery-yft.mjs`, `fixtures/vehicle-dictionary.mjs`).                                                  |
| `vehicle-preview.test.mjs`  | Exports `alphaYtd, fragmentYft, opaqueVehicleModel, bc7Ytd`; A8 masks (alpha/padded rows/truncation), XRGB/luminance; secondary diffuse + UV2 retention; YFT physics child drawables inherit shader, unsupported child keeps main YFT with warning.                      |
| `vehicle-surface.test.mjs`  | Numeric parameters & all surface texture roles parse without changing bytes; role maps + shader channels survive Photoshoot clone with livery (`fixtures/surface-yft.mjs`).                                                                                              |
| `vehicle-textures.test.mjs` | Manual YTD replaces unowned embedded maps without guessing/shadowing; shared YTD preserves model-owned same-name maps; dictionary keys resolve renamed labels, broken entry doesn't discard readable maps (`fixtures/vehicle-dictionary.mjs`, `fixtures/large-ytd.mjs`). |
| `offline-studio.test.mjs`   | Native visual masking preserves bytes except selected index ranges, refuses shared/unknown; worker hydration keeps pointer methods for editable YTD export; livery slot UV rects bounded; preview resolution/masking behavior.                                           |

#### 9.4.5 Photo Booth, actors, emotes, YCD, rigs (20)

| File                                  | Summary                                                                                                                                                                                                                                                                                        |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `photo-booth.test.mjs`                | Native booth reader preserves source, converts bind matrices, maps palette weights; relaxed/animated poses deform skinned vertices and return to bind; arm pose normalizes shoulder, rigid accessory follows bone (`fixtures/booth-ped.mjs`).                                                  |
| `booth-actors.test.mjs`               | Ped emotes/clocks never share state; clothing resolves only to its owner.                                                                                                                                                                                                                      |
| `booth-attachments.test.mjs`          | Rigid prop follows native YCD hand world transform under translated/rotated/scaled actors without own skeleton; hand lookup accepts GTA tags & Mixamo names, reports absent hands.                                                                                                             |
| `booth-clipping-check.test.cjs`       | Loads `src/booth-clipping-check.js` via `data:` URL import; `outfitLayerWarnings` warns layered tops+torso for same owner, not unrelated ped, ignores hidden `vest`.                                                                                                                           |
| `booth-facial-emote-preview.test.mjs` | Facial `cough` label recognized, unrelated expressions not spoofed; facial-only YCD moves skeleton when bone tags don't match; unsupported clips / no head remain unavailable.                                                                                                                 |
| `booth-library.test.mjs`              | Validates complete source bundles; rejects broken ownership/motion/unbounded files; scene library accepts external YCD IDs; scene presets keep studio/photo/positions; vehicle/matte/shadow presets round-trip.                                                                                |
| `booth-look.test.mjs`                 | Matte removes Phong/physical highlights reversibly without changing alpha; studio geometry finite/anchored; vehicles own actor frame.                                                                                                                                                          |
| `booth-movie.test.mjs`                | Keys sort/replace one timestamp/preserve camera ownership; interpolation includes FOV, light/color, short-angle roll, discrete lens cuts; presets reject invalid cameras/timestamps/limits/budgets; WebM muxer writes finite duration & preserves VP8 packets.                                 |
| `booth-outfits.test.mjs`              | GTA outfit slots, random-name overrides, ped bodies classify without changing files; library supports 100-model category presets, rejects 101st/corrupt; folder texture pairing keeps slots & author folders separate.                                                                         |
| `booth-rig.test.mjs`                  | Freemode geometry missing skeleton diagnosed instead of unsafe bind; reference mapping matches bone identity without mutating palette indices; height/elevation edits transform explicitly, other actors unchanged.                                                                            |
| `booth-rig-validation.test.mjs`       | Rigging picks original skeleton when safely indexed; remaps by name; refuses unverified index fallback; rejects absent bone/negative indices; `auto-skeleton` labeled approximate bind; explicit reference mode.                                                                               |
| `booth-textures.test.mjs`             | Local ped YTD wins over shared dictionary regardless of filename, isolated per ped; atomic replacement; vehicle texture import pairs high/base without using selected ped.                                                                                                                     |
| `booth-vehicles.test.mjs`             | Vehicle metadata binds kit parts, pairs HI alternatives, keeps cars independent; stock masking removes only fully weighted replacement faces; part ownership/source survives preset validation; placement leaves room for peds.                                                                |
| `booth-view-culling.test.mjs`         | Frustum omits rear/side meshes without hiding shadow casters; restores on camera turn.                                                                                                                                                                                                         |
| `booth-weight-transfer.test.mjs`      | Transfers/normalizes source bone weights from aligned nearby freemode geometry; doesn't invent weights out of range/mismatched; rejects damaged skin/impossible indices; input unchanged.                                                                                                      |
| `emote-catalog.test.mjs`              | Catalog keeps >2048 clips without retaining every decode, skips duplicates; playback evicts inactive dictionaries, reloads on selection, refuses oversized active combos; concurrent hydration single read; invalid files/labels rejected.                                                     |
| `ycd.test.mjs`                        | Headerless YCD system pages decode without changing bytes; cached quaternion 2 & multisequence clips retain frames; unmatched skeleton unbound, malformed/version rejected; leaving emote restores bone TRS; invalid data isolated (`fixtures/booth-ycd.mjs`).                                 |
| `photobooth-object-import.test.mjs`   | GLB objects are independent actors not ped attachments; separate GLB importer with scene controls; presets persist GLB objects, reject invalid ownership.                                                                                                                                      |
| `map-studio.test.mjs`                 | Native META pointers read entity/archetype transforms, reject invalid blocks; studio instances rebased/grounded independent of actors; ZIP studio extracts only native assets (scripts unused); presets include sources, reject missing packs (`fixtures/studio-meta.mjs`, `format.test.mjs`). |
| `freemode-morph-generator.test.mjs`   | Generator creates morph deltas Photo Booth consumes; rejects changed topology/unchanged head.                                                                                                                                                                                                  |
| `freemode-morph-pack.test.mjs`        | Morph pack blends exact vertex deltas for face+parents; rejects topology mismatch, invalid channels, non-finite deltas.                                                                                                                                                                        |
| `ped-attachments.test.mjs`            | Hair resolves own YTD before embedded and allows manual unmatched texture; budgets count shared buffers once; single diffuse overrides stale names; ambiguous/aux not guessed; alpha preserves black hair.                                                                                     |
| `ped-files.test.mjs`                  | Ped import previews YDD components, preserves companion skeleton/metadata; rejects unsafe names/duplicates/missing models/memory excess.                                                                                                                                                       |

#### 9.4.6 Character, clothing & native/Blender workflows (17 + 10 Python)

| File                                   | Summary                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `character-appearance.test.mjs`        | Male/female appearance export follows FiveM data contract; unsupported ped model rejected on import.                                                                                                                                                                                                                                                                                                                                                             |
| `character-maker-layout.test.cjs`      | Source-text: `src/character-maker-ui.js` advanced `<details>` closes before `data-preview` viewport, not the main layout.                                                                                                                                                                                                                                                                                                                                        |
| `character-morph-persistence.test.cjs` | `electron/character-presets.cjs`: saved character restores morph pack after reopening local database.                                                                                                                                                                                                                                                                                                                                                            |
| `character-presets.test.cjs`           | Character maker stores male/female presets with facial settings; validates gender/IDs, normalizes unsafe input.                                                                                                                                                                                                                                                                                                                                                  |
| `character-workshops.test.mjs`         | Freemode file matching distinguishes head/hair/sex/texture variants; ZIP emote import never evaluates scripts; head workflows validate transforms/slots/mode; weapon blockouts are bounded meshes with UVs/model refs.                                                                                                                                                                                                                                           |
| `freemode-character-source.test.mjs`   | Complete freemode starter actor = head/upper/hands/pants/feet; rejects mixed gender/missing base.                                                                                                                                                                                                                                                                                                                                                                |
| `logo-prop.test.mjs`                   | Edge background removal keeps enclosed artwork/pixels; extrusion depth, front UV orientation, open letter hole; islands vs opaque boards; native logo jobs validate mesh/PNG/names; reserved Windows names rejected (`fixtures/logo-prop.mjs`).                                                                                                                                                                                                                  |
| `native-build.test.cjs`                | `electron/native-build.cjs`: bounded job settings, refuses arbitrary task/transform data; Blender argv separate with autoexec disabled; clothing/native-slot/GTA-clip settings bounded; metadata selects one model, siren ID, rejects XML entities; preview IPC rejects arbitrary reads/untrusted callers. Also shells out to `python[3] tests/native-meta-checks.py`, `tests/ped-review-checks.py`, `tests/garment-weights-checks.py` and asserts PASS markers. |
| `native-setup.test.cjs`                | Rejects corrupted downloads, removes partials, reuses verified files offline; managed Blender profiles isolate user settings and reject archive traversal.                                                                                                                                                                                                                                                                                                       |
| `clothing-native-blender.py`           | **Blender/CI (`smoke-native-setup`)**: real clothing generator → skin → native YDD → reimport + real YCD XML evaluation; asserts weights normalized, source files unchanged, no temp preview files; prints `PASS_GENERATED_NATIVE_CLOTHING_AND_YCD_XML`.                                                                                                                                                                                                         |
| `garment-skin-blender.py`              | **Blender/CI**: real garment weight transfer, evaluated walking motion frames deform skin, GLB skin attributes; source/reference bytes preserved; `PASS_REAL_GARMENT_SKIN_AND_MOTION`.                                                                                                                                                                                                                                                                           |
| `garment-weights-checks.py`            | **Pure Python via `native-build.test.cjs`**: `normalize_weights` drops weak (<threshold), keeps top 4, sums to 1, rejects weightless/NaN/negative; `PASS_GARMENT_WEIGHT_BUDGET`.                                                                                                                                                                                                                                                                                 |
| `half-ped-blender.py`                  | **Blender/CI only with `--character-only`**: real head/hair transfer on installed freemode reference, native YDD, GLB reimport, UV/weights/pose, female jaw bone tag 46240; `PASS_HALF_PED_NATIVE_HEAD_HAIR_UV_WEIGHTS_POSE_AND_FEMALE_REFERENCE`.                                                                                                                                                                                                               |
| `logo-native-blender.py`               | **Blender/CI**: real YDR/YTYP export+reimport, embedded textures, silhouette/hole for 32×32, 1254×1254, 1024×576, 65×129, 512×512 (opaque variants); DLC_ITYP_REQUEST fxmanifest + `.blend`; `PASS_LOGO_NATIVE_YDR_YTYP_TEXTURES_AND_HOLE`.                                                                                                                                                                                                                      |
| `native-meta-checks.py`                | **Pure Python via `native-build.test.cjs`**: `native_bridge.prepare_metadata` selects one model, links siren ID, rewrites carcols/variations/vehicles metadata, rejects DTD & missing model; `PASS_NATIVE_METADATA`.                                                                                                                                                                                                                                             |
| `ped-review-blender.py`                | **Blender/CI**: `electron/ped_review.py` pose review (`rest`, `legs`, arms), failed pose list, warnings, restores armature REST pose and bone matrices; `PASS_REAL_BLENDER_PED_REVIEW`. Docstring: run with Blender 5.2 Python or official bpy.                                                                                                                                                                                                                  |
| `ped-review-checks.py`                 | **Pure Python via `native-build.test.cjs`**: `configure_muto` option mapping (reference/height/fingers/engine TRANSFER/votes), `audit_rig` missing UV/texture detection; `PASS_PED_REVIEW`.                                                                                                                                                                                                                                                                      |
| `ped-source-blender.py`                | **Blender, manual only — not referenced by any script/workflow**: real import/preview of source models, unsupported extension rejected; `PASS_REAL_BLENDER_PED_SOURCE`.                                                                                                                                                                                                                                                                                          |
| `texture-allocation-blender.py`        | **Blender/CI**: imports `release/native-qa/native-repacked.ytd` (produced by `prepare-texture-roundtrip.mjs`) through Sollumz/szio, asserts 2 images with expected sizes/colours (±0.06) and source bytes unchanged; `PASS_NATIVE_YTD_GPU_REPACK`.                                                                                                                                                                                                               |
| `clothing-native-blender.py` etc.      | (listed above)                                                                                                                                                                                                                                                                                                                                                                                                                                                   |

#### 9.4.7 Desktop shell, file manager, GTA tools, updates, IDE, craft, Discord (18)

| File                                            | Summary                                                                                                                                                                                                                                                                                          |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `file-manager.test.cjs`                         | `electron/asset-sort.cjs` + `file-manager.cjs`: clothing/vehicle pairing, ambiguous models; real folder sort previews all filtered files preserving duplicate names/source bytes; pagination & rejects output inside source; changed source fails safely.                                        |
| `file-manager-filter-layout.test.cjs`           | Source-text: backend gender/slot filters, `mp_f/mp_m_freemode`, UI filter panel/folder switch; preview-settings floating popover CSS.                                                                                                                                                            |
| `file-manager-live-ytd.test.cjs`                | Source-text: selecting right-side YTD calls `modelController.setTextureVariant`/`setCharacterModel`, `mesh.material.map = texture`, stale-request guard.                                                                                                                                         |
| `file-manager-model-filter.test.cjs`            | Source-text: model-only regex `/\.(ydd                                                                                                                                                                                                                                                           | ydr | yft)$/i` (rejects double-escaped bug). |
| `file-manager-network-model-only.test.cjs`      | Source-text: SMB settings persisted in `file-manager-network.json`, in-app chooser, preload channel `ditasha:files-networkSettings`; server-side `modelOnly` keeps YTD companions.                                                                                                               |
| `file-manager-preview-texture-initial.test.cjs` | Source-text: preview/thumbnail load companion YTD before first 3D draw (`textureId`, `snapshot:true`).                                                                                                                                                                                           |
| `file-manager-solid-smb.test.cjs`               | Source-text: recursive checkbox, SMB button, `networkPath.includes('..')` guard, no credentials, alpha-aware clothing renderer wiring.                                                                                                                                                           |
| `file-manager-ytd-layout.test.cjs`              | Source-text: YTD inspector separate from 3D viewport; CSS `7fr/3fr` columns and expanded grid rules.                                                                                                                                                                                             |
| `file-preview-character-reference.test.cjs`     | Source-text: optional user-supplied character reference model (`data-with-character`, `setCharacterModel`).                                                                                                                                                                                      |
| `file-preview-solid-inspector.test.cjs`         | Source-text: opaque garment front-face depth writing, hair cutout transparency; expanded YTD inspector `64fr/36fr`, `max-height:310px`.                                                                                                                                                          |
| `files-app.test.cjs`                            | `electron/files-app.cjs`: native Files uses registered `files-stable:` command protocol with encoded directory (never shell); absence doesn't prompt/download until requested.                                                                                                                   |
| `gta-install.test.cjs`                          | `electron/gta-install.cjs`: validates/persists/scans lazily, refuses changed/unselected paths; read rejects symlinks; every IPC checks renderer trust.                                                                                                                                           |
| `gta-tools.test.cjs`                            | `electron/gta-tools.cjs`: CLI literal values, explicit output folders; verified install/build preserves inputs, unique outputs, rejects source nesting; mismatch never extracts/replaces, runtime tampering blocks execution; cancellation terminates active command.                            |
| `ipc-trust.test.cjs`                            | `electron/ipc-trust.cjs`: Windows packaged IPC accepts Chromium URL normalization/escaped names; rejects foreign sender, subframe, remote URL, unexpected local file; POSIX case-sensitive.                                                                                                      |
| `craft-engines.test.cjs`                        | `config/craft-engines.json` + `craft-paths.cjs`: unique IDs, exact pinned releases & checksums; engine resources confined to selected packaged workspace.                                                                                                                                        |
| `embedded-ide.test.cjs`                         | `electron/embedded-ide.cjs`: bounds clamped/hidden for invalid rects; runtime must contain full MIT workbench (not desktop exe); IPC validates callers, missing engine ≠ installed; startup failures expose exit code/output.                                                                    |
| `ide-packaging.test.cjs`                        | `package.json`: extraResources includes explicit `ide-runtime/node_modules` mapping skipped by main runtime mapping.                                                                                                                                                                             |
| `bundled-freemode.test.cjs`                     | `electron/bundled-freemode.cjs` + `clothing-library.cjs`: auto-imports built-in male/female assets exactly once; missing packaged assets don't crash.                                                                                                                                            |
| `discord-presence.test.cjs`                     | `electron/discord-presence.cjs`: prefs require public app ID + known workspace; real local Discord IPC split frames/ping/throttled activity/reconnect/clear; oversized frames refused; prefs persist; IPC trusted-caller checks; activity privacy.                                               |
| `home-creative-banners.test.cjs`                | Source-text: 10 creative artworks offline in `src/home-creative-art.js`, `creativeArtwork(id)` wiring, grid/focus-visible/reduced-motion CSS.                                                                                                                                                    |
| `home-workshop-banners.test.cjs`                | Source-text: 13 workshop pages wired to illustrated cards (`home-ui.js`, `home-workshop-art.js`), keyboard focus + reduced motion CSS.                                                                                                                                                           |
| `ui-updates.test.cjs`                           | Runs real renderer update-dialog code in `node:vm` with DOM stub built from `ui/index.html` ids: "Update sekarang" runs once, shows progress, restores controls after cancellation.                                                                                                              |
| `setup-updater.test.cjs`                        | Installed vs portable clients never select each other's payload, Setup verified; helper waits for editor, quotes paths, reports installer failure, uses force-run.                                                                                                                               |
| `update-probe.test.cjs`                         | `electron/update-probe.cjs`: CI release probe authenticates metadata only, preserves request options; works without token outside CI.                                                                                                                                                            |
| `update-startup.test.cjs`                       | `electron/update-startup.cjs`: legacy `.previous` backup removed only after successful new-app startup; new helper gets atomic startup ack keeping rollback backup; non-portable/failed ack retain backup.                                                                                       |
| `updater.test.cjs`                              | `electron/updater.cjs`: numeric version compare/strict release target; auto-download verified EXE + progress; manual download when auto off + pref persisted; bad checksum/size rejected; offline/no-release/already-current handling; sidecar checksum fallback; `DITASHA` filename preference. |
| `updater.windows.test.cjs`                      | Windows helper modes (e.g. replace/rollback/startup ack) and production spawn handshake via `electron/installer.cjs`.                                                                                                                                                                            |
| `updater-differential.test.cjs`                 | `electron/differential-update.cjs`: reconstructs from blockmaps, full fallback on failure types, no executable bytes requested when maps identical, never exposes invalid fallback as ready, rejects bad/oversized/compressed-bomb maps, matches moved/repeated blocks.                          |

**Test-file totals:** **116 test files** — 106 JavaScript test files (`38` `.test.cjs` + `68` `.test.mjs`, all executed by `npm test`) and 10 Python test files (run indirectly by the native/Blender tooling), plus 12 fixture modules under `tests/fixtures/`.

---

### 9.5 Existing docs index

| Doc                                  | Focus (one line)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ASSET_COMPRESSOR.md`                | How the Asset Compressor works: folder/file import up to 25 GB / 50k files, per-category caps (MLO/vehicle 2K, clothing/ped 1K), `DITASHA-compressed-*` output with `.ditasha-compressor/report.json` statuses (`completed`, `completed-with-errors`, `cancelled`, `processing`), legacy YTD-only scope, ATI1/BC4→DXT1, preserve-original rule.                                                                                                                                                                                                                   |
| `ASSET_WORKSHOP_VISUAL_BLUEPRINT.md` | Design-only spec for illustrated Home workshop cards (13 `home-ui.js` pages, `.home-workspace-grid`, artwork briefs); explicitly changes no UI.                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `BUNDLED_FREEMODE.md`                | How to ship built-in freemode models: extract `DITASHA_Freemode_Source_Bundle.zip` to get `assets/mp_freemode.zip`, `prepare-freemode.cjs` output, installers include outside app.asar, first Clothing Library/Character Maker call registers `DITASHA Built-in Freemode`; binary assets not committed; public CI artifacts lack them.                                                                                                                                                                                                                            |
| `CHARACTER_WORKSHOPS.md`             | Persistent emote library (2 MB chunks, SHA-256, 2000 files / 512 MB / 64 MB per file limits, ZIP only YCD/GLB, no Lua evaluation), freemode characters in Photo Booth, halfped/head + separate hair, weapon design, implementation references.                                                                                                                                                                                                                                                                                                                    |
| `CREATIVE_SUITE.md`                  | Overview of the 10 embedded Craft web engines (table: Photo Studio=PhotoCraft, Vector, Photo Develop=LightCraft, Video=FilmCraft, Motion=EffectCraft, PDF, Documents=WordCraft, Spreadsheets=GridCraft, Presentations=DeckCraft, Video Editor=OpenCut) hosted locally as Rust/WASM; saving, packaging & licence notices.                                                                                                                                                                                                                                          |
| `DIFFERENTIAL_UPDATES.md`            | v1.72 differential downloads: external gzip JSON v2 `.blockmap` per EXE, installed client base = NSIS-cached `%LOCALAPPDATA%/ganomabi-asset-studio-updater/installer.exe`, portable base = running EXE; HTTP Range for missing blocks; full-download fallback; progress estimate.                                                                                                                                                                                                                                                                                 |
| `DISCORD_ACTIVITY.md`                | Discord RPC over local IPC: one-time app ID setup, workspace/start-time publishing, optional project label, privacy rules (no paths/contents), status behavior, `discordApplicationId` in package.json.                                                                                                                                                                                                                                                                                                                                                           |
| `EMBEDDED_IDE.md`                    | Code - OSS server-web workbench inside a WebContentsView; pinned VSCodium reh-web via `scripts/ide-runtime.json`; `prepare:ide`, `DITASHA_IDE_ARCHIVE`; CI byte-for-byte packaged check; `ide-runtime/node_modules` explicit resource mapping; "Choose engine" accepts another MIT server-web runtime, not `Code.exe`.                                                                                                                                                                                                                                            |
| `FILE_MANAGER.md`                    | File Manager & asset sorting: browse/search/filter/preview (PNG/JPG/WebP/GIF/BMP, 3D preview with one companion YTD), "Sorting aset" plan respects active filters, `DITASHA-Sorted-*` output, classification rules (images by extension, clothing/hair by gender/collection/slot/index, texture variants stay with drawable).                                                                                                                                                                                                                                     |
| `GTA_TOOLCHAIN.md`                   | Separate ModDropV 2.0.1 (`mdvctl.exe`) and AddonWeaponsBuilder 2.0.0 (`awbctl.exe`) integrations; ZIP install or official download; TRIUM removed; per-page state.                                                                                                                                                                                                                                                                                                                                                                                                |
| `HALFPED_UV.md`                      | UV repeat/negative tiles, UV guide + 3D stamp translate whole triangles (bounded to 64 tiles), missing diffuse sampler caveat; v1.46 brow/lash cutout alpha priority and regression coverage.                                                                                                                                                                                                                                                                                                                                                                     |
| `ICONS.md`                           | Flaticon Uicons 3.3.1 licence/attribution, WOFF subset embedded in `ui/icons.css`, source names in `src/ui-icons.js`.                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `INSTALLER_AND_WORKSPACE.md`         | v1.69 Windows Setup (`DITASHA-Setup.exe`): current-user install, user-data preserved, installed clients only select Setup / portable only portable, update verification, differential updates summary; workspace improvements (stable 3-column Texture & Model, panel minimize/restore, Settings → Pulihkan panel).                                                                                                                                                                                                                                               |
| `LOGO_PROP.md`                       | Logo→Prop 3D: PNG/JPG/WebP input, silhouette extrusion vs board, background modes (keep alpha / edge flood-fill / remove colour everywhere), tolerance/alpha threshold, limits.                                                                                                                                                                                                                                                                                                                                                                                   |
| `MANUAL_STUDIO.md`                   | Manual Canvas & Scene Studio adapted from ArtCraft design references (no code bundled): blend modes, masks, locks, alignment/snapping, JSON project save/open; scene studio.                                                                                                                                                                                                                                                                                                                                                                                      |
| `NATIVE_BUILD.md`                    | Native game build 1.20.0: Auto Rig ped auto-setup (Blender 5.2.2 LTS, Sollumz 2.9.0, Muto Ped Rig 0.3.2, SHA-256, ~3 GB disk / ~410 MB download), managed profile, Debadge native, Strobo (siren) transfer from donor, storage/cancel/tests, preview/texture limits, ped reference/quality/pose review.                                                                                                                                                                                                                                                           |
| `OFFLINE_FREEMODE_MORPH.md`          | Option B offline morph engine in Character Maker: 20 `feature:N` channels + 2 parent channels, linear delta blending, strict same-topology validation, JSON morph packs, approximate fallback labeling, pack format.                                                                                                                                                                                                                                                                                                                                              |
| `OFFLINE_STUDIO.md`                  | v1.14.0 Offline Studio: Livery studio (6 slots, patterns/PNG, UV-slot rectangles in %, apply to 2D/3D layer, slot PNG ZIP + `slot-mapping.json`, project JSON limits 4 MP/16 MB PNG, 40 MB project, 512/1024/2048 slot PNG), Vehicle workshop, GPU responsiveness, not-included list.                                                                                                                                                                                                                                                                             |
| `PED_WORKFLOW.md`                    | Ped workflow in Indonesian: source model GLB/FBX/OBJ, pre-rig inspection (needs Blender), setup status, limits.                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `PHOTO_BOOTH.md` (37 KB)             | Exhaustive Photo Booth manual/history: peds/outfits/accessories/textures, poses, rigid bone attachments, PNG capture, native skinning, GLB/YCD emotes, multi-ped library/outfits/categories, height & skeleton recovery, native YCD, placement/fullscreen/studio sets, minimisable emote player, stationary studio, vehicles/rotation/matte/shadows/locations, collapsible groups, props/landscape, prop attachment repair, multi-file vehicle resources, per-model YTD replacement, BC5 & recoverable presets, imported GTA map studios, preset Blob I/O repair. |
| `PHOTO_BOOTH_CINEMATIC.md`           | v1.68 video & camera markers: 1–120 s, 24/30 FPS, 720p/1080p/portrait/square, markers with Linear/Smooth/Cut interpolation (position, look, FOV, roll, lighting), 64-marker cap, WebM export without audio, fisheye equidistant 6-face cubemap (not 360 equirect), camera/light controls, limits.                                                                                                                                                                                                                                                                 |
| `RELEASE_NOTES.md` (74 KB)           | Newest-first user-facing changelog; latest is **v1.79.0 "Aurora Glass redesign"** (dark-first tokens `ui/ditasha.css`, Terang light derivative, Gelap default, motion layer preserved), then v1.78.0 Editorial button system, v1.77.0 Editorial redesign, v1.76.0 layer color adjustments + compressed YTD export + Photo Booth QA back-camera fix, etc. Used verbatim as GitHub Release notes (`--notes-file docs/RELEASE_NOTES.md`).                                                                                                                            |
| `STAMPS_VEHICLES_PEDS.md`            | Image/text stamps (≤8 lines, local fonts, Plane/Cylinder projection, re-edit selected text), Vehicle workshop mesh hide/restore with native masked export, ped files & attachments, v1.41 native rigid parts/garment weights/moving review, v1.42 offline clothing construction + native replacement + real GTA clip preview from CodeWalker XML, animation timeline review, remaining game validation.                                                                                                                                                           |
| `STUDIO_UI.md`                       | v1.19.0 Home studio design (9 cards, search+category, Continue = last workspace, DOM hide/show), motion vocabulary; note: its claim that `scripts/studio-ui-checks.cjs` runs before other smoke checks is outdated.                                                                                                                                                                                                                                                                                                                                               |
| `TASK_AUDIT.md`                      | v1.71 audit table mapping prior requests → implementation files → verification evidence (`smoke-workspace-polish`, `workspace-complete-ui-checks`, booth tests, etc.), design references reviewed, and explicit "not fully done" limits.                                                                                                                                                                                                                                                                                                                          |
| `VEHICLE_MATERIALS.md`               | v1.35 vehicle material preview roles: DiffuseSampler/livery, BumpSampler (RG→normal, green invert), bumpiness, SpecSampler RGB + specMapIntMask, specularIntensityMult, alpha/falloff→shininess; defaults (1, 0.2, 80, (1,0,0)); explicitly outside scope: paint colours, cubemaps, shader variants, dirt/damage, GLB baking.                                                                                                                                                                                                                                     |
| `VEHICLE_PREVIEW.md`                 | Vehicle preview & PNG stickers (Indonesian): YFT main selection (deprioritising `_hi`, `csign`, `livery`), Extra list, mesh/extra visibility, material & UV1/UV2 selection, physics child drawables, extra YFTs, no bone auto-attach, encrypted/Enhanced unsupported; YTD `1c` = A8 format note; L8/A8L8/XRGB support.                                                                                                                                                                                                                                            |
| `VEHICLE_TEXTURE_AUDIT.md`           | 2026-10-18 audit of six real YFT/YTD pairs (441 textures, decoded MB, missing refs table) + v1.34 follow-up material audit; output of `scripts/audit-vehicle-textures.mjs`.                                                                                                                                                                                                                                                                                                                                                                                       |
| `VISUAL_DEBADGE.md`                  | v1.24 visual debadge: direct RSC7 YFT edit (no Blender), load base + optional `_hi` + YTDs, click connected component/badge, preview/undo/redo, collapse selected triangles to zero area (triangle counts unchanged, all other bytes retained), limits (badges modeled into body can't be separated).                                                                                                                                                                                                                                                             |
| `YMT_CREATOR.md`                     | YMT & FiveM Tools: clothing collection metadata from file/folder/pack, normalization, gender precedence, index/letter reassignment, metadata ZIP / resource ZIP + XML (128 MB cap), manual `.ymt.xml`→binary conversion reminder, 12 components / 11 prop anchors / races / alternatives / YLD, limits (128 drawables/slot, 255 props), undo/persistence.                                                                                                                                                                                                         |
| `FLATICON-LICENSE.txt`               | Full Flaticon Uicons licence text (non-Markdown).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |

Also relevant: root `README.md` (Indonesian feature overview; "Build dan rilis" says Node LTS on Windows, bump `package.json`+`package-lock.json`, update `docs/RELEASE_NOTES.md`, push to `main`, Actions builds EXE+checksum and publishes `vX.Y.Z`; Electron 44.5.1 / electron-builder 26.15.3) and `integrations/fivem-character-preview/README.md`, `integrations/opencut/` (adapter + vite config; `source/` and `dist/` generated/gitignored).

---

### 9.6 Gotchas and limits

1. **`studio-ui-checks.cjs` is dead code.** No script or workflow references it; the IDs it queries (`studioHome`, `studioToolSearch`, `studioNoResults`, `studioContinue`, `studioMotionToggle`) are absent from `ui/index.html` (Home is now `.home-workspace` checked by `home-ui-checks.cjs`). `docs/STUDIO_UI.md` still describes it as running.
2. **`qa-browser.cjs` is a manual/optional tool.** It `require`s `playwright-core` and `@sparticuz/chromium`, neither of which is in `package.json`; it isn't called by any workflow. Its `explorer-preview-ui-checks` copy is the same module `smoke-tools.cjs` uses.
3. **Built UI is required before smokes.** `ui/app.js`, `ui/resource-worker.js`, `ui/code-editor.js`, `ui/code-worker.js` are gitignored and produced only by `npm run build:ui` (auto-run only by `npm start` via `prestart`). Smoke scripts load `ui/index.html` directly, so after editing `src/` you must rebuild or you test stale bundles. `smoke-*` also assume CWD = repo root (`path.resolve('ui/index.html')`, `release/qa` relative paths).
4. **`npm test` does not run any Electron smoke or Blender script, but it does need `python`/`python3`** because `tests/native-build.test.cjs` executes `tests/native-meta-checks.py`, `tests/ped-review-checks.py`, `tests/garment-weights-checks.py` with `execFileSync` (hard failure if python is missing). `tests/ped-source-blender.py` is not invoked by anything.
5. **Craft engines are not bundled — `prepare:craft` first.** `smoke-craft.cjs` asserts all 10 records installed; without `craft-runtime/` it fails. `prepare:craft` needs network, `tar`, and for OpenCut npm (runs `npm ci` + `npm run build` in `integrations/opencut`, writes gitignored `source/`). `smoke-craft` also requires `crossOriginIsolated` (COOP/COEP via the custom `ditasha-craft` protocol) and blocks external fetches.
6. **IDE engine not bundled — `prepare:ide` + `DITASHA_IDE_RUNTIME`.** `smoke-embedded-ide.cjs` intentionally fails when `DITASHA_IDE_RUNTIME` is unset ("missing engines must not count as a pass"); CI points it first at `ide-runtime` then at `release/win-unpacked/resources/ide-runtime`. Offline builds can pass `DITASHA_IDE_ARCHIVE`; checksum is still enforced. `electron-builder` needs the explicit `ide-runtime/node_modules` extraResources entry or the engine is incomplete.
7. **Freemode assets are local-only.** `assets/mp_freemode.zip` is not in the repo (currently absent); `prepare:freemode` then only prints a GitHub `::warning::` and exits 0, producing an EXE without built-in freemode models. It also fails on non-Windows unless `assets/freemode-reference/mp_freemode` is pre-extracted, and depends on `powershell.exe`.
8. **`update-blockmaps.cjs` / `smoke-differential-update.cjs` reach into `app-builder-lib`** (`app-builder-lib/out/targets/blockmap/blockmap`), a transitive dependency of `electron-builder` not listed in `package.json`; the docs justify this as "the builder pinned in package-lock". Blockmaps are generated post-build in `build:win` only; `release.yml` requires `.blockmap` files for publishing.
9. **Release/deployment-coupled smokes**: `smoke-setup.cjs` needs a built `release/DITASHA-Setup.exe`, runs NSIS twice, touches the real `%APPDATA%\GANOMABI Asset Studio` marker and `%LOCALAPPDATA%\ganomabi-asset-studio-updater\installer.exe`; `smoke-portable-update.cjs` requires a newer stable GitHub Release and `DITASHA_CI_GITHUB_TOKEN` (and runs the copied EXE with real update network); `smoke-differential-electron.cjs` requires `DITASHA_PREVIOUS_SETUP` + `DITASHA_PREVIOUS_VERSION` and `gh`; `release.yml` fails publishing if a tag doesn't equal `package.json#version` and keeps existing non-draft release assets untouched. `ditasha-v2-package.yml` / `restore-reference-update-format.yml` target old feature branches.
10. **Real download/install/Blender tests are slow and network-bound**: `smoke-native-setup.cjs` downloads Blender 5.2.2 LTS + Sollumz 2.9.0 + Muto Ped Rig 0.3.2 (`electron/native-setup.cjs` pins; ~410 MB, ~3 GB disk) and runs Blender headless for up to 25 minutes; `smoke-gta-tools.cjs` downloads AddonWeaponsBuilder and refuses non-Windows; `smoke-native-setup` full mode does **not** run `tests/half-ped-blender.py` (only `--character-only` does), and `--character-only` skips `smoke-native-preview.py`, `ped-review-blender.py`, `garment-skin-blender.py`, `texture-allocation-blender.py`, `logo-native-blender.py`; the logo IPC export at the end always runs regardless of flag. `prepare-texture-roundtrip.mjs` must precede `texture-allocation-blender.py` (it does inside `smoke-native-setup`).
11. **Test modules double as fixtures**: importing `tests/format.test.mjs`, `tests/viewer-format.test.mjs`, `tests/vehicle-preview.test.mjs`, or `tests/debadge.test.mjs` from a script executes their top-level assertions (and `format.test.mjs` has no `test()` wrappers, so it runs at import inside `npm test` too, printing PASS lines). Many `*.test.cjs` files are regex checks over source text (see §9.2.1) — they pin DOM ids, CSS snippets and exact code patterns, so refactors break them without behavior changes.
12. **`ui/index.html` ids and DOM structure are effectively a contract**: UI check modules and `ui-updates.test.cjs` reference exact ids/classes (`#homeWorkspace`→`.home-workspace`, `#openHome`, `#toolFileInput`, `#acQueue`, `#pbAssets`, `.workspace-panel-toggle`, …); `smoke-tools.cjs` reloads `ui/index.html` between scenario groups to reset state, and stubs `window.ditashaDesktop` inside each check (no preload in most smokes; `smoke-file-manager`/`smoke-compressor` do use `electron/preload.cjs`).
13. **Screenshot/result artifacts are a CI contract**: workflows upload `release/qa/*.png`/`*-result.json`, and `studio-preview.yml` explicitly asserts `release/qa/file-manager-result.json`, `release/qa/compressor-result.json`, `release/qa/creative-engines-result.json` exist after the corresponding scripts (the scripts write them only on the success path) — if a script exits early with code 0 (e.g., missing engine path), the workflow fails on the missing file. `smoke-tools` writes screenshots only when the page logs `DITASHA_SNAPSHOT:<name>`.
14. **Update architecture constraints**: installed and portable clients pick different assets (`DITASHA-Setup.exe` vs `DITASHA-Editor.exe`); differential mode requires a matching base hash (NSIS cache or running portable EXE) plus both gzip v2 blockmaps; fallback downloads the whole package; pause/resume and engine-only updates are not implemented; preview CI artifacts are not stable releases and won't be offered by the stable updater (`docs/INSTALLER_AND_WORKSPACE.md`, `docs/DIFFERENTIAL_UPDATES.md`).
15. **Formatting is only advisory in release**: `release.yml` runs `npm run format:check` with `continue-on-error: true`; the dedicated `restore-reference-update-format.yml` auto-commits `npm run format` to `main` when its own workflow file changes. `.prettierignore` excludes generated/binary dirs (`ui/app.js`, `ui/assets/`, `assets/`, `integrations/opencut/source/`, `ide-runtime/`, `craft-runtime/`, `release/`).
16. **Documented feature limits** worth repeating to users: YTD editing/export only (no mesh/YFT/YDD/YDR export beyond debadge/masked resources); encrypted YFT/YTD/RPF and GTA V Enhanced unsupported; `1c` YTD = D3D9 `A8`; vehicle preview is an approximation (no paint colours, cubemaps, dirt/damage, livery blending); fisheye is a 6-face cubemap equidistant projection, not 360°; Photo Booth poses are procedural, not game emotes; no cloth simulation; freemode appearance JSON doesn't reproduce parent head blending/game sliders; morph packs require exact topology; Livery slot rectangles are user-defined (no automatic UV detection); Project files are in-memory unless saved as JSON; text limit 2 MB UTF-8; user assets are not in the repo.

---

## 10. Electron main process, native pipeline and update system

### 10.1 Electron architecture

#### Process layout

| Layer     | File                                                                                                 | Role                                                                                                                                                                                                                          |
| --------- | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Main      | `electron/main.cjs`                                                                                  | Single-instance bootstrap, splash + main `BrowserWindow`, IPC trust closure, registers all feature backends, clothing/character/outfit IPC, update IPC, close/quit flow.                                                      |
| Preload   | `electron/preload.cjs`                                                                               | `contextBridge.exposeInMainWorld` — exposes 12 namespaces with 76 methods mapping 1:1 to `ipcRenderer.invoke` channels (`ditashaCharacters` and `ditashaClothing` are frozen); no Node/Electron objects leak to the renderer. |
| Renderer  | `ui/index.html` (+ built UI bundle)                                                                  | Sandboxed page; `window.ditashaWorkspace` (provided by UI) is the only renderer-side API the main process calls (`executeJavaScript` for unsaved-changes prompts).                                                            |
| Aux views | `WebContentsView` (craft engines, embedded IDE)                                                      | Separate sandboxed web contents hosted inside the main window's `contentView`.                                                                                                                                                |
| Helpers   | Python under Blender (`native_bridge.py` etc.), PowerShell update helpers, `tar.exe`, `taskkill.exe` | Launched by main process with `shell: false`.                                                                                                                                                                                 |

#### `main.cjs` bootstrap sequence

1. **Privileged scheme** registered before `app.whenReady()`: `ditasha-craft` with `{standard, secure, supportFetchAPI, corsEnabled, stream}`.
2. **Single instance lock**: `app.requestSingleInstanceLock()`; failure → `app.quit()`. `second-instance` restores/focuses `win`.
3. **CI smoke bypasses**: `DITASHA_SETUP_SMOKE_ROOT` → `setup-probe.cjs`; `DITASHA_UPDATE_SMOKE_ROOT` → `update-probe.cjs`; both return early.
4. **Legacy data path**: `app.setPath('userData', appData/GANOMABI Asset Studio)` to preserve updater prefs. `app.setAppUserModelId('com.ganomabi.assetstudio')`.
5. **Splash** `BrowserWindow` (520×380, frameless, non-resizable, sandboxed) loads `ui/splash.html`; shows on `ready-to-show`.
6. **Main window** `win` (1500×950, min 800×600, title `DITASHA Editor`, `show:false`, `autoHideMenuBar`), `webPreferences: {nodeIntegration:false, contextIsolation:true, sandbox:true, webSecurity:true, preload: electron/preload.cjs}`. `Menu.setApplicationMenu(null)`.
7. **Navigation hardening**: `setWindowOpenHandler(() => ({action:'deny'}))`; `will-navigate` always `preventDefault()`. `will-prevent-unload` only calls `preventDefault()` when `allowQuit` is true.
8. **Close interception** (`win.on('close')`): unless `allowQuit`, prevents close, runs `window.ditashaWorkspace ? (unsavedItems().length ? confirmDiscard('close') : 'discard') : 'discard'`. On `'discard'`, asks `embeddedIDE.requestClose()` then `craftEngines.requestClose()`; both must return true; only then `allowQuit = true; win.close()`. Errors show a message box.
9. **Session permissions**: `setPermissionRequestHandler` always calls back `false` in main window. `will-download` opens a save dialog; cancel aborts.
10. **Reveal**: `reveal()` maximizes + shows `win`, closes splash; triggered by `did-fail-load` (code ≠ -3), by `ditasha:ready` (350 ms delay), and by `did-finish-load` fallback (350 ms).
11. **`ditasha:ready`** (`ipcMain.on`): trust-checked with `isTrustedUpdateEvent`; once, calls `completeUpdateStartup({target: PORTABLE_EXECUTABLE_FILE, version: app.getVersion()})`.
12. `did-fail-load` (non `-3`) shows "Editor gagal dimuat." dialog with detail.
13. **Updater constructed** with `{version, installed: app.isPackaged && !PORTABLE_EXECUTABLE_FILE, baseFile: PORTABLE_EXECUTABLE_FILE || LOCALAPPDATA/ganomabi-asset-studio-updater/installer.exe (or null), directory: userData/updates, fetcher: net.fetch, onState: send 'gano:update-state'}`.
14. **Trust closure**:
    ```js
    const trusted = (event) => {
      if (!isTrustedUpdateEvent(event, win, path.join(__dirname, '..', 'ui', 'index.html')))
        throw Error('Untrusted update request');
    };
    ```
15. Each backend's `register*` is called (`file-manager`, `gta-install`, `asset-compressor`, `craft-engines`, `await discord-presence`, `native-build`, `gta-tools`, `embedded-ide`).
16. **Clothing/characters** registered inline with own trust check `trustedClothingEvent = event => event.sender === win?.webContents && !event.sender.isDestroyed()` (weaker than `trusted`, no frame URL check). `ClothingLibrary(userData/clothing-library-v2)`, `CharacterPresets(userData/clothing-library-v2)`. `registerBuiltInFreemode()` memoizes a single `ensureBundledFreemode(clothingLibrary, app.isPackaged ? process.resourcesPath : assets/)` promise; failures resolve `{available:false, reason}`; awaited by `characters-list` and `clothing-list` only.
17. **Update install** handlers (`installUpdate`).
18. `win.webContents.once('did-finish-load')`: `setTimeout(reveal, 350)` and `setTimeout(() => updater.check(), 2500)`. `win.loadFile(ui/index.html)`. `window-all-closed` → `app.quit()`.

#### Security model

- **Renderer isolation**: every window/view has `nodeIntegration:false`, `contextIsolation:true`, `sandbox:true`, `webSecurity:true`. Preload exposes plain functions only.
- **IPC trust (`electron/ipc-trust.cjs`)**: `isTrustedUpdateEvent(event, window, expectedFile, platform)` requires:
  1. `event.sender === window.webContents` and window not destroyed;
  2. `event.senderFrame` is the main frame, or at least has identical integer `processId` and `routingId` as the main frame (handles Electron proxy frames);
  3. `fileLocation(frame.url, platform)` exactly equals the normalized `expectedFile` (`ui/index.html`). `fileLocation` accepts only `file:` URLs, hostname `''` or `localhost`, no query string; on win32 strips leading `/` before drive letter, converts `/`→`\`, `path.win32.normalize(...).toLowerCase()`; posix `path.posix.normalize`. Blocks `file://host/...`, query-string tricks, and any page other than the packaged UI.
- **Every** registered handler except `ditasha:ready` is wrapped with `trusted(event)`; `ditasha:ready` checks `isTrustedUpdateEvent` inline. Clothing/character/outfit handlers use `trustedClothingEvent` (sender identity only).
- **Path containment everywhere**: `file-manager` (`within` + `realpath` + `lstat` no symlink + `O_NOFOLLOW`), `gta-install` (`inside`), `asset-compressor` (`safeRelative`, symlink checks, `wx` flag), `craft-paths`/`craft-engines` (realpath prefix check), `clothing-library` (`ensureInside`), `native-build` (input-picked paths stored in a main-side `Map` keyed by UUID; renderer never passes paths), `gta-tools` (folders must be chosen via main-process dialog and stored in a `Set`).
- **External opens** only from main (`shell.openExternal` to fixed URLs: flaticon, saweria, blender.org, GitHub Sollumz/muto, discord developers, files.community; `shell.openPath` for outputs).
- **Craft engines**: dedicated `persist:ditasha-craft-<id>` session; `webRequest.onBeforeRequest` cancels anything not `ditasha-craft:|blob:|data:`; permissions limited to `clipboard-read`, `clipboard-sanitized-write`, `fullscreen`; navigation restricted to `ditasha-craft://<id>/`; COOP/COEP/CORP headers injected.
- **Embedded IDE**: local-only Code-OSS server on `127.0.0.1` ephemeral port with random 32-byte hex connection token in `userData/embedded-ide/connection-token` (`?tkn=`), `--telemetry-level=off`, origin-locked navigation, permissions denied, `ELECTRON_RUN_AS_NODE`/`NODE_OPTIONS` stripped from env, token redacted from logs/diagnostics.
- **Downloads**: save dialog in main window session and craft sessions.
- **Update trust**: HTTPS only, no credentials/port, host allow-list, asset URLs only from `github.com/<repo>/releases/download/…` for two allowed repos; SHA-256 verified before any install; MZ header check.

#### Complete IPC channel map

All channels are `ipcMain.handle` unless noted. Every handler first calls `trusted(event)` unless noted.

**Core / desktop (`main.cjs`, `preload.cjs` → `ditashaDesktop`)**

| Channel                                                    | Handler        | What it does                                                                                                                                                                                                                                                                                         |
| ---------------------------------------------------------- | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ditasha:ready` (`ipcMain.on`, one-way `ipcRenderer.send`) | `main.cjs:142` | Trust-checked inline; after 350 ms reveals window and calls `completeUpdateStartup`.                                                                                                                                                                                                                 |
| `ditasha:open-icon-credits`                                | `main.cjs:344` | `shell.openExternal('https://www.flaticon.com/uicons')`.                                                                                                                                                                                                                                             |
| `ditasha:open-donation`                                    | `main.cjs:349` | `shell.openExternal('https://saweria.co/itsaminarii')`.                                                                                                                                                                                                                                              |
| `ditasha:save-export`                                      | `main.cjs:354` | Validates `{name, data}`: `basename(name)===name`, ≤240 chars, no control/`<>:"\|?*`, no trailing dot/space, not reserved device name, `data instanceof Uint8Array`, size ≤ 512 MB if `.zip` else ≤ 128 MB. Save dialog defaulting to `downloads/<name>`; `fs.writeFile`. Returns `{saved:boolean}`. |

**Update (`main.cjs`, `updater.cjs`, `installer.cjs`, `update-startup.cjs`)**

| Channel                       | Handler            | What it does                                                                                                                                                                        |
| ----------------------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `gano:update-state`           | `main.cjs:386`     | Returns updater state; reads `userData/updates/install.json` (strips BOM) and attaches `installError` if `status==='error'`.                                                        |
| `gano:update-check`           | `main.cjs:399`     | `updater.check()` (GitHub latest release; auto-downloads if pref enabled).                                                                                                          |
| `gano:update-download`        | `main.cjs:403`     | `updater.download()`.                                                                                                                                                               |
| `gano:update-auto`            | `main.cjs:407`     | `updater.setAutoDownload(bool)` → writes `updates/preferences.json` mode 0600.                                                                                                      |
| `gano:update-install`         | `main.cjs:441`     | `installUpdate(event)` — requires staged `update.exe`; confirm discard in renderer; `craftEngines.requestClose()`; `startReplacement`; `allowQuit=true`; `app.quit()` after 150 ms. |
| `gano:update-now`             | `main.cjs:442`     | `installUpdate(event, true)` — downloads first, requires `status==='ready'`, then installs.                                                                                         |
| _(event)_ `gano:update-state` | sent via `onState` | Push state updates to renderer.                                                                                                                                                     |

**Clothes / characters / outfits (`main.cjs`)**

| Channel                          | Handler        | What it does                                                                                                                                                                                                |
| -------------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ditasha:characters-list`        | `main.cjs:248` | `await registerBuiltInFreemode()`, return `characterPresets.list()`.                                                                                                                                        |
| `ditasha:characters-save`        | `main.cjs:253` | Validates gender `male                                                                                                                                                                                      | female`; if `baseModel`: pack exists and has matching `.ydd`with same gender; if`outfitId`: outfit exists and same gender; `characterPresets.save`. |
| `ditasha:characters-remove`      | `main.cjs:268` | `characterPresets.remove(id)`.                                                                                                                                                                              |
| `ditasha:outfits-list`           | `main.cjs:272` | `clothingLibrary.listOutfits()`.                                                                                                                                                                            |
| `ditasha:outfits-save`           | `main.cjs:276` | `clothingLibrary.saveOutfit(outfit)` (validates slots/variants).                                                                                                                                            |
| `ditasha:outfits-remove`         | `main.cjs:280` | Refuses if any character references `outfitId` (`Outfit digunakan karakter tersimpan: <name>…`).                                                                                                            |
| `ditasha:clothing-list`          | `main.cjs:287` | `await registerBuiltInFreemode()`, `clothingLibrary.list()`.                                                                                                                                                |
| `ditasha:clothing-import`        | `main.cjs:292` | Open dialog (multi-select: ydd/ytd/ymt/yld/meta/png/jpg/jpeg/webp) → `importFiles({pack, files})`.                                                                                                          |
| `ditasha:freemode-import-folder` | `main.cjs:302` | Open folder → `importDirectory({pack:'DITASHA Freemode Library', directory})`; requires ≥1 `head` `.ydd` with male/female gender else removes the imported pack and throws. Returns `{id, count, genders}`. |
| `ditasha:clothing-import-folder` | `main.cjs:320` | Open folder → `importDirectory({pack, directory})`.                                                                                                                                                         |
| `ditasha:clothing-preview-read`  | `main.cjs:329` | `clothingLibrary.readAsset(packId, relativePath)` → `{name, bytes}`.                                                                                                                                        |
| `ditasha:clothing-rename`        | `main.cjs:333` | `clothingLibrary.rename(id, label)` (≤96 chars).                                                                                                                                                            |
| `ditasha:clothing-remove`        | `main.cjs:337` | Refuses if a character's `baseModel.packId === id`.                                                                                                                                                         |

**File Manager (`file-manager.cjs`)** — `ditasha:files-<name>` for `state, choose, list, read, plan, sort, cancel, reveal, filesApp, networkSettings`

| Channel                            | What it does                                                                                                                                                                                                                                                                                            |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ditasha:files-state`              | `{...state, root:{name,path,count,bytes,skipped}                                                                                                                                                                                                                                                        | null}`; state = `{busy, message, processed}`.                                                                                                                                                                  |
| `ditasha:files-choose`             | `choose(refresh=false)`: `refresh` can be `true` (rescan current root), or `{networkPath}` (win32 UNC `\\server\share` only), else folder dialog. Scans tree (≤100,000 entries), skips symlinks, records `{id, relative, name, size, modified, ino}`, classifies via `classifyAssets`. Returns state.   |
| `ditasha:files-list`               | `list(query)`: filters folder/category/search(≤250, forces recursive)/gender/slot/modelOnly; sort name/size/modified/type asc                                                                                                                                                                           | desc; pairs YTDs into `textures` arrays (hidden from visible rows); pagination (100 or 250 if `previewPageSize===250`); returns `{files, folders, total, totalItems, bytes, counts, navigationFolders(≤200)}`. |
| `ditasha:files-read`               | `read(id)`: allowed ext png/jpg/jpeg/webp/gif/bmp/ytd/dds/ydd/ydr/yft/rpf/zip/oiv; size caps YTD 384 MB, ydd/ydr/yft 128 MB, others 64 MB; returns `{name, data:Uint8Array, companion:{id,name}                                                                                                         | null}` (paired YTD id).                                                                                                                                                                                        |
| `ditasha:files-plan`               | `plan(query)`: computes copy plan for query (+ optional `ids` array, all must match); returns `{id, count, bytes, counts, entries[:100]}`; stores single active plan.                                                                                                                                   |
| `ditasha:files-sort`               | `sort(planId)`: output dialog (must be **outside** source root); creates `DITASHA-Sorted-*`; copies each file into `<Category>/<group>/<original relative path>` with `wx`, verifies size+mtime unchanged after copy; writes `ditasha-sort-report.json`; returns `{output, copied, failed, cancelled}`. |
| `ditasha:files-cancel`             | Aborts active AbortController.                                                                                                                                                                                                                                                                          |
| `ditasha:files-reveal`             | `id==='output'` opens last output dir; else `shell.showItemInFolder`.                                                                                                                                                                                                                                   |
| `ditasha:files-filesApp`           | `{action:'status'\|'download'\|'open', folder}` → Files app integration.                                                                                                                                                                                                                                |
| `ditasha:files-networkSettings`    | Read/write `userData/file-manager-network.json` `{networkPath}`; validates win32 UNC with no `..`, ≤1024.                                                                                                                                                                                               |
| _(event)_ `ditasha:files-progress` | Pushed `{busy, message, processed, ...}` on every `emit`.                                                                                                                                                                                                                                               |

**GTA install (`gta-install.cjs`)** — `ditasha:gta-install-<method>`

| Channel   | What it does                                                                                                                                                   |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `-state`  | Lazy-init from `userData/gta-install.json`. Returns `{root, edition, scanned, archives, maps, message}`.                                                       |
| `-choose` | Folder dialog; validates `GTA5.exe`→Legacy / `GTA5_Enhanced.exe`→Enhanced and `common.rpf` or `update/update.rpf`; atomic write.                               |
| `-scan`   | Walks root depth ≤16, ≤150,000 entries, skips symlinks/.git/node_modules, collects `.rpf` + ymap/ytyp/ydr/ydd/ytd, cap 30,000 assets; returns state + `files`. |
| `-read`   | `(id,start,length)` length ≤1 MiB; verifies realpath containment/no symlink/O_NOFOLLOW; stat matches snapshot; returns `Uint8Array`.                           |
| `-reveal` | `shell.openPath(root)` after re-validation.                                                                                                                    |

**Asset compressor (`asset-compressor.cjs`)** — `ditasha:compressor-<name>`

| Channel   | What it does                                                                                                                                                                                                                                                                                                                                                                                     |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `-begin`  | `entries:[{path,source}]` (preload fills `source` from `webUtils.getPathForFile`). ≤50,000 files, unique case-insensitive paths, each source absolute realpath file; total ≤25 GB. Output parent dialog → new `DITASHA-compressed-*` dir with `.ditasha-compressor/report.json` status `processing`. Returns `{id, folder, files, inputBytes}` (or `{cancelled:true}`).                          |
| `-write`  | `{id,index,bytes?,reason?,metrics?}`: optional optimized `.ytd` bytes must be ≤256 MiB and start `RSC7`; must either be smaller than input or pass `allocationReduction` (RSC7 v13 page-size check + raw-deflate inflated size == sys+after ≤768 MiB). If no bytes, copies original (`preserved`). Re-verifies source before/after; writes with `wx`; records status optimized/preserved/failed. |
| `-finish` | `{id,cancelled}`: writes final report atomically. Returns report summary + folder.                                                                                                                                                                                                                                                                                                               |
| `-reveal` | Opens job folder.                                                                                                                                                                                                                                                                                                                                                                                |

**Craft engines (`craft-engines.cjs`)**

| Channel                | What it does                                                                                                                                       |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ditasha:craft-state`  | Per spec in `config/craft-engines.json`: `{id, version, installed (DITASHA-ENGINE.json sha256+build match & index.html present), running, error}`. |
| `ditasha:craft-start`  | Creates (or reuses) `WebContentsView` on `persist:ditasha-craft-<id>` session, loads `ditasha-craft://<id>/index.html`; sets active.               |
| `ditasha:craft-layout` | `{x,y,width,height,id}` or null; clamps bounds to window content size; shows only active view.                                                     |
| `ditasha:craft-close`  | Confirm dialog "Have you saved your work?"; disposes view.                                                                                         |

**Embedded IDE (`embedded-ide.cjs`)** — `ditasha:embedded-ide-<action>`: `state`, `choose`, `start`, `layout`.

**Native build (`native-build.cjs`)** — `ditasha:native-*`

| Channel                      | What it does                                                                                                                                                                                                                    |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ditasha:native-state`       | `{...state, running, engine: basename(engine)                                                                                                                                                                                   | null}`. |
| `ditasha:native-pick`        | `kind:'engine'                                                                                                                                                                                                                  | 'ped'   | 'hair' | 'reference' | 'clip' | 'vehicle' | 'donor' | 'carcols' | 'variations' | 'vehicles' | 'output'`. Stores input under UUID in main-side Map. `engine`must be`blender(.exe)`and is persisted to`userData/native-engine.json`. `clip`must be`.ycd.xml` ≤8 MB. Size caps: ped 256 MB, engine 1024 MB, others 128 MB. |
| `ditasha:native-setup`       | Windows x64 only; streams Blender 5.2.2 + Sollumz 2.9.0 + Muto 0.3.2 into `userData/native-tools`, extracts, runs Blender with `native_setup.py`; persists `{engine, managedRoot}`. Returns immediately (async `running:true`). |
| `ditasha:native-start`       | Validates job (`validateJob`), resolves inputs by UUID and re-checks size/mtime, creates temp build dir, copies all Python files, spawns Blender, returns running state; completion handled in `close` event.                   |
| `ditasha:native-cancel`      | Aborts setup or `taskkill /PID /T /F` on Windows (`SIGTERM` elsewhere).                                                                                                                                                         |
| `ditasha:native-preview`     | `(id, pose='rest')`: pose in `{rest,arms,legs,head}`; reads `preview[-<pose>].json` ≤48 MB.                                                                                                                                     |
| `ditasha:native-save`        | Requires staged ped/garment result + preview; folder dialog; copies staged output into new `ditasha-ped-*` / `ditasha-clothing-*` dir; sets `state.output`; removes temp root.                                                  |
| `ditasha:native-discard`     | Deletes staged temp root.                                                                                                                                                                                                       |
| `ditasha:native-save-review` | Copies staged `ditasha-result.blend` (≤1 GB) to user-chosen `.blend`.                                                                                                                                                           |
| `ditasha:native-reveal`      | `shell.openPath(state.output)`.                                                                                                                                                                                                 |
| `ditasha:native-doc`         | Opens fixed URLs for `blender`, `sollumz`, `muto`.                                                                                                                                                                              |

**GTA tools (`gta-tools.cjs`)** — `ditasha:gta-tools-<name>`

| Channel                                | What it does                                                                                                                                                                                                                                                                              |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `-state`                               | Per tool: `{id,name,version,installed,cli,download}`; plus `{supported: win32, busy, message, log, result, tool, sessions}`.                                                                                                                                                              |
| `-install`                             | `(id, download=false)`: download from pinned URL or open `.zip` picker; verifies archive size+SHA-256, `tar.exe -xf`, verifies per-file SHA-256, runs `cli --help` (30 s), promotes to `<root>/<id>/current`.                                                                             |
| `-choose`                              | `kind:'source'                                                                                                                                                                                                                                                                            | 'output'`; realpath stored in `chosen`Set; renderer must pass back a chosen path for`run`. |
| `-run`                                 | `{id,action,values,source,output}`: source/output must be in `chosen`; builds CLI args via `command()`; creates `DITASHA-<id>-<action>-<8hex>` output for builds (must be outside source); runs CLI (15 min timeout); writes `ditasha-tool-report.json`; stores result in `sessions[id]`. |
| `-cancel`                              | Aborts active controller.                                                                                                                                                                                                                                                                 |
| `-gui`                                 | `shell.openPath` tool's GUI exe after re-verifying hashes.                                                                                                                                                                                                                                |
| `-output`                              | Opens `sessions[id].result.output`.                                                                                                                                                                                                                                                       |
| _(event)_ `ditasha:gta-tools-progress` | `{busy,message,log,result,tool}`; log tail 256 KB.                                                                                                                                                                                                                                        |

**Discord (`discord-presence.cjs`)** — `ditasha:discord-*`: `state`, `configure(value)`, `workspace(value)`, `project(value)`, `docs`.

**Total: 72 `ipcMain.handle` channels + 1 `ipcMain.on` (`ditasha:ready`) + 3 push events** (`ditasha:files-progress`, `ditasha:gta-tools-progress`, `gano:update-state`).

#### Preload API surface (`electron/preload.cjs`)

`contextBridge.exposeInMainWorld` namespaces:

- `ditashaGtaInstall` — state, choose, scan, read, reveal
- `ditashaCraft` — state, start, layout, close
- `ditashaFiles` — state, filesApp, choose, networkSettings, list, read, plan, sort, cancel, reveal, subscribe
- `ditashaIDE` — state, choose, start, layout
- `ganoUpdates` — getState, check, download, install, updateNow, setAutoDownload, subscribe
- `ditashaDesktop` — ready (`send`), openIconCredits, openDonation, saveExport
- `ditashaNative` — state, setup, save, discard, preview, saveReview, pick, docs, start, cancel, reveal
- `ditashaDiscord` — state, configure, workspace, project, docs
- `ditashaCompressor` — begin (maps `entries` via `webUtils.getPathForFile`), write, finish, reveal
- `ditashaGtaTools` — state, install, choose, run, cancel, gui, output, subscribe
- `ditashaCharacters` (frozen) — list, save, remove
- `ditashaClothing` (frozen) — list, listOutfits, saveOutfit, removeOutfit, import, remove, rename, importFolder, importFreemodeFolder, previewRead

`subscribe(cb)` callbacks receive only the payload (event stripped) and return an unsubscribe function.

### 10.2 Per-file reference

#### `electron/main.cjs` (453 lines)

See §10.1. Key constants: `allowQuit`, `closingPrompt`. `installUpdate(event, downloadFirst=false)` requires `process.platform==='win32'` and target `PORTABLE_EXECUTABLE_FILE || (installed ? process.execPath : null)`; calls `window.ditashaWorkspace.confirmDiscard('update')` (must return `'discard'`); `craftEngines.requestClose()`; optionally `updater.download()` (must end `ready`); `getReadyPath()` must exist; `startReplacement(...)`.

**Caveats**: `executeJavaScript("window.ditashaWorkspace.confirmDiscard(...)")` fails if UI didn't load. `save-export` extension filter derives from `name.split('.').pop()`. `userData` is intentionally `…/GANOMABI Asset Studio`.

#### `electron/ipc-trust.cjs` (39 lines)

Exports `{fileLocation, isTrustedUpdateEvent}`. Details in §10.1. `fileLocation` returns `null` on non-`file:` protocol, non-empty/`localhost` hostname, or any query string. Windows path lowercased after normalize; posix case-sensitive. `decodeURIComponent` may throw on malformed escapes (caught → `null`).

#### `electron/preload.cjs` (123 lines)

See API surface above. `subscribe` passes payload only.

#### `electron/setup-probe.cjs` (29 lines)

CI probe for the packaged/installed app. Env `DITASHA_SETUP_SMOKE_ROOT`. Creates hidden sandboxed `BrowserWindow`, loads `ui/index.html`, checks `window.ditashaWorkspace && document.getElementById("restoreWorkspacePanels")`; writes `<root>/installed-ready.json` `{version, executable, ready}` or `<root>/installed-error.txt`; `exitCode=1` on failure.

#### `electron/setup-updater.cjs` (31 lines)

`setupScript(...)` returns a PowerShell script for **installed** (NSIS) updates: writes `started` handshake, `Report 'installing'`, waits ≤120 s for `parentPid` to exit (250 ms poll), strips `PORTABLE_*` env vars, runs `Start-Process $staged -ArgumentList '/S','--force-run' -Wait`, checks exit code 0, reports `success`, deletes staged file; on error reports `error` and relaunches `$target`. No ready-marker handshake for installer variant.

#### `electron/update-probe.cjs` (128 lines)

CI-only end-to-end update probe (`DITASHA_UPDATE_SMOKE_ROOT`), two phases keyed by `<root>/state.json`:

- **Phase 1**: wraps `net.fetch` with `ciFetcher` (auth only for the latest-release API URL); creates updater with `version:'1.0.0'`, `directory: root/download`; `setAutoDownload(true)`; `check()` must return `ready`; copies `PORTABLE_EXECUTABLE_FILE` → `stage/update.exe`; writes sentinel; writes `state.json`; `startReplacement(...)`; quits.
- **Phase 2**: loads UI, checks `window.ditashaWorkspace && #open && #pedHairInput`, shows window, writes `phase 'restarted'`, writes `result.json` `{version, workspaceReady, runtime, target, oldRuntime, oldPid, pid, staleRuntime, downloaded}`, calls `completeUpdateStartup`, waits 500 ms, quits.
- Failures write `<root>/failure.txt`, `app.exit(1)`. Also exports `ciFetcher`.

#### `electron/update-startup.cjs` (38 lines)

- `cleanupPrevious(target, {attempts=40, delay=250})`: only for `.exe` targets; retries deleting `target + '.previous'`; returns true on success/ENOENT, false after last attempt.
- `completeUpdateStartup({target, version, env, platform})`: no-op unless win32 and target. If `DITASHA_UPDATE_READY_PATH` and `DITASHA_UPDATE_TOKEN` in env: writes marker `{token, pid, target, version}` atomically and returns `{confirmed:true}`. Otherwise calls `cleanupPrevious`.

#### `electron/updater.cjs` (417 lines)

Constants: `REPOSITORY='kaminarifoxu/Ditasha-Editor'`, `RELEASE_REPOSITORIES=[REPOSITORY,'kaminarifoxu/FIVEM-YDD-YTD-EDITOR']`, `API=api.github.com/repos/<repo>/releases/latest`.

- `versionParts(v)`: strict `^v?(\d+)\.(\d+)\.(\d+)$`.
- `isNewer(remote, local)`: lexicographic triple compare.
- `trustedURL(value, asset=false)`: HTTPS, no credentials/port. Asset host must be `github.com` and pathname start `/<repo>/releases/download/` for an allowed repo. Non-asset hosts: `github.com`, `api.github.com`, `release-assets.githubusercontent.com`, `objects.githubusercontent.com`.
- `releaseInfo(release, local, {installed})`: rejects draft/prerelease; requires `isNewer`. Asset names: installed → `DITASHA-Setup.exe`; portable → `DITASHA-Editor.exe` or legacy `GANOMABI-Asset-Studio-<version>-Windows-x64.exe` (uploaded). Size 1024..512 MiB. Checksum required: GitHub asset `digest` `sha256:<64hex>` or sibling `<name>.sha256`. Blockmap accepted only if `browser_download_url === asset.browser_download_url + '.blockmap'`. `notes` truncated to 4000 chars.
- `createPortableUpdater(...)`: state `{status:'idle', installed, version, availableVersion, progress, autoDownload, message}`; prefs `directory/preferences.json` (`autoDownload !== false` default true). `request(url, {timeout})` validates request and response URLs, sets headers, `AbortSignal.timeout`.
  - `check()`: GET API. 404 → `no-release`; 403/429 → "Batas akses GitHub tercapai."; other non-OK → error. Current → `current`. Else `available`; if `autoDownload` → `return download()`.
  - `download()`: staging dir `update-XXXXXX`, `update.part`, `update.exe`. Expected hash from `release.sha256` or sidecar. If `baseFile && release.blockmapURL`: fetches old tag release, builds `baseRelease`, calls `downloadDifferential(...)`; any exception swallowed → full download. Full download streams with 15 min timeout, aborts if > `release.size`, hashes, requires exact size + digest, checks `MZ`, renames to `update.exe`. On error removes staging dir and emits `error`.
  - `setAutoDownload(enabled)` → writes preferences mode 0600.
  - Returns `{check, download, setAutoDownload, getState, getReadyPath}`.
- `replacementScript(...)`: PowerShell for portable/exe swap (see §10.5).
- Exports all internals for tests.

#### `electron/differential-update.cjs` (203 lines)

- Limits: `MAX_MAP = 4 MiB` compressed, 16 MiB JSON, `MAX_FILE = 512 MiB`, ≤100,000 blocks, 1..1 MiB per block.
- `parseBlockMap(bytes, size)`: gzip JSON `version === '2'`, single file, offset 0, arrays `sizes`/`checksums`, checksum regex `^[A-Za-z0-9+/=]{8,128}$`, cumulative sizes == size.
- `planDifferential(oldBlocks, newBlocks)`: matches by `size + ':' + checksum`, reuses first old offset, merges consecutive ops with same flag; returns `{operations, downloadBytes, reusedBytes}`.
- `readMap(request, info)`: streams blockmap with 4 MiB cap.
- `downloadDifferential(...)`: returns `null` if any base/map/checksum missing; base must be regular non-symlink file of old size + SHA-256. Bails to full if `plan.downloadBytes + metadataBytes >= release.size * 0.9` or >**128** non-copy ranges. Copies reused runs (1 MiB buffer); downloads missing runs via HTTP Range (`Accept-Encoding: identity`), expects 206 + exact `Content-Range`. Final size + SHA-256 verification against `expected` (throws → caller falls back). Returns `{downloadedBytes, totalBytes, reusedBytes}`.

#### `electron/installer.cjs` (112 lines)

`startReplacement(...)`: win32 only; mkdir; write-probe via temp dir; writes `install.started`, `install.json`, `restart-ready.json` (random UUID token when `confirmRestart`). Selects `setupScript` or `replacementScript`. Launches `powershell.exe -NoProfile -NonInteractive -EncodedCommand <base64(UTF-16LE)>` via `ProcessStartInfo` (`UseShellExecute=false`, `CreateNoWindow=true`, cwd = `dirname(target)`); script passed via env `DITASHA_UPDATER_COMMAND`, removed from child env inside bootstrap. Strips `PORTABLE_*` vars; stdio → `helper-output.log`; waits ≤15 s for handshake; on failure throws with exit code + log tail and kills child; `child.unref()`; returns `{logPath}`.

#### `electron/file-manager.cjs` (494 lines)

`createFileManager(...)`, `registerFileManager(...)`. Single `session`, `plan`, `controller`; `idle()` throws "Tunggu proses yang sedang berjalan.".

- `source(entry)`: `realpath` within root; rejects symlink; `O_NOFOLLOW`; stat must match snapshot (`size`, `mtimeMs`, `ino`).
- `query(value)`: folder must exist; category own key of `CATEGORIES`; search ≤250 chars; `recursive = value.recursive===true || !!search`; gender regex (`mp_f_freemode|female|cewek`, `mp_m_freemode|male|cowok`); slot regex on lowercase name.
- `choose`: `refresh` `true` or `{networkPath}` UNC; scan DFS, `visited > MAX_ENTRIES(100000)` throws, progress every 100 entries, skipped count.
- `list`: attaches `textures` array to models; sorts with tie-break; `counts`; `total` before pairing; `totalItems = files.length + folders.length`.
- `read`: extension whitelist and size caps; companion YTD resolution.
- `plan`: `ids` ≤100,000, all must exist in query; single plan; entries preview.
- `sort`: output must be outside source root; `mkdtemp(parent, 'DITASHA-Sorted-')`; copy with `wx`; post-copy stat check; per-file failure cleanup; abort → cancelled; report `ditasha-sort-report.json` with `flag:'wx'`.
- `reveal`: `'output'` opens `lastOutput`, else `showItemInFolder`.
- `win.on('closed', () => manager.cancel())`.

#### `electron/files-app.cjs` (40 lines)

`createFilesApp({app, shell, platform})`. Probes protocols `files-stable`, `files-preview`, `files-dev`. `state()` → `{available, protocol|null, supported: win32}`. `download()` opens `https://files.community/download`. `open(folder)` builds `"<protocol>.exe -Directory \"<folder>\""` and opens `protocol:?cmd=<encoded>`; rejects `"`/control chars.

#### `electron/asset-sort.cjs` (100 lines)

`CATEGORIES` (images/Gambar, clothing/Pakaian, hair/Rambut, vehicles/Kendaraan, models/Model lain, textures/Tekstur lain, archives/Arsip, other/Lainnya). `slots` set of 17 ped component names. `segment(v)` sanitizes to `[a-z0-9_-]` ≤100 chars.
`classifyAssets(files)`: builds vehicles set from `.yft`; component match `(?:^|\^)((?:p_)?[a-z]+)_(?:diff_)?(\d{3,4})(?:_|$)`; images by extension; `.ydd .ytd .yld` known slot → `hair`/`clothing` + gender/collection/group; vehicles; `models`; `textures`; archives; always computes `destination = [CATEGORIES[category], group, relative].join('/')`.

#### `electron/ytd-groups.cjs` (21 lines)

`pairTextureGroups(files)`: models = `.ydd/.ydr/.yft`; each `.ytd` matched to same folder/group or `(_hi)?`-stripped name; attaches `{id,name}` to every candidate model; returns `{visible, groups, hidden}`. O(textures × models) per list call.

#### `electron/gta-install.cjs` (182 lines)

`createGtaInstall({app,dialog,win,shell})`; config `userData/gta-install.json` atomic. `validate(folder)`: realpath; Legacy (`GTA5.exe`) / Enhanced (`GTA5_Enhanced.exe`); requires `common.rpf` or `update/update.rpf`. `scan()`: depth >16 throws, >150,000 entries throws, >30,000 assets throws, skips symlinks/.git/node_modules; snapshots `{path,size,modified,ino,kind}` keyed by UUID. `read` caps length ≤1 MiB, snapshot match.

#### `electron/gta-tools.cjs` (442 lines)

`SPECS`: `moddrop` ModDropV 2.0.1 (zip 69,391,409 B, no download URL — user supplies zip; cli `mdvctl.exe`), `weapons` AddonWeaponsBuilder 2.0.0 (zip 66,732,285 B, GitHub download; folder `AddonWeaponsBuilder`, cli `awbctl.exe`); per-file SHA-256 pins.

- `text(value,label,max=100)`: rejects >max, control chars, leading `-`, `<>:"/\|?*`, `.`, `..`. `identifier`: max 64 + `^[a-zA-Z][a-zA-Z0-9_-]*$`.
- `command(id, action, values, source, output, toolRoot)`: weapons `scan|plan|build`; moddrop `vehicle|ped|prop|clothing` → `build-<action>`; `edition` `legacy|enhanced`; flags `--name`, `--price`, `--model-name`, `--base`, `--female`.
- `execute(file,args,...)`: `spawn` shell:false windowsHide, timeout 15 min, captures tail 2 MiB; rejects non-zero exit.
- `downloadPackage(spec,file,signal,log,fetcher)`: streaming fetch, 15 min timeout, abort if > `spec.bytes`.
- `createGtaTools`: `install` (stage, verify zip size+sha256, `tar.exe -xf`, verify, `cli --help`, `promote` with rollback), `run` (validates `command()` before creating output dir; build output must be outside source; creates `DITASHA-<id>-<action>-<8hex>`; writes `ditasha-tool-report.json`), `gui`, `cancel`.
- `registerGtaTools`: `chosen` Set gate; `before-quit` cancel; picker for `moddrop`; `output` opens result dir.

#### `electron/native-build.cjs` (744 lines)

Constants: `PED_POSES = {rest:'preview.json', arms:'preview-arms.json', legs:'preview-legs.json', head:'preview-head.json'}`; `PICK_TYPES`; `validateJob(payload)`; `blenderArgs(script, job) = ['--background','--disable-autoexec','--python-exit-code','2','--python',script,'--',job]`. `registerNativeBuild(...)`: state machine with `inputs` Map, `engine`, `child`, `running`, `preview`, `reviewFile`, `managedRoot`, `setupController`, `stagedPed`, `sourcePreviewRoot`, `state`. Settings in `userData/native-engine.json`.

#### `electron/native-setup.cjs` (148 lines)

`PACKAGES`: Blender **5.2.2 LTS** (zip 404,453,484 B), Sollumz **2.9.0** (917,827 B), Muto Ped Rig **0.3.2** (3,261,088 B) with pinned URLs + SHA-256.
`managedEnv(root, inherited)`: `PYTHONUNBUFFERED=1`, `BLENDER_USER_CONFIG/SCRIPTS/DATAFILES/EXTENSIONS` under `root`; deletes `PYTHONHOME`, `PYTHONPATH`, `CI`.
`validDownload` (size + SHA-256), `download` (cached reuse, `.part`, 15 min timeout, atomic rename), `safeArchiveEntry` (rejects absolute/`..`), `setupNative(...)`: downloads, `tar.exe -tf` validation, extracts Blender, writes `install.json`, copies `native_setup.py`, runs Blender with `managedEnv`, writes `ready.json` `{version:1, engine}`. Sollumz's Python deps are installed inside Blender via `native_setup.py` (network at setup time).

#### `electron/logo-prop.cjs` (42 lines)

`validateLogo(logo)`: `positions` non-empty, ≤540,000 floats, length %9 === 0 (≤180,000 verts / 60,000 tris), finite, |v| ≤25; `uvs.length === positions.length/3*2`, finite, |v| ≤4; `materials.length === positions.length/9`, each 0 or 1; `sideColor` 3 finite 0..1; `texture` base64 ≤12 MiB, decoded PNG 33 B..8 MiB, PNG signature + IHDR, width/height 1..2048.

#### `electron/bundled-freemode.cjs` (19 lines)

`ensureBundledFreemode(library, resourcesRoot)`: root = `resourcesRoot/freemode-reference`; dev layout `…/mp_freemode`; requires both `mp_m_freemode_01` and `mp_f_freemode_01`; else `{available:false, reason:'missing-bundled-reference'}`. If library lacks pack `'DITASHA Built-in Freemode'` → `library.importDirectory(...)`; returns `{available:true, imported}`.

#### `electron/character-presets.cjs` (84 lines)

`CharacterPresets(root)`, file `root/characters.json`. `list()` → items. `save(data)`: gender `male|female`; name ≤80; optional `baseModel` `{packId: UUID, relativePath: string ≤512 ending .ydd}`; optional `outfitId` UUID; `appearance`: `features` 20 values clamped [-1,1], `overlays` 13 values [0,255], `shapeFirst/Second`, `skinFirst/Second` 0..45, `shapeMix/skinMix` 0..1, `eyeColor` 0..31, `hairColor` 0..63; optional `morphPack` version 1, `vertexCount > 0`, `targets` ≤20 (`feature:0-19` | `parent:first|second`), deltas `vertexCount*3` finite, serialized ≤8 MiB. ID reuses valid UUID or new; **>250 items throws "Maximum 250 characters"**. Atomic write. `remove(id)` UUID-validated.

#### `electron/clothing-library.cjs` (198 lines)

`EXTENSIONS` = `.ydd .ydr .yft .ytd .ymt .yld .meta .png .jpg .jpeg .webp`; `COMPONENTS` 17 slots; `MAX_FILE_BYTES = 256 MiB`; `MAX_IMPORT_FILES = 5000`. `metadataFor(filename)`: gender from `mp_m/f_freemode_01`; regex `(?:\^|^)((?:p_)?[a-z]+)_(diff_)?(\d{3})(?:_|\.)(?:.*)?$` → `component`, `drawable`, `textureVariant` (`_diff_\d{3}_([a-z])`). `safeLabel` ≤96 chars. `ensureInside`.

- `list()` / `listOutfits()` read `index.json` / `outfits.json`.
- `importFiles({pack, files})`: 1..5000 files; duplicate resolved sources rejected; pack dir `packs/<uuid>`; dest name `sha256(resolvedPath)[:12]-basename`; requires ≥1 `.ydd`; appends index atomically; removes pack dir on error.
- `importDirectory({pack, directory})`: skips symlinks, scans ≤20,000 entries, imports ≤5,000 files.
- `readAsset(packId, relativePath)`: ydd/ydr/yft/ytd; non-YTD >64 MiB rejected; YTD uncapped.
- `saveOutfit({name,gender,slots})`: name ≤96; gender `male|female`; 1..16 slots; each slot `packId` UUID + `relativePath` to pack `.ydd`; component in COMPONENTS; gender `unknown` or equal; duplicate component rejected; `textureVariant` null or `[a-z]` with matching `.ytd` existing in same pack; new UUID appended.
- `removeOutfit(id)`, `rename(id,label)`, `remove(id)` (refuses if used by an outfit).

#### `electron/craft-engines.cjs` (197 lines) + `electron/craft-paths.cjs` (20 lines)

`config/craft-engines.json` — 10 engines: `photocraft v0.9.0`, `vectorcraft v0.11.0`, `filmcraft v0.8.0`, `lightcraft v0.8.0`, `effectcraft v0.10.0`, `pdfcraft v0.8.0`, `wordcraft v0.7.0`, `gridcraft v0.7.0`, `deckcraft v0.7.0`, `opencut v0.1.0` (commit `cf5e79e9…`, `build:'ditasha-local-2'`, codeload zip of `opencut-app/opencut-classic`). Each: `url`, `sha256`, `bytes`.
`craft-paths.enginePath(root, raw)`: URL protocol `ditasha-craft:`; hostname must be spec id; pathname decoded; rejects `\`, `\0`, `..` segments, `:`; must stay inside `resolve(root, host)`.
`registerCraftEngines(...)`:

- Protocol handler: resolves `enginePath`, realpath containment, serves via `net.fetch(pathToFileURL(real))`, sets `application/wasm` or `text/javascript` content type, injects `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Embedder-Policy: require-corp`, `Cross-Origin-Resource-Policy: same-origin`; 404 "Engine file unavailable".
- `webRequest.onBeforeRequest` cancels anything not `^(ditasha-craft:|blob:|data:)`; permissions allowed `{clipboard-read, clipboard-sanitized-write, fullscreen}`; `will-download` → save dialog.
- `state()`: reads `root/<id>/DITASHA-ENGINE.json`, requires `sha256` + `build` match spec and `index.html` exists.
- `start(id)`: creates `WebContentsView` (sandboxed, `backgroundThrottling:true`), hidden child view, denies window opens, restricts navigation to `ditasha-craft://<id>/`, records render-process-gone/did-fail-load errors, loads `index.html`.
- `close(id)`: confirm dialog; disposes view.
- `layout()`: only active view gets clamped bounds.
- `requestClose()`: dialog "Save your creative work before closing" → boolean.

#### `electron/embedded-ide.cjs` (370 lines)

Exports `{registerEmbeddedIDE, inspectRuntime, agentPort, clampBounds, disposeIDEView}`.

- `inspectRuntime(root)`: absolute → realpath; requires `node.exe`/`node` + `out/server-main.js`; `product.json.licenseName === 'MIT'` (rejects Microsoft VS Code Server); requires `out/vs/code/browser/workbench/workbench.html`. Returns `{root, executable, entry}`.
- `agentPort(output)`: parses `/Extension host agent listening on (\d+)/i`.
- `clampBounds(value, size)` → integer rect clamped; null if invalid/zero area.
- `probe(url, cookie, redirects)`: HTTP GET 1500 ms timeout, follows ≤3 same-origin redirects, resolves `statusCode === 200`.
- `disposeIDEView(win, view)`.
- `registerEmbeddedIDE(...)`: `detect()` tries `config.root`, `resourcesPath/ide-runtime`, `app.getAppPath()/ide-runtime`. `start()`: token 32 random bytes hex in `connection-token` (0600); env without `ELECTRON_RUN_AS_NODE`/`NODE_OPTIONS`; spawns `node out/server-main.js --start-server --host=127.0.0.1 --port=0 --connection-token-file <token> --server-data-dir <dir>/data --extensions-dir <dir>/extensions --telemetry-level=off`; output tail 16 KB; diagnostics redact token; 45 s deadline polling `agentPort` + `probe`; builds `WebContentsView` (`partition:'persist:ditasha-code-oss'`, sandbox), origin-locked, denies permissions/open; on failure `stop()`, writes redacted diagnostics, throws. `stop()`: `taskkill /pid /t /f` (win32) or process-group SIGTERM. Actions `state`, `choose` (refused while running), `start`, `layout` (bounds × zoom factor). `requestClose()`: intercepts `will-prevent-unload` → sync dialog → allow/deny.

#### `electron/discord-presence.cjs` (328 lines)

`WORKSPACES`: 20 ids → labels (`craft-photocraft` … `files`, `home`, `code`, `editor`, `converter`, `pack`, `textureviewer`, `modelviewer`, `archives`, `vehicles`, `rig`).
`validatePreferences(value)`: `enabled` bool, `shareWorkspace` bool, `applicationId` `''` or 17–20 digits, `shareProject` bool (`!== false`).
`ipcPaths(platform, env)`: `\\?\pipe\discord-ipc-0..9` (win32) or `<XDG_RUNTIME_DIR|TMPDIR|TMP|/tmp>/discord-ipc-0..9`.
`frame(op, value)`: 8-byte LE header + JSON/Buffer body.
`createDiscordPresence(...)`: local IPC state machine — handshake `frame(0,{v:1,client_id})`; reads frames ≤1 MiB; op 3 ping → op 4; op 2 → fail; op 1 JSON: `evt:'ERROR'` → disconnect + error; `evt==='READY'` → publish; matching nonce `SET_ACTIVITY` → `connected`. Activity `{details, state, timestamps:{start}, instance:false}`. 15 s publish throttle, 5 s ack timeout, 20 s retry, 5 s connect timeout per path, `unref()` on timers. `setWorkspace` validates; `setProject` basename ≤100 chars; `close()` clears activity.
`registerDiscordPresence(...)`: prefs `userData/discord-presence.json` (≤4096 bytes); bundled ID from root `package.json` `discordApplicationId` (currently `""`); `before-quit` close.

### 10.3 Python engines (inside Blender)

#### `electron/native_bridge.py` (663 lines)

Offline Blender job bridge. Entry: reads `sys.argv[sys.argv.index('--')+1]` JSON job; `run(job)`; prints `DITASHA_NATIVE_RESULT <json>`; `sys.exit(2)` if not ok. `sys.path.insert(0, script dir)` so sibling modules import from temp build dir.

- `read_xml(path)`: ≤8 MiB, utf-8-sig, rejects `DOCTYPE`/`ENTITY`, `ET.fromstring`.
- `prepare_metadata(job, model, output)`: carcols siren filtering/rebuild, carvariations match by `modelName` (exactly one), vehicles item forced `VC_EMERGENCY`/`POLICE`. Writes `data/{carcols,carvariations,vehicles}.meta` + `fxmanifest.lua`.
- `engine_info(bpy)`: enabled addons; sollumz / muto / `IS_SZIO_NATIVE_AVAILABLE`.
- `import_vehicle(bpy, filename)`: rejects `_hi.yft`; `sollumz.import_assets(...)`; requires exactly one Sollumz fragment armature.
- `mesh_levels(obj)`, `badge_candidates(fragment)` (material/shader/object names match `/badge|emblem/i`, 0 < faces ≤ 10000), `detach_mesh_levels(obj)`, `debadge(fragment, selected)` (bmesh delete badge faces; refuses if no drawable model mesh with polygons remains).
- `siren_parts(donor)`: rigid drawable_model meshes with constraints to `siren1..20`, rejects skinned lights or external textures. `transfer_sirens(bpy, target, donor, job)`: bone name/tag collision checks, adds bones to root bone with matrix math, copies bone properties, clones meshes, scales, retargets constraints.
- `rigid_part_candidates(donor)`: eligibility checks (vertex groups/modifiers, moving subtargets, UVs, materials, shader, embedded image). `transfer_rigid_parts(...)`: unique eligible selection, `targetBone` must be root or `chassis`, image-name collision check, clones `ditasha_mod_<name>`, Child Of bone constraint, detaches LODs, applies transform; static attachment warnings.
- `preview_scene(...)`: JSON `{version:1, meshes:[{name, kind, candidate, positions, uvs, texture, alpha, color?}], textures:[base64 PNG], basis:'gta-z-up', triangles, source}`. ≤32 textures ≤512 px ≤2 MiB PNG each; ≤**250,000** triangles; JSON ≤**48 MiB**. `alpha='blend'` heuristics.
- `export_vehicle(bpy, fragment, output)`: `sollumz.export_assets(NATIVE, GEN8, limit_to_selected=True, ...)`; requires `.yft` files all starting `RSC7`.
- `run(job)` dispatch: `probe`, `ped_preview`, `garment` (half_ped if `headOptions.enabled` else garment_skin), `logo`, `ped` (requires Blender ≥5.0 + Muto; `review.run_muto`; packs `ditasha-result.blend`; audits, poses, walk preview, optional clip preview), vehicles (`debadge_analyze`/`debade`/`strobo_preview`/`parts_preview`/`parts`/`strobo`). Always writes `output/report.json`. `except` captures error + traceback tail 5000.

#### `electron/native_dds.py` (129 lines)

CPU BC1/BC3 encoder (numpy). `encode_blocks(rgba, alpha)` (4×4 blocks, 3 iterations endpoint refinement, BC1 color + BC3 alpha block), `next_mip(rgba)` (alpha-premultiplied bilinear), `encode_dds(rgba)` (RGBA8, side ≤8192, ≤16,777,216 px; DXT5 if any alpha <255 else DXT1), `pack_image(bpy, image, name, output)` (repacks into `output/.ditasha-textures/<name>.dds`, packs into image).

#### `electron/logo_prop.py` (145 lines)

`prepare_texture(bpy, image, name)`: pads to square power-of-two (min 4) centered. `run(bpy, job, output)`: validates name `[a-z][a-z0-9_]{2,47}`, mesh arrays, finite/bounds; creates Sollumz shader (`default.sps`), packs images, builds drawable/model `<name>_high` + LOD copies, exports YDR `stream/<name>.ydr` and YPYP `stream/<name>_props.ytyp` (RSC7 verified), round-trip re-import verification (UVs + embedded `DiffuseSampler` readable), saves `ditasha-logo.blend`, writes `fxmanifest.lua` (`DLC_ITYP_REQUEST`), `preview.lua` (`<name>_spawn` command), `README.txt`. Returns `{files, triangles, embeddedTextures, roundTrip:true, ...}`.

#### `electron/half_ped.py` (220 lines)

`reference_from_engine(bpy, gender)`: Muto addon `append_template('mp_m', ...)`, loads `ref_<gender>.npz` + `template_<gender>.json`; for `mp_f` renames 128 bones with identical tags and applies female rest matrices/parents. `uv_svg(objects, path)` ≤100,000 polygons. `run(bpy, job, output, review, preview_scene)`: reference from blend or engine; head mesh with `SKEL_Head`; imports source (≤500,000 verts, thickness), transforms (fit/offset/rotation/scale); weights `surface` via `garment_skin.skin_garments` (maxDistance) or `rigid` to `SKEL_Head`; optional `hair` (≤250,000 verts, rigid to SKEL_Head); optional native YDD export head/hair (`clothing_workflow.export_native`); GLB export `ditasha-halfped.glb` (must contain `skins`, every mesh node skinned, ≤64 MiB); previews incl. temporary `'head'` pose; walk/clip; saves `ditasha-result.blend`. Returns `{halfPed:true, referenceUvAvailable, transferQuality, nativeHead, preview, files, warnings}`.

#### `electron/garment_skin.py` (154 lines)

`normalize_weights(values, limit=4)`: finite, >1e-8, top 4, normalized. `skin_garments(bpy, reference, garments, max_distance)`: one armature; rejects active action/NLA, non-rest pose, non-`SKEL_*` bones, non-armature modifiers; reference caps 1,000,000 verts / 2,000,000 tris; BVH nearest-point + barycentric weight interpolation; fails if `distance * scale > max_distance`; garment cap 500,000 verts; validates before mutating; sets vertex groups + ARMATURE modifier. Returns `(arm, {vertices, meshes, maxDistanceMeters, influences:4})`.
`run(...)`: opens reference blend; garments imported or `clothing_workflow.generate_shell`; skins; exports `ditasha-clothing-skinned.glb` (≤128 MiB, magic `glTF`); packs/saves `ditasha-result.blend`; optional native export; previews; returns `{transferQuality, nativeClothing, generated, preview, files, warnings}`.

#### `electron/ped_review.py` (329 lines)

`POSES` (`rest`, `arms`, `legs`). `import_source(bpy, filename)`: `.glb`, `.fbx`, `.blend` (≤2000 objects), `.obj`; returns MESH objects. `audit_source`: counts up to 2,000,000 verts; missingUV/textures/solidMaterials/unappliedTransforms/negativeScale/degenerateTriangles; world bbox; warnings. `configure_muto(settings, options)`: validates reference (`auto|mp_m|mp_f`), height (0 or 0.5..3), sets Muto options. `run_muto(...)`: applies settings around `worker._import`; `worker.run(...)`. `armature_for(obj)`. `audit_rig(objects, mesh_levels)`: missingLOD (<3 levels), missingUV, missingTextures, unweighted/overFour/unnormalized/invalidWeights; warnings. `create_pose_previews(...)`: writes `preview.json` / `preview-<id>.json` per pose; annotates `poses`/`pose`; ≤48 MiB. `add_walk_preview(...)`: procedural sine gait; `frames = min(16, floor(16 MiB/(count*4)))`, needs ≥4; `motion = {version:1, label, fps, frames, floatCount}`; ≤48 MiB.

#### `electron/clip_review.py` (90 lines)

`add_clip_preview(bpy, arm, objects, filename, clip_index, output, preview_scene)`: XML root `ClipDictionary`; animations 1..64; `FrameCount` 2..10000; `BoneIds` 1..512; `Sequences` 1..256 with `SequenceData` count === bones; cumulative `frames*bones` ≤250,000. Imports YCD via Sollumz; requires single skeletal track; duration 0.1..16 s; `samples = min(16, floor(duration*60), 16 MiB//(count*4))` and `>= max(4, ceil(duration))`; packs base64 frames; ≤48 MiB; restores/cleans.

#### `electron/clothing_workflow.py` (203 lines)

`generate_shell(bpy, reference, options)`: clones body band [lower, upper], offsets along normals by `gap`, replaces materials with `DITASHA_fabric`. `export_native(bpy, arm, garments, output, slot, image_node, shader_name='ped_default.sps')`: slot regex; creates `sollumz_drawable_dictionary` + drawable copy; normalizes UV layer names to `UVMap 0..N`; retargets armature modifiers; materials (native or `create_shader` with copied diffuse pixels or generated 4×4 image), `native_dds.pack_image`, texture pixels sum ≤**64 megapixels**, embedded; adds color attributes; LODs geometry-preserving copies; exports `stream/<slot>.ydd` NATIVE GEN8 (≤128 MiB, `RSC7`); round-trip re-import verification (armature binding, UVs, 1–4 normalized weights, embedded diffuse decodable); writes `fxmanifest.lua`. Returns `{file, slot, kind, textures:'embedded', lods, verified, ymt}`.

#### `electron/native_setup.py` (51 lines)

Extracts Sollumz + Muto zips into `root/extensions/ditasha/{sollumz,muto_ped_rig}` (safe entry check), registers extension repo `ditasha`, `deps.install_dependencies(online_access_override=True, optional_dependencies_to_install={'pymateria'})`, `mount_dependencies()`, enables addons, asserts `IS_SZIO_NATIVE_AVAILABLE`, imports Muto batch worker, saves prefs, prints `DITASHA_NATIVE_SETUP_OK`.

### 10.4 Integrations

#### `integrations/fivem-character-preview/`

- `fxmanifest.lua`: `fx_version 'cerulean'`, `game 'gta5'`, `lua54 'yes'`, `ui_page 'ui/index.html'`, files, client_script.
- `client.lua` (63 lines): local-only GTA-native freemode face preview. `allowed = {mp_m_freemode_01, mp_f_freemode_01}`. `apply(data)` validates model, `SetPlayerModel` with 6 s RequestModel timeout, `SetPedDefaultComponentVariation`, `SetPedHeadBlendData`, 20 `SetPedFaceFeature`, 13 overlays (index 11/12 both map to `bodyBlemishes`), `SetPedEyeColor`, `SetPedHairColor`. Command `ditashaface` opens NUI. Callbacks `apply`/`close`. Thread polls control 322 to unfocus. **Caveat**: `Wait(0)` every frame.
- `ui/index.html`: textarea + apply/close; POST `https://<resource>/apply`; Escape closes.
- `README.md`: usage, explicitly not an offline YDD morph implementation; dev server only; no persistence/screenshot.

#### `integrations/opencut/`

Adapter for OpenCut Classic (upstream `source/` fetched at build time by `prepare-opencut.cjs` from pinned commit, verified against `config/craft-engines.json` `bytes`/`sha256`, `npm ci` + `npm run build`).

- `index.html`: mounts `/adapter/main.tsx`.
- `vite.config.mjs`: base `./`, `publicDir: 'source/public'`, custom `ditasha-local-panels` pre-transform patching `TAB_KEYS` to `["media","text","effects","settings"]` (throws if regex misses); aliases offline panels/fonts/navigation/image; build → `../../craft-runtime/opencut`.
- `adapter/main.tsx`: React 19; hash routes `/projects` and `/editor/<id>`; loads saved projects; ErrorBoundary; dark ThemeProvider; exposes `window.ditashaOpenCut = {getEditor: () => EditorCore.getInstance()}`; local-only footer notice.
- `adapter/offline.tsx`: null components for ChangelogNotification, FeedbackPopover, Captions, SoundsView, StickersView.
- `adapter/fonts.ts`: system fonts only.
- `adapter/navigation.tsx`: hash router shims. `adapter/link.tsx`: local links only. `adapter/image.tsx`: `<img>` wrapper. `adapter/theme.css`, `adapter/base.css`, `package.json` (`opencut-wasm`, `mediabunny`, `wavesurfer.js`, `react 19`, `vite 7`).

#### `config/craft-engines.json`

Array of 10 specs `{id, version, url, sha256, bytes}` (+ `build`, `commit` for opencut). Read by `craft-engines.cjs`, `craft-paths.cjs`, `prepare-craft.cjs`. Supply-chain trust anchors.

### 10.5 Native / Blender pipeline

#### Engine discovery and setup

- **Manual engine**: `ditasha:native-pick` kind `engine` → must be `blender`/`blender.exe`, saved to `userData/native-engine.json` `{engine}`. On load, only basename matching `/^blender(?:\.exe)?$/i` accepted; `managedRoot === userData/native-tools`.
- **Managed engine**: `ditasha:native-setup` (Windows x64 only) downloads pinned (size + SHA-256, cached reuse) into `userData/native-tools/downloads`: Blender 5.2.2 LTS → `userData/native-tools/blender/blender-5.2.2-windows-x64/blender.exe`; Sollumz 2.9.0 + Muto Ped Rig 0.3.2 unpacked by `native_setup.py` into `userData/native-tools/extensions/ditasha/{sollumz,muto_ped_rig}`. Blender runs `--background --factory-startup --disable-autoexec --python-exit-code 2 --python <root>/native_setup.py -- <root>/install.json` with `managedEnv(root)`. Writes `install.json`, `ready.json`, `userData/native-engine.json` `{engine, managedRoot}`. Setup steps 20 min timeout; downloads 15 min each. IPC returns immediately (`installing`).
- **Per-build env**: managed → `managedEnv(managedRoot)`; else `{...process.env, PYTHONUNBUFFERED:'1'}`.

#### Invocation and staging (`ditasha:native-start`)

1. Guards: no running job, no `stagedPed`, `engine` set.
2. `validateJob(payload)`.
3. Inputs resolved by `payload.inputs[kind]` UUIDs from main-side Map, re-checking kind + unchanged `size`/`mtimeMs`:
   - `ped`: always `ped`; plus `reference`, optional `hair` (halfped only), optional `clip`; garment `generate` + non-halfped → `source=null`.
   - `ped_preview`, `garment`: `ped`. `debadge*`, `strobo*`, `parts*`: `vehicle` (+ `donor`; plus `carcols`, `variations`, `vehicles` for `strobo`).
   - `probe`, `logo`: no source.
4. Base dir: `os.tmpdir()` for probe/ped/ped_preview/debadge_analyze/strobo_preview/parts_preview/garment; otherwise the `output` folder. Root = `mkdtemp(base/ditasha-build-)`; `job.output = root/output`.
5. Copies Python scripts into temp root; writes `job.json`.
6. Spawns Blender `--background --disable-autoexec --python-exit-code 2 --python <root>/native_bridge.py -- <root>/job.json`, cwd temp root, `shell:false`, `windowsHide`, piped, log tail 24,000 chars.
7. **Hard timeout 15 minutes** → cancel + message "Build melebihi 15 menit; dihentikan.", kill via `taskkill /PID /T /F` (win32) or SIGTERM. `before-quit` cancels.
8. On close/error: reads `report.json` (≤1 MiB); attaches `reviewFile` for ped/garment (`ditasha-result.blend` ≤1 GiB); reads `preview.json` (≤48 MiB) when ok; `state.previewId`; stagedPed for ped/garment success; `state.status` `success`/`error`; `state.output` per mode; probe root deleted.
9. Staged ped/garment written out only via `native-save` or deleted via `native-discard`. Picking new ped/reference/clip blocked while staged ped exists.

#### Modes summary

| Mode                    | Requires                             | Inputs                                                                                               | Outputs in `job.output`                                                                                                                                            |
| ----------------------- | ------------------------------------ | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `probe`                 | Blender only                         | —                                                                                                    | `report.json` (engine info); temp root removed                                                                                                                     |
| `ped_preview`           | Blender only                         | `source` (glb/fbx/obj/blend)                                                                         | `report.json`, `preview.json`                                                                                                                                      |
| `garment` (non-halfped) | Blender only                         | `source` (ped or null if generate), `reference` (.blend), `clothing`, `maxDistance`, optional `clip` | `ditasha-clothing-skinned.glb`, `ditasha-result.blend`, `preview*.json`, optional `stream/<slot>.ydd`, `fxmanifest.lua`, `.ditasha-textures/*.dds`                 |
| `garment` (halfped)     | Blender only                         | `source` (head), optional `reference`, optional `hair`, optional `clip`, `headOptions`               | `ditasha-halfped.glb`, `ditasha-result.blend`, `uv-head-source.svg`, optional `uv-freemode-reference.svg`, `preview*.json`, optional `stream/<slot>.ydd` head/hair |
| `logo`                  | Sollumz + native                     | `logo`, `name`                                                                                       | `stream/<name>.ydr`, `stream/<name>_props.ytyp`, `fxmanifest.lua`, `preview.lua`, `README.txt`, `logo-source.png`, `ditasha-logo.blend`, `.ditasha-textures/*.dds` |
| `ped`                   | Sollumz native + Blender ≥5.0 + Muto | `source`, `name`, `pedOptions`, optional `clip`/`clipIndex`                                          | Muto ped resource (`.yft .ydd .ytd .ymt` + `fxmanifest.lua`), `ditasha-result.blend`, `preview*.json` (+ motion)                                                   |
| `debadge_analyze`       | Sollumz                              | `source` (base YFT)                                                                                  | `report.json` (`candidates`, `preview`), `preview.json`                                                                                                            |
| `debadge`               | Sollumz native                       | `source`, `selected`                                                                                 | `stream/*.yft`, `ditasha-result.blend`                                                                                                                             |
| `strobo_preview`        | Sollumz native                       | `source`, `donor`                                                                                    | `report.json` + `preview.json`                                                                                                                                     |
| `strobo`                | Sollumz native                       | `source`, `donor`, `carcols`, `variations`, `vehicles`, `sirenId`, `donorSirenId`, `offset`, `scale` | `stream/*.yft`, `data/*.meta`, `fxmanifest.lua`, `ditasha-result.blend`                                                                                            |
| `parts_preview`         | Sollumz native                       | `source`, `donor`                                                                                    | `report.json` (`candidates`, `targetBones`, `preview`)                                                                                                             |
| `parts`                 | Sollumz native                       | `source`, `donor`, `selected`, `targetBone`, `offset`, `rotation`, `scale`                           | `stream/*.yft`, `fxmanifest.lua`, `ditasha-result.blend`                                                                                                           |

#### Verification / certification steps

- **Vehicle export**: only after Sollumz `FINISHED`; `.yft` files exist and each starts `RSC7`.
- **Ped**: `worker.run` `result.ok`; output must contain `.yft .ydd .ytd .ymt` + `fxmanifest.lua`; `audit_rig`; pose + walk previews; optional YCD clip preview.
- **Clothing YDD**: round-trip re-import (armature binding, UVs on every LOD, 1–4 normalized weights ±0.02, embedded diffuse decodable); ≤128 MiB; `RSC7`.
- **Halfped GLB**: `skins` present, every mesh node skinned; ≤64 MiB.
- **Logo prop**: YDR + YTYP `RSC7`; round-trip import verifying UVs + readable embedded diffuse; POT texture for GEN8 mips.
- **Previews**: ≤48 MiB, ≤250k triangles, ≤32 textures (≤2 MiB PNG each), finite coordinates; topology constant across motion frames.
- **Report**: `report.json` must exist and be ≤1 MiB.

#### Hard limits (`validateJob` / pickers / Python)

| Area                       | Limit                                                                                                                                                                                                                                                                                                             |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mode                       | `probe, ped, ped_preview, debadge_analyze, debadge, strobo, strobo_preview, parts, parts_preview, garment, logo`                                                                                                                                                                                                  |
| Ped name                   | `^[a-z][a-z0-9_]{2,31}$`                                                                                                                                                                                                                                                                                          |
| Logo name                  | `^[a-z][a-z0-9_]{2,47}$`, not reserved device names                                                                                                                                                                                                                                                               |
| `pedOptions.reference`     | `auto                                                                                                                                                                                                                                                                                                             | mp_m                                                                                                                                             | mp_f`; `height`0 (auto) or 0.5–3 m; booleans`fingers, face, handTemplate, faceTemplate, headParts`                                                               |
| `selected`                 | array ≤512 strings, ≤256 chars; `parts` requires unique non-empty                                                                                                                                                                                                                                                 |
| `offset`                   | 3 finite numbers,                                                                                                                                                                                                                                                                                                 | v                                                                                                                                                | ≤20 m                                                                                                                                                            |
| `scale`                    | 0.1–5 (default 1)                                                                                                                                                                                                                                                                                                 |
| `sirenId` / `donorSirenId` | int 1–254 (default 100) / int 0–65534 (default 0 = auto single)                                                                                                                                                                                                                                                   |
| `maxDistance`              | 0.005–1 m (default 0.25)                                                                                                                                                                                                                                                                                          |
| `clothing`                 | `source` `import                                                                                                                                                                                                                                                                                                  | generate`; `body`≤128;`0 ≤ lower < upper ≤ 1`; `gap`0.001–0.05 (default 0.005);`color`3×[0,1];`native`bool;`slot`regex`^(?:[a-z0-9_]+\^)?(?:jbib | uppr                                                                                                                                                             | lowr | feet           | hand | accs | task | decl | hair | berd | teef)_\d{3}_[ur]$` |
| `headOptions`              | only in garment; `gender mp_m                                                                                                                                                                                                                                                                                     | mp_f`; `fit`bool;`weights surface                                                                                                                | rigid`; `scale`0.1–5;`hairScale`0.1–3;`headSlot ^head_\d{3}_[ur]$`; `hairSlot ^hair_\d{3}_[ur]$`; `collection ^[a-z][a-z0-9_]{2,63}$`or`''`; `offset/hairOffset` | v    | ≤2; `rotation` | v    | ≤360 |
| `useClip` / `clipIndex`    | bool / int 0–255                                                                                                                                                                                                                                                                                                  |
| `rotation` (parts)         | 3 finite,                                                                                                                                                                                                                                                                                                         | v                                                                                                                                                | ≤360°                                                                                                                                                            |
| `targetBone`               | `^[a-zA-Z0-9_. -]{1,64}$` (default `chassis`); root/`chassis`, not moving bone                                                                                                                                                                                                                                    |
| Input picker sizes         | engine ≤1024 MiB; ped ≤256 MiB; others ≤128 MiB; clip `.ycd.xml` ≤8 MiB                                                                                                                                                                                                                                           |
| Blender run                | 15 min timeout; setup step 20 min; log tails 24,000 chars; report ≤1 MiB; review `.blend` ≤1 GiB; preview ≤48 MiB                                                                                                                                                                                                 |
| Python mesh budgets        | preview ≤250,000 tris; source/rig audit ≤2,000,000 verts; garment reference ≤1,000,000 verts / 2,000,000 tris, clothing ≤500,000 verts; halfped head ≤500,000, hair ≤250,000; GLB halfped ≤64 MiB; clothing GLB/YDD ≤128 MiB; clothing textures ≤64 MP; logo verts 3..180,000 (≤60,000 tris), PNG ≤8 MiB ≤2048 px |
| XML / YCD                  | XML ≤8 MiB no DTD; YCD ≤250,000 frame·bone units, ≤64 animations, ≤512 bones, ≤256 sequences, frames 2..10,000, duration 0.1..16 s, ≤16 preview samples                                                                                                                                                           |
| Walk preview               | `frames = min(16, floor(16 MiB/(floats*4)))`, needs ≥4; ≤16 MiB                                                                                                                                                                                                                                                   |
| DDS encoder                | side ≤8192, ≤16,777,216 px; RGBA8 only                                                                                                                                                                                                                                                                            |
| Model inputs               | glb/fbx/obj/blend; `.blend` load ≤2000 objects                                                                                                                                                                                                                                                                    |

### 10.6 Update system

#### Release metadata and trust

- Repo `kaminarifoxu/Ditasha-Editor`; API `.../releases/latest`. Version strict `v?X.Y.Z`. Drafts/prereleases and not-newer → `current`.
- Asset names: installed → `DITASHA-Setup.exe`; portable → `DITASHA-Editor.exe` (legacy fallback). Uploaded, 1024 B–512 MiB.
- Integrity: GitHub `asset.digest` (`sha256:<64hex>`) preferred; else sibling `<asset>.sha256`; missing both → check fails. Optional `<asset>.blockmap` only if URL equals asset URL + `.blockmap`.
- URL trust: HTTPS only, no credentials/port; asset on `github.com` under an allowed repo's `/releases/download/`; redirects/API on `{github.com, api.github.com, release-assets.githubusercontent.com, objects.githubusercontent.com}`; final response URL re-validated.
- Prefs: `userData/updates/preferences.json` `{autoDownload}` (default true).

#### State machine

`idle → checking → (no-release | current | error | available → downloading → verifying → ready | error)`. `busy` lock; `check()` ignored while ready/downloading/verifying; `download()` ignored if ready. autoDownload chains check→download. Startup schedules `check()` 2.5 s after `did-finish-load`. Push/pull via `gano:update-state`.

#### Stable update (full download)

Streams `release.url` (`Accept: application/octet-stream`), 15 min timeout, progress, abort if > `release.size`, SHA-256, exact size + digest, `MZ` check, rename `update.part` → `update.exe` (`getReadyPath()`), `ready`. Errors delete staging dir. Staging dirs under `userData/updates/update-XXXXXX` not GC'd across sessions.

#### Differential updates (blockmaps)

- Trigger: `baseFile && release.blockmapURL`. `baseFile` = portable exe (`PORTABLE_EXECUTABLE_FILE`) or installed `%LOCALAPPDATA%/ganomabi-asset-studio-updater/installer.exe`.
- Fetches installed version's release metadata (`releases/tags/v<version>`), builds `baseRelease` (old release must itself have a matching asset + checksum + `.blockmap`).
- `downloadDifferential`: base regular non-symlink file, exact old size, ≤512 MiB, SHA-256 == old digest. Blockmaps gzip JSON v2, ≤4 MiB compressed / 16 MiB JSON, ≤100,000 blocks, 1 B–1 MiB each. Reuses identical `(size, checksum)` blocks from base; fetches changed ranges via HTTP Range (206 + exact Content-Range). **Fallback** to full if missing pieces ≥10% of `release.size`, >128 changed ranges, or any error. Output verified for exact size + SHA-256 against the new release digest before MZ check.
- Build side: `build:win` runs `scripts/update-blockmaps.cjs`, which generates `<exe>.blockmap` via `app-builder-lib`'s `buildBlockMap(file, 'gzip', file + '.blockmap')`.

#### Replacement: portable vs installed

**Portable (`installer=false`)** — `replacementScript` via `installer.cjs → startReplacement`:

1. PowerShell helper bootstrap (no window, log `updates/helper-output.log`, handshake `updates/install.started`, log `install.json`, ready marker `updates/restart-ready.json` with random UUID token; env `DITASHA_UPDATE_READY_PATH`/`TOKEN` passed to restarted app).
2. Waits for `parentPid` (≤120 s) and loader `bootloaderPid` if it is `target`.
3. Copies `staged` → `target.incoming`; retries `[IO.File]::Replace(incoming, target, target.previous, true)` up to 120 × 500 ms.
4. Clears `PORTABLE_*` env vars.
5. Launches `target`; polls ready marker ≤60 s requiring token/target/version == expectedVersion; on failure kills, restores `.previous` → `target`, reports error. On success deletes staged, tries 40 × 250 ms to remove `.previous`. Helper itself already attempts backup cleanup; `completeUpdateStartup.cleanupPrevious` only runs when no ready-token env is present (legacy helpers).
6. Main process: after `startReplacement` returns, `allowQuit = true`, `app.quit()` after 150 ms.

**Installed (`installer=true`)** — `setupScript`:

- Target = `process.execPath`; staged = `DITASHA-Setup.exe`. Waits ≤120 s for `parentPid`; clears `PORTABLE_*`; `Start-Process $staged -ArgumentList '/S','--force-run' -Wait`; exit code must be 0; reports `success` and deletes staged; on error reports `error` and relaunches `$target`. No ready-marker/version handshake; `install.json` written `{status, message, target}` (read back by `gano:update-state` for `installError`).

**Startup confirmation** (`update-startup.cjs`): called from `ditasha:ready` and `update-probe` phase 2. Writes marker atomically for helper, or cleans `.previous` for legacy helpers.

#### CI probes

- `setup-probe.cjs` (`DITASHA_SETUP_SMOKE_ROOT`): installed-app smoke — checks UI workspace initialization.
- `update-probe.cjs` (`DITASHA_UPDATE_SMOKE_ROOT`): full download from current public release using `version:'1.0.0'` (latest always newer), optional metadata-only auth, stages running portable exe as new file, swaps itself, restarts, confirms workspace, checks old sentinel gone, completes startup confirmation.

### 10.7 Gotchas and limits

**Main / security**

- `userData` is `%APPDATA%/GANOMABI Asset Studio` (legacy); `appId` `com.ganomabi.assetstudio`; package name `ganomabi-asset-studio`.
- `trustedClothingEvent` only checks `event.sender === win.webContents` (no frame URL check).
- `ditasha:save-export` limits: zip 512 MB, otherwise 128 MB.
- `installUpdate` needs `window.ditashaWorkspace.confirmDiscard('update') === 'discard'`; throws if UI not ready.
- `window-all-closed` quits; no tray.

**File manager / compressor**

- Single-session, single-job; changed-file detection relies on `ino/mtimeMs/size` (unstable on some SMB/FAT).
- `list.total` before pairing/modelOnly; `navigationFolders` ≤200; page 100/250; `MAX_ENTRIES = 100_000`.
- Sorting copies (never moves), output outside source; report written even when cancelled; per-file failures don't abort.
- SMB: `\\server\share` UNC only, Windows only, no credential handling, `..` rejected.
- Compressor: ≤50,000 files / 25 GB; YTD bytes ≤256 MiB starting `RSC7`; must shrink file size or pass RSC7 v13 GPU allocation check (`sys+after ≤768 MiB`, raw inflate length equal); report starts `processing` ("Incomplete until status is completed. Files can be partial after interruption."); scope "External Legacy YTD textures; model geometry, embedded textures, rigs and metadata are preserved."; `.ditasha-compressor` reserved; jobs in memory.

**GTA install / tools**

- GTA install read-only; encrypted maps inside RPF not loadable yet; scan depth 16, 150k entries, 30k assets, read ≤1 MiB.
- GTA tools Windows x64 only; pinned versions/hashes (`ModDropV 2.0.1`, `AddonWeaponsBuilder 2.0.0`); moddrop has no auto-download; single active job; 15 min run timeout; build output outside source; `text()` rejects leading `-`; folders must come from picker (`chosen` Set); log tail 256 KB / capture 2 MB; `before-quit` cancels.

**Craft engines**

- Traffic limited to `ditasha-craft:`, `blob:`, `data:`; no external APIs/telemetry/AI/remote code; permissions clipboard/fullscreen only; COOP/COEP required.
- `installed` requires `DITASHA-ENGINE.json` `sha256` + `build` equal spec; missing engine throws "This build is missing the creative engine. Install the complete DITASHA preview.".
- Closing engine/app always prompts; no automation/MCP server; `render-process-gone` sets error text but keeps view in map.
- `enginePath` rejects `:` segments, `..`, realpath escapes.

**Embedded IDE**

- Requires Code - OSS MIT server-web runtime (`node(.exe)`, `out/server-main.js`, `product.json.licenseName === 'MIT'`, workbench HTML); VS Code Server rejected.
- Bound to `127.0.0.1` ephemeral port with connection token; 45 s startup deadline; `choose` refused while running; no stop channel; killed via `taskkill /pid /t /f` or process-group SIGTERM; diagnostics redact token; layout scales by zoom factor; resize hides.

**Discord**

- App ID 17–20 digits; local Discord desktop IPC pipe; retry 20 s, connect/ack 5 s, publish throttle 15 s, frame cap 1 MiB; errors surface "Discord menolak Activity…"; project basename ≤100 chars; bundled ID `package.json#discordApplicationId` is empty.

**Clothing / characters**

- `importFiles` requires ≥1 YDD; ≤5,000 files, 256 MiB each; duplicate sources rejected; dest name `sha256(path)[:12]-basename`; directory scan ≤20,000; `readAsset` ydd/ydr/yft/ytd (non-YTD >64 MiB rejected; YTD uncapped); outfits 1..16 slots, matching gender or `unknown`, unique component, variant YTD must exist; max **250** characters; delete pack blocked if referenced by character baseModel/outfit; outfit delete blocked if referenced by character; bundled freemode reference re-imported on list if missing (`assets/freemode-reference` not populated in this checkout unless `prepare:freemode` runs with `assets/mp_freemode.zip`).
- `metadataFor` only understands `mp_m/f_freemode_01` and 3-digit drawables.

**Native / Blender**

- `native-setup` Windows x64 only; cancel keeps cached downloads; Sollumz dependency install needs internet at setup; scripts are copied out of `app.asar` before invoking external processes.
- `import_vehicle` rejects `_hi.yft`; exactly one Sollumz fragment armature.
- Refusal conditions for debadge/parts/strobo: existing siren bone names, bone tag collisions, skinned/modifier parts, moving-bone constraints, missing/embedded textures, texture-name collisions, non-native materials, no badge faces, debadge emptying geometry.
- Siren donor must be rigid with constraints to `siren1..20` and embedded textures; strobo rewrites metadata to `VC_EMERGENCY`/`POLICE` and requires exactly one siren item and exactly one matching modelName; warnings note original resource + YTD/handling must load first and siren IDs unique on server.
- Halfped: reference with `head` mesh + single armature with `SKEL_Head`; Muto reference male; female uses 128-bone tag-matched rename; hair rigid (no hat deformation/physics); YDD replaces existing slot (no collection/YMT).
- Garment non-halfped: `.blend` reference with one skinned body armature at rest, no action/NLA, `SKEL_*` bones, non-armature modifiers applied; clothing must fit within `maxDistance` (default 0.25 m × unit scale); weights via nearest BVH point + barycentric, max 4 influences; generated shell open edges, no thickness; native export replacement-slot only, simple diffuse, LODs geometry-preserving copies, YMT unchanged.
- `preview_scene`: textures >512 px? downsampled; ≤32 textures each ≤2 MiB PNG; triangles >250k throws; JSON >48 MiB throws; basis `gta-z-up`.
- Walk preview procedural only ("Walk · procedural weight test"), 1.4 s, needs ≤16 frames (≥4); clip preview single-track skeletal 0.1–16 s, ≤250k frame·bone units, ≤16 samples, rig must have no existing action/NLA, YCD XML only (≤8 MB); both reject topology change.
- `PED_POSES` allows only `rest/arms/legs` for `ped`, up to `head` for halfped; `create_pose_previews` returns the last pose's summary; non-rest pose failures are warnings while rest failure is fatal.
- `audit_*` caps 2,000,000 verts; lists truncated to 64; warnings don't change output; >250k triangle audit only warns while preview fails hard.
- `native_dds`: side ≤8192 / ≤16M px; BC1 unless any alpha <255 (BC3); rejects non-finite pixels; DDS under `output/.ditasha-textures/` packed into blend.
- Logo: PC validator allows ≤180,000 verts / ≤60,000 tris; PNG ≤2048 px padded to square POT (min 4); archetype decorative, no collision/MLO portals; `preview.lua` spawn command `<name>_spawn` creates frozen no-collision object.

**Update system**

- Installed runs `DITASHA-Setup.exe /S --force-run`; portable swaps the EXE in place; both refuse on non-Windows.
- Differential on installed needs the NSIS-cached installer; otherwise full download.
- Differential limits: blockmaps gzip v2 only, ≤4 MiB compressed / 16 MiB JSON, ≤100,000 blocks, 1 B–1 MiB/block, file ≤512 MiB; fallback if ≥10% download or >128 changed ranges; both maps count in progress denominator; full SHA-256 always verified.
- `releaseInfo(old, '0.0.0')` for base release can throw if old release lacks checksum/asset → full fallback.
- Replacement helper: waits ≤120 s for process exit, 120 × 500 ms for replace, 60 s for ready marker; on failure restores `.previous` and relaunches old target; PowerShell path hard-coded to `%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe`; `PORTABLE_*` stripped so relaunched portable doesn't double-extract; `.previous` cleanup 40 × 250 ms.
- `setupScript` doesn't verify `expectedVersion`/ready marker; relies on installer exit code.
- `update-probe` `ciFetcher` sends auth only to latest-release API URL; token removed from env after use.
- Updater state in-memory only; crashed staging dirs `update-*` not cleaned automatically.

**Integrations**

- `fivem-character-preview`: changes local player ped model and resets component variations; dev server only; no ESX/illenium persistence; overlay 11/12 both map to `bodyBlemishes`; `Wait(0)` loop every frame; ESC-family control 322.
- `opencut`: service panels stripped (changelog, feedback, captions, sounds, stickers), font catalogue disabled, `TAB_KEYS` patched at build time (throws if upstream changes), non-local links blocked, projects/media local; upstream `source/` not checked in — must be prepared by `scripts/prepare-opencut.cjs` (`npm run prepare:craft`).

---

## Appendix A. Preload API quick reference

`electron/preload.cjs` exposes **76 methods across 12 globals**. All are `ipcRenderer.invoke` unless marked; `subscribe()` registers an `ipcRenderer.on` event listener and returns an unsubscribe function.

### `window.ditashaGtaInstall`

| Method                    | Channel / behavior           |
| ------------------------- | ---------------------------- |
| `state()`                 | `ditasha:gta-install-state`  |
| `choose()`                | `ditasha:gta-install-choose` |
| `scan()`                  | `ditasha:gta-install-scan`   |
| `read(id, start, length)` | `ditasha:gta-install-read`   |
| `reveal()`                | `ditasha:gta-install-reveal` |

### `window.ditashaCraft`

| Method           | Channel                |
| ---------------- | ---------------------- |
| `state()`        | `ditasha:craft-state`  |
| `start(id)`      | `ditasha:craft-start`  |
| `layout(bounds)` | `ditasha:craft-layout` |
| `close(id)`      | `ditasha:craft-close`  |

### `window.ditashaFiles`

| Method                    | Channel / behavior                                       |
| ------------------------- | -------------------------------------------------------- |
| `state()`                 | `ditasha:files-state`                                    |
| `filesApp(value)`         | `ditasha:files-filesApp`                                 |
| `choose(refresh = false)` | `ditasha:files-choose`                                   |
| `networkSettings(value)`  | `ditasha:files-networkSettings`                          |
| `list(query)`             | `ditasha:files-list`                                     |
| `read(id)`                | `ditasha:files-read`                                     |
| `plan(query)`             | `ditasha:files-plan`                                     |
| `sort(id)`                | `ditasha:files-sort`                                     |
| `cancel()`                | `ditasha:files-cancel`                                   |
| `reveal(id)`              | `ditasha:files-reveal`                                   |
| `subscribe(callback)`     | listens on `ditasha:files-progress`; returns unsubscribe |

### `window.ditashaIDE`

| Method           | Channel                       |
| ---------------- | ----------------------------- |
| `state()`        | `ditasha:embedded-ide-state`  |
| `choose()`       | `ditasha:embedded-ide-choose` |
| `start()`        | `ditasha:embedded-ide-start`  |
| `layout(bounds)` | `ditasha:embedded-ide-layout` |

### `window.ganoUpdates`

| Method                     | Channel / behavior                                                             |
| -------------------------- | ------------------------------------------------------------------------------ |
| `getState()`               | `gano:update-state`                                                            |
| `check()`                  | `gano:update-check`                                                            |
| `download()`               | `gano:update-download`                                                         |
| `install()`                | `gano:update-install`                                                          |
| `updateNow()`              | `gano:update-now`                                                              |
| `setAutoDownload(enabled)` | `gano:update-auto`                                                             |
| `subscribe(callback)`      | listens on `gano:update-state` (main pushes state events); returns unsubscribe |

### `window.ditashaDesktop`

| Method                | Channel / behavior                                   |
| --------------------- | ---------------------------------------------------- |
| `ready()`             | **`ipcRenderer.send('ditasha:ready')`** (not invoke) |
| `openIconCredits()`   | `ditasha:open-icon-credits`                          |
| `openDonation()`      | `ditasha:open-donation`                              |
| `saveExport(payload)` | `ditasha:save-export`                                |

### `window.ditashaNative`

| Method                       | Channel                      |
| ---------------------------- | ---------------------------- |
| `state()`                    | `ditasha:native-state`       |
| `setup()`                    | `ditasha:native-setup`       |
| `save(id)`                   | `ditasha:native-save`        |
| `discard(id)`                | `ditasha:native-discard`     |
| `preview(id, pose = 'rest')` | `ditasha:native-preview`     |
| `saveReview(id)`             | `ditasha:native-save-review` |
| `pick(kind)`                 | `ditasha:native-pick`        |
| `docs(kind)`                 | `ditasha:native-doc`         |
| `start(payload)`             | `ditasha:native-start`       |
| `cancel()`                   | `ditasha:native-cancel`      |
| `reveal()`                   | `ditasha:native-reveal`      |

### `window.ditashaDiscord`

| Method             | Channel                     |
| ------------------ | --------------------------- |
| `state()`          | `ditasha:discord-state`     |
| `configure(value)` | `ditasha:discord-configure` |
| `workspace(value)` | `ditasha:discord-workspace` |
| `project(value)`   | `ditasha:discord-project`   |
| `docs()`           | `ditasha:discord-docs`      |

### `window.ditashaCompressor`

| Method           | Channel / behavior                                                                                    |
| ---------------- | ----------------------------------------------------------------------------------------------------- |
| `begin(entries)` | `ditasha:compressor-begin`; preload maps entries to `{path, source: webUtils.getPathForFile(e.file)}` |
| `write(value)`   | `ditasha:compressor-write`                                                                            |
| `finish(value)`  | `ditasha:compressor-finish`                                                                           |
| `reveal(id)`     | `ditasha:compressor-reveal`                                                                           |

### `window.ditashaGtaTools`

| Method                          | Channel / behavior                                           |
| ------------------------------- | ------------------------------------------------------------ |
| `state()`                       | `ditasha:gta-tools-state`                                    |
| `install(id, download = false)` | `ditasha:gta-tools-install`                                  |
| `choose(kind)`                  | `ditasha:gta-tools-choose`                                   |
| `run(request)`                  | `ditasha:gta-tools-run`                                      |
| `cancel()`                      | `ditasha:gta-tools-cancel`                                   |
| `gui(id)`                       | `ditasha:gta-tools-gui`                                      |
| `output(id)`                    | `ditasha:gta-tools-output`                                   |
| `subscribe(callback)`           | listens on `ditasha:gta-tools-progress`; returns unsubscribe |

### `window.ditashaCharacters` (frozen)

| Method            | Channel                     |
| ----------------- | --------------------------- |
| `list()`          | `ditasha:characters-list`   |
| `save(character)` | `ditasha:characters-save`   |
| `remove(id)`      | `ditasha:characters-remove` |

### `window.ditashaClothing` (frozen)

| Method                          | Channel                          |
| ------------------------------- | -------------------------------- |
| `list()`                        | `ditasha:clothing-list`          |
| `listOutfits()`                 | `ditasha:outfits-list`           |
| `saveOutfit(outfit)`            | `ditasha:outfits-save`           |
| `removeOutfit(id)`              | `ditasha:outfits-remove`         |
| `import(pack)`                  | `ditasha:clothing-import`        |
| `remove(id)`                    | `ditasha:clothing-remove`        |
| `rename(id, label)`             | `ditasha:clothing-rename`        |
| `importFolder(pack)`            | `ditasha:clothing-import-folder` |
| `importFreemodeFolder()`        | `ditasha:freemode-import-folder` |
| `previewRead(id, relativePath)` | `ditasha:clothing-preview-read`  |
