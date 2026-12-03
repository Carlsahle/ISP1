# Run the 2-day and 14-day price forecasts and/or their evaluations.
# Change the dates below and run this file (right-click -> Run in PyCharm).

import datetime

from optimering.price_model.evaluate_price import evaluate, evaluate_14d
from optimering.price_model.get_grid_price import update_price_file
from optimering.price_model.get_weather import update_weather_file
from optimering.price_model.price_model import forecast_price_14d, forecast_price_2d

# Day D to forecast. Run on D-2 after 13:00.
FORECAST_DAY = datetime.date(2026, 12, 1)

# Day D for the 14-day forecast. Run on D-14 after 13:00.
FORECAST_DAY_14D = datetime.date(2026, 12, 16)

# Period to evaluate. EVALUATE_END must be at most today minus 5 days.
EVALUATE_START = datetime.date(2026, 9, 18)
EVALUATE_END = datetime.date(2026, 11, 17)

# Choose what to run.
RUN_FORECAST = False
RUN_EVALUATION = True
RUN_FORECAST_14D = False
RUN_EVALUATION_14D = True

if RUN_FORECAST:
    forecast = forecast_price_2d(FORECAST_DAY)
    print(forecast)
    print(f"Saved data/processed/price_2d_{FORECAST_DAY}.csv")

if RUN_EVALUATION:
    update_price_file()
    update_weather_file()
    evaluate(EVALUATE_START, EVALUATE_END)

if RUN_FORECAST_14D:
    forecast = forecast_price_14d(FORECAST_DAY_14D)
    print(forecast)
    print(f"Saved data/processed/price_14d_{FORECAST_DAY_14D}.csv")

if RUN_EVALUATION_14D:
    update_price_file()
    evaluate_14d(EVALUATE_START, EVALUATE_END)
