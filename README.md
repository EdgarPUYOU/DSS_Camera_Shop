# Focus — Camera decision support system

Focus helps customers compare cameras using their own priorities. The interface is English by default and includes Bahasa Indonesia. The Python backend calculates normalized AHP preference weights, TOPSIS scores, the AHP-weighted-sum (SAW) ranking, Profile Matching scores, and Saaty pairwise consistency.

## Run locally

Python 3.9 or later is required; the app uses only the Python standard library.

1. Open a terminal in this folder.
2. Run `python server.py` (or `py server.py` on Windows).
3. Open [http://127.0.0.1:8000](http://127.0.0.1:8000).
4. Stop the server with `Ctrl+C`.

Do not open `index.html` directly: recommendations are calculated by the local Python API served by `server.py`.

## Deploy on Render

The repository includes a Render Blueprint in `render.yaml`.

1. Commit and push the project to GitHub.
2. In Render, choose **New → Blueprint**, connect the GitHub repository, and select the branch containing `render.yaml`.
3. Review the `focus-camera-dss` web service and apply the Blueprint.
4. When the deployment is healthy, open the `onrender.com` URL shown in the Render dashboard. Render uses `/api/health` for its health check and provides the port automatically.

The free web service may spin down when idle, so the first visit after inactivity can take longer. Catalog and team data are stored in each visitor's browser `localStorage`; they are not shared across browsers or devices and are not backed up on the server. No database or Python package installation is required.

The optional OpenAI feature relays the visitor's API key, question, and recommendation context through this app to OpenAI after explicit consent. The app does not save the key or log request bodies. Only enable that feature on a deployment you control and trust.

## Use

- Set criterion priorities from 1 to 5 or choose a quick profile.
- Compare and switch between **TOPSIS**, **AHP weighted sum (SAW)**, and **Profile Matching**. The first two use AHP preference weights; Profile Matching compares each camera's normalized performance with the customer's target profile and slightly penalizes underperformance more heavily.
- Review the offline recommendation assistant's explanations, method differences, and challenger camera. An optional OpenAI follow-up is available only after entering a key and explicitly consenting to send the decision context and question; the key is not saved by the app.
- Expand **Mathematical calculations** under each method to inspect live AHP, TOPSIS, SAW, and Profile Matching matrices and intermediate scores.
- Add and edit cameras and criteria. Data stays in this browser's local storage.
- Open **Team GDSS** to create a team of at least two participants, edit each member's 1–5 ratings, and compare arithmetic or geometric group aggregation. Individual and collective rankings across all three methods, camera score spread, and criterion rating dispersion are shown together. Expand the calculation panel to inspect each member's and the group's matrices and aggregation. Team members and votes are saved separately in this browser's local storage.
- Open **Expert mode** to edit Saaty pairwise comparisons and inspect the Python-calculated consistency ratio. The warning appears at CR ≥ 0.10.
- Use the language selector to switch between English and Bahasa Indonesia.

## Files

- `index.html`, `styles.css`, `i18n.js`, `app.js`: responsive, bilingual interface.
- `algorithms.py`, `gdss.py`, `profile_matching.py`: individual and group AHP/TOPSIS/SAW/Profile Matching calculations, method details, preference aggregation, and dispersion.
- `server.py`: local static-file server and individual/team JSON calculation APIs.
- `gdss-ui.js`: participant management, persistent team ratings, and collective results view.
- `assistant.js`, `calculation-details-ui.js`: offline result explanations, optional consent-based LLM follow-up, and expandable method calculations.
- `test_algorithms.py`, `test_profile_matching.py`, `test_server.py`: focused Python unit tests.
- `assets/`: locally served editorial photography from Unsplash; the featured camera photo is illustrative, not the exact recommended model.

## Test

Run `python -m unittest -v`. To try the full group workflow, start the server, open **Team GDSS**, adjust ratings for the two default members (add a third if desired), select an aggregation and ranking method, then calculate the team recommendation. Expand the math panel to inspect member and group calculations. Add or edit a catalog camera or criterion and the team form will update to match.

## Adding cameras

Use **Add a camera** to browse the searchable supplemental library or enter specifications manually. Choosing a library model pre-fills its values for the active criteria; review and edit them before adding. Models already in your catalog are hidden from the library. Prices are approximate body-only US dollars; video and handling scores are editorial estimates, so check current local specifications and pricing.

The supplemental presets are bundled in camera-library.js and contain 23 additional camera models. Adding a preset copies it into the browser's main catalog and persists it in local storage.
