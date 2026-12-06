"""Cost model for the dignity guarantee.

Usage: python cost_model.py asec.pkl [results.json] [plan.json]

It applies the package's rules to every person in the CPS ASEC 2026 public-use file (2025 incomes):

- N1 cash floor: a guarantee by household type (with the disability element), withdrawn at a phase-out rate,
  settled by quarter with a one-quarter carry and an annual limit (the rules in section 3.2 of the report).
  Earnings are withdrawn after income tax, payroll tax and the dignity levy at each phase's rates; other income
  (pensions, unemployment insurance, Social Security) after the income tax and levy it adds.
  Units whose adults are all 65 or older or disabled are paid the full standard; other units the phase's share.
- One behavioral model (`behave`) for costs and revenue together. Each unit's effective marginal rate (existing
  taxes + levy + floor withdrawal + housing contribution + health and child-care charges) and participation tax
  rate are measured numerically per dollar of labor cost (pay plus the employer's payroll tax), against today's
  rates (existing taxes only). Units on the floor or housing help change earnings with elasticity
  eh, others' taxable income with et; each unit stops working with a probability set by ep. Households are split
  into working and non-working copies (no random draw). The changed incomes then set the floor, housing help,
  owner element, senior element, the levy and the existing income, payroll and state taxes lost. Cases (eh, ep,
  et): low (0.08, 0.05, 0.12), central (0.15, 0.10, 0.25), high (0.30, 0.25, 0.40). The static result is kept.
- N3 housing guarantee: for every renting household, the gap between its rent and its contribution (30% of
  take-home income above its cash-floor guarantee, 50% above the floor's breakeven), before and after 9 million
  social homes let under N5's income-mix rule; the owner element for homeowners; the mortgage bridge.
- N6 and N7: head counts for the senior health top-up and school-age care; the households that come from private
  health cover into the public plan; the health and child-care charges above the point where help ends.
- Household formation: what it costs when adults who share a home move into homes of their own (`formation`).
- A distribution table of the floor, housing help and the levy by income decile and tenure (year-8 plan, static),
  and the land value tax bill and fall in plot value assigned to each owner household (`land_block`).

All money in the rules is in 2026 dollars and is deflated to 2025 dollars (CPI-U ratio 1.034) to meet 2025
incomes. Costs are shares of 2025 GDP, which the report applies to 2026 GDP ($33.06 trillion).
"""
import json
import math
import sys

import numpy as np
import pandas as pd

df = pd.read_pickle(sys.argv[1]).reset_index(drop=True)
OUT = sys.argv[2] if len(sys.argv) > 2 else "results.json"

GDP25 = 30861.3e9  # 2025 GDP (FRED GDPA)
CPI = 1.034  # CPI-U, Jan-Oct 2026 average over 2025 average (BLS via FRED CPIAUCNS)

# The plan by phase (the funded path at the central case).
#   scale         share of the adult amount paid to an adult with no other entitlement to more
#   scale_nw      share paid to each adult who is 65 or older (`age_full`) or meets the disability test, person by person
#   scale_child   share of the children's amounts (paid in full from launch; the child tax credit is folded in)
#   scale_job     share paid to an adult who drew unemployment benefit in the year (the stand-in for the 24 months
#                 after a job loss)
#   scale_parent  share paid to adults in a unit whose youngest child is aged `parent_child_age` or less (17 if absent)
#   allow_share   work allowance: the share of the gap between a unit's guarantee and its full standard that it may
#                 earn (take-home) before any of its floor is withdrawn or any rent contribution is due (0 in the plan)
#   levy, top     dignity levy: main rate from the first dollar and the rate above the start of the 32% bracket
#   emp_health    employers' health contribution, a flat rate on all pay
#   lvt, lvt_biz  land value tax rates on main homes (above the allowance) and on other land; inherit, rent75,
#                 wealth_plus: capital lines switched on in tables.py
_B = dict(scale=0.70, scale_nw=1.0, scale_child=1.0, scale_job=1.0, levy=0.27, top=0.15, allow=0.0, vat=0.0,
          emp_health=0.10, inherit=1)
PLAN = {
    "launch": dict(_B, levy=0.24, top=0.14, lvt=0.03, lvt_biz=0.05),
    "year4": dict(_B, lvt=0.05, lvt_biz=0.08, scale_parent=1.0, parent_child_age=5),
    "year6": dict(_B, lvt=0.05, lvt_biz=0.08, scale_parent=1.0, parent_child_age=5),
    "full": dict(_B, lvt=0.05, lvt_biz=0.08, scale_parent=1.0, rent75=1, wealth_plus=1),
    "steady": dict(_B, lvt=0.05, lvt_biz=0.08, scale_parent=1.0, rent75=1, wealth_plus=1),
}
if len(sys.argv) > 3:
    PLAN = json.load(open(sys.argv[3]))
# Variants. Of the year-8 plan: the levy's main rate 3 points higher; the full standard for every adult; the tier for
# people not expected to work applied by unit (every adult must qualify), as it was before; the plan without each of
# its own steps (children's amounts, the job-loss tier, the parents' tier); the remaining adults at each 5-point step.
# Of the year-15 plan: the steps that are not funded at the central case, one after another (the full tier from age
# 60; the work allowance; both; the full standard for every adult).
VARIANTS = {"full_levy30": dict(PLAN["full"], levy=PLAN["full"]["levy"] + 0.03),
            "full_100": dict(PLAN["full"], scale=1.0), "steady_100": dict(PLAN["steady"], scale=1.0),
            "full_unittier": dict(PLAN["full"], tier_unit=1),
            "full_nochild": dict(PLAN["full"], scale_child=PLAN["full"]["scale"], scale_parent=PLAN["full"]["scale"]),
            "full_nojob": dict(PLAN["full"], scale_job=PLAN["full"]["scale"]),
            "full_noparent": dict(PLAN["full"], scale_parent=PLAN["full"]["scale"]),
            "steady_60": dict(PLAN["steady"], age_full=60),
            "steady_allow": dict(PLAN["steady"], allow_share=1.0),
            "steady_allow_60": dict(PLAN["steady"], allow_share=1.0, age_full=60)}
VARIANT_PHASE = {k: ("steady" if k.startswith("steady") else "full") for k in VARIANTS}
# The floor for the remaining adults at every 5-point step, year-8 taxes, central case
STEPS = (0.70, 0.75, 0.80, 0.85, 0.90, 0.95)
for _s in STEPS:
    VARIANTS[f"full_s{round(_s * 100)}"] = dict(PLAN["full"], scale=_s)
    VARIANT_PHASE[f"full_s{round(_s * 100)}"] = "full"
CENTRAL_ONLY = {f"full_s{round(_s * 100)}" for _s in STEPS} | {"full_unittier", "full_nochild", "full_nojob", "full_noparent"}

# Full cash standard, 2026 dollars. Reproduces the cash needed when housing, health care and child care are
# provided in kind: single $22,800, parent + 1 child $31,200, couple $34,400, couple + 2 children $48,600.
ADULT, ALONE, CHILD1, CHILDN = 17200, 5600, 8400, 5800
# Disability element: 28% of a single adult's cash need ($22,823), the extra income a household with a
# work-limiting disability needs for the same living standard (National Disability Institute 2020). Paid in full
# from launch to adults 18-64 with a cognitive, ambulatory, self-care or independent-living difficulty and to
# adults 65+ with a self-care or independent-living difficulty (CPS disability questions).
DISABILITY = 6400
LEVY_ALLOW = (20000, 40000)  # single, married; the CBO surtax option's thresholds
LEVY_TOP = (201775, 403550)  # top band starts where the 32% income-tax bracket starts (2026 taxable income)
ETI = (0.12, 0.25, 0.40)  # elasticity of taxable income: low, central, high (Saez, Slemrod & Giertz 2012)
CBO_POINT = 1500 / 360000 * 100  # % of GDP a year from a 1-point surtax above the allowance (CBO via CRFB)

# Housing (2026 dollars). National HUD 50th-percentile vs ACS median gross rent by bedrooms (report section 1.2):
# sitting tenants pay less than the recent-mover median, so the central case scales HUD down by this ratio.
ACS_HUD = {1: 1362 / 1464, 2: 1563 / 1797, 3: 1760 / 2294, 4: 1760 / 2294}
COST_RENT_1BR = 1275 * 12  # midpoint of the $1,100-1,450 a month cost rent (report section 3.5)
BR_SCALE = {1: 1.0, 2: 1797 / 1464, 3: 2294 / 1464, 4: 2294 / 1464}  # HUD national medians by bedrooms
SOCIAL_HOMES = 9.0e6  # 6m new + 3m acquired by year 15 (report section 3.5)
HOUSING_SHARE, HOUSING_SHARE_ABOVE = 0.30, 0.50  # contribution rate up to / above the floor's breakeven
CAPTURE = 0.5  # central: allowance rents move half of the way from sitting-tenant rents to the frozen ceiling
# Owner element: ACS 2024 median selected owner costs without a mortgage ($664 a month: taxes, insurance,
# utilities, fees), uprated two years by CPI-U; the with-mortgage median is $2,035, so principal and interest are
# about $1,371 (2024). Both are scaled by local 2-bedroom median rent over the national $1,797.
OWNER_COST = 664 * 1.034 ** 2 * 12
MORTGAGE_PI = (2035 - 664) * 1.034 ** 2 * 12

w = (df.MARSUPWT / 100).to_numpy()
age = df.A_AGE.to_numpy()
adult = age >= 18
kid = ~adult
n = len(df)
months = np.arange(12)

# ---------------------------------------------------------------- assessment units (N1's unit rules)
# Married couples pool; adults 18-21 who live with a parent join the parent's unit; children join a parent's
# unit (or the first adult of their tax unit); every other adult is a unit alone.
hh, line, spouse = df.PH_SEQ.to_numpy(), df.A_LINENO.to_numpy(), df.A_SPOUSE.to_numpy()
adults_set = set(zip(hh[adult], line[adult]))
unit = np.empty(n, dtype=object)
for i in np.where(adult)[0]:
    s = spouse[i]
    if s > 0 and (hh[i], s) in adults_set:
        a, b = sorted([line[i], s])
        unit[i] = f"{hh[i]}_{a}_{b}"
    else:
        unit[i] = f"{hh[i]}_{line[i]}"
