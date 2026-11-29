"""Write the optimisation results to CSV files in data/processed"""

import pandas as pd

from optimering.optimization.config import PROCESSED_DIR

# The forecast has two decimals
DECIMALS = 2


def make_output_14d(result, day):
    """Save the 14d optimisation as data/processed/optimization_14d_<D>.csv.

    """
    output = pd.DataFrame({
        "company_id": result["company_id"],
        "time": [t.isoformat() for t in result["time"]],
        "optimized_kw": result["optimized_kw"].round(DECIMALS),
        "optimization_delta_kw": (result["optimized_kw"] - result["power"]).round(DECIMALS),
    })

    PROCESSED_DIR.mkdir(parents=True, exist_ok=True)
    output.to_csv(PROCESSED_DIR / f"optimization_14d_{day.isoformat()}.csv", index=False)
    return output


def make_output_2d(result, price, day):
    """Save the 2d optimisation as data/processed/optimization_2d_<D>.csv.

    """
    path_14d = PROCESSED_DIR / f"optimization_14d_{day.isoformat()}.csv"
    if not path_14d.exists():
        raise FileNotFoundError(f"No 14d plan for {day}, run the 14d optimisation first: {path_14d}")

    output = pd.DataFrame({
        "company_id": result["company_id"],
        "time": [t.isoformat() for t in result["time"]],
        "optimized_kw": result["optimized_kw"].round(DECIMALS),
        "optimization_delta_kw": (result["optimized_kw"] - result["power"]).round(DECIMALS),
    })

    # Both files write time with isoformat(), so the strings can be matched directly.
    plan_14d = pd.read_csv(path_14d)[["company_id", "time", "optimized_kw"]]
    plan_14d = plan_14d.rename(columns={"optimized_kw": "optimized_14d_kw"})
    output = output.merge(plan_14d, on=["company_id", "time"], how="left")

    # A missing 14d row would give an empty plan_delta, so stop instead.
    if output["optimized_14d_kw"].isna().any():
        missing = output.loc[output["optimized_14d_kw"].isna(), ["company_id", "time"]]
        raise ValueError(f"{len(missing)} rows have no 14d plan, first: {missing.iloc[0].tolist()}")

    output["plan_delta_kw"] = (output["optimized_kw"] - output["optimized_14d_kw"]).round(DECIMALS)
    output["price_sek_kwh"] = result["time"].map(price).to_numpy()
    output = output.drop(columns="optimized_14d_kw")

    PROCESSED_DIR.mkdir(parents=True, exist_ok=True)
    output.to_csv(PROCESSED_DIR / f"optimization_2d_{day.isoformat()}.csv", index=False)
    return output
