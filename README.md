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
- Open **Team GDSS** to create a team of at least two participants, edit each member's 1–5 ratings, and compare arithmetic or geometric group aggregation. Individual and collective AHP-weighted-sum/TOPSIS rankings, camera score spread, and criterion rating dispersion are shown together. Team members and votes are saved separately in this browser's local storage.
- Open **Expert mode** to edit Saaty pairwise comparisons and inspect the Python-calculated consistency ratio. The warning appears at CR ≥ 0.10.
- Use the language selector to switch between English and Bahasa Indonesia.

## Files

- `index.html`, `styles.css`, `i18n.js`, `app.js`: responsive, bilingual interface.
- `algorithms.py`, `gdss.py`: individual AHP/TOPSIS/SAW calculations and group preference aggregation/dispersion.
- `server.py`: local static-file server and individual/team JSON calculation APIs.
- `gdss-ui.js`: participant management, persistent team ratings, and collective results view.
- `test_algorithms.py`: focused Python unit tests.
- `assets/`: locally served editorial photography from Unsplash; the featured camera photo is illustrative, not the exact recommended model.

## Test

Run `python -m unittest -v`. To try the full group workflow, start the server, open **Team GDSS**, adjust ratings for the two default members (add a third if desired), select an aggregation and ranking method, then calculate the team recommendation. Add or edit a catalog camera or criterion and the team form will update to match.

## Adding cameras

Use **Add a camera** to browse the searchable supplemental library or enter specifications manually. Choosing a library model pre-fills its values for the active criteria; review and edit them before adding. Models already in your catalog are hidden from the library. Prices are approximate body-only US dollars; video and handling scores are editorial estimates, so check current local specifications and pricing.

The supplemental presets are bundled in camera-library.js and contain 23 additional camera models. Adding a preset copies it into the browser's main catalog and persists it in local storage.