lookup = {(hh[i], line[i]): unit[i] for i in np.where(adult)[0]}
taxu = df.PH_SEQ.astype(str) + "_" + df.TAX_ID.astype(str)
first_adult = pd.Series(unit[adult], index=np.where(adult)[0]).groupby(taxu[adult].to_numpy()).first().to_dict()
par1, par2 = df.PEPAR1.to_numpy(), df.PEPAR2.to_numpy()
for i in np.where(kid)[0]:
    c = None
    for p in (par1[i], par2[i]):
        if p > 0 and (hh[i], p) in lookup:
            c = lookup[(hh[i], p)]
            break
    unit[i] = c or first_adult.get(taxu[i]) or f"{hh[i]}_k{line[i]}"
for i in np.where(adult & (age <= 21) & (spouse == 0))[0]:
    for p in (par1[i], par2[i]):
        if p > 0 and (hh[i], p) in lookup:
            unit[i] = lookup[(hh[i], p)]
            break
codes, uniq = pd.factorize(pd.Series(unit))
NU = len(uniq)
A = np.bincount(codes, weights=adult.astype(float), minlength=NU)
K = np.bincount(codes, weights=kid.astype(float), minlength=NU)
NMEM = np.bincount(codes, minlength=NU).astype(float)
# living alone: the unit's only adult is the household's only adult
hh_adults = pd.Series(adult.astype(float)).groupby(hh).transform("sum").to_numpy()
unit_hh_adults = np.zeros(NU)
unit_hh_adults[codes] = hh_adults
ALONE_U = (A == 1) & (unit_hh_adults == 1)
yes = lambda c: df[c].to_numpy() == 1
disabled = adult & np.where(age < 65, yes("PEDISREM") | yes("PEDISPHY") | yes("PEDISDRS") | yes("PEDISOUT"),
                            yes("PEDISDRS") | yes("PEDISOUT"))
DIS_U = np.bincount(codes, weights=disabled.astype(float), minlength=NU)
G_FULL = (ADULT * A + ALONE * ALONE_U + CHILD1 * (K >= 1) + CHILDN * np.clip(K - 1, 0, None)) / CPI
# Units in which every adult is 65 or older or meets the disability element's test. The plan sets the share of the
# standard person by person (adult_scale); NW_U is kept for the `tier_unit` variant, the rate check and the counts.
NW_U = (A > 0) & (np.bincount(codes, weights=(adult & ((age >= 65) | disabled)).astype(float), minlength=NU) >= A)
G_ADULTS = (ADULT * A + ALONE * ALONE_U) / CPI
G_DIS = DISABILITY * DIS_U / CPI


def pw(v):
    """Weighted total over persons of a unit-level amount (each member carries a share)."""
    return float((v[codes] / NMEM[codes] * w).sum())


# ---------------------------------------------------------------- monthly income patterns
E0 = df.PEARNVAL.to_numpy(float)
O0 = df.PTOTVAL.to_numpy(float) - E0  # all other money income, incl. UI, Social Security, SSI, pensions
UC = df.UC_VAL.to_numpy(float)
wk = df.WKSWORK.to_numpy()
mw = np.where(wk > 0, np.clip(np.round(wk / 52 * 12), 1, 12), 12).astype(int)
start = np.random.default_rng(7).integers(0, 12, n)
workmask = ((months[None, :] - start[:, None]) % 12) < mw[:, None]
nonwork = (~workmask).sum(1)


def person_months(E, O):
    em = np.where(workmask, (E / mw)[:, None], 0.0)
    ui = np.where(nonwork[:, None] > 0, np.where(~workmask, (UC / np.maximum(nonwork, 1))[:, None], 0.0), (UC / 12)[:, None])
    om = ((O - UC) / 12)[:, None] + ui
    return em, om


SENIOR_HEALTH = 5388  # Medicare Part B, supplemental cover and out-of-pocket, 65+, 2026 $ (report section 3.2)
senior_no_mcaid = (age >= 65) & (df.NOW_MCAID.to_numpy() == 2)
S65 = np.bincount(codes, weights=senior_no_mcaid.astype(float), minlength=NU)


# Taxes. 2026 federal rules (IRS): standard deduction $16,100 single / $32,200 married; brackets below (taxable
# income). State income tax is approximated at 4% of the same taxable amount; employee payroll tax is 7.65%.
MARRIED_U = np.bincount(codes, weights=(adult & (spouse > 0)).astype(float), minlength=NU) >= 2
ALLOW_U = np.where(MARRIED_U, LEVY_ALLOW[1], LEVY_ALLOW[0]) / CPI
TOP_U = np.where(MARRIED_U, LEVY_TOP[1], LEVY_TOP[0]) / CPI
SD_U = np.where(MARRIED_U, 32200, 16100) / CPI
RATES = np.array([0.10, 0.12, 0.22, 0.24, 0.32, 0.35, 0.37])
BRK = np.where(MARRIED_U[:, None], np.array([0, 24800, 100800, 211400, 403550, 512450, 768700]),
               np.array([0, 12400, 50400, 105700, 201775, 256225, 640600])) / CPI
BRK_HI = np.concatenate([BRK[:, 1:], np.full((NU, 1), np.inf)], axis=1)


def income_tax(x):
    """Federal income tax plus 4% state tax on a unit's gross taxable income x (2025 dollars)."""
    t = np.clip(x - SD_U, 0, None)
    fed = (RATES * np.clip(np.minimum(t[:, None], BRK_HI) - BRK, 0, None)).sum(1)
    return fed + 0.04 * t


def income_tax_rate(x):
    """Marginal federal + state income-tax rate at gross income x."""
    t = np.clip(x - SD_U, 0, None)
    i = (t[:, None] >= BRK).sum(1) - 1
    return np.where(t > 0, RATES[np.clip(i, 0, 6)] + 0.04, 0.0)


def lv(p):
    """(main rate, top rate, allowance multiplier) of a plan entry; a bare number is a flat levy."""
    if isinstance(p, dict):
        return p["levy"], p.get("top", p["levy"]), p.get("allow", 1.0)
    return p, p, 1.0


def levy_amt(base, p):
    L1, L2, al = lv(p)
    A = ALLOW_U * al
    return L1 * np.clip(np.minimum(base, TOP_U) - A, 0, None) + L2 * np.clip(base - np.maximum(TOP_U, A), 0, None)


def levy_rate(base, p):
    L1, L2, al = lv(p)
    return np.where(base <= ALLOW_U * al, 0.0, np.where(base <= TOP_U, L1, L2))


def take_home_share(ern, levy=0.0):
    tax = income_tax(ern) + 0.0765 * ern + levy_amt(ern, levy)
    return np.where(ern > 0, 1 - tax / np.maximum(ern, 1), 1.0)


# Other income in the levy's and income tax's base: all money income other than earnings, less SSI and half of
# Social Security (the levy's base; the income tax taxes up to 85% of Social Security, so this understates it).
SSI_P, SS_P = df.SSI_VAL.to_numpy(float), df.SS_VAL.to_numpy(float)


def other_take_home_share(ern, O, levy=0.0):
    """Share of a unit's other income left after the income tax and levy it adds on top of its earnings."""
    Ou = np.bincount(codes, weights=O, minlength=NU)
    tox = np.bincount(codes, weights=np.clip(O - SSI_P - 0.5 * SS_P, 0, None), minlength=NU)
    extra = income_tax(ern + tox) + levy_amt(ern + tox, levy) - income_tax(ern) - levy_amt(ern, levy)
    return np.where(Ou > 0, np.clip(1 - extra / np.maximum(Ou, 1), 0, 1), 1.0)


YOUNGEST = np.full(NU, 99.0)
np.minimum.at(YOUNGEST, codes, np.where(kid, age, 99.0))


class Tier:
    """A unit's guarantee before the disability element, with the share of the standard set person by person."""
    def __init__(self, full, adults, alone):
        self.full, self.adults, self.alone = full, adults, alone


def adult_scale(p):
    """Share of the adult amount paid to each person under a plan entry: `scale_nw` for an adult who is not expected
    to work (aged `age_full` or older, 65 unless the plan says otherwise, or meeting the disability test);
    `scale_job` for an adult who drew unemployment benefit in the year (the stand-in for a recent job loss);
    `scale_parent` for an adult in a unit whose youngest child is aged `parent_child_age` or less (17 unless the plan
    says otherwise); `scale` for every other adult."""
    s = p["scale"]
    kids_u = (YOUNGEST <= p.get("parent_child_age", 17))[codes]
    sc = np.where(kids_u, p.get("scale_parent", s), s)
    sc = np.where(UC > 0, np.maximum(sc, p.get("scale_job", s)), sc)
    nw = (age >= p.get("age_full", 65)) | disabled
    if p.get("tier_unit"):  # the earlier rule: only where every adult in the unit qualifies
        nw = nw & NW_U[codes]
    return np.where(nw, np.maximum(sc, p.get("scale_nw", s)), sc) * adult


def unit_scale(p):
    """The guarantee of each unit under a plan entry (a Tier). Adult amounts follow each adult's own share
    (`adult_scale`); the living-alone amount follows the single adult's; children's amounts are paid at
    `scale_child` (default: `scale`), or at `scale_nw` where no adult in the unit is expected to work."""
    sa = adult_scale(p)
    a_sum = np.bincount(codes, weights=sa, minlength=NU)
    alone = np.where(A > 0, a_sum / np.maximum(A, 1), p["scale"])  # used for one-adult units only
    nw_all = (A > 0) & (np.bincount(codes, weights=(adult & ((age >= p.get("age_full", 65)) | disabled)).astype(float), minlength=NU) >= A)
    sk = np.where(nw_all, max(p.get("scale_child", p["scale"]), p.get("scale_nw", p["scale"])), p.get("scale_child", p["scale"]))
    adults = (ADULT * a_sum + ALONE * ALONE_U * alone) / CPI
    full = adults + (CHILD1 * (K >= 1) + CHILDN * np.clip(K - 1, 0, None)) * sk / CPI
    return Tier(full, adults, alone)


