# Poudre Trail — Web Port

[![Build and deploy web app](https://github.com/waywardtech/Web-Poudre-Trail/actions/workflows/build.yml/badge.svg)](https://github.com/waywardtech/Web-Poudre-Trail/actions/workflows/build.yml)

**Playable live:** [waywardtech.github.io/Web-Poudre-Trail](https://waywardtech.github.io/Web-Poudre-Trail/)

![Opening scene of Poudre Trail in Colorado's Cache la Poudre Valley](web/assets/scenes/01-cover.jpg)

An interactive Oregon Trail-style historical narrative game set in Colorado's Cache la Poudre Valley (1836–1864). Originally built for a \$15 ESP32 touchscreen ([Poudre-Trail-CYD](https://github.com/waywardtech/Poudre-Trail-CYD)), this WebAssembly port compiles the same C++ game engine into a responsive web app tuned for iPhone, iPad, and desktop browsers.

## How it works

```
Poudre-Trail-CYD (C++ engine + chapter data + painted scenes)
        │
        ▼  port.py (imports chapters, flags, scenes & animated loops)
Emscripten 3.1.64 (build.py)
        │
        ▼
Static WebAssembly bundle (dist/ + poudre-trail-web.zip) → GitHub Pages
```

- **Shared C++ core:** Game state, chapter progression, resource/reputation logic, and flag conditions run the exact C++ engine from `Poudre-Trail-CYD` compiled to WebAssembly.
- **Six chapters (1836–1864):** Choose a chapter, carry flags forward across chapters, and restore progress from browser-local storage (including legacy 1864 saves).
- **Illustrated trail map & animations:** Pan/zoom map with selectable stops and leg-by-leg travel, painted animation loops (pausing automatically for `prefers-reduced-motion` and open dialogs), and temporary 320×240 scene art (see [the artist brief](docs/ARTIST-BRIEF.md)).

## Import a newer CYD checkout

```sh
pip install Pillow
python port.py /path/to/Poudre-Trail-CYD
python build.py
```

The importer copies the engine and interface header, regenerates the embedded legacy world, and imports all numbered chapter data without modifying the source checkout. It converts v2 art masters and available layers to web JPEGs (falling back to device images with a warning) and records source provenance in `vendor/cyd/source.json`. It does not automatically translate new device UI features or incompatible engine API changes — review source changes and run the test suite before publishing.

## Build and self-host

Install and activate **Emscripten 3.1.64**, then run `python build.py`. It writes `dist/` and `poudre-trail-web.zip`. Unzip `poudre-trail-web.zip` at any path on a static HTTPS web server (WebAssembly requires HTTP/HTTPS delivery, not `file://`). GitHub Actions automatically builds and deploys `main` to GitHub Pages.

## Present scope and limitations

- **Chapters & saves:** Six numbered chapters (1836–1864) with browser-local saves (cleared if browser data is cleared; no offline PWA installation yet).
- **Map:** Stylized game map with 1862 roads layer — not a geographic navigation service.
- **Fallback art:** The imported source references 36 paintings not yet present in the checkout; the importer records these in `vendor/cyd/source.json` and the app displays their specified fallback paintings.
- **Verification:** Automated tests (`tests/chapters.cjs`, `tests/effects.cjs`, `tests/map-gesture.cjs`) play through all six chapters to their endings, check save restoration, and verify prologue flag carryover. Desktop browser checks covered phone/iPad portrait layouts; physical iPhone/iPad testing remains outstanding.

## License

CYD engine and web port code are released under the [MIT License](LICENSE). Font licenses are in `web/assets/`. Review artwork rights before redistribution.
