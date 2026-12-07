"""Write the optimisation results to CSV files in data/processed"""

import pandas as pd

from optimering.optimization.config import CO2_KG_PER_KWH, PROCESSED_DIR
from optimering.price_model.get_grid_price import SWEDISH_TZ

# The forecast has two decimals
DECIMALS = 2

# Swedish local time without offset, same as the load forecast files: 2024-03-12 08:00:00.
# The repeated 02:00 hour in October can't be told apart in this format: both
# 02:00 quarters are written as "... 02:00:00", the first is summer and the second winter time.
TIME_FORMAT = "%Y-%m-%d %H:%M:%S"


def daily_totals(result, price):
    """Price per quarter and daily totals per company, repeated on each of the company's rows.

    Energy = sum power * 0.25, cost = sum price * power * 0.25 (before = forecast,
    after = optimized), CO2 = energy * CO2_KG_PER_KWH. The optimisation keeps each
    company's daily energy, so energy and CO2 are the same before and after.
    Returns a DataFrame with the same index as result.
    """
    row_price = result["time"].map(price)
    rows = pd.DataFrame({
        "company_id": result["company_id"],
        "energy": result["power"] * 0.25,
        "cost_before": row_price * result["power"] * 0.25,
        "cost_after": row_price * result["optimized_kw"] * 0.25,
    })
    per_company = rows.groupby("company_id").transform("sum")

    return pd.DataFrame({
        "price_sek_kwh": row_price.round(4),
        "day_energy_kwh": per_company["energy"].round(DECIMALS),
        "day_cost_before_sek": per_company["cost_before"].round(DECIMALS),
        "day_cost_after_sek": per_company["cost_after"].round(DECIMALS),
        "day_co2_kg": (per_company["energy"] * CO2_KG_PER_KWH).round(DECIMALS),
    })


def make_output_14d(result, price, day):
    """Save the 14d optimisation as data/processed/optimization_14d_<D>.csv.

    """
    output = pd.DataFrame({
        "company_id": result["company_id"],
        "time": result["time"].dt.tz_convert(SWEDISH_TZ).dt.strftime(TIME_FORMAT),
        "optimized_kw": result["optimized_kw"].round(DECIMALS),
        "optimization_delta_kw": (result["optimized_kw"] - result["power"]).round(DECIMALS),
    })
    totals = daily_totals(result, price)
    output[totals.columns] = totals.to_numpy()

    PROCESSED_DIR.mkdir(parents=True, exist_ok=True)
    output.to_csv(PROCESSED_DIR / f"optimization_14d_{day.isoformat()}.csv", index=False)
    return output


def make_output_2d(result, price, day):
    """Save the 2d optimisation as data/processed/optimization_2d_<D>.csv.

    """
    output = pd.DataFrame({
        "company_id": result["company_id"],
        "time": result["time"].dt.tz_convert(SWEDISH_TZ).dt.strftime(TIME_FORMAT),
        "optimized_kw": result["optimized_kw"].round(DECIMALS),
        "optimization_delta_kw": (result["optimized_kw"] - result["power"]).round(DECIMALS),
    })
    totals = daily_totals(result, price)
    output[totals.columns] = totals.to_numpy()

    PROCESSED_DIR.mkdir(parents=True, exist_ok=True)
    output.to_csv(PROCESSED_DIR / f"optimization_2d_{day.isoformat()}.csv", index=False)
    return output


def make_plan_delta(day):
    """Save the change from the 14d plan to the 2d plan as data/processed/plan_delta_<D>.csv.

    Reads optimization_14d_<D>.csv and optimization_2d_<D>.csv and writes
    company_id, time, plan_delta_kw = 2d optimized_kw - 14d optimized_kw.
    Example: make_plan_delta(datetime.date(2026, 12, 7))
    """
    path_14d = PROCESSED_DIR / f"optimization_14d_{day.isoformat()}.csv"
    path_2d = PROCESSED_DIR / f"optimization_2d_{day.isoformat()}.csv"
    for path in (path_14d, path_2d):
        if not path.exists():
            raise FileNotFoundError(f"Can't make plan_delta for {day}, file missing: {path}")

    plan_14d = pd.read_csv(path_14d)[["company_id", "time", "optimized_kw"]]
    plan_2d = pd.read_csv(path_2d)[["company_id", "time", "optimized_kw"]]

    # Both files write time with TIME_FORMAT, so the strings can be matched directly.
    # In October the 02:00 hour occurs twice with the same string, so also match on
    # which occurrence it is (0 = first, 1 = second). Both files are in time order.
    keys = ["company_id", "time", "occurrence"]
    plan_14d["occurrence"] = plan_14d.groupby(["company_id", "time"]).cumcount()
    plan_2d["occurrence"] = plan_2d.groupby(["company_id", "time"]).cumcount()
    merged = plan_2d.merge(plan_14d, on=keys, how="left", suffixes=("_2d", "_14d"))

    # A missing 14d row would give an empty plan_delta, so stop instead.
    if merged["optimized_kw_14d"].isna().any():
        missing = merged.loc[merged["optimized_kw_14d"].isna(), ["company_id", "time"]]
        raise ValueError(f"{len(missing)} rows have no 14d plan, first: {missing.iloc[0].tolist()}")

    output = pd.DataFrame({
        "company_id": merged["company_id"],
        "time": merged["time"],
        "plan_delta_kw": (merged["optimized_kw_2d"] - merged["optimized_kw_14d"]).round(DECIMALS),
    })
    output.to_csv(PROCESSED_DIR / f"plan_delta_{day.isoformat()}.csv", index=False)
    return output
