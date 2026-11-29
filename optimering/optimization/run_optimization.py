# Run the load optimisation for one production day D.
# Change the settings below and run this file (right-click -> Run in PyCharm).
#   14d: run 14 days before D, needs only the load forecast.
#   2d:  run 2 days before D, needs the load forecast, price_2d_<D>.csv
#        (run the price model first) and optimization_14d_<D>.csv.

import datetime

from optimering.optimization.config import PROCESSED_DIR
from optimering.optimization.load_inputs import load_load_forecast, load_price_forecast
from optimering.optimization.optimize import optimize_cost, optimize_peak
from optimering.optimization.outputs import make_output_14d, make_output_2d

RAW_DIR = PROCESSED_DIR.parent / "raw"

# Production day D and the load forecast for each horizon.
DAY = datetime.date(2026, 12, 1)
FORECAST_14D = RAW_DIR / "message.txt"
FORECAST_2D = RAW_DIR / "message.txt"

# Choose what to run.
RUN_14D = True
RUN_2D = True


def area_peak(result, column):
    """Highest quarter for the whole area in the W90 outcome, in kW.

    Example:
        area_peak(result, "power")         -> peak before optimisation
        area_peak(result, "optimized_kw")  -> peak after optimisation
    """
    margin = result["w90"] - result["power"]
    return (result[column] + margin).groupby(result["time"]).sum().max()


if RUN_14D:
    result = optimize_peak(load_load_forecast(FORECAST_14D))
    print(make_output_14d(result, DAY))
    print(f"Saved data/processed/optimization_14d_{DAY}.csv")
    print(f"Peak: {area_peak(result, 'power'):.2f} kW -> {area_peak(result, 'optimized_kw'):.2f} kW")

if RUN_2D:
    price = load_price_forecast(DAY)
    result = optimize_cost(load_load_forecast(FORECAST_2D), price)
    print(make_output_2d(result, price, DAY))
    print(f"Saved data/processed/optimization_2d_{DAY}.csv")
    print(f"Peak: {area_peak(result, 'power'):.2f} kW -> {area_peak(result, 'optimized_kw'):.2f} kW")
