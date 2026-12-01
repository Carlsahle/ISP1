import pandas as pd

from baseline import make_forecast

def evaluation(history, day):
    forecast = make_forecast(history, day)
    
    mask = history["tid"].dt.normalize() == pd.Timestamp(day)
    day_rows = history[mask]
    joined = forecast.merge(day_rows, on=["foretag", "tid"], suffixes=("_forecast", "_actual"))

    power = joined["kw_forecast"]
    real_power = joined["kw_actual"]

    joined["error"] = (power - real_power).abs() 

    return joined