def guarantee(scale=1.0, kids=True, vat=0.0, disability=True):
    """The unit's guarantee: phase-scaled elements plus the disability element, raised by the VAT's price effect.
    scale is a number or one value per unit."""
    if isinstance(scale, Tier):
        return ((scale.full if kids else scale.adults) + (G_DIS if disability else 0.0)) * (1 + vat)
    return ((G_FULL if kids else G_ADULTS) * scale + (G_DIS if disability else 0.0)) * (1 + vat)


def work_allowance(p, G):
    """Take-home pay a unit keeps before any of its floor is withdrawn: `allow_share` of the gap between its
    guarantee and its full standard (0 = none)."""
    a = p.get("allow_share", 0.0) if isinstance(p, dict) else 0.0
    return a * np.clip(guarantee(1.0) - G, 0, None) if a else np.zeros(NU)


def floor_cost(E, O, scale=1.0, te=0.5, to=0.5, kids=True, gdpmult=1.0, senior_health=False, net=True, vat=0.0,
               levy=0.0, disability=True):
    """N1 with quarterly settlement, a one-quarter carry and the annual limit.

    net=True withdraws the floor from take-home pay (earnings after income tax, payroll tax and the levy) and from
    other income after the income tax and levy it adds; net=False withdraws it from gross income."""
    G = guarantee(scale, kids, vat, disability)
    if senior_health:  # N6's Medicare element, withdrawn with the floor (health care is VAT-exempt)
        G = G + SENIOR_HEALTH / CPI * S65
    em, om = person_months(E, O)
    ern = np.zeros(NU)
    np.add.at(ern, codes, np.where(adult, E, 0.0))
    th = take_home_share(ern, levy) if net else np.ones(NU)
    tho = other_take_home_share(ern, O, levy) if net else np.ones(NU)
    em = em * th[codes][:, None]
    om = om * tho[codes][:, None]
    wa = work_allowance(levy, guarantee(scale, True, vat, True))
    eum, oum = np.zeros((NU, 12)), np.zeros((NU, 12))
    np.add.at(eum, codes, em)
    np.add.at(oum, codes, om)
    # amount withdrawn from the guarantee, by month; the work allowance is spread over the year
    cm = te * (np.clip(eum - (wa / 12)[:, None], 0, None) if wa.any() else eum) + to * oum
    yinc = np.zeros(NU)
    np.add.at(yinc, codes, E * th[codes] + O * tho[codes])  # take-home income (gross if net=False)
    floor_cost.kept = np.minimum(np.clip(eum.sum(1), 0, None), wa)  # take-home pay inside the work allowance
    C = np.clip(cm.sum(1), 0, None)
    annual = np.clip(G - C, 0, None)
    q = cm.reshape(NU, 4, 3).sum(2)
    gq = (G / 4)[:, None]
    carry = np.roll(np.clip(q - gq, 0, None), 1, axis=1)  # last quarter's excess counts once
    ent = np.clip(gq - (q + carry), 0, None).sum(1)
    paid = np.minimum(ent, np.clip(G - 2 / 3 * C, 0, None))  # annual limit: zero at 1.5 x breakeven
    has_e = ern > 0
    D = GDP25 * gdpmult / 100
    tot = pw(paid)
    rec = (w * adult * (paid[codes] > 0)).sum()
    earners = w * adult * (E > 0)
    return dict(
        annual=pw(annual) / D,
        paid=tot / D,
        earn_share=pw(np.where(has_e, paid, 0.0)) / tot,
        recip_adults_m=rec / 1e6,
        recip_share=rec / (w * adult).sum(),
        avg_per_recip_adult_2026=tot / rec * CPI,
        earners_in_phaseout_m=float((earners * ((annual > 0) & has_e)[codes]).sum() / 1e6),
        earners_m=float(earners.sum() / 1e6),
    ), paid, yinc, ern, G


# ---------------------------------------------------------------- the dignity levy's yield
# Each unit's levy base is its money income less SSI and half of Social Security (2025 dollars). Its existing
# marginal tax rate t0 is the federal bracket rate plus 4% state tax, plus, on the earnings share of its income,
# payroll tax (15.3% employer and employee below the $184,500 Social Security wage base per earner, 2.9% above,
# +0.9% above $200,000 single / $250,000 married) and, on the rest, the 3.8% net investment income tax above the
# same thresholds (IRS Topic 751). With an elasticity of taxable income e, the levy moves reported income from y
# to y1 = y x ((1 - t0 - levy rate) / (1 - t0))^e. Net yield = levy on y1 - t0 x (y - y1): the levy collected on
# the smaller base, less the existing income, payroll and state tax lost on the income that disappears. CPS money
# income is scaled to CBO's base: the CPS gives a 1-point surtax above $20,000 / $40,000 a yield of K_CBO times
# CBO's (computed below).
OTHER_LB = df.PTOTVAL.to_numpy(float) - E0 - SSI_P - 0.5 * SS_P
NIIT_T = np.where(MARRIED_U, 250000, 200000) / CPI


def levy_score(E, p, e=0.25, gdpmult=1.0):
    y = np.clip(np.bincount(codes, weights=E + OTHER_LB, minlength=NU), 0, None)
    eu = np.bincount(codes, weights=np.where(adult, np.clip(E, 0, None), 0.0), minlength=NU)
    ne = np.maximum(np.bincount(codes, weights=(adult & (E > 0)).astype(float), minlength=NU), 1)
    pay = np.where(eu / ne < 184500 / CPI, 0.153, 0.029) + np.where(eu > NIIT_T, 0.009, 0.0)
    se = np.where(y > 0, np.clip(eu / np.maximum(y, 1), 0, 1), 0.0)
    t0 = income_tax_rate(y) + se * pay + (1 - se) * np.where(y > NIIT_T, 0.038, 0.0)
    m = levy_rate(y, p)
    y1 = y * (np.clip(1 - t0 - m, 0.01, None) / (1 - t0)) ** e
    D = GDP25 * gdpmult / 100 / K_CBO
    mech, after, lost = pw(levy_amt(y, p)) / D, pw(levy_amt(y1, p)) / D, pw(t0 * (y - y1)) / D
    return dict(mech=mech, after=after, lost=lost, net=after - lost)


K_CBO = 1.0
K_CBO = CBO_POINT / levy_score(np.where(adult, np.clip(E0, 0, None), E0), 0.01, e=0.0)["mech"]


# ---------------------------------------------------------------- AI scenarios (labor share down 15 points)
def scenario(mode):
    e = np.where(adult, np.clip(E0, 0, None), E0)
    r = np.random.default_rng(42)
    if mode == "S1":  # every worker's earnings fall 25%
        return np.where(adult, e * 0.75, e), 1.0
    if mode in ("S2", "S4"):  # a random quarter of workers lose all earnings
        lose = adult & (e > 0) & (r.random(n) < 0.25)
        E = np.where(lose, 0.0, e)
        if mode == "S4":  # GDP +32.4%, total earnings flat: the rest gain
            sc = (e * w * adult).sum() / (E * w * adult).sum()
            return np.where(adult, E * sc, E), 1.324
        return E, 1.0
    if mode == "S3":  # workers below the 75th earnings percentile lose all until 25% of earnings is gone
        m = adult & (e > 0)
        o = np.argsort(e[m])
        c = np.cumsum(w[m][o]) / w[m].sum()
        p75 = e[m][o][np.searchsorted(c, 0.75)]
        idx = r.permutation(np.where(m & (e < p75))[0])
        cum = np.cumsum(e[idx] * w[idx])
        E = e.copy()
        E[idx[cum <= 0.25 * (e * w * adult).sum()]] = 0.0
        return E, 1.0
    return e, 1.0


# ---------------------------------------------------------------- N3 housing gaps
tenure = df.H_TENURE.to_numpy()
hcodes, huniq = pd.factorize(df.PH_SEQ)
NH = len(huniq)
h_adults = np.bincount(hcodes, weights=adult.astype(float), minlength=NH)
h_kids = np.bincount(hcodes, weights=kid.astype(float), minlength=NH)
married = adult & (spouse > 0)
h_couples = np.floor(np.bincount(hcodes, weights=married.astype(float), minlength=NH) / 2)
BR = np.clip(h_couples + (h_adults - 2 * h_couples) + np.ceil(h_kids / 2), 1, 4).astype(int)
first = pd.Series(np.arange(n)).groupby(hcodes).first().to_numpy()
h_renter = tenure[first] == 2
h_owner = tenure[first] == 1
h_mortgage = df.SPM_TENMORTSTATUS.to_numpy()[first] == 1
h_w = (df.MARSUPWT.to_numpy() / 100)[first]  # household weight: weight of its first person
hud = df[[f"hud50_{b}" for b in range(5)]].to_numpy()[first]
CEIL = hud[np.arange(NH), BR] * 12 / CPI  # HUD 50th percentile, annual, 2025 $: the frozen allowance ceiling
RENT = CEIL * np.vectorize(ACS_HUD.get)(BR)  # central: what sitting tenants pay
LOCAL = hud[:, 2] / 1797  # local 2-bedroom median rent over the national median
OWN = np.minimum(OWNER_COST / CPI * LOCAL, CEIL)  # owner costs other than the mortgage, capped at median rent
OWN_PI = MORTGAGE_PI / CPI * LOCAL
# Cost rent of a social home: the national planning figure, but never below 70% of the local median rent,
# because building costs are higher where rents are (assumption; RAND finds California costs per square
# foot about 2.5 times Texas).
COST = np.maximum(COST_RENT_1BR * np.vectorize(BR_SCALE.get)(BR) / CPI, 0.7 * CEIL)
unit_hh = np.zeros(NU, dtype=int)
unit_hh[codes] = hcodes
# job-loss proxy for the mortgage bridge: the household head is under 65 and someone in it drew UI or worked part
# of the year
H_WORKAGE = age[first] < 65
H_SHOCK = np.bincount(hcodes, weights=(adult & ((UC > 0) | ((wk > 0) & (wk < 50)))).astype(float), minlength=NH) > 0
# N5 income mix: household money income against the state median household income (a proxy for area median
# income). At most 40% of social homes go to households at or below 30%; 30% to households at 30-80%; 30% to
# households at 80-150%, chosen at random within each band (location is not observed).
h_inc = np.bincount(hcodes, weights=df.PTOTVAL.to_numpy(float), minlength=NH)
h_state = df.GESTFIPS.to_numpy()[first]
st_med = {}
for s in np.unique(h_state):
    m = h_state == s
    o = np.argsort(h_inc[m])
    cw = np.cumsum(h_w[m][o]) / h_w[m].sum()
    st_med[s] = h_inc[m][o][np.searchsorted(cw, 0.5)]
