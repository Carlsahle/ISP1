"""Settings for the load optimisation"""

from pathlib import Path

# Folder where the price model writes price_2d_<D>.csv and where our outputs go.
PROCESSED_DIR = Path(__file__).parent.parent.parent / "data" / "processed"

# How much a company may move its load up or down in each quarter (0.15 = ±15 %).
FLEX = 0.15

# Maximum allowed peak for the whole area in kW. Not the real grid limit: chosen
# from the data so the limit can be met on every day with ±15 % flex, but forces
# a real cut on weekdays.
# It is applied to the peak in the W90 outcome on purpose, so the grid limit
# holds even if every company ends up at its high forecast.
A_MAX_KW = 1500

# Cost of the area's peak in SEK per kW (lambda). Placeholder until we know the
# grid operator's power tariff. It must be expressed per day, since the energy
# cost in the 2d model is the cost for one day.
PEAK_COST_SEK_PER_KW = 1.0

# Penalty in SEK per kW the peak goes over A_MAX_KW in the 2d model. Much higher
# than the energy and peak costs, so the limit is always kept when it can be.
OVER_LIMIT_PENALTY = 1000.0

# Small weight on the total moved load. It does not change the optimal peak or
# cost, but among equally good solutions it picks the one that moves the least.
EPSILON = 1e-4

# Naturvårdsverket, Klimatklivet: 59 g CO2e/kWh for electricity (Nordic mix)
CO2_KG_PER_KWH = 0.059
