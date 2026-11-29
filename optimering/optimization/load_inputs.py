"""Load the inputs to the optimisation: load forecast and price forecast"""

import pandas as pd

from optimering.optimization.config import PROCESSED_DIR
from optimering.price_model.get_grid_price import SWEDISH_TZ


REQUIRED_COLUMNS = ["company_id", "time", "power", "w90"]


def load_load_forecast(path):
    """Read a load forecast CSV with one row per company and quarter.
    Returns a DataFrame with columns company_id, time, power and w90.

    Times with an offset are converted to Swedish time. Times without an
    offset are read as Swedish local time. A file that mixes both is an error.

    Example:
        "2026-12-01T08:00:00+01:00" -> 2026-12-01 08:00:00+01:00
        "2026-12-01 08:00:00"       -> 2026-12-01 08:00:00+01:00
    """

    #Get forecast
    forecast = pd.read_csv(path)

    #If data missing then error
    missing = [column for column in REQUIRED_COLUMNS if column not in forecast.columns]
    if missing:
        raise ValueError(f"{path} is missing columns: {missing}")

    # Does each time end with an offset such as +01:00, +0100 or Z?
    has_offset = forecast["time"].astype(str).str.strip().str.contains(r"(?:Z|[+-]\d{2}:?\d{2})$")

    # Handle winter and summer time
    if has_offset.all():
        times = pd.to_datetime(forecast["time"], utc=True)
        forecast["time"] = times.dt.tz_convert(SWEDISH_TZ)
    elif not has_offset.any():
        # Raises for times that do not exist or occur twice when the clocks change
        times = pd.to_datetime(forecast["time"])
        forecast["time"] = times.dt.tz_localize(SWEDISH_TZ)
    else:
        first = forecast.loc[~has_offset, "time"].iloc[0]
        raise ValueError(f"{path} mixes times with and without offset, first without: {first}")

    # Keep required columns and sort by company and time
    forecast = forecast[REQUIRED_COLUMNS]
    forecast = forecast.sort_values(["company_id", "time"]).reset_index(drop=True)
    return forecast


def load_price_forecast(day):
    """
    Read the 2-day electricity price forecast for day D.
    Returns a Series with timestamps as index and prices in SEK/kWh.
    """

    #Get correct filepath and check for forecast
    path = PROCESSED_DIR / f"price_2d_{day.isoformat()}.csv"
    if not path.exists():
        raise FileNotFoundError(f"No price forecast for {day}, run the price model first: {path}")

    prices = pd.read_csv(path)

    # Handle winter and summer time
    times = pd.to_datetime(prices["ts"], utc=True)
    prices["time"] = times.dt.tz_convert(SWEDISH_TZ)

    price = prices.set_index("time")["price_sek_kwh"]
    return price
