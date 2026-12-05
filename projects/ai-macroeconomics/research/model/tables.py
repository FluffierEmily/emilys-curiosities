"""Builds the cost-by-phase, funding, AI-scenario and sensitivity tables in the report from results.json.

Usage: python tables.py results.json

Every constant below is sourced in the report (section 5) or comes from results.json. Shares of GDP from the
model are shares of 2025 GDP applied to 2026 GDP; fixed-dollar lines are divided by 2026 GDP ($33.06 trillion).
The cash floor, housing help, owner element, senior element, levy and the existing taxes the levy and the floor
erode all come from one behavioral model (cost_model.py, `behave`): there is no separate work-response multiplier.
This file adds the lines the microdata do not give, including the output lost with the work the model removes, the
households that form when sharing adults move out, the public health plan for people who come from employer cover
(net of their employers' contributions), the pay premium for care and building work, and allowance-home inspection.
"""
import json
import math
import sys

R = json.load(open(sys.argv[1]))
M = R["main"]
PLAN = R["plan"]
VAR = R["variants"]
VPH = R["variant_phase"]
CASES = ("low", "central", "high")
GDP26 = 33060.0  # $bn
GDP25 = 30861.3  # $bn
CUM_GDP = 360000.0  # $bn, cumulative GDP over a ten-year scoring window (report section 5.4)

# ---- fixed assumptions (see report section 5.1)
ERR = 0.10  # errors and fraud, share of cash-like benefits
ADMIN = 0.007  # administration of the cash floor (Widerquist)
OFFSET_N1 = 161 / GDP25 * 100  # SNAP after the 2025 cuts $88bn + EITC $66bn + TANF cash $7bn
OFFSET_HOUSING = R["counts"]["spm_housing_subsidy_bn"] / GDP25 * 100  # current rental subsidies (CPS)
HOUSING_FIRST = (745652 * 17568 / 1e9 + 156000 * 17500 / 1e9) / GDP26 * 100  # homes + support
HOMELESS_FLOOR = 745652 * 22800 / 1e9 / GDP26 * 100  # people with no home are outside the CPS: full single floor
HEALTH_U65 = 0.27 + 0.09 + 0.525  # reverse 2025 Medicaid cuts + enhanced credits + cover the uninsured (mid)
HCBS = 607000 * 29600 * 337.511 / 251.107 / 1e9 / GDP26 * 100  # clear HCBS waiting lists (KFF), FY2018 $ -> 2026
SNAP_P0 = 2 * 68.6 / 10 / GDP26 * 100  # Phase 0: reverse the 2025 SNAP time-limit changes, allowance x2 for the rest
CHILD = (18.7 * 0.60 * 12804 / 1e3 + R["counts"]["children_5_12_all_adults_work_m"] * 0.50 * 9209 / 1e3 - 17.7) / GDP26 * 100
ESSENTIALS = (8.3 + 12.5 + 10.0) / GDP26 * 100  # broadband + school meals + transit grant cap
BRIDGE_LOSS = 0.10  # credit cost of the mortgage bridge, share of each year's lending (assumption; secured on equity)
# Build schedule: years 1-2 150k homes a year (50k new at $280k + 100k acquired at $250k = $39bn); years 3-5 400k
# (250k + 150k = $107.5bn); years 6-15 750k (500k + 250k = $202.5bn).
# Robotics, booked at the conservative case (report section 3.5): no saving to year 5, rising linearly to 1.5% of a
# new home's cost by year 10 and 2.5% by year 15. Acquisitions get none. Upside cases are not counted.
NEW = {y: 50 if y <= 2 else 250 if y <= 5 else 500 for y in range(1, 16)}  # thousand new homes a year
ACQ = {y: 100 if y <= 2 else 150 if y <= 5 else 250 for y in range(1, 16)}
ROBOT = {y: 0.0 if y <= 5 else 0.015 * (y - 5) / 5 if y <= 10 else 0.015 + 0.010 * (y - 10) / 5 for y in range(1, 16)}
LENDING = {y: NEW[y] * 0.280 * (1 - ROBOT[y]) + ACQ[y] * 0.250 for y in range(1, 16)}  # $bn
YEAR = {"phase0": 1, "launch": 2, "year4": 4, "year6": 6, "full": 8, "steady": 15}
LOAN_BOOK = {k: sum(LENDING[y] for y in range(1, n + 1)) for k, n in YEAR.items() if k != "phase0"}
ROBOT_SAVING = {k: sum(NEW[y] * 0.280 * ROBOT[y] for y in range(1, n + 1)) for k, n in {"full": 8, "steady": 15}.items()}
CREDIT_COST = 0.0025  # credit losses and interest subsidy on the loan book
SOCIAL_SHARE = {"launch": 0.3 / 9, "year4": 1.1 / 9, "year6": 2.25 / 9, "full": 3.75 / 9, "steady": 1.0}  # of 9m homes
# N13 public building corps: members x net fiscal cost per member ($4-12bn a year at 250,000-300,000 members,
# midpoint $8bn / 275,000 = about $29,000 a member).
CORPS_MEMBERS = {"phase0": 37500, "launch": 37500, "year4": 125000, "year6": 275000, "full": 275000, "steady": 275000}
CORPS = {k: m * 29000 / 1e9 / GDP26 * 100 for k, m in CORPS_MEMBERS.items()}
# Household formation (N3): the share of the adults who share a home today (one-adult units living with other
# adults) who have moved into a home of their own by each phase; the movers are drawn from those with money income
# under $30,000 (assumption; the 5%, 10% and 20% cases are printed).
FORM_SHARE = {"launch": 0.02, "year4": 0.03, "year6": 0.04, "full": 0.05, "steady": 0.10}
# N6: households with private cover whose floor or housing help has not ended move to the public plan, and their
# employer pays the account what it paid toward their cover. KFF Employer Health Benefits Survey 2025: premiums
# $9,325 single and $26,993 family; workers pay $1,440 and $6,850; 154 million people under 65 have employer cover.
# The public plan pays Medicaid-level prices: $8,677 per expansion adult (MACPAC) against $9,325 + $1,631 (the
# standard's average out-of-pocket cost) for a single adult in an employer plan, a ratio of 0.79. Out-of-pocket costs
# the plan takes over: $1,631 per adult, half that per child (assumption). 2025 dollars uprated by CPI-U.
ESI_SCALE = 154.0 / R["counts"]["private_cover_under_65_m"]  # employer cover as a share of all private cover
PREM_S, PREM_F, WORKER_S, WORKER_F, OOP_A, OOP_K = 9325, 26993, 1440, 6850, 1631, 815.5
PUBLIC_PRICE = 8677 / (PREM_S + OOP_A)
CPI = 1.034
# Care and building pay premium (N6, N7, N13): $4 an hour, tax-free and outside the floor's withdrawal, for home-care
# aides (4,677,100 jobs, BLS, plus 300,000 for the cleared waiting lists, at one worker per two people: assumption),
# child-care workers (1,010,300, BLS, plus about 800,000 for universal places: New Mexico's shortfall of 5,000 scaled
# by population) and the corps and builders of the social homes; 1,800 paid hours a year each (assumption).
PREMIUM_RATE, PREMIUM_HOURS = 4.0, 1800
PREMIUM_WORKERS = {"phase0": 4.977 + 0.04, "launch": 4.977 + 1.81 + 0.10, "year4": 4.977 + 1.81 + 0.30,
                   "year6": 4.977 + 1.81 + 0.60, "full": 4.977 + 1.81 + 0.60, "steady": 4.977 + 1.81 + 0.60}  # million
