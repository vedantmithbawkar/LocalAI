# LocalLens ML Backend (Harbour & Uran Lines)

Standalone Python + FastAPI + LightGBM backend for real-time Harbour & Port (Uran) schedules and coach-wise crowd prediction (`C1`–`C12`). Existing Next.js frontend files in `src/` are untouched.

## Structure
- `raw_data/kaggle_stations_clean.csv` — Cleaned Harbour, Trans-Harbour, Western-branch & Uran station metadata (distances, platforms, tracks, daily passenger estimates, interchange & FOB alignment) from the Kaggle dataset.
- `raw_data/harbour_down_sample.csv` — Harbour Down (`CSMT -> Goregaon / Panvel`, `08:37–16:12`) timetable sample.
- `build_dataset.py` — Combines `../dataScrap/data/tablepress-*.csv`, `raw_data/harbour_down_sample.csv`, and `raw_data/kaggle_stations_clean.csv`, fixes scraped row misalignments/duplicates, computes `headway_min` and route features, and writes:
  - `data/stations_harbour.csv`
  - `data/harbour_schedule.csv`
  - `data/harbour_ml_coach_dataset.csv`
- `train_model.py` — Trains `LGBMRegressor` models for `occupancy_pct` and `seat_probability`, exports `models/coach_models.joblib` and pure-JSON LightGBM trees (`models/occupancy_trees.json`, `models/seat_trees.json`).
- `app.py` — FastAPI service exposing `/health`, `/api/stations`, `/api/trains`, `/api/recommend`, `/api/crowd-report`, `/api/delay-report`.

## Quick Start

1. Build dataset:
   ```powershell
   python build_dataset.py
   ```
2. Train LightGBM model (requires `lightgbm`, `scikit-learn`, `joblib`):
   ```powershell
   python train_model.py
   ```
3. Run FastAPI server:
   ```powershell
   uvicorn app:app --reload --port 8000
   ```
4. Test endpoints:
   - Open `http://127.0.0.1:8000/docs` in your browser for interactive Swagger UI.
   - Or run `python test_api.py`.
