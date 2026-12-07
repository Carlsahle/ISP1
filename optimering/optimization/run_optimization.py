# Run the load optimisation for every production day D from FIRST_DAY to LAST_DAY.
# Change the settings below and run this file (right-click -> Run in PyCharm).
#   14d: run 14 days before D, needs forecast_14d_<D>.csv and price_14d_<D>.csv
#        (run the 14d price model first).
#   2d:  run 2 days before D, needs forecast_<D>.csv and price_2d_<D>.csv
#        (run the price model first).
# After the 2d run, plan_delta_<D>.csv is made if both optimization files for D exist.
# A day with a missing input is skipped with a message, the other days still run.

import datetime

from optimering.optimization.config import PROCESSED_DIR
from optimering.optimization.load_inputs import load_load_forecast, load_price_forecast
from optimering.optimization.optimize import optimize_cost
from optimering.optimization.outputs import make_output_14d, make_output_2d, make_plan_delta

FORECAST_DIR = PROCESSED_DIR.parent / "raw" / "forecasts"

# Production days D to run, both included.
FIRST_DAY = datetime.date(2026, 12, 5)
LAST_DAY = datetime.date(2026, 12, 18)

# Choose what to run.
RUN_14D = True
RUN_2D = True


def area_peak(result, column):
    """Highest quarter for the whole area in the W90 outcome, in kW.

    """
    margin = result["w90"] - result["power"]
    return (result[column] + margin).groupby(result["time"]).sum().max()


def run_day(day, horizon):
    """Optimise one day D for horizon "14d" or "2d" and save the output file.

    Skips the day with a message if the load forecast or the price forecast is missing.
    Example: run_day(datetime.date(2026, 12, 7), "2d")
    """
    if horizon == "14d":
        forecast_path = FORECAST_DIR / "14d" / f"forecast_14d_{day.isoformat()}.csv"
        make_output = make_output_14d
    else:
        forecast_path = FORECAST_DIR / "2d" / f"forecast_{day.isoformat()}.csv"
        make_output = make_output_2d

    try:
        # Check the load forecast first, so a missing file gives a short message
        if not forecast_path.exists():
            raise FileNotFoundError(f"No {horizon} load forecast for {day}: {forecast_path}")
        price = load_price_forecast(day, horizon)
        result = optimize_cost(load_load_forecast(forecast_path), price)
        print(make_output(result, price, day))
    except FileNotFoundError as error:
        print(f"Skipped {horizon} {day}: {error}")
        return

    print(f"Saved data/processed/optimization_{horizon}_{day}.csv")
    print(f"Peak: {area_peak(result, 'power'):.2f} kW -> {area_peak(result, 'optimized_kw'):.2f} kW")


day = FIRST_DAY
while day <= LAST_DAY:
    if RUN_14D:
        run_day(day, "14d")
    if RUN_2D:
        run_day(day, "2d")
        try:
            print(make_plan_delta(day))
            print(f"Saved data/processed/plan_delta_{day}.csv")
        except FileNotFoundError as error:
            print(f"Skipped plan_delta {day}: {error}")
    day += datetime.timedelta(days=1)