h_ami = h_inc / np.vectorize(st_med.get)(h_state)
BANDS = [(-np.inf, 0.3, 0.40), (0.3, 0.8, 0.30), (0.8, 1.5, 0.30)]
order = np.random.default_rng(11).permutation(NH)
N5_PICK = np.zeros(NH, bool)
for lo, hi, share in BANDS:
    cand = order[h_renter[order] & (h_ami[order] > lo) & (h_ami[order] <= hi)]
    N5_PICK[cand[np.cumsum(h_w[cand]) <= share * SOCIAL_HOMES]] = True


def contribution(base, thr):
    """30% of take-home income above the guarantee up to the floor's breakeven, 50% above it."""
    return HOUSING_SHARE * np.minimum(base, thr) + HOUSING_SHARE_ABOVE * np.clip(base - thr, 0, None)


def housing_cost(paid, yinc, ern, G, mode="overlap", te=0.5, gdpmult=1.0, capture=CAPTURE, hw=None):
    """Gap between each renting household's rent and its contribution, summed over its units; the owner element.

    overlap:      30% of take-home income (incl. the floor) above the unit's guarantee, 50% above the breakeven
    overlap_flat: 30% of take-home income above the guarantee at every income
    sequential:   30% of market income above the unit's cash-floor breakeven (rent starts where the floor ends)
    total:        30% of total income (the usual US rule; floor households then pay rent out of the floor)
    """
    if mode == "sequential":
        c = HOUSING_SHARE * np.clip(yinc - G / te, 0, None)
    elif mode == "overlap":
        c = contribution(np.clip(yinc + paid - G, 0, None), G * (1 / te - 1))
    elif mode == "overlap_flat":
        c = HOUSING_SHARE * np.clip(yinc + paid - G, 0, None)
    else:
        c = HOUSING_SHARE * (yinc + paid)
    HW = h_w if hw is None else hw  # household weights (the behavioral model splits each household in two)
    contrib = np.bincount(unit_hh, weights=c, minlength=NH)
    h_earn = np.bincount(unit_hh, weights=ern, minlength=NH) > 0
    D = GDP25 * gdpmult / 100
    out = {}
    rent_c = RENT + capture * (CEIL - RENT)
    # lag10 / lag21: market rents 10% / 27% above the ceilings (ceilings at 91% / 79% of market) and every helped
    # household master-leased at the market rent
    for name, rent in (("central", rent_c), ("nocapture", RENT), ("ceiling", CEIL), ("lag10", CEIL * 1.1),
                       ("lag21", CEIL / 0.79)):
        gap = np.where(h_renter, np.clip(rent - contrib, 0, None), 0.0)
        tot = (gap * HW).sum()
        out[f"gap_{name}"] = float(tot / D)
        out[f"households_{name}_m"] = float(((gap > 0) * HW).sum() / 1e6)
        if name == "central":
            out["earn_share"] = float((gap * HW * h_earn).sum() / tot)
            out["avg_gap_2026"] = float(tot / ((gap > 0) * HW).sum() * CPI)
            out["gap_by_hh"] = gap
            # 9m social homes: the subsidy becomes the cost rent less the contribution
            soc = np.where(h_renter, np.clip(COST - contrib, 0, None), 0.0)
            save = gap - soc
            out["gap_after_9m_social"] = float((tot - (save * HW)[N5_PICK].sum()) / D)
            out["social_saving_per_home_2026"] = float((save * HW)[N5_PICK].sum() / HW[N5_PICK].sum() * CPI)
            out["social_saving_num"] = float((save * HW)[N5_PICK].sum())
            out["n5_weight"] = float(HW[N5_PICK].sum())
            # sensitivity: homes cost 15% more to build and buy, so cost rents are 15% higher
            save15 = gap - np.where(h_renter, np.clip(COST * 1.15 - contrib, 0, None), 0.0)
            out["gap_after_9m_social_cost115"] = float((tot - (save15 * HW)[N5_PICK].sum()) / D)
            # sensitivity: the 9m homes go where they save the most (ignores the income-mix rule)
            o = np.argsort(-np.clip(save, 0, None))
            take = o[np.cumsum(HW[o]) <= SOCIAL_HOMES]
            out["social_saving_per_home_best_2026"] = float((save[take] * HW[take]).sum() / HW[take].sum() * CPI)
    # owner element: owner costs other than the mortgage, under the same contribution rule
    og = np.where(h_owner, np.clip(OWN - contrib, 0, None), 0.0)
    out["owner_gap"] = float((og * HW).sum() / D)
    out["owner_households_m"] = float(((og > 0) * HW).sum() / 1e6)
    out["owner_earn_share"] = float((og * HW * h_earn).sum() / max((og * HW).sum(), 1))
    out["owner_by_hh"] = og
    # mortgage bridge (a loan): working-age households with a mortgage whose earnings are below their guarantee
    # after a spell out of work or on UI get principal and interest paid, with owner costs capped at the local
    # median rent
    g_h = np.bincount(unit_hh, weights=G, minlength=NH)
    e_h = np.bincount(unit_hh, weights=ern, minlength=NH)
    elig = h_owner & h_mortgage & (e_h < g_h) & H_WORKAGE & H_SHOCK
    tot_need = np.minimum(OWN + OWN_PI, np.maximum(CEIL, OWN))
    bridge = np.where(elig, np.clip(tot_need - contrib, 0, None) - og, 0.0)
    out["bridge_lending"] = float((bridge * HW).sum() / D)
    out["bridge_households_m"] = float(((bridge > 0) * HW).sum() / 1e6)
    out["renter_households_m"] = float((h_renter * HW).sum() / 1e6)
    out["owner_households_total_m"] = float((h_owner * HW).sum() / 1e6)
    return out


def strip(d):
    return {k: v for k, v in d.items() if not k.endswith("_by_hh")}


# ---------------------------------------------------------------- one behavioral model for cost and revenue
# Every unit with earnings responds to its own full effective tax rates under the package, and the same changed
# earnings then run through the floor, housing help, the owner element, the levy and the existing income, payroll and
# state taxes. Two margins:
# - Intensive: earnings scale by ((1 - m1) / (1 - m0))^e, where m1 is the unit's full effective marginal rate on
#   earnings under the package (existing taxes + levy + floor withdrawal + housing contribution + health and
#   child-care charges, measured by raising the unit's earnings 5%) and m0 its existing marginal tax rate, both per
#   dollar of labor cost (pay plus the employer's payroll tax). For units in the range of the floor or housing
#   help ("the band"), e is a labor-supply elasticity eh calibrated to the US income-maintenance experiments; for
#   all other units it is the elasticity of taxable income et (Saez, Slemrod & Giertz: 0.12-0.40), which also
#   captures reporting responses of higher earners.
# - Participation: every earning unit stops work with probability 1 - ((1 - p1) / (1 - p0))^ep, where p1 is its
#   participation tax rate under the package (the share of its earnings lost to taxes and withdrawn help when it
#   works rather than not) and p0 the same under existing taxes, per dollar of labor cost. Households are split
#   into a working and a non-working copy.
# Cases (eh, ep, et): low (0.08, 0.05, 0.12), central (0.15, 0.10, 0.25), high (0.30, 0.25, 0.40). The high case
# is Chetty, Guren, Manoli & Weber's steady-state elasticities (0.3 intensive, 0.25 extensive).
# The existing rates leave out the EITC, SNAP and TANF that the package replaces. Other taxable income responds to the
# levy and existing taxes only (pensions, Social Security and UI cannot respond to the floor).
WB = 184500 / CPI  # Social Security wage base, 2026


def exist_tax(Ep, OLp):
    """Existing taxes by unit: federal income tax + 4% state on the unit's income, payroll tax (employer and employee,
    15.3% up to the wage base per earner, 2.9% above, 0.9% more above $200,000 / $250,000) and the 3.8% net investment
    income tax on other income above the same thresholds."""
    y = np.clip(np.bincount(codes, weights=Ep + OLp, minlength=NU), 0, None)
    pe = np.clip(Ep, 0, None)
    pay = np.bincount(codes, weights=0.153 * np.minimum(pe, WB) + 0.029 * np.clip(pe - WB, 0, None), minlength=NU)
    eu = np.bincount(codes, weights=pe, minlength=NU)
    pay += 0.009 * np.clip(eu - NIIT_T, 0, None)
    ol = np.clip(np.bincount(codes, weights=OLp, minlength=NU), 0, None)
    niit = 0.038 * np.clip(np.minimum(ol, y - NIIT_T), 0, None)
    return income_tax(y) + pay + niit


def employer_tax(Ep):
    """The employer's half of payroll tax by unit: 7.65% up to the wage base per earner, 1.45% above it."""
    pe = np.clip(Ep, 0, None)
    return np.bincount(codes, weights=0.0765 * np.minimum(pe, WB) + 0.0145 * np.clip(pe - WB, 0, None), minlength=NU)