PREMIUM = {k: v * 1e6 * PREMIUM_RATE * PREMIUM_HOURS / 1e9 / GDP26 * 100 for k, v in PREMIUM_WORKERS.items()}
INSPECT = 200  # $ per inspection of an allowance home (assumption); a third of helped homes are inspected each year
# Lost output: the work the model removes also removes output, and in time the capital and profits that went with it.
# Labor input falls by the earnings lost by people on the floor or housing help (a labor-supply response) plus a
# share of the taxable income other households stop reporting (part of that is avoidance, not lost work).
# short: capital stays in place, so output falls by labor's share (0.6) of the fall in labor, and only the first group
# counts. booked: capital adjusts fully and half of the second group counts. long: capital adjusts fully and all of
# the second group counts. The capital taxes, the carbon tax and today's corporate income tax shrink with output.
CORP_TAX = 446.264 / GDP25 * 100  # federal tax receipts on corporate income, 2025 (BEA via FRED FCTAX)
LABOR_SHARE = 0.6
OUTPUT_CASE = "booked"


def output_loss(r, case=None):
    earn = r["earnings_fall_gdp"] / max(r["earnings_fall_pct"] / 100, 1e-9)
    band, total = r["band_earnings_fall_gdp"] / earn, r["earnings_fall_pct"] / 100
    return {"none": 0.0, "short": LABOR_SHARE * band, "booked": band + 0.5 * (total - band), "long": total}[case or OUTPUT_CASE]


def employer_shift(r, price=PUBLIC_PRICE, contrib=1.0):
    """N6: public-plan cost of everyone under 65 who comes from employer cover (those who pay nothing, those in the
    phase-in range and those who pay the capped charge), the employers' health contribution (a flat rate on all pay,
    scored in the behavioral model so it moves with earnings) and the charges households pay, % of GDP. Also what
    employers spend on cover today, and what workers pay toward premiums today (pay that becomes taxable)."""
    k = ESI_SCALE * CPI * 1e6 / 1e9 / GDP26 * 100
    cost = today = worker = 0.0
    for zn in ("free", "phasein", "cap"):
        for nm in ("work", "nowork"):
            sg, fam = r[f"{zn}_zone_single_policies_{nm}_m"], r[f"{zn}_zone_family_policies_{nm}_m"]
            ad, ch = r[f"{zn}_zone_private_adults_{nm}_m"], r[f"{zn}_zone_private_children_{nm}_m"]
            cost += price * (sg * PREM_S + fam * PREM_F + ad * OOP_A + ch * OOP_K) * k
            today += (sg * (PREM_S - WORKER_S) + fam * (PREM_F - WORKER_F)) * k
            worker += (nm == "work") * (sg * WORKER_S + fam * WORKER_F) * k
    employer_shift.today, employer_shift.worker = today, worker
    return cost, r["emp_health"] * contrib, (r["phasein_health_charges"] + r["cap_health_charges"]) * ESI_SCALE


def K(mode, ph, case="central"):
    return f"{mode}|{ph}|{case}"


def plan_of(ph):
    return PLAN[ph] if ph in PLAN else VAR[ph]


def timing(ph):
    return VPH.get(ph, ph)


def phase(key, ph, gdpmult=1.0, capture="central", cost_rent="", form=None, price=PUBLIC_PRICE, contrib=1.0, premium=1.0):
    """Net cost by component, % of GDP. ph may be a phase or a variant (timed as its phase)."""
    t = timing(ph)
    built, book, corps = SOCIAL_SHARE[t], LOAN_BOOK[t], CORPS[t]
    r, st = M[key], M[key]["static"]
    s = 1 / gdpmult  # fixed-dollar lines shrink as a share of a larger GDP
    floor = r["paid"]
    n1 = dict(floor_static=st["paid"], response=floor - st["paid"], errors=ERR * floor, admin=ADMIN * floor,
              offsets=-OFFSET_N1 * s, no_home=HOMELESS_FLOOR * plan_of(ph)["scale"] * s,
              job_loss_wider=JOB_LOSS_WIDER * s if plan_of(ph).get("scale_job", plan_of(ph)["scale"]) > plan_of(ph)["scale"] else 0.0)
    g0 = r[f"housing_gap_{capture}"]
    after = r["housing_gap_after_9m_social" + cost_rent] + (g0 - r["housing_gap_central"])
    gap = g0 - built * (g0 - after)
    sgap = st["gap_central"] - built * (st["gap_central"] - st["gap_after_9m_social"])
    og = r["housing_owner_gap"]
    n3 = dict(gap_static=sgap, gap_response=gap - sgap, errors=ERR * gap, owner_static=st["owner_gap"],
              owner_response=og - st["owner_gap"], owner_errors=ERR * og,
              bridge_credit=BRIDGE_LOSS * r["housing_bridge_lending"], housing_first=HOUSING_FIRST * s,
              offsets=-OFFSET_HOUSING * s)
    fm = R["formation"][ph]
    movers = (FORM_SHARE[t] if form is None else form) * fm["sharing_adults_m"]
    n3["formation"] = movers * fm["cost_all_low_income"] / fm["sharing_low_income_m"] * (1 + ERR)
    n4 = CREDIT_COST * book / GDP26 * 100 * s
    n5 = r["housing_households_central_m"] * 1e6 / 3 * INSPECT / 1e9 / GDP26 * 100 * s
    pub, emp, chg = employer_shift(r, price, contrib)
    n6 = dict(under65=HEALTH_U65 * s, senior_element=r["senior_health_element"], hcbs=HCBS * s,
              public_plan_from_employer_cover=pub * s, employer_contributions=-emp * s, phasein_charges=-chg)
    n7 = dict(places=CHILD * s, fees=-r["care_fees"])
    out = dict(N1=n1, N3=n3, N4=n4, N5=n5, N6=n6, N7=n7, N8=ESSENTIALS * s, N13=corps * s,
               premium=PREMIUM[t] * premium * s)
    out["movers_m"] = 0.0
    out["total"] = sum(sum(v.values()) if isinstance(v, dict) else v for v in out.values())
    out["response"] = n1["response"] + n3["gap_response"] + n3["owner_response"]
    out["bridge_lending"] = r["housing_bridge_lending"]
    out["movers_m"] = movers
    return out


