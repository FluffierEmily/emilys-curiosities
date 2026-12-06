"""Read the CPS ASEC 2026 columns the cost model needs and save them as one pickle.

Usage: python load_asec.py pppub26.csv hhpub26.csv FY2026_FMR_50_county.xlsx asec.pkl

- pppub26.csv / hhpub26.csv: Census CPS ASEC 2026 public-use person and household files
  https://www2.census.gov/programs-surveys/cps/datasets/2026/march/asecpub26csv.zip
- FY2026_FMR_50_county.xlsx: HUD FY2026 50th-percentile rents by county
  https://www.huduser.gov/portal/datasets/50thper/FY2026_FMR_50_county.xlsx
"""
import sys

import numpy as np
import pandas as pd

pp_path, hh_path, hud_path, out_path = sys.argv[1:5]

PERSON = [
    "PH_SEQ", "A_LINENO", "A_SPOUSE", "A_AGE", "PTOTVAL", "PEARNVAL", "MARSUPWT", "UC_VAL", "SS_VAL",
    "SSI_VAL", "TAX_ID", "PEPAR1", "PEPAR2", "WKSWORK", "SEMP_VAL", "FRSE_VAL", "WSAL_VAL",
    "NOW_COV", "NOW_MCAID", "NOW_MCARE", "SPM_ID", "SPM_HEAD", "SPM_CAPHOUSESUB", "SPM_WEIGHT",
    "SPM_TENMORTSTATUS", "PRDISFLG", "PEDISREM", "PEDISPHY", "PEDISDRS", "PEDISOUT", "VET_VAL",
]
HOUSEHOLD = ["H_SEQ", "GESTFIPS", "GTCO", "H_TENURE", "HPUBLIC", "HLORENT"]

p = pd.read_csv(pp_path, usecols=PERSON)
h = pd.read_csv(hh_path, usecols=HOUSEHOLD)
df = p.merge(h, left_on="PH_SEQ", right_on="H_SEQ", how="left")

# HUD 50th-percentile monthly gross rent by bedroom count (0-4), for the person's county where the CPS
# identifies it, otherwise the population-weighted mean over the state's counties.
hud = pd.read_excel(hud_path)  # New England rows are towns; they average into their county
hud["fips"] = hud.state_code * 1000 + hud.county_code
rent_cols = [f"rent_50_{b}" for b in range(5)]
cty = hud.groupby("fips").apply(
    lambda g: pd.Series(np.average(g[rent_cols], weights=g.pop2023.clip(lower=1), axis=0), index=rent_cols),
    include_groups=False,
)
st = hud.groupby("state_code").apply(
    lambda g: pd.Series(np.average(g[rent_cols], weights=g.pop2023.clip(lower=1), axis=0), index=rent_cols),
    include_groups=False,
)
df["fips"] = df.GESTFIPS * 1000 + df.GTCO
by_cty = cty.reindex(df.fips.where(df.GTCO > 0)).to_numpy()
by_st = st.reindex(df.GESTFIPS).to_numpy()
rents = np.where(np.isnan(by_cty), by_st, by_cty)
for b in range(5):
    df[f"hud50_{b}"] = rents[:, b]
df["county_matched"] = (df.GTCO > 0) & ~np.isnan(by_cty[:, 1])

df.drop(columns=["H_SEQ", "fips"]).to_pickle(out_path)
w = df.MARSUPWT / 100
print(df.shape, "county-matched share (persons):", round(np.average(df.county_matched, weights=w), 3))
print("pop-weighted 1-BR rent, persons:", round(np.average(df.hud50_1, weights=w)))
