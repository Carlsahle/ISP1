"""Optimise the companies' load: lowest cost (14d and 2d) or lowest peak (optimize_peak).

Notation: i = company, t = quarter, f = forecast power (kW), m = w90 - power,
x = optimised power (kW, chosen by the solver), P = area peak in the W90 outcome.

Constraints (build_load_model):
    (1) (1 - FLEX)*f <= x <= (1 + FLEX)*f     max 15 % change; f = 0 gives x = 0
    (2) sum_t x[i,t] = sum_t f[i,t]           each company keeps its own daily energy
    (3) sum_i (x[i,t] + m[i,t]) <= P          P lies above every quarter

Objectives:
    optimize_peak:  min  P + EPSILON * sum|x - f|
    optimize_cost:  min  sum_t price*0.25*sum_i x  +  lambda*P  +  OVER_LIMIT_PENALTY*over  +  EPSILON * sum|x - f|
                    with P - over <= A_MAX_KW, lambda = peak_cost_sek_per_kw

Linear tricks: minimising P makes it equal to the highest quarter. |x - f| is a helper
variable d with d >= x - f and d >= f - x. The small EPSILON term picks, among equally
good solutions, the one that moves the least load.
"""

import pulp

from optimering.optimization.config import (
    A_MAX_KW, EPSILON, FLEX, OVER_LIMIT_PENALTY, PEAK_COST_SEK_PER_KW,
)


def build_load_model(forecast, name):
    """
       Build the linear programming model shared by the 14d and 2d optimizations.

       Each row represents one company and quarter. The model creates variables
       for optimized power, power deviations and the maximum total power.

       Returns:
           problem: The linear optimization problem.
           x: Optimized power variables.
           deviation: Absolute power deviation variables.
           peak: Maximum total power variable.
       """

    problem = pulp.LpProblem(name, pulp.LpMinimize)
    f = forecast["power"] #forecast power
    m = forecast["w90"] - forecast["power"]  # margin to the w90 outcome

    x = {} #dictionary of optimized power values
    deviation = {} #dictionary of power deviation from forecast

    #Create optimization variables for each company per quarter
    for k in forecast.index:

        # Allow the optimized power to vary within the FLEX limit
        # (1 - FLEX) * f <= x <= (1 + FLEX) * f
        x[k] = problem.add_variable(f"x_{k}", lowBound=(1 - FLEX) * f[k], upBound=(1 + FLEX) * f[k])

        # d >= |x - f|  via  d >= x - f  and  d >= f - x
        power_difference = x[k] - f[k]
        # Calculate the absolute change from the original forecast
        deviation[k] = problem.add_variable(f"deviation_{k}", lowBound=0)
        # Constraints for the absolute power deviation
        problem += deviation[k] >= power_difference
        problem += deviation[k] >= -power_difference

    # Keep the total energy unchanged for each company
    # sum_t x[i,t] = sum_t f[i,t]
    for company, rows in forecast.groupby("company_id").groups.items():
        problem += pulp.lpSum(x[k] for k in rows) == f[rows].sum(), f"energy_{company}"

    # Limit the total power including w90 margins for every quarter
    # sum_i (x[i,t] + m[i,t]) <= P
    peak = problem.add_variable("peak", lowBound=0) #maximum total power
    for number, rows in enumerate(forecast.groupby("time").groups.values()):
        problem += pulp.lpSum(x[k] + m[k] for k in rows) <= peak, f"peak_{number}"

    return problem, x, deviation, peak


def solve_load_model(problem, forecast, x):
    """Solve the problem and return forecast with a new column optimized_kw."""

    # Solve the optimization problem using HiGHS
    stats = problem.solve(pulp.HiGHS(msg=False))

    # Stop if no optimal solution was found
    if stats.status != pulp.LpSolveStatus.Optimal:
        raise RuntimeError(f"Optimisation '{problem.name}' failed: {stats.status.name}")

    # Add the optimized power values to the forecast
    result = forecast.copy()
    result["optimized_kw"] = [x[k].value() for k in forecast.index]
    return result


def optimize_peak(forecast):
    """Optimize the load 14 days before day D to minimize the total peak power.
       A small penalty is added to avoid unnecessary load changes"""
    # Create the optimization model and its constraints
    problem, x, deviation, peak = build_load_model(forecast, "peak_14d")

    # minimise P + epsilon * sum |x - f|
    problem += peak + EPSILON * pulp.lpSum(deviation.values())

    return solve_load_model(problem, forecast, x)


def optimize_cost(forecast, price, a_max_kw=A_MAX_KW, peak_cost_sek_per_kw=PEAK_COST_SEK_PER_KW):
    """
       Optimize company load before day D (14d or 2d) to minimize energy and peak costs.
       The model uses forecasted electricity prices while limiting peak power
       and unnecessary load changes. peak_cost_sek_per_kw is lambda, the cost per kW of peak.

       Returns the forecast with an additional column optimized_kw.
       """

    #Get the price for each quarter, stop if any data is missing
    row_price = forecast["time"].map(price)
    if row_price.isna().any():
        missing = forecast.loc[row_price.isna(), "time"].unique()
        raise ValueError(f"No price for {len(missing)} quarters, first: {missing[0]}")

    # Create the optimization model with the shared constraints
    problem, x, deviation, peak = build_load_model(forecast, "cost")

    # P - over <= A_MAX, over is heavily penalised.
    # A soft limit keeps the problem solvable on days the peak cannot get below A_MAX.
    over_limit = problem.add_variable("over_limit", lowBound=0)
    problem += peak - over_limit <= a_max_kw, "peak_limit"

    # Calculate total energy cost using price, power and quarter length (0.25 hours)
    energy_cost = pulp.lpSum(row_price[k] * 0.25 * x[k] for k in forecast.index)

    # Minimize energy cost, peak cost, kW over the limit and unnecessary load changes
    problem += (energy_cost + peak_cost_sek_per_kw * peak
                + OVER_LIMIT_PENALTY * over_limit + EPSILON * pulp.lpSum(deviation.values()))

    result = solve_load_model(problem, forecast, x)

    # Warn if the peak could not be kept under the limit
    if over_limit.value() > 1e-6:
        print(f"Warning: the peak is {over_limit.value():.2f} kW over A_MAX ({a_max_kw} kW)")
    return result