# Health and child-care charges (N6, N7). A unit pays nothing until its floor and its housing help have both ended
# (take-home income T). Above T it pays 8.5 cents of each extra take-home dollar toward health cover, up to the
# standard's health cost for its members under 65, and 7 cents toward child care, up to the cost of its children's
# places. The charges are counted in the marginal and participation rates; the fees are not counted as revenue.
HEALTH_RATE, CARE_RATE = 0.085, 0.07
HEALTH_ADULT, HEALTH_CHILD = 9131, 13385 - 9131  # report section 1.2: single; parent + child less single
# People who come from an employer plan bring their employer's contribution with them (N6), so the most they pay is
# what such workers pay today: the average worker's premium for single cover ($1,440, KFF 2025) plus the standard's
# average out-of-pocket cost ($1,631) for an adult, and $2,000 (assumption) for a child.
HEALTH_ADULT_EMP, HEALTH_CHILD_EMP = 1440 + 1631, 2000
CARE_U5, CARE_5_12 = 12804 * 0.60, 9209 * 0.50  # report section 3.7: cost of a place x the share of children using one
# "Private" cover: covered, under 65, not on Medicaid or Medicare (employer plans and plans people buy themselves).
PRIV = (df.NOW_COV.to_numpy() == 1) & (df.NOW_MCAID.to_numpy() != 1) & (df.NOW_MCARE.to_numpy() != 1) & (age < 65)
PRIV_A = np.bincount(codes, weights=(PRIV & adult).astype(float), minlength=NU)
PRIV_K = np.bincount(codes, weights=(PRIV & kid).astype(float), minlength=NU)
U65_A = np.bincount(codes, weights=(adult & (age < 65)).astype(float), minlength=NU)
HP_PRIV_U = (HEALTH_ADULT_EMP * PRIV_A + HEALTH_CHILD_EMP * PRIV_K) / CPI
HP_U = HP_PRIV_U + (HEALTH_ADULT * (U65_A - PRIV_A) + HEALTH_CHILD * (K - PRIV_K)) / CPI
CARE_U = (CARE_U5 * np.bincount(codes, weights=(age <= 4).astype(float), minlength=NU)
          + CARE_5_12 * np.bincount(codes, weights=((age >= 5) & (age <= 12)).astype(float), minlength=NU)) / CPI


def help_end(G, need, te=0.5):
    """Take-home income at which a unit's floor and housing help have both ended (need: its housing cost)."""
    return G / te + np.clip(need - HOUSING_SHARE * G * (1 / te - 1), 0, None) / HOUSING_SHARE_ABOVE


def service_charges(yinc, T):
    x = np.clip(yinc - T, 0, None)
    return np.minimum(HEALTH_RATE * x, HP_U) + np.minimum(CARE_RATE * x, CARE_U)


def world(Ep, OLp, p, te=0.5, to=0.75, mult=1.0, senior=False, hw=None):
    """Floor, housing help, owner element, levy and existing taxes for given person earnings and other levy income.
    hw: household weights for the housing aggregates (default: survey weights)."""
    sc = unit_scale(p)
    r, paid, yinc, ern, G = floor_cost(Ep, O0, sc, te, to, gdpmult=mult, levy=p, vat=p.get("vat", 0.0))
    kept = floor_cost.kept
    # pay inside the work allowance is outside the rent rule too
    h = housing_cost(paid, yinc - kept, ern, G, te=te, gdpmult=mult, hw=hw)
    y = np.clip(np.bincount(codes, weights=Ep + OLp, minlength=NU), 0, None)
    out = dict(r=r, paid=paid, h=h, levy=levy_amt(y, p), tax=exist_tax(Ep, OLp), ern=ern, yinc=yinc, G=G,
               emp=employer_tax(Ep), kept=kept, wa=work_allowance(p, G),
               emph=p.get("emp_health", 0.0) * np.bincount(codes, weights=np.clip(Ep, 0, None), minlength=NU))
    if senior:
        out["senior_v"] = floor_cost(Ep, O0, sc, te, to, gdpmult=mult, senior_health=True, levy=p,
                                     vat=p.get("vat", 0.0))[1] - paid
        out["adults_only_v"] = floor_cost(Ep, O0, sc, te, to, kids=False, gdpmult=mult, levy=p,
                                          vat=p.get("vat", 0.0))[1]
        out["senior"] = pw(out["senior_v"]) / (GDP25 * mult / 100)
    return out


CASES = {"low": (0.08, 0.05, 0.12), "central": (0.15, 0.10, 0.25), "high": (0.30, 0.25, 0.40)}
SERVICE_CHARGES = True


