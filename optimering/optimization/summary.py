# Summarise every optimisation that has been run, one row per day D and horizon.
# Reads data/processed/optimization_<horizon>_<D>.csv and the load forecast it was
# made from, and writes data/processed/summary.csv.
# Run this file after run_optimization.py (right-click -> Run in PyCharm).

import datetime

import pandas as pd

from optimering.optimization.config import A_MAX_KW, PROCESSED_DIR
from optimering.optimization.load_inputs import load_load_forecast

FORECAST_DIR = PROCESSED_DIR.parent / "raw" / "forecasts"

# optimized_kw is rounded to two decimals in the output files, so the summed peak
# can be a few hundredths off. Only count the limit as exceeded above this margin.
ROUNDING_MARGIN_KW = 0.05


def forecast_path(day, horizon):
    """Path to the load forecast the optimisation for day D and horizon was made from.

    Example: forecast_path(datetime.date(2026, 12, 7), "2d")
        -> data/raw/forecasts/2d/forecast_2026-12-07.csv
    """
    if horizon == "14d":
        return FORECAST_DIR / "14d" / f"forecast_14d_{day.isoformat()}.csv"
    return FORECAST_DIR / "2d" / f"forecast_{day.isoformat()}.csv"


def summarise(day, horizon):
    """One summary row for day D and horizon "14d" or "2d", as a dict.

    The peaks are the area's highest quarter in the W90 outcome (same as the
    optimisation): sum over companies of power + (w90 - power) before, and
    optimized_kw + (w90 - power) after. The costs are the area's total for the day.
    Example: summarise(datetime.date(2026, 12, 8), "2d")
        -> {"day": "2026-12-08", "weekday": "Tue", "horizon": "2d",
            "peak_before_kw": 1720.84, "peak_after_kw": 1493.11, ...}
    """
    forecast = load_load_forecast(forecast_path(day, horizon))
    output = pd.read_csv(PROCESSED_DIR / f"optimization_{horizon}_{day.isoformat()}.csv")

    # Both files are sorted by company and time, so the rows line up one to one
    if len(output) != len(forecast) or (output["company_id"].values != forecast["company_id"].values).any():
        raise ValueError(f"The {horizon} output for {day} does not match its load forecast")

    margin = forecast["w90"] - forecast["power"]
    peak_before = forecast["w90"].groupby(forecast["time"]).sum().max()
    peak_after = (output["optimized_kw"].to_numpy() + margin).groupby(forecast["time"]).sum().max()

    # The day totals are repeated on each of a company's rows, take one per company
    costs = output.groupby("company_id")[["day_cost_before_sek", "day_cost_after_sek"]].first().sum()
    cost_before = costs["day_cost_before_sek"]
    cost_after = costs["day_cost_after_sek"]

    return {
        "day": day.isoformat(),
        "weekday": day.strftime("%a"),
        "horizon": horizon,
        "peak_before_kw": round(peak_before, 2),
        "peak_after_kw": round(peak_after, 2),
        "cost_before_sek": round(cost_before, 2),
        "cost_after_sek": round(cost_after, 2),
        "saving_sek": round(cost_before - cost_after, 2),
        "saving_pct": round(100 * (cost_before - cost_after) / cost_before, 2),
        "over_a_max": bool(peak_after > A_MAX_KW + ROUNDING_MARGIN_KW),
    }


rows = []
for horizon in ["14d", "2d"]:
    for path in PROCESSED_DIR.glob(f"optimization_{horizon}_*.csv"):
        day = datetime.date.fromisoformat(path.stem.removeprefix(f"optimization_{horizon}_"))
        # Older outputs may come from a forecast file that is no longer in forecasts/
        if not forecast_path(day, horizon).exists():
            print(f"Skipped {horizon} {day}: no load forecast {forecast_path(day, horizon)}")
            continue
        rows.append(summarise(day, horizon))

summary = pd.DataFrame(rows).sort_values(["day", "horizon"])
summary.to_csv(PROCESSED_DIR / "summary.csv", index=False)
print(summary.to_string(index=False))
print(f"Saved data/processed/summary.csv (A_MAX = {A_MAX_KW} kW)")