def fmt(d, ind=""):
    for k, v in d.items():
        if isinstance(v, dict):
            print(f"{ind}{k}: {sum(v.values()):.2f}  " + ", ".join(f"{kk} {vv:.3f}" for kk, vv in v.items()))
        else:
            print(f"{ind}{k}: {v:.3f}")


# ---- capital taxes, scored jointly (report section 5.4)
# Wealth tax: Saez & Zucman's bases for end-2022 wealth: $10,971bn above $50m (100,449 families) and $3,284bn above
# $1bn (1,005 families); divided by 2022 GDP (FRED GDPA, $26,059.7bn) and held as shares of GDP. Their avoidance rule
# (reported wealth falls 8% per point of tax: 2% x (0.5 + 0.5 + 2.5 + 28.5) / 4 = 16%) is applied at each family's own
# top rate, to a base taken as before any avoidance. Above a 3% rate the base grows (rate - 3) points a year more
# slowly (their assumption for a 6% billionaire rate). The whole base is also cut by the fall in corporate equity
# values the rent tax causes (below), as if all of it were corporate equity.
G22 = 26059.709
WB_NB = (10971 - 3284 - 1005 * 0.95) / G22  # above $50m, families below $1bn
WB_BS = 1005 * 0.95 / G22  # billionaires' wealth between $50m and $1bn
WB_B = 3284 / G22  # above $1bn
AVOID = 0.08
WEALTH_RATES = (3, 4)  # % above $50m, % above $1bn
# Rent tax on today's corporate profits: 25% on the normal return and 60% above it, against today's 21%. A point of
# corporate rate raises $140bn over 2026-35 (CRFB); the normal return is 25% of the C-corporation base (Power &
# Frerick, Treasury OTA WP 111). Points = 0.25 x 4 x 0.81 (lower investment) + 0.75 x 39; 30% off for profit shifting.
RENT_TAX_GROSS = 140 / CUM_GDP * 100 * (0.25 * 4 * 0.81 + 0.75 * 39) * 0.7
# The tax lowers the profits that reach shareholders: counted at its upper bound, as if every dollar the tax takes
# from US-owned profit would otherwise have paid 40% in levy, income tax and investment income tax; 18% of US
# corporate equity is foreign-owned (Fed Z.1). It also lowers equity values by its present value at a 5% gap
# between the discount rate and growth, on equity of 2.2 x GDP (Fed Z.1).
RENT_NET = 1 - (1 - 0.18) * 0.40
RENT_TAX = RENT_TAX_GROSS * RENT_NET
CAP = 1 - RENT_TAX_GROSS / 100 / 0.05 / 2.2


def wealth(year, rl=WEALTH_RATES[0], rh=WEALTH_RATES[1]):
    g = lambda rate: (1 - max(rate - 3, 0) / 100) ** year
    nb = rl / 100 * WB_NB * (1 - AVOID * rl) * g(rl)
    b = (rl / 100 * WB_BS + rh / 100 * WB_B) * (1 - AVOID * rh) * g(rh)
    return (nb + b) * CAP * 100


# Land value tax (N10): an annual tax on the unimproved value of privately owned land. Base: $23 trillion in 2009
# less $1.8 trillion of federal land (BEA, Larson 2015), moved in line with the market value of owner-occupied real
# estate since (2009 Q4 $19,453bn, 2026 Q2 $49,792bn, FRED HOOREVLMHMV: x2.56; GDP grew x2.28). 10% off for state,
# local and exempt land (assumption). Half of the value lies under owner-occupied main homes (assumption).
# Price. Land is priced by buyers who know the whole legislated rate path from the day the law passes (year 0): the
# price is the present value of the rent less the tax, at a 5% gap between the discount rate and growth
# (LAND_DISC). So most of the fall comes at enactment, and each year's tax is charged on that lower price.
# Main homes. The tax is charged on the land value above an allowance per main home (cost_model.py LAND_ALLOW); the
# value under the allowance bears no tax and does not fall. cost_model.py gives the share of home land value above
# the allowance for owners who get the owner element and for other owners. Helped owners have the tax counted in
# their housing costs, so that part comes back as help and is not counted here.
# Other land (landlords, farms, companies). Charged at its own rate on the whole value and deductible like any
# business cost, so the levy, income tax, corporation tax and rent tax on that rent fall: LAND_DEDUCT of the tax paid
# comes back to the owner through those taxes (assumption: 40%; a quarter to a half is the plausible range). The
# line below is net of that loss, and the land is priced on the tax net of the deduction.
# 15% off for assessment error and non-payment (assumption).
# Deferral. Any owner-occupier may defer the tax until the home is sold: 15% of the tax on main homes is taken to be
# deferred, repaid after 12 years on average with interest that keeps pace with GDP, and 15% of it never recovered
# because the lien is capped (assumptions). Deferred tax is not counted as cash until it is repaid.
LAND_BASE = (23000 - 1800) * (49791.678 / 19453.183) / GDP26 * 100 * 0.90  # % of GDP
LAND_DISC, LAND_COMPLY, LAND_DEDUCT = 0.05, 0.85, 0.40
LAND_DEFER, LAND_DEFER_YEARS, LAND_WRITE_OFF = 0.15, 12, 0.15
LAND_SCHED = [(2, "launch"), (4, "year4"), (6, "year6"), (8, "full"), (9, "steady")]  # year each phase's rates start
LANDR = R["land"]
HELPED_REL = 0.6  # helped owners' plots relative to the average (cost_model.py LAND_HELPED_REL)


def land_rate(y, key="lvt"):
    r = 0.0
    for start, ph in LAND_SCHED:
        if y >= start:
            r = PLAN[ph].get(key, 0.0)
    return r


