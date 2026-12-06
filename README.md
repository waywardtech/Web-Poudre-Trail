# Poudre Trail â€” web port (prototype)

A browser interface around the CYD project's C++ game engine. The current import uses the CYD v2 branch at commit `7861b5ad0aafe66f3a75f8787984a713c5c8243d`; see `vendor/cyd/source.json` for source provenance. The checkout also contained untracked documentation, which the importer did not use. The responsive interface targets iPhone and iPad. The original 320 Ã— 240 paintings are temporary assets; see [the artist brief](docs/ARTIST-BRIEF.md).

## Import a newer CYD checkout

```sh
pip install Pillow
python port.py /path/to/Poudre-Trail-CYD
python build.py
```

The importer copies the engine and interface header, regenerates the embedded legacy world and imports all numbered chapter data without modifying the source checkout. It converts the v2 art masters and available layers to web JPEGs, falling back to device images with a warning. It records the commit and whether the source checkout was dirty. It does not automatically translate new device UI features, animation, art mappings or incompatible engine API changes. Review source changes, update the bridge and scene mappings, and test the new game before publishing. A successful import alone does not establish compatibility.

## Build and self-host

Install and activate Emscripten 3.1.64, then run `python build.py`. It writes `dist/` and `poudre-trail-web.zip`. Unzip the latter at any path on a static HTTPS web server (including a GitHub Pages project subpath). Open `index.html` over HTTP(S), not as a local file; WebAssembly requires server delivery. If you want the site’s download link to work on your own host, also copy the ZIP into that same hosted directory. The GitHub Actions build uploads the ZIP as a workflow artifact. Configure the repository Pages source as GitHub Actions: successful main-branch builds then deploy to Pages.

## Present scope and limitations

The current web app imports six numbered chapters (1836 through 1864), supports choosing a chapter, carrying flags to the next chapter, and one browser-local save that restores its chapter. Legacy 1864 saves are also supported. The illustrated journey map supports pan, zoom, selectable stops and travel one leg at a time; it is a stylized game map, not a geographic navigation service. The available painted animation loops, Laporte effects, cache-scene snow, and the map roads layer from 1862 are included. Animations pause for reduced-motion settings and while a dialog is open. The firmware splash and exact device presentation are not ported. The current source references 36 paintings that are not present in the checkout; the importer records these and the app uses their specified fallback paintings. Saves remain local to the browser and can be cleared with browser data. There is no offline installation support yet. Automated tests play a path through each of the six chapters to its ending, check chapter save restoration, and verify flags carry from the prologue into the next chapter. Desktop browser checks covered the chapter menu, chapter starts, save restoration and phone/iPad-sized portrait positioning; physical iPhone/iPad testing remains outstanding.

CYD code is MIT licensed; font licenses are in `web/assets/`. Review artwork rights before redistribution.