def behave(Eb, p, case="central", te=0.5, to=0.75, mult=1.0):
    eh, ep, e = CASES[case]
    eu = np.bincount(codes, weights=np.clip(Eb, 0, None), minlength=NU)
    ehh = np.bincount(unit_hh, weights=eu, minlength=NH)
    share = np.where(ehh[unit_hh] > 0, eu / np.maximum(ehh[unit_hh], 1), 0.0)  # unit's part of its household's help

    need = share * np.where(h_renter, RENT + CAPTURE * (CEIL - RENT), np.where(h_owner, OWN, 0.0))[unit_hh]

    def helped(W):
        return W["paid"] + share * (W["h"]["gap_by_hh"] + W["h"]["owner_by_hh"])[unit_hh]

    def benefits(W):
        return helped(W) - (service_charges(W["yinc"], help_end(W["G"], need, te) + W["wa"]) if SERVICE_CHARGES else 0.0)

    Wb = world(Eb, OTHER_LB, p, te, to, mult, senior=True)
    Wu = world(Eb * 1.05, OTHER_LB, p, te, to, mult)
    Wz = world(np.zeros_like(Eb), OTHER_LB, p, te, to, mult)
    Bb, Bu, Bz = benefits(Wb), benefits(Wu), benefits(Wz)
    # Rates are measured per dollar of labor cost (pay plus the employer's payroll tax), so the employer's half of
    # payroll tax is counted both in the tax and in the dollar it is taken from. T1/T0: all taxes under the package
    # and today, employer's half included.
    # The employers' health contribution (a flat rate on all pay, `emp_health`) is a tax on pay under the package
    # and part of what a job costs; today's labor cost is measured without it.
    T1 = lambda W: W["tax"] + W["levy"] + W["emph"]
    d = np.maximum(0.05 * eu, 1e-9)
    dc0 = d + (Wu["emp"] - Wb["emp"])  # change in labor cost today
    dc = dc0 + (Wu["emph"] - Wb["emph"])  # change in labor cost under the package
    m1 = np.clip(((T1(Wu) - T1(Wb)) - (Bu - Bb)) / dc, -0.5, 0.95)
    m0 = np.clip((Wu["tax"] - Wb["tax"]) / dc0, 0, 0.9)
    ok = eu > 0
    C0u = np.maximum(eu + Wb["emp"], 1)  # labor cost today
    C1u = C0u + Wb["emph"]  # labor cost under the package
    p1 = np.clip(((T1(Wb) - T1(Wz)) - (Bb - Bz)) / C1u, -0.5, 0.98)
    p0 = np.clip((Wb["tax"] - Wz["tax"]) / C0u, -0.5, 0.9)
    band0 = ok & (helped(Wb) > 0)
    r = np.where(ok, ((1 - m1) / (1 - m0)) ** np.where(band0, eh, e), 1.0)
    q = np.where(ok, np.clip(1 - ((1 - p1) / (1 - p0)) ** ep, 0, 1), 0.0)
    # each household is split into a working copy (weight 1 - qh) and a copy where no one works (weight qh); qh is
    # the earnings-weighted participation response of its units
    qh = np.bincount(unit_hh, weights=eu * q, minlength=NH) / np.maximum(ehh, 1)
    qu, qp = qh[unit_hh], qh[hcodes]
    Ew = Eb * r[codes]
    # other taxable income responds to the levy and existing taxes (as in levy_score)
    y = np.clip(np.bincount(codes, weights=Eb + OTHER_LB, minlength=NU), 0, None)
    t0o = income_tax_rate(y) + np.where(y > NIIT_T, 0.038, 0.0)
    ro = (np.clip(1 - t0o - levy_rate(y, p), 0.01, None) / (1 - t0o)) ** e
    OL1 = np.where(OTHER_LB > 0, OTHER_LB * ro[codes], OTHER_LB)
    WA = world(Ew, OL1, p, te, to, mult, senior=True, hw=h_w * (1 - qh))
    WN = world(np.zeros_like(Eb), OL1, p, te, to, mult, senior=True, hw=h_w * qh)
    mix = lambda a_, b_: (1 - qu) * a_ + qu * b_
    D = GDP25 * mult / 100
    K = K_CBO / D
    band = band0
    paid = mix(WA["paid"], WN["paid"])
    tot = pw(paid)
    on = (1 - qp) * (WA["paid"][codes] > 0) + qp * (WN["paid"][codes] > 0)  # probability a person is in a paid unit
    rec = float((w * adult * on).sum())
    h = {}
    for k_, v_ in WA["h"].items():
        if not k_.endswith("_by_hh"):
            h[k_] = v_ + WN["h"][k_]
    h["avg_gap_2026"] = h["gap_central"] * D / max(h["households_central_m"] * 1e6, 1) * CPI
    h["social_saving_per_home_2026"] = h["social_saving_num"] / h["n5_weight"] * CPI
    h.pop("earn_share", None); h.pop("owner_earn_share", None)
    h["social_saving_per_home_best_2026"] = Wb["h"]["social_saving_per_home_best_2026"]
    W1 = dict(paid=paid, on=on, levy=mix(WA["levy"], WN["levy"]), tax=mix(WA["tax"], WN["tax"]))
    earn_b = float((w * np.clip(Eb, 0, None)).sum())
    earn_1 = float((w * np.clip(Ew, 0, None) * (1 - qp)).sum())
    eb_band = float((w * np.clip(Eb, 0, None) * band[codes]).sum())
    e1_band = float((w * np.clip(Ew, 0, None) * (1 - qp) * band[codes]).sum())
    workers_b = float((w * adult * (Eb > 0)).sum() / 1e6)
    workers_1 = float((w * adult * (Ew > 0) * (1 - qp)).sum() / 1e6)
    wband_b = float((w * adult * (Eb > 0) * band[codes]).sum() / 1e6)
    wband_1 = float((w * adult * (Ew > 0) * (1 - qp) * band[codes]).sum() / 1e6)
    ww = (w * adult * (Eb > 0))
    mean = lambda x, m: float((ww * x[codes] * m[codes]).sum() / max((ww * m[codes]).sum(), 1))
    out = dict(paid=tot / D, recip_adults_m=rec / 1e6, recip_share=rec / float((w * adult).sum()),
               avg_per_recip_adult_2026=tot / rec * CPI,
               senior_health_element=pw(mix(WA["senior_v"], WN["senior_v"])) / D,
               paid_adults_only=pw(mix(WA["adults_only_v"], WN["adults_only_v"])) / D)
    out.update({f"housing_{k_}": v_ for k_, v_ in h.items()})
    out["static"] = dict(paid=Wb["r"]["paid"], senior=Wb["senior"], gap_central=Wb["h"]["gap_central"],
                         gap_after_9m_social=Wb["h"]["gap_after_9m_social"], owner_gap=Wb["h"]["owner_gap"],
                         recip_adults_m=Wb["r"]["recip_adults_m"], earners_in_phaseout_m=Wb["r"]["earners_in_phaseout_m"],
                         avg_per_recip_adult_2026=Wb["r"]["avg_per_recip_adult_2026"],
                         renters_helped_m=Wb["h"]["households_central_m"], avg_gap_2026=Wb["h"]["avg_gap_2026"],
                         owner_households_m=Wb["h"]["owner_households_m"], bridge_households_m=Wb["h"]["bridge_households_m"])
    out["levy_mech"] = pw(Wb["levy"]) * K
    out["levy"] = pw(W1["levy"]) * K
    out["tax_lost"] = (pw(Wb["tax"]) - pw(W1["tax"])) * K
    out["levy_net"] = out["levy"] - out["tax_lost"]
    out["emp_health_mech"] = pw(Wb["emph"]) * K
    out["emp_health"] = pw(mix(WA["emph"], WN["emph"])) * K
    # who is left with less cash than the standard's own amount, at today's earnings: take-home income plus the
    # floor, less the unit's part of what its household pays toward housing, against the full standard
    cb = contribution(np.clip(Wb["yinc"] - Wb["kept"] + Wb["paid"] - Wb["G"], 0, None), Wb["G"] * (1 / te - 1))
    chh = np.bincount(unit_hh, weights=cb, minlength=NH)
    needh = np.where(h_renter, RENT + CAPTURE * (CEIL - RENT), np.where(h_owner, OWN, 0.0))
    payh = np.minimum(chh, needh)
    cash = Wb["yinc"] + Wb["paid"] - np.where(chh[unit_hh] > 0, cb / np.maximum(chh[unit_hh], 1e-9), 0) * payh[unit_hh]
    short = np.clip(guarantee(1.0) - cash, 0, None)
    sm = short > 1
    out["short_people_m"] = float((w * sm[codes]).sum() / 1e6)
    out["short_adults_m"] = float((w * adult * sm[codes]).sum() / 1e6)
    out["short_children_m"] = float((w * kid * sm[codes]).sum() / 1e6)
    out["short_people_no_earnings_m"] = float((w * (sm & (Wb["ern"] <= 0))[codes]).sum() / 1e6)
    out["short_gdp"] = pw(np.where(sm, short, 0.0)) / D
    out["full_scale_adults_m"] = float((w * (adult_scale(p) >= 1.0) * adult).sum() / 1e6)
    out["tax_lost_band"] = (pw(np.where(band, Wb["tax"], 0)) - pw(np.where(band, W1["tax"], 0))) * K
    out["levy_lost_band"] = (pw(np.where(band, Wb["levy"], 0)) - pw(np.where(band, W1["levy"], 0))) * K
    out["workers_m"], out["workers_after_m"], out["band_workers_m"], out["band_workers_after_m"] = workers_b, workers_1, wband_b, wband_1
    out["earnings_fall_pct"] = 100 * (1 - earn_1 / earn_b)
    out["earnings_fall_gdp"] = (earn_b - earn_1) / (GDP25 * mult) * 100 * K_CBO
    out["band_earnings_fall_pct"] = 100 * (1 - e1_band / max(eb_band, 1))
    out["band_earnings_gdp"] = eb_band / (GDP25 * mult) * 100 * K_CBO
    out["band_earnings_fall_gdp"] = (eb_band - e1_band) / (GDP25 * mult) * 100 * K_CBO
    out["band_mean_m1"], out["band_mean_m0"] = mean(m1, band), mean(m0, band)
    out["band_mean_p1"], out["band_mean_p0"] = mean(p1, band), mean(p0, band)
    out["band_mean_r"], out["band_mean_q"] = mean(r, band), mean(q, band)
    out["other_mean_m1"], out["other_mean_r"] = mean(m1, ok & ~band), mean(r, ok & ~band)
    out["other_mean_q"] = mean(q, ok & ~band)
    # the same rates per dollar of pay (the employer's payroll tax left out of both the tax and the dollar)
    kp = lambda m_: 1 - (1 - m_) * dc / d
    out["band_mean_m1_pay"], out["band_mean_m0_pay"] = mean(kp(m1), band), mean(kp(m0), band)
    out["workers_kept_band_q"] = mean(q, band)
    if SERVICE_CHARGES:
        ch = service_charges(Wb["yinc"], help_end(Wb["G"], need, te) + Wb["wa"])
        zone = ok & (ch > 0) & (ch < HP_U + CARE_U)
        out["charge_zone_workers_m"] = float((ww * zone[codes]).sum() / 1e6)
        out["charge_zone_mean_m1"] = mean(m1, zone)
    # N6: people with private cover in units whose floor or housing help has not ended (they pay no premium and no
    # cost sharing), counted as policies: one covered member = single cover, two or more = family cover
    Tn = help_end(Wb["G"], need, te) + Wb["wa"]
    # "work": the copy in which the household works (its employer pays the health contribution); "nowork": the copy
    # in which no one works (no employer, so the public plan carries the whole cost). "free": below Tn, no charge;
    # "phasein": above Tn while the health charge is still below what the household paid under its employer plan
    # (it stays in the public plan and pays the charge). Child-care fees are summed over all units.
    fees = hch = cch = 0.0
    for nm_, wt, W_ in (("work", 1 - qu, WA), ("nowork", qu, WN)):
        x_ = np.clip(W_["yinc"] - Tn, 0, None)
        hp_ = np.minimum(HEALTH_RATE * x_, HP_PRIV_U)
        fees = fees + wt * np.minimum(CARE_RATE * x_, CARE_U)
        for zn_, fz in (("free", wt * (x_ <= 0)), ("phasein", wt * (x_ > 0) * (hp_ < HP_PRIV_U)),
                        ("cap", wt * (x_ > 0) * (hp_ >= HP_PRIV_U))):
            out[f"{zn_}_zone_private_adults_{nm_}_m"] = float((w * (PRIV & adult) * fz[codes]).sum() / 1e6)
            out[f"{zn_}_zone_private_children_{nm_}_m"] = float((w * (PRIV & kid) * fz[codes]).sum() / 1e6)
            out[f"{zn_}_zone_single_policies_{nm_}_m"] = pw(fz * ((PRIV_A + PRIV_K) == 1)) / 1e6
            out[f"{zn_}_zone_family_policies_{nm_}_m"] = pw(fz * ((PRIV_A + PRIV_K) >= 2)) / 1e6
        hch = hch + wt * (x_ > 0) * (hp_ < HP_PRIV_U) * hp_
        cch = cch + wt * (x_ > 0) * (hp_ >= HP_PRIV_U) * hp_
    out["care_fees"] = pw(fees) / D if SERVICE_CHARGES else 0.0
    out["phasein_health_charges"] = pw(hch) / D if SERVICE_CHARGES else 0.0
    out["cap_health_charges"] = pw(cch) / D if SERVICE_CHARGES else 0.0
    W1["m1"], W1["m0"], W1["p1"], W1["kept_pay"], W1["band"] = m1, m0, p1, (1 - m1) * dc / d, band
    return out, W1


def formation(p, te=0.5, to=0.75):
    """Household formation, static: what it costs when a one-adult unit that shares a home with other adults moves
    into a home of its own. It gains the living-alone element and a home of the right size at the local ceiling
    (allowance rents as in the central case), less its contribution; the household it leaves loses the mover's
    contribution. Returns counts and the cost if every sharing unit with money income under $30,000 moved."""
    sharing = (A == 1) & (unit_hh_adults > 1)
    inc_u = np.bincount(codes, weights=df.PTOTVAL.to_numpy(float), minlength=NU)
    low = sharing & (inc_u * CPI < 30000)
    sc = unit_scale(p)
    _, paid0, yinc, ern, G0 = floor_cost(E, O0, sc, te, to, levy=p)
    extra = ALONE / CPI * sharing * sc.alone
    _, paid1, _, _, G1 = floor_cost(E, O0, Tier(sc.full + extra, sc.adults + extra, sc.alone), te, to, levy=p)
    c0 = contribution(np.clip(yinc + paid0 - G0, 0, None), G0 * (1 / te - 1))
    c1 = contribution(np.clip(yinc + paid1 - G1, 0, None), G1 * (1 / te - 1))
    br = np.clip(1 + np.ceil(K / 2), 1, 4).astype(int)
    ceil1 = hud[unit_hh, br] * 12 / CPI
    rent1 = ceil1 * (np.vectorize(ACS_HUD.get)(br) * (1 - CAPTURE) + CAPTURE)
    home = np.clip(rent1 - c1, 0, None)
    contrib_h = np.bincount(unit_hh, weights=c0, minlength=NH)[unit_hh]
    cost_h = np.where(h_renter, RENT + CAPTURE * (CEIL - RENT), np.where(h_owner, OWN, 0.0))[unit_hh]
    origin = np.clip(cost_h - (contrib_h - c0), 0, None) - np.clip(cost_h - contrib_h, 0, None)
    per = (paid1 - paid0) + home + origin
    D = GDP25 / 100
    cnt = lambda m: float((w * adult * m[codes]).sum() / 1e6)
    tot = pw(np.where(low, per, 0.0))
    return dict(sharing_adults_m=cnt(sharing), sharing_low_income_m=cnt(low),
                adults_22_with_parent_m=float((w * (adult & (age >= 22) & ((par1 > 0) | (par2 > 0)))).sum() / 1e6),
                cost_all_low_income=tot / D, floor_part=pw(np.where(low, paid1 - paid0, 0.0)) / D,
                home_part=pw(np.where(low, home, 0.0)) / D, origin_part=pw(np.where(low, origin, 0.0)) / D,
                cost_per_mover_2026=tot / (cnt(low) * 1e6) * CPI)