def land_price(key="lvt", eff=1.0, disc=LAND_DISC):
    """Price of taxed land as a share of its untaxed price, at enactment and in the middle of each year, when buyers
    know the legislated path. q = price / rent solves q' = (disc + rate) q - 1 backward from the final rate."""
    dt, out = 1 / 120, {}
    q = 1 / (disc + land_rate(99, key) * eff)
    for i in range(40 * 120, -1, -1):
        if i % 120 == 60:
            out[i // 120] = q * disc
        if i == 0:
            out["enact"] = q * disc
        q -= ((disc + land_rate(math.floor((i - 0.5) * dt), key) * eff) * q - 1) * dt
    return out


PRICE_HOME, PRICE_BIZ = land_price("lvt"), land_price("lvt_biz", 1 - LAND_DEDUCT)


def land_tax(y, r, above=None):
    """Land value tax in year y, % of GDP before the output loss: other land (net of the deduction), main homes
    (owners who are not helped), tax deferred, deferred tax repaid, and cash."""
    helped = r["housing_owner_households_m"] / r["housing_owner_households_total_m"]
    fo = LANDR["above_share_other"] if above is None else above
    home_base = 0.5 * LAND_BASE * (1 - HELPED_REL * helped) * fo * LAND_COMPLY
    stock, out = 0.0, {}
    for yy in range(2, y + 1):
        home = home_base * land_rate(yy) * PRICE_HOME[yy]
        new, rep = home * LAND_DEFER, stock / LAND_DEFER_YEARS * (1 - LAND_WRITE_OFF)
        stock += new - stock / LAND_DEFER_YEARS
        biz = 0.5 * LAND_BASE * land_rate(yy, "lvt_biz") * (1 - LAND_DEDUCT) * PRICE_BIZ[yy] * LAND_COMPLY
        out = dict(other_land=biz, main_homes=home, deferred=-new, repaid=rep, lien_stock=stock)
    out["cash"] = out["other_land"] + out["main_homes"] + out["deferred"] + out["repaid"] if out else 0.0
    return out


# Lower land prices also shrink the other capital taxes: 15% of wealth above $50m and 25% of large estates and of
# gains held at death are taken to be land (assumptions), all of it taxed land that falls with other land.
LAND_IN_WEALTH, LAND_IN_ESTATES = 0.15, 0.25
LAND_W = lambda y: 1 - LAND_IN_WEALTH * (1 - PRICE_BIZ[y])
LAND_E = lambda y: 1 - LAND_IN_ESTATES * (1 - PRICE_BIZ[y])
# One-off transition fund, % of GDP, paid from the reserve (N10): relief for owners left owing more than the home is
# worth (1.5 million households at $60,000 = $90bn, 0.27% of GDP, booked at 0.30), a guarantee fund for lenders'
# losses on farm and small-landlord loans (0.10), and grants to states and localities while they re-set property-tax
# rates (0.10 a year for four years).
TRANSITION = {0: 0.20, 1: 0.20, 2: 0.10, 3: 0.10, 4: 0.10, 5: 0.10}
# The job-loss tier: the model counts adults who drew unemployment benefit in the survey year. A 24-month
# entitlement covers about twice as many people at any time, and people who lose a job without claiming benefit add
# half again, so the cost is booked at three times the modelled step (0.03): 0.06 more.
JOB_LOSS_WIDER = 0.06


# Child tax credit: $118bn of credits in 2022 at $2,000 a child (CRS R41873; now $2,200), held in dollars.
CTC = 118 / GDP26 * 100
# Inheritance tax: heirs taxed on large lifetime inheritances; $337bn-$1.4tn over ten years (Batchelder, Hamilton
# Project 2020). Booked at half of the top of the range, for overlap with taxing gains at death and avoidance.
INHERIT = 0.5 * 1400 / CUM_GDP * 100


def WORKER_PREMIUM_TAX(r, p):
    """Workers pay $1,440 (single) or $6,850 (family) toward employer premiums today out of untaxed pay (KFF 2025).
    When the public plan replaces the employer plan that pay is taxed: counted at the levy's main rate plus the 10%
    income-tax bracket only, scaled by the levy's behavioral factor."""
    employer_shift(r)
    return employer_shift.worker * (p["levy"] + 0.10) * r["levy"] / r["levy_mech"]


RENT_75 = 140 / CUM_GDP * 100 * 0.75 * 15 * 0.7 * RENT_NET  # excess-profit rate 60% -> 75% on today's base


def revenue(key, ph, case=None):
    """Funding lines, % of GDP. The income-based official scores shrink with the levy's base in the behavioral model;
    the capital taxes, the carbon tax and today's corporate income tax shrink with output."""
    r = M[key]
    f = r["levy"] / r["levy_mech"]
    y = YEAR[timing(ph)]
    p = plan_of(ph)
    o = 1 - output_loss(r, case)
    wp = p.get("wealth_plus", 0)
    return {f"wealth tax {WEALTH_RATES[0] + wp}% above $50m, {WEALTH_RATES[1] + wp}% above $1bn": wealth(y, WEALTH_RATES[0] + wp, WEALTH_RATES[1] + wp) * LAND_W(y) * o,
            "capital gains taxed at death": 570 / CUM_GDP * 100 * CAP * LAND_E(y) * o,
            "net investment income tax on pass-through income": 440 / CUM_GDP * 100 * f,
            "foreign income at the full corporate rate": 345 / CUM_GDP * 100 * o,
            "financial transactions tax": 0.08 * o,
            "itemized deductions repealed": 3700 / CUM_GDP * 100 * 0.9 * f,
            "workers' former premium payments become taxable pay": WORKER_PREMIUM_TAX(r, p),
            "rent tax on today's profits (net of shareholder taxes lost)": (RENT_TAX + (RENT_75 if p.get("rent75") else 0.0)) * o,
            "carbon tax": 0.26 * o,
            f"land value tax {land_rate(y):.0%} on main homes above the allowance, {land_rate(y, 'lvt_biz'):.0%} on other land (net)": land_tax(y, r)["cash"] * o,
            "child tax credit folded into the children's amounts": CTC if p.get("scale_child", p["scale"]) >= 1.0 else 0.0,
            "inheritance tax": INHERIT * LAND_E(y) * o if p.get("inherit", 0) else 0.0,
            "today's corporate income tax lost as output falls": -CORP_TAX * (1 - o),
            f"dignity levy {p['levy']:.0%}/{p['top']:.0%}, net": r["levy_net"]}


print(f"Fixed lines (% of GDP): offsets N1 {OFFSET_N1:.3f}, housing {OFFSET_HOUSING:.3f}, Housing First {HOUSING_FIRST:.3f}, "
      f"floor for people with no home {HOMELESS_FLOOR:.3f}, health under 65 {HEALTH_U65:.3f}, HCBS {HCBS:.3f}, "
      f"SNAP in Phase 0 {SNAP_P0:.3f}, child care {CHILD:.3f}, essentials {ESSENTIALS:.3f}")
print("Loan book, $bn: " + ", ".join(f"{k} {v:.1f}" for k, v in LOAN_BOOK.items()) +
      " | robotics saving booked, $bn: " + ", ".join(f"{k} {v:.1f}" for k, v in ROBOT_SAVING.items()))
print("N13 corps, % of GDP: " + ", ".join(f"{k} {v:.3f}" for k, v in CORPS.items()))
print(f"Capital taxes: rent tax gross {RENT_TAX_GROSS:.3f}, x {RENT_NET:.3f} = {RENT_TAX:.3f}; equity value factor {CAP:.4f}; "
      "wealth tax by year " + ", ".join(f"y{y} {wealth(y):.3f}" for y in (1, 2, 4, 6, 8, 15)) +
      f"; at 2%/6%: y8 {wealth(8, 2, 6):.3f}; bases (share of GDP) {WB_NB:.4f} / {WB_BS:.4f} / {WB_B:.4f}")

# ---- cost and funding by phase, central case
P, REV, BAL = {}, {}, {}
for k in PLAN:
    P[k] = phase(K("base", k), k)
    REV[k] = revenue(K("base", k), k)
    BAL[k] = sum(REV[k].values()) - P[k]["total"]
    p = PLAN[k]
    print(f"\n== {k} (adults {p['scale']:.0%}; 65+ or disabled {p.get('scale_nw', p['scale']):.0%}; children "
          f"{p.get('scale_child', p['scale']):.0%}; after a job loss {p.get('scale_job', p['scale']):.0%}; parents "
          f"{p.get('scale_parent', p['scale']):.0%} (youngest child up to {p.get('parent_child_age', 17)}); levy "
          f"{p['levy']:.0%}/{p['top']:.0%}; employers' health contribution {p.get('emp_health', 0):.1%}; land value tax "
          f"{p.get('lvt', 0):.1%}), central case; output lost {output_loss(M[K('base', k)]):.1%}")
    m_ = M[K("base", k)]
    print(f"  below the standard's cash amount at today's earnings: {m_['short_people_m']:.1f}m people ({m_['short_adults_m']:.1f}m "
          f"adults, {m_['short_children_m']:.1f}m children), {m_['short_people_no_earnings_m']:.1f}m of them in units with no "
          f"earnings; shortfall {m_['short_gdp']:.2f}% of GDP; adults paid the full adult amount {m_['full_scale_adults_m']:.1f}m")
    fmt(P[k])
    print(f"  funding: total {sum(REV[k].values()):.2f} -> balance {BAL[k]:+.2f}")
    for n, v in REV[k].items():
        print(f"    {n}: {v:.2f}")
P0_COST = HEALTH_U65 + HCBS + HOUSING_FIRST + ESSENTIALS + SNAP_P0 + CORPS["phase0"] + PREMIUM["phase0"]
P0_REV = wealth(1) * LAND_W(1) + 570 / CUM_GDP * 100 * CAP * LAND_E(1) + 440 / CUM_GDP * 100 + 345 / CUM_GDP * 100 + 0.08 + 3700 / CUM_GDP * 100 * 0.9 + INHERIT * LAND_E(1)
print(f"\n== phase 0: cost {P0_COST:.2f}, revenue {P0_REV:.2f}, to reserve {P0_REV - P0_COST:+.2f}")

# ---- the behavioral model in each case: cost, revenue, balance; earnings and work
print("\n== behavioral cases (eh, ep, et): " + ", ".join(f"{c} {R['cases'][c]}" for c in CASES))
CB = {}
for k in list(PLAN) + list(VAR):
    for c in CASES:
        key = K("base", k, c)
        if key not in M:
            continue
        x = phase(key, k)
        rv = sum(revenue(key, k).values())
        CB[(k, c)] = (x["total"], rv, rv - x["total"])
        m = M[key]
        print(f"{k} {c}: cost {x['total']:.2f} (response {x['response']:.2f}) revenue {rv:.2f} balance {rv - x['total']:+.2f} | "
              f"levy {m['levy_mech']:.2f} -> {m['levy']:.2f}, existing taxes lost {m['tax_lost']:.2f}, net {m['levy_net']:.2f} | "
              f"earnings -{m['earnings_fall_pct']:.1f}% ({m['earnings_fall_gdp']:.2f}% of GDP), band -{m['band_earnings_fall_pct']:.1f}% of "
              f"{m['band_earnings_gdp']:.1f}% of GDP | workers {m['workers_m']:.1f}m -> {m['workers_after_m']:.1f}m, band "
              f"{m['band_workers_m']:.1f}m -> {m['band_workers_after_m']:.1f}m | band rates: marginal {m['band_mean_m0']:.2f} -> "
              f"{m['band_mean_m1']:.2f}, participation {m['band_mean_p0']:.2f} -> {m['band_mean_p1']:.2f}; others' marginal "
              f"{m['other_mean_m1']:.2f} | adults on the floor {m['recip_adults_m']:.1f}m")
print("\n== the floor for the remaining adults, by step (year-8 taxes, central case)")
for k in sorted((v for v in VAR if v.startswith("full_s")), key=lambda v: int(v[6:])) + ["full_100"]:
    a = CB[(k, "central")]
    print(f"{k}: cost {a[0]:.2f} revenue {a[1]:.2f} balance {a[2]:+.2f} | earnings -{M[K('base', k)]['earnings_fall_pct']:.1f}%, "
          f"workers {M[K('base', k)]['workers_after_m']:.1f}m")
print("\n== what each step of the plan costs (year-8 plan against the plan without the step, central case)")
a = CB[("full", "central")]
for k, label in (("full_unittier", "full standard for each adult 65+ or disabled, person by person (against: only where every adult qualifies)"),
                 ("full_nojob", "full standard after a job loss"), ("full_noparent", "full standard for parents"),
                 ("full_nochild", "full standard for children and parents, net of the child tax credit folded in")):
    b = CB[(k, "central")]
    print(f"{label}: cost {a[0] - b[0]:+.2f}, balance {a[2] - b[2]:+.2f}; workers {M[K('base', 'full')]['workers_after_m'] - M[K('base', k)]['workers_after_m']:+.1f}m; "
          f"people below the standard {M[K('base', 'full')]['short_people_m']:.1f}m against {M[K('base', k)]['short_people_m']:.1f}m")
print("\n== the steps not funded at the central case (year-15 plan and each further step)")
for k in ("steady", "steady_60", "steady_allow", "steady_allow_60", "steady_100"):
    for c in CASES:
        if (k, c) not in CB:
            continue
        a, m_ = CB[(k, c)], M[K("base", k, c)]
        print(f"{k} {c}: cost {a[0]:.2f} revenue {a[1]:.2f} balance {a[2]:+.2f} (against the plan {a[2] - CB[('steady', c)][2]:+.2f}) | "
              f"workers {m_['workers_after_m']:.1f}m | below the standard {m_['short_people_m']:.1f}m people, "
              f"{m_['short_people_no_earnings_m']:.1f}m in units with no earnings, {m_['short_children_m']:.1f}m children")

# ---- lost output: the balance under each treatment (year-8 plan and the full standard)
print("\n== lost output (share of output lost; capital, carbon and corporate tax lost; balance)")
for k in ("launch", "full", "steady", "steady_100"):
    for c in CASES:
        key = K("base", k, c)
        x = phase(key, k)["total"]
        parts = []
        for oc in ("none", "short", "booked", "long"):
            rv = sum(revenue(key, k, oc).values())
            sl = output_loss(M[key], oc)
            parts.append(f"{oc}: output -{sl:.1%}, balance {rv - x:+.2f}, cost as a share of the smaller economy {x / (1 - sl):.2f}")
        print(f"{k} {c}: " + " | ".join(parts))

# ---- ways to lower the rates on work, against the year-8 plan, central case
print("\n== design variants at the year-8 plan, central: change against the plan")
b0, m0 = CB[("full", "central")], M[K("base", "full")]
for name, o in R["design_variants"].items():
    M["_dv|full|central"] = o
    x = phase("_dv|full|central", "full"); rv = sum(revenue("_dv|full|central", "full").values())
    dbal, dw = (rv - x["total"]) - b0[2], o["workers_after_m"] - m0["workers_after_m"]
    per = -dbal / 100 * GDP26 * 1e9 / (dw * 1e6) if abs(dw) > 0.05 else float("nan")
    print(f"{name}: balance {dbal:+.2f}, workers {dw:+.1f}m, earnings -{o['earnings_fall_pct']:.1f}%, mean marginal rate in the floor's range "
          f"{o['band_mean_m1']:.3f} (per dollar of pay {o['band_mean_m1_pay']:.3f}), participation {o['band_mean_p1']:.3f}, "
          f"cost per worker kept ${per:,.0f}, adults on the floor {o['recip_adults_m']:.1f}m")

# ---- reserve path, central case: years 0-1 Phase 0, then each phase's balance until the next phase
SEQ = [("phase0", 0, 2), ("launch", 2, 4), ("year4", 4, 6), ("year6", 6, 8), ("full", 8, 15), ("steady", 15, 16)]
for c in CASES:
    res, path = 0.0, []
    for ph, a, b in SEQ:
        bal = P0_REV - P0_COST if ph == "phase0" else CB[(ph, c)][2]
        for yr in range(a, b):
            res += bal - TRANSITION.get(yr, 0.0)
            path.append(res)
    print(f"reserve path, {c} case (% of GDP, end of years 0-15): " + ", ".join(f"{v:+.1f}" for v in path))
print(f"employers' health contribution: employers spend {employer_shift.today if employer_shift(M[K('base', 'full')]) else 0:.2f}% of GDP on cover "
      f"today; a rate of {PLAN['full']['emp_health']:.1%} on all pay raises {M[K('base', 'full')]['emp_health_mech']:.2f} before any response and "
      f"{M[K('base', 'full')]['emp_health']:.2f} after (year 8), {M[K('base', 'steady')]['emp_health']:.2f} (year 15)")
print(f"transition fund paid from the reserve: {sum(TRANSITION.values()):.2f}% of GDP in all (" + ", ".join(f"year {k} {v:.2f}" for k, v in TRANSITION.items()) + ")")
print(f"\n== land value tax: base {LAND_BASE:.1f}% of GDP (${LAND_BASE / 100 * GDP26 / 1e3:.1f}tn); allowance ${LANDR['allowance']:,.0f} per main home; "
      f"{LAND_DEDUCT:.0%} of the tax on other land comes back through other taxes")
print("price of taxed land as a share of its untaxed price (main homes: the part above the allowance / other land): at enactment "
      f"{PRICE_HOME['enact']:.2f} / {PRICE_BIZ['enact']:.2f}; " + ", ".join(f"year {y} {PRICE_HOME[y]:.2f} / {PRICE_BIZ[y]:.2f}" for y in (1, 2, 4, 6, 8, 15)))
for k in PLAN:
    y, r_ = YEAR[k], M[K("base", k)]
    lt, o_ = land_tax(y, r_), 1 - output_loss(M[K("base", k)])
    gross_biz = lt["other_land"] / (1 - LAND_DEDUCT)
    print(f"{k} (year {y}): rates {land_rate(y):.1%} / {land_rate(y, 'lvt_biz'):.1%}; other land paid {gross_biz:.2f}, other taxes lost "
          f"{gross_biz - lt['other_land']:.2f}, net {lt['other_land']:.2f}; main homes {lt['main_homes']:.2f}, deferred {lt['deferred']:.2f}, "
          f"repaid {lt['repaid']:+.2f}; cash {lt['cash']:.2f}, after lost output {lt['cash'] * o_:.2f}; liens outstanding {lt['lien_stock']:.2f}; "
          f"wealth tax x{LAND_W(y):.3f}, inheritance and gains at death x{LAND_E(y):.3f}")
r15, o15 = M[K("base", "steady")], 1 - output_loss(M[K("base", "steady")])
print("year 15 with a different allowance (cash after lost output): " + ", ".join(
    f"${int(a_):,} {land_tax(15, r15, v_['above_share_other'])['cash'] * o15:.2f}" for a_, v_ in LANDR["by_allowance"].items())
    + f"; ${LANDR['allowance']:,.0f} {land_tax(15, r15)['cash'] * o15:.2f}")
print(f"owners: {LANDR['owners_m']:.1f}m households, {LANDR['mortgaged_owners_m']:.1f}m with a mortgage; average plot ${LANDR['mean_plot']:,.0f} "
      f"(helped ${LANDR['mean_plot_helped']:,.0f}, others ${LANDR['mean_plot_other']:,.0f}); plots worth more than the allowance "
      f"{LANDR['plots_above_all']:.0%} (helped {LANDR['plots_above_helped']:.0%}, others {LANDR['plots_above_other']:.0%}); share of home land value "
      f"above it: helped {LANDR['above_share_helped']:.2f}, others {LANDR['above_share_other']:.2f}")
print(f"one-off fall in the value of land under main homes at the 5% rate: ${LANDR['loss_total_bn'] / 1e3:.1f}tn with the allowance, "
      f"${LANDR['loss_total_no_allowance_bn'] / 1e3:.1f}tn without; other land (${0.5 * LAND_BASE / 100 * GDP26 / 1e3:.1f}tn) falls "
      f"{1 - PRICE_BIZ[15]:.0%}: ${0.5 * LAND_BASE / 100 * GDP26 / 1e3 * (1 - PRICE_BIZ[15]):.1f}tn; yearly tax billed to owners who are not helped "
      f"${LANDR['bill_total_bn']:.0f}bn")
print("land value tax and the fall in plot values, by household income decile (owners; 2026 dollars; static, at the 5% rate)")
for row in LANDR["rows"]:
    print(f"  {row['group']}: owners {row['owner_m']:.1f}m, plot ${row['owner_plot']:,.0f}, fall ${row['owner_loss']:,.0f} (without the allowance "
          f"${row['owner_loss_no_allowance']:,.0f}), yearly tax ${row['owner_bill']:,.0f}; owners who are not helped {row['other_owner_m']:.1f}m: tax "
          f"${row['other_owner_bill']:,.0f}, {row['other_owner_taxed_share']:.0%} pay any; with a mortgage {row['mortgaged_m']:.1f}m: fall "
          f"${row['mortgaged_loss']:,.0f}, tax ${row['mortgaged_bill']:,.0f}; all households in the group: tax ${row['all_bill']:,.0f}, fall ${row['all_loss']:,.0f}")
print(f"child tax credit folded in {CTC:.2f}; inheritance tax {INHERIT:.2f}; rent tax at 75% {RENT_75:.2f}")

# ---- the levy and the backstop
f = M[K("base", "full")]
print("\n== backstop levers at year 8, net yield (% of GDP)")
for c in CASES:
    a, b = CB[("full", c)], CB[("full_levy30", c)]
    print(f"levy +3 points, {c}: revenue {b[1] - a[1]:+.2f}, cost {b[0] - a[0]:+.2f}, net {b[2] - a[2]:+.2f}")
s27 = phase(K("S1", "full"), "full"); s30 = phase(K("S1", "full_levy30"), "full_levy30")
r27 = sum(revenue(K("S1", "full"), "full").values()); r30 = sum(revenue(K("S1", "full_levy30"), "full_levy30").values())
print(f"levy +3 points, S1 central: net {(r30 - s30['total']) - (r27 - s27['total']):+.2f}")
BS_RENT = RENT_75  # excess-profit rate 60% -> 75% on today's base (in the plan from year 8)
BS_RENT_AI = 12.6 * 0.5 * 0.15 * 0.7 * RENT_NET  # and on AI's rise in excess profits, when half of the rise is excess
BS_WEALTH = wealth(8, WEALTH_RATES[0] + 1, WEALTH_RATES[1] + 1) - wealth(8)  # in the plan from year 8
print(f"rent tax 60% -> 75% on excess profits: {BS_RENT:.2f} today, up to {BS_RENT + BS_RENT_AI:.2f} in the AI scenarios")
print(f"wealth tax +1 point on both rates: {BS_WEALTH:.2f}")
print(f"capital levers together: {BS_RENT + BS_WEALTH:.2f} today, {BS_RENT + BS_RENT_AI + BS_WEALTH:.2f} in the AI scenarios")

# ---- AI scenarios at the year-8 plan, central case, % of each scenario's GDP
WAGE_TAX_LOSS = {"base": 0.0, "S1": 1.4, "S2": 1.4, "S3": 1.4, "S4": 0.0}
RENT_AI = [12.6 * (rs * 0.60 + (1 - rs) * 0.25 * 0.81) * 0.7 * RENT_NET for rs in (0.0, 0.5)]
AI_TAXES = (RENT_AI[0] + 0.2, RENT_AI[1] + 0.2)
print(f"\nRent tax on AI's rise in capital income {RENT_AI[0]:.2f}-{RENT_AI[1]:.2f}; with land-gain tax {AI_TAXES[0]:.2f}-{AI_TAXES[1]:.2f}")
print("== AI scenarios, year-8 plan (levy and behavior re-run on each scenario's incomes)")
AI = {}
for mode, mult in [("base", 1.0), ("S1", 1.0), ("S2", 1.0), ("S3", 1.0), ("S4", 1.324)]:
    key = K(mode, "full")
    x = phase(key, "full", gdpmult=mult)
    rv = sum(revenue(key, "full").values())
    if mult != 1.0:  # fixed-share lines held as shares of the larger GDP; the levy and its feedback are re-scored
        pass
    ai = (0.0, 0.0) if mode == "base" else AI_TAXES
    lo, hi = rv + ai[0] - x["total"] - WAGE_TAX_LOSS[mode], rv + ai[1] - x["total"] - WAGE_TAX_LOSS[mode]
    AI[mode] = (x["total"], rv, lo, hi)
    n1, n3 = sum(x["N1"].values()), sum(x["N3"].values())
    print(f"{mode}: N1 {n1:.2f} N3 {n3:.2f} total {x['total']:.2f} | revenue {rv:.2f} + AI {ai[0]:.2f}-{ai[1]:.2f} - wage tax "
          f"{WAGE_TAX_LOSS[mode]} | balance {lo:+.2f} to {hi:+.2f} | earnings -{M[key]['earnings_fall_pct']:.1f}%")
for mode, mult in [("S1", 1.0), ("S2", 1.0), ("S3", 1.0), ("S4", 1.324)]:
    key = K(mode, "steady")
    x = phase(key, "steady", gdpmult=mult); rv = sum(revenue(key, "steady").values())
    print(f"{mode} at the year-15 plan: total {x['total']:.2f} balance {rv + AI_TAXES[0] - x['total'] - WAGE_TAX_LOSS[mode]:+.2f} to "
          f"{rv + AI_TAXES[1] - x['total'] - WAGE_TAX_LOSS[mode]:+.2f}")
for c in ("low", "high"):
    key = K("S1", "full", c)
    x = phase(key, "full"); rv = sum(revenue(key, "full").values())
    print(f"S1 {c}: total {x['total']:.2f} balance {rv + AI_TAXES[0] - x['total'] - 1.4:+.2f} to {rv + AI_TAXES[1] - x['total'] - 1.4:+.2f}")
x = phase(K("S1", "full_100"), "full_100"); rv = sum(revenue(K("S1", "full_100"), "full_100").values())
print(f"S1 at the full standard, central: total {x['total']:.2f} balance {rv + AI_TAXES[0] - x['total'] - 1.4:+.2f} to {rv + AI_TAXES[1] - x['total'] - 1.4:+.2f}")

# ---- phase-out rate at the full standard (central case)
print("\n== phase-out rate at the full standard, year 8, central")
for te, key in (("0.4", None), ("0.5", K("base", "full_100")), ("0.6", None)):
    if key is None:
        o = R["phaseout_behavioral_full"][f"te{te}"]
        M["_tmp|full_100|central"] = o
        key = "_tmp|full_100|central"
    x = phase(key, "full_100"); rv = sum(revenue(key, "full_100").values())
    print(f"te {te}: cost {x['total']:.2f} revenue {rv:.2f} balance {rv - x['total']:+.2f} adults on floor {M[key]['recip_adults_m']:.1f}m "
          f"earnings -{M[key]['earnings_fall_pct']:.1f}%")

# ---- a VAT at 21% with the full standard protected (central case), in prices before the tax
VT = R["vat_test_full"]
M["_vat|full_100|central"] = VT["run"]
xv, xb = phase("_vat|full_100|central", "full_100"), phase(K("base", "full_100"), "full_100")
rv_v = sum(revenue("_vat|full_100|central", "full_100").values())
rv_b = sum(revenue(K("base", "full_100"), "full_100").values())
VAT_PER_POINT = 3500 / CUM_GDP * 100 / 5 * 0.78 * 0.90
vat_gross = VAT_PER_POINT * VT["rate"] * 100
prot = ((xv["total"] - xb["total"]) - (rv_v - rv_b)) / VT["divisor"]
print(f"\n== VAT test at {VT['rate']:.0%}: yield {vat_gross:.2f}, protection of the floor and housing help and its effect on "
      f"the levy {prot:.2f}, net {vat_gross - prot:+.2f}")

# ---- sensitivities, year-8 plan, central case
print("\n== sensitivity, year-8 plan, central")
base = P["full"]["total"]
for label, kw in [("no rent capture", dict(capture="nocapture")), ("full capture", dict(capture="ceiling")),
                  ("market rents 10% above the ceilings, all master-leased", dict(capture="lag10")),
                  ("market rents 27% above the ceilings, all master-leased", dict(capture="lag21")),
                  ("social homes cost 15% more", dict(cost_rent="_cost115"))]:
    x = phase(K("base", "full"), "full", **kw)
    y = phase(K("base", "steady"), "steady", **kw)
    print(f"{label}: year 8 {x['total']:.2f} ({x['total'] - base:+.2f}), year 15 {y['total']:.2f} ({y['total'] - P['steady']['total']:+.2f})")
print(f"uninsured cover low/high: {base - 0.175:.2f} / {base + 0.175:.2f}")
for label, kw in [("5% of sharing adults form households (booked at year 8)", dict(form=0.05)), ("10%", dict(form=0.10)), ("20%", dict(form=0.20)),
                  ("public plan pays employer-plan prices", dict(price=1.0)),
                  ("employer contributions 20% lower", dict(contrib=0.8)),
                  ("pay premium $6 an hour", dict(premium=1.5)), ("pay premium $8 an hour", dict(premium=2.0))]:
    x = phase(K("base", "full"), "full", **kw)
    print(f"{label}: year 8 {x['total']:.2f} ({x['total'] - base:+.2f}); movers {x['movers_m']:.1f}m")
fz = M[K("base", "full")]
for zn in ("free", "phasein", "cap"):
    print(f"N6 {zn} range, year 8 (people from employer cover, million): " + ", ".join(
        f"{k} {sum(fz[f'{zn}_zone_{k}_{n}_m'] for n in ('work', 'nowork')) * ESI_SCALE:.1f}" for k in
        ("private_adults", "private_children", "single_policies", "family_policies")) +
        f"; of the adults, {fz[f'{zn}_zone_private_adults_nowork_m'] * ESI_SCALE:.1f}m are in households that stop work")
pub, emp, chg = employer_shift(fz)
print(f"N6 public plan for people from employer cover: cost {pub:.2f}, employer contributions {emp:.2f}, charges {chg:.2f} "
      f"(phase-in {fz['phasein_health_charges'] * ESI_SCALE:.2f}, capped {fz['cap_health_charges'] * ESI_SCALE:.2f}), "
      f"net {pub - emp - chg:.2f}; public price ratio {PUBLIC_PRICE:.3f}; employer-cover scale {ESI_SCALE:.3f}; "
      f"workers' premium payments today {employer_shift.worker:.2f}% of GDP")
print(f"N7 fees: {fz['care_fees']:.2f}; workers in the charge range {fz['charge_zone_workers_m']:.1f}m, their mean marginal rate "
      f"{fz['charge_zone_mean_m1']:.3f}")
C_ = R["counts"]
print(f"counts (million): adults 65+ or disabled {C_['adults_65_or_disabled_m']:.1f}, of whom living with an adult who is neither "
      f"{C_['adults_65_or_disabled_with_other_adult_m']:.1f}; adults 60-64 not disabled {C_['adults_60_64_not_disabled_m']:.1f}; adults in units "
      f"with children {C_['adults_with_children_m']:.1f}; adults who drew unemployment benefit {C_['adults_drew_ui_m']:.1f}; children {C_['children_m']:.1f}")
DIS = R["counts"]["disabled_under_65_m"]
print(f"10% more working-age adults qualify as disabled ({0.1 * DIS:.1f}m): +{0.1 * DIS * (6400 + (1 - PLAN['full']['scale']) * 20000) * 1.1 / 1e3 / GDP26 * 100:.2f}% of GDP "
      f"(element $6,400 + the step to the full standard on about $20,000, with errors)")

print("premium by phase, % of GDP: " + ", ".join(f"{k} {v:.3f}" for k, v in PREMIUM.items()))
EXTRA = (22800 * PLAN["full"]["scale"] + 17568) * 1.10 + 8677
for m in (1, 2, 3):
    print(f"{m} million more adult claimants: +{m * EXTRA / 1e3 / GDP26 * 100:.2f}% of GDP (${EXTRA:,.0f} each at the year-8 floor)")
print(f"social homes where they save most (steady): saving per home ${M[K('base', 'steady')]['housing_social_saving_per_home_best_2026']:,.0f} "
      f"vs ${M[K('base', 'steady')]['housing_social_saving_per_home_2026']:,.0f} under N5's income mix")
