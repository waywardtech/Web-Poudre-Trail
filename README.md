# Poudre Trail â€” web port (prototype)

A browser interface around the CYD project's C++ game engine. The initial import is the 1864 embedded world from CYD v2 commit `015dfbef89dd21d51f31497f0caaffbca6a8406c`; see `vendor/cyd/source.json`. The responsive interface targets iPhone and iPad. The original 320 Ã— 240 paintings are temporary assets; see [the artist brief](docs/ARTIST-BRIEF.md).

## Import a newer CYD checkout

```sh
pip install Pillow
python port.py /path/to/Poudre-Trail-CYD
python build.py
```

The importer copies the engine and interface header, regenerates the embedded 1864 world from the checkout's current CSV and event text without modifying the source checkout, and converts the v2 art masters to web JPEGs (falling back to the device images with a warning). It records the commit and whether the source checkout was dirty. It does not automatically translate new device UI features, chapters, art mappings or incompatible engine API changes. Review source changes, update the bridge and scene mappings, and test the new game before publishing. A successful import alone does not establish compatibility.

## Build and self-host

Install and activate Emscripten 3.1.64, then run `python build.py`. It writes `dist/` and `poudre-trail-web.zip`. Unzip the latter at any path on a static HTTPS web server (including a GitHub Pages project subpath). Open `index.html` over HTTP(S), not as a local file; WebAssembly requires server delivery. If you want the site’s download link to work on your own host, also copy the ZIP into that same hosted directory. The GitHub Actions build uploads the ZIP as a workflow artifact. Configure the repository Pages source as GitHub Actions: successful main-branch builds then deploy to Pages.

## Present scope and limitations

The current web app implements the core 1864 journey, choices, trading, camp and one browser-local save using the CYD engine. The illustrated journey map supports pan, pinch and zoom controls, selectable stops, and travel toward a stop one leg at a time. It is a stylized game map, not a geographic navigation service. Animated loops, additional chapter selection and exact device presentation are not ported. Saves remain local to the browser and can be cleared with browser data. There is no offline installation support yet. The WebAssembly build and browser save/load have been smoke-tested in desktop Chrome, including a phone-sized viewport. Two complete journeys reached different endings in desktop-browser simulations at iPhone- and iPad-sized viewports. Physical iPhone/iPad and Safari testing remain outstanding.

CYD code is MIT licensed; font licenses are in `web/assets/`. Review artwork rights before redistribution.