# ---------------------------------------------------------------- land value tax: who holds the land (N10)
# The CPS has no home values, so plots are assigned by assumption. Taxable private land: $23 trillion in 2009 less
# $1.8 trillion of federal land (BEA, Larson 2015), moved in line with owner-occupied real estate (FRED HOOREVLMHMV),
# 10% off for state, local and exempt land. Half lies under owner-occupied main homes. Owners who get the owner
# element have plots worth 60% of the average; other owners' plots rise with the square root of household income.
# Around each household's expected value, plots are spread log-normally so that each group's log standard deviation
# is 1. The tax is charged on a main home's land value above an allowance; the taxed part of the value falls by
# rate / (5% + rate) and the allowance part does not fall.
LAND_VALUE_BN = (23000 - 1800) * (49791.678 / 19453.183) * 0.90
LAND_HOME_SHARE, LAND_HELPED_REL, LAND_SIGMA, LAND_INC_ELAST = 0.5, 0.6, 1.0, 0.5
LAND_ALLOW = 150_000.0  # per main home, 2026 dollars
LAND_HOME_RATE, LAND_DISC = 0.05, 0.05


def _ncdf(x):
    return 0.5 * (1 + np.vectorize(math.erf)(np.asarray(x, float) / math.sqrt(2)))


def land_above(mean, allow, sig):
    """Expected plot value above the allowance, and the chance the plot is worth more than it (log-normal)."""
    mean = np.maximum(np.asarray(mean, float), 1e-9)
    if allow <= 0:
        return mean, np.ones_like(mean)
    d2 = (np.log(mean) - sig * sig / 2 - math.log(allow)) / sig
    return mean * _ncdf(d2 + sig) - allow * _ncdf(d2), _ncdf(d2)


def land_block(helped_h, dec, allow=LAND_ALLOW):
    own_w = h_w * h_owner
    mean = LAND_VALUE_BN * 1e9 * LAND_HOME_SHARE / own_w.sum()
    hm, ot = h_owner & helped_h, h_owner & ~helped_h
    z = np.clip(h_inc, 1000.0, None) ** LAND_INC_ELAST
    m = np.zeros(NH)
    m[hm] = LAND_HELPED_REL * mean
    m[ot] = z[ot] * (mean * own_w.sum() - LAND_HELPED_REL * mean * h_w[hm].sum()) / (h_w[ot] * z[ot]).sum()
    lz = np.log(z[ot])
    var_z = float(np.average((lz - np.average(lz, weights=h_w[ot])) ** 2, weights=h_w[ot]))
    sig = np.where(hm, LAND_SIGMA, math.sqrt(max(LAND_SIGMA ** 2 - var_z, 0.25)))
    above, p_above = np.zeros(NH), np.zeros(NH)
    above[h_owner], p_above[h_owner] = land_above(m[h_owner], allow, sig[h_owner] if allow > 0 else 1.0)
    fall = LAND_HOME_RATE / (LAND_DISC + LAND_HOME_RATE)
    loss = fall * above  # one-off fall in the plot's value
    bill = np.where(ot, LAND_HOME_RATE * (1 - fall) * above, 0.0)  # yearly tax; helped owners have it refunded
    avg = lambda x, s: float((x[s] * h_w[s]).sum() / max(h_w[s].sum(), 1e-9))
    out = dict(allowance=allow, mean_plot=float(mean), owners_m=float(own_w.sum() / 1e6), helped_m=float(h_w[hm].sum() / 1e6),
               mortgaged_owners_m=float(h_w[h_owner & h_mortgage].sum() / 1e6),
               value_share_helped=float((m[hm] * h_w[hm]).sum() / (m * own_w).sum()),
               above_share_helped=float((above[hm] * h_w[hm]).sum() / (m[hm] * h_w[hm]).sum()),
               above_share_other=float((above[ot] * h_w[ot]).sum() / (m[ot] * h_w[ot]).sum()),
               plots_above_helped=avg(p_above, hm), plots_above_other=avg(p_above, ot), plots_above_all=avg(p_above, h_owner),
               mean_plot_helped=avg(m, hm), mean_plot_other=avg(m, ot), residual_sigma_other=float(sig[ot][0]) if ot.any() else 0.0,
               fall=fall, loss_total_bn=float((loss * h_w).sum() / 1e9), loss_total_no_allowance_bn=float((fall * m * own_w).sum() / 1e9),
               bill_total_bn=float((bill * h_w).sum() / 1e9))
    groups = [(f"decile{d + 1}", dec == d) for d in range(10)] + [("all", np.ones(NH, bool))]
    rows = []
    for name, g in groups:
        row = dict(group=name)
        for ten, s in (("owner", g & h_owner), ("mortgaged", g & h_owner & h_mortgage), ("outright", g & h_owner & ~h_mortgage),
                       ("other_owner", g & ot)):
            row[f"{ten}_m"] = float(h_w[s].sum() / 1e6)
            row[f"{ten}_plot"] = avg(m, s)
            row[f"{ten}_loss"] = avg(loss, s)
            row[f"{ten}_loss_no_allowance"] = avg(fall * m, s)
            row[f"{ten}_bill"] = avg(bill, s)
            row[f"{ten}_taxed_share"] = avg(np.where(ot, p_above, 0.0), s)
        row["all_bill"] = avg(bill, g)  # averaged over every household in the group, owners or not
        row["all_loss"] = avg(loss, g)
        rows.append(row)
    out["rows"] = rows
    return out


# ---------------------------------------------------------------- run
res = {"inputs": dict(ADULT=ADULT, ALONE=ALONE, CHILD1=CHILD1, CHILDN=CHILDN, DISABILITY=DISABILITY, CPI=CPI,
                      GDP25=GDP25, COST_RENT_1BR=COST_RENT_1BR, SOCIAL_HOMES=SOCIAL_HOMES, CAPTURE=CAPTURE,
                      LEVY_ALLOW=LEVY_ALLOW, OWNER_COST=OWNER_COST, MORTGAGE_PI=MORTGAGE_PI), "plan": PLAN}
E, _ = scenario("base")
FULL_LEVY = PLAN["full"]

# 1. Phase-out trade-off at the full standard and the year-8 levy, today's incomes, static
grid = {}
for te, to, net in [(0.5, 0.5, False), (0.5, 0.75, False), (0.4, 0.75, True), (0.5, 0.5, True), (0.5, 0.75, True),
                    (0.5, 1.0, True), (0.6, 0.75, True), (0.7, 0.75, True)]:
    r, paid, yinc, ern, G = floor_cost(E, O0, 1.0, te, to, net=net, levy=FULL_LEVY)
    h = housing_cost(paid, yinc, ern, G, "overlap", te)
    r.update(housing_gap=h["gap_nocapture"], owner_gap=h["owner_gap"])
    r["senior_health_element"] = floor_cost(E, O0, 1.0, te, to, senior_health=True, net=net, levy=FULL_LEVY)[0]["paid"] - r["paid"]
    grid[f"te{te}_to{to}_{'takehome' if net else 'gross'}"] = r
res["phaseout_grid_full"] = grid

# 2. Housing contribution rules compared, full standard, today's incomes, main phase-out rates, no capture
r, paid, yinc, ern, G = floor_cost(E, O0, 1.0, 0.5, 0.75, levy=FULL_LEVY)
res["housing_rules_full"] = {m: strip(housing_cost(paid, yinc, ern, G, m, capture=0.0))
                             for m in ("sequential", "overlap_flat", "overlap", "total")}
res["disability"] = dict(
    disabled_adults_m=float((w * disabled).sum() / 1e6),
    element_cost=r["paid"] - floor_cost(E, O0, 1.0, 0.5, 0.75, levy=FULL_LEVY, disability=False)[0]["paid"],
)

def check_rates(W1, p, te=0.5):
    """Test: the model's rate for sample workers equals the hand calculation in report section 3.2. Sample: single
    adults living alone, expected to work, employed all year with no other income, in the 12% federal bracket and on
    the floor. Per dollar of pay they keep (1 - 12% - 4% - 7.65% - levy) x (1 - te), and renters and owners who get
    housing help keep 70% of that; per dollar of labor cost, that divided by 1.0765."""
    ern = np.bincount(codes, weights=np.where(adult, E, 0.0), minlength=NU) * CPI
    oth = np.bincount(codes, weights=np.abs(O0), minlength=NU)
    fy = np.bincount(codes, weights=(adult & (mw == 12)).astype(float), minlength=NU) >= A
    m = ALONE_U & (K == 0) & fy & (oth == 0) & ~NW_U & (ern > 36000) & (ern < 52000) & h_renter[unit_hh]
    hand = (1 - 0.12 - 0.04 - 0.0765 - p["levy"]) * (1 - te) * (1 - HOUSING_SHARE)
    got = float(np.median(W1["kept_pay"][m]))
    got_lc = float(np.median(1 - W1["m1"][m]))
    res["rate_check"] = dict(sample_units=int(m.sum()), kept_per_dollar_of_pay_model=got, kept_per_dollar_of_pay_hand=hand,
                             kept_per_dollar_of_labor_cost_model=got_lc, kept_per_dollar_of_labor_cost_hand=hand / 1.0765)
    lc = 1.0765 + p.get("emp_health", 0.0)
    res["rate_check"]["kept_per_dollar_of_labor_cost_hand"] = hand / lc
    assert m.sum() > 50 and abs(got - hand) < 0.002 and abs(got_lc - hand / lc) < 0.002, res["rate_check"]


