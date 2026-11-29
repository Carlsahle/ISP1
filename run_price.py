# Run the 2-day price forecast and/or the evaluation.
# Change the dates below and run this file (right-click -> Run in PyCharm).

import datetime

from optimering.price_model.evaluate_price import evaluate
from optimering.price_model.get_grid_price import update_price_file
from optimering.price_model.get_weather import update_weather_file
from optimering.price_model.price_model import forecast_price_2d

# Day D to forecast. Run on D-2 after 13:00.
FORECAST_DAY = datetime.date(2026, 12, 1)

# Period to evaluate. EVALUATE_END must be at most today minus 5 days.
EVALUATE_START = datetime.date(2026, 9, 18)
EVALUATE_END = datetime.date(2026, 11, 17)

# Choose what to run.
RUN_FORECAST = True
RUN_EVALUATION = False

if RUN_FORECAST:
    forecast = forecast_price_2d(FORECAST_DAY)
    print(forecast)
    print(f"Saved data/processed/price_2d_{FORECAST_DAY}.csv")

if RUN_EVALUATION:
    update_price_file()
    update_weather_file()
    evaluate(EVALUATE_START, EVALUATE_END)
