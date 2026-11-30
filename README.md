# Focus — Camera decision support system

Focus helps customers compare cameras using their own priorities. The interface is English by default and includes Bahasa Indonesia. The Python backend calculates normalized AHP preference weights, TOPSIS scores, the AHP-weighted-sum (SAW) ranking, and Saaty pairwise consistency.

## Run locally

Python 3.9 or later is required; the app uses only the Python standard library.

1. Open a terminal in this folder.
2. Run `python server.py` (or `py server.py` on Windows).
3. Open [http://127.0.0.1:8000](http://127.0.0.1:8000).
4. Stop the server with `Ctrl+C`.

Do not open `index.html` directly: recommendations are calculated by the local Python API served by `server.py`.

## Use

- Set criterion priorities from 1 to 5 or choose a quick profile.
- Switch the result ranking between **AHP weighted sum** (AHP preference weights combined with min-max SAW scoring) and **TOPSIS**.
- Add and edit cameras and criteria. Data stays in this browser's local storage.
- Open **Expert mode** to edit Saaty pairwise comparisons and inspect the Python-calculated consistency ratio. The warning appears at CR ≥ 0.10.
- Use the language selector to switch between English and Bahasa Indonesia.

## Files

- `index.html`, `styles.css`, `i18n.js`, `app.js`: responsive, bilingual interface.
- `algorithms.py`: AHP, TOPSIS, and SAW calculations.
- `server.py`: local static-file server and JSON calculation API.
- `test_algorithms.py`: focused Python unit tests.
- `assets/`: locally served editorial photography from Unsplash; the featured camera photo is illustrative, not the exact recommended model.

## Test

Run `python -m unittest -v`.

## Adding cameras

Use **Add a camera** to browse the searchable supplemental library or enter specifications manually. Choosing a library model pre-fills its values for the active criteria; review and edit them before adding. Models already in your catalog are hidden from the library. Prices are approximate body-only US dollars; video and handling scores are editorial estimates, so check current local specifications and pricing.

The supplemental presets are bundled in camera-library.js and contain 23 additional camera models. Adding a preset copies it into the browser's main catalog and persists it in local storage.