# 3. Main design: earnings withdrawn at 50%, other income at 75%, every phase and AI scenario at full, with the
# behavioral model's central case; every phase also in the low and high cases, the backstop variant and S1 too.
TE, TO = 0.5, 0.75
main = {}
runs = ([("base", k, c) for k in PLAN for c in CASES] + [(m, "full", "central") for m in ("S1", "S2", "S3", "S4")]
        + [("base", v, c) for v in VARIANTS for c in CASES if v not in CENTRAL_ONLY or c == "central"]
        + [("S1", "full", c) for c in ("low", "high")] + [("S1", v, "central") for v in ("full_levy30", "full_100")]
        + [(m, "steady", "central") for m in ("S1", "S2", "S3", "S4")])
for mode, ph, e in runs:
    p = PLAN[ph] if ph in PLAN else VARIANTS[ph]
    Em, mult = scenario(mode)
    out, W1 = behave(Em, p, e, TE, TO, mult)
    if (mode, ph, e) == ("base", "full", "central"):
        check_rates(W1, p)
    if mode == "base" and e == "central":
        on = W1["on"]
        out["seniors_on_floor_m"] = float((w * (age >= 65) * on).sum() / 1e6)
        out["seniors_on_floor_no_medicaid_m"] = float((w * senior_no_mcaid * on).sum() / 1e6)
        out["uninsured_under65_on_floor_m"] = float((w * adult * (age < 65) * on * (df.NOW_COV.to_numpy() == 2)).sum() / 1e6)
    main[f"{mode}|{ph}|{e}"] = out
    print(f"run {mode}|{ph}|e{e}: floor {out['paid']:.2f} (static {out['static']['paid']:.2f}), levy net {out['levy_net']:.2f}, "
          f"earnings -{out['earnings_fall_pct']:.1f}%", file=sys.stderr)
res["main"] = main
res["variants"] = VARIANTS
res["variant_phase"] = VARIANT_PHASE
res["cases"] = CASES

# 3b. Phase-out rate under the behavioral model, full standard in year 8, central case
res["phaseout_behavioral_full"] = {}
for te in (0.4, 0.6):
    out, _ = behave(E, VARIANTS["full_100"], "central", te, TO)
    res["phaseout_behavioral_full"][f"te{te}"] = out

# 3c. Ways to lower the rates on work, each against the year-8 plan, central case: a slower withdrawal of the floor,
# no rent contribution while the floor is paid, and the health and child-care charges left out
res["design_variants"] = {}
for te in (0.4, 0.3, 0.2, 0.6):
    res["design_variants"][f"te{te}"] = behave(E, PLAN["full"], "central", te, TO)[0]
HOUSING_SHARE = 0.0
res["design_variants"]["no_rent_on_floor"] = behave(E, PLAN["full"], "central", TE, TO)[0]
HOUSING_SHARE = 0.30
SERVICE_CHARGES = False
res["design_variants"]["no_charges"] = behave(E, PLAN["full"], "central", TE, TO)[0]
SERVICE_CHARGES = True

# 3d. Household formation: the static cost when sharing adults move into homes of their own, by phase
res["formation"] = {k: formation(p, TE, TO) for k, p in list(PLAN.items()) + list(VARIANTS.items())}

# 4. A VAT tested at the full standard: the guarantee rises by the VAT rate (its basket is all taxed); in CBO's scoring
# convention (consumer prices fixed on average, factor incomes fall), costs are divided by 1 + rate x the taxed
# share of consumer spending, 0.567 (BLS CPI-W weights less shelter, medical care, tuition and child care, and
# financial services). Run through the behavioral model; the VAT's own effect on work is not modeled.
VAT_TEST, TAXED_SHARE = 0.21, 0.567
dv = 1 + VAT_TEST * TAXED_SHARE
out, _ = behave(E, dict(VARIANTS["full_100"], vat=VAT_TEST), "central", TE, TO)
res["vat_test_full"] = dict(rate=VAT_TEST, taxed_share=TAXED_SHARE, divisor=dv, run=out)

# 5. Distribution at the year-8 plan: floor + housing help (before social homes) + owner element - levy, per
# household, by income decile (household money income, households weighted) and tenure. 2026 dollars.
# static: today's incomes, before any response
Ws = world(E, OTHER_LB, PLAN["full"])
paid, yinc, ern, G, h = Ws["paid"], Ws["yinc"], Ws["ern"], Ws["G"], Ws["h"]
levy_u = np.zeros(NU)
np.add.at(levy_u, codes, df.PTOTVAL.to_numpy(float) - df.SSI_VAL.to_numpy(float) - 0.5 * df.SS_VAL.to_numpy(float))
levy_u = levy_amt(levy_u, FULL_LEVY)  # levy on money income (SSI exempt, half of Social Security)
floor_h = np.bincount(unit_hh, weights=paid, minlength=NH)
levy_h = np.bincount(unit_hh, weights=levy_u, minlength=NH)
gain_h = floor_h + h["gap_by_hh"] + h["owner_by_hh"]
o = np.argsort(h_inc)
cw = np.cumsum(h_w[o]) / h_w.sum()
dec = np.empty(NH, int)
dec[o] = np.minimum((cw * 10).astype(int), 9)
dist = []
for d in range(10):
    row = dict(decile=d + 1, income_top_2026=float(h_inc[o][np.searchsorted(cw, (d + 1) / 10 - 1e-9)] * CPI))
    for ten, m in (("all", np.ones(NH, bool)), ("owner", h_owner), ("renter", h_renter)):
        s = (dec == d) & m
        ww = h_w[s]
        row[f"{ten}_share_of_decile"] = float(ww.sum() / h_w[dec == d].sum())
        row[f"{ten}_gain"] = float((gain_h[s] * ww).sum() / ww.sum() * CPI)
        row[f"{ten}_levy"] = float((levy_h[s] * ww).sum() / ww.sum() * CPI)
        row[f"{ten}_net_gainers_share"] = float((ww * (gain_h[s] > levy_h[s])).sum() / ww.sum())
    dist.append(row)
res["distribution_full"] = dist
# 5b. The land value tax in the same table: each owner's yearly bill and the one-off fall in the plot's value
res["land"] = land_block(h["owner_by_hh"] > 0, dec)
res["land"]["by_allowance"] = {str(a): {k: v for k, v in land_block(h["owner_by_hh"] > 0, dec, float(a)).items() if k != "rows"}
                               for a in (0, 100000, 200000)}

# 6. Counts for N7 and context
working_adults = np.bincount(codes, weights=(adult & (wk > 0)).astype(float), minlength=NU)
all_work = (working_adults == A) & (A > 0)
res["counts"] = dict(
    children_0_4_m=float(w[age <= 4].sum() / 1e6),
    children_5_12_m=float(w[(age >= 5) & (age <= 12)].sum() / 1e6),
    children_5_12_all_adults_work_m=float((w * ((age >= 5) & (age <= 12)) * all_work[codes]).sum() / 1e6),
    adults_m=float(w[adult].sum() / 1e6),
    units_m=pw(np.ones(NU)) / 1e6,
    not_expected_to_work_adults_m=pw(np.where(NW_U, A, 0.0)) / 1e6,
    adults_65_or_disabled_m=float((w * adult * ((age >= 65) | disabled)).sum() / 1e6),
    adults_65_or_disabled_with_other_adult_m=float((w * adult * ((age >= 65) | disabled) * ~NW_U[codes]).sum() / 1e6),
    adults_60_64_not_disabled_m=float((w * adult * (age >= 60) * (age < 65) * ~disabled).sum() / 1e6),
    adults_with_children_m=float((w * adult * (K > 0)[codes]).sum() / 1e6),
    adults_drew_ui_m=float((w * adult * (UC > 0)).sum() / 1e6),
    children_m=float((w * kid).sum() / 1e6),
    disabled_under_65_m=float((w * (disabled & (age < 65))).sum() / 1e6),
    adults_65_plus_m=float((w * (age >= 65)).sum() / 1e6),
    private_cover_under_65_m=float((w * PRIV).sum() / 1e6),
    living_alone_units_share=pw(ALONE_U.astype(float)) / pw(np.ones(NU)),
    renter_persons_m=float(w[tenure == 2].sum() / 1e6),
    spm_housing_subsidy_bn=float((df.SPM_CAPHOUSESUB * df.SPM_WEIGHT / 100)[df.SPM_HEAD == 1].sum() / 1e9),
    earnings_share_of_money_income=float((w * E0).sum() / (w * df.PTOTVAL.to_numpy(float)).sum()),
    social_homes_by_band_m=[float(h_w[N5_PICK & (h_ami > lo) & (h_ami <= hi)].sum() / 1e6) for lo, hi, _ in BANDS],
)

json.dump(res, open(OUT, "w"), indent=1)


def show(d, indent=""):
    for k, v in d.items():
        if isinstance(v, dict):
            print(f"{indent}{k}")
            show(v, indent + "  ")
        elif isinstance(v, list) and v and isinstance(v[0], dict):
            print(f"{indent}{k}")
            for x in v:
                print(f"{indent}  " + ", ".join(f"{kk} {round(vv, 3) if isinstance(vv, float) else vv}" for kk, vv in x.items()))
        else:
            print(f"{indent}{k}: {round(v, 4) if isinstance(v, float) else v}")


show(res)
