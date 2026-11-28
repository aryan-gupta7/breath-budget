# Impact models for an urban air quality assistant: emissions of choices and exposure reduction (India / Delhi), as of Nov 2026

Scope note for the report writer: this file gives sourced constants plus a small deterministic engine spec. Everything marked **[SRC]** is read from a cited source (I opened the document or the search tool quoted it). Everything marked **[DERIVED]** is arithmetic on cited numbers. Everything marked **[ASSUMP]** is an engineering assumption I could not source and which the developer should expose as a tunable parameter. Where a fetch failed, I say so. Honest limits are in the Gaps subsections.

---

## 1. Per-km emission factors for India-relevant commute modes (CO2e, PM2.5 exhaust and non-exhaust, NOx)

### Takeaway
Tailpipe CO2 for India can be coded from the India GHG Program road-transport factors (2-wheeler ~30-55 g/km, car ~105-200 g/km, CNG 3-wheeler ~108 g/km, bus ~15 g/pax-km), with electric modes computed as kWh/km x grid factor (~0.71-0.76 kg/kWh). Regulatory limits (BS-VI) give defensible NOx and PM ceilings, but real-world PM2.5 (exhaust plus brake, tyre and resuspension) per km could not be sourced this session and must be marked as a gap. A key honest result: on today's Indian grid, metro (~30 g/pax-km) is NOT dramatically cleaner in CO2 than a petrol two-wheeler (~30-55 g/km), but it is much cleaner than a car or auto.

### Cited Findings

**CO2 tailpipe, India-specific (India GHG Program, 2015, Version 1.0 draft for stakeholder consultation)**
- Two-wheelers, kg CO2/km (base; with 10% real-world uplift in brackets): scooter <110 cc 0.0334 (0.0368); scooter <150 cc 0.0351 (0.0387); motorcycle <100 cc 0.0325 (0.0358); <125 cc 0.0290 (0.0319); <135 cc 0.0324 (0.0356); <200 cc 0.0417 (0.0458); <300 cc 0.0540 (0.0595); <500 cc 0.0542 (0.0597). The paper states two-wheeler fuel efficiency in the market is reported at 35-60 km/l — [India GHG Program Road Transport Technical Paper](https://indiaghgp.org/sites/default/files/Road%20Transport%20Technical%20Paper.pdf) (I extracted the PDF text locally and read the tables)
- Three-wheelers (auto-rickshaw), kg CO2/km: petrol 0.1135, diesel 0.1322, CNG 0.10768; assumes 20-25 km per litre or kg; seating capacity 4 including driver — [India GHG Program](https://indiaghgp.org/sites/default/files/Road%20Transport%20Technical%20Paper.pdf)
- Passenger cars, kg CO2/km (base; with 10% uplift): small <800 cc petrol 0.103 (0.111); small CNG 0.063 (0.068); hatchback <1000 cc petrol 0.117 (0.127); hatchback <1400 cc 0.130 (0.140); premium hatchback <1600 cc 0.150 (0.162); compact SUV 0.153 (0.166); sedan <1400-1600 cc 0.142 (0.153); SUV <3000 cc 0.197 (0.213); MUV <2000 cc 0.213 (0.230); hybrid <2000 cc 0.095 (0.103). Diesel: hatchback <1000 cc 0.105 (0.113); <1400 cc 0.117 (0.126); sedan <1400 cc 0.121 (0.131); sedan <2000 cc 0.148 (0.160); SUV <2000 cc 0.186 (0.201); SUV <2500 cc 0.195 (0.210) — [India GHG Program](https://indiaghgp.org/sites/default/files/Road%20Transport%20Technical%20Paper.pdf)
- Intracity bus: 0.015161 kg CO2 per passenger-km; explicitly not applicable to BRTS or intercity — [India GHG Program](https://indiaghgp.org/sites/default/files/Road%20Transport%20Technical%20Paper.pdf)
- TERI Delhi comparison (as returned by the search tool; the PDF later returned 404 so I could not re-open it): petrol car 2.27 kg CO2/litre at 15.79 km/l = ~0.144 kg CO2/km, ~90 g/pax-km at occupancy 1.6; diesel car ~0.150 kg/km; metro modelled with grid factors 0.71 and 0.80 tCO2/MWh — [TERI Per passenger emission in Delhi](https://teriin.org/sites/default/transport/Per_passenger_emission_in_Delhi_Different_Modes.pdf)
- Older compiled Indian estimates (2006-2009 studies), g CO2/km: motorcycle ~35-45, petrol car 260, diesel car 286, diesel bus 705, "metro" 1541 per vehicle-km (not per passenger; dated) — [IISc CES compilation](https://wgbis.ces.iisc.ac.in/biodiversity/pubs/ces_pubs/pubs_2009/theme4_49.pdf)

**Grid factor and electric modes**
- CEA CO2 Baseline Database v20 (FY2023-24): weighted average, RE-adjusted, 0.727 tCO2/MWh; combined margin 0.757; build margin 0.552 (reported via secondary news coverage, not the CEA PDF) — [Saur Energy](https://www.saurenergy.com/solar-energy-news/ceas-co2-baseline-database-impact-of-re-on-indian-grid-emissions-intensity), [SolarQuarter](https://solarquarter.com/2025/01/06/co2-baseline-database-highlights-indias-progress-in-renewable-energy-and-emission-reduction-cea/). A newer CEA User Guide v22.0 exists (listed under /baseline/2026/09/) but I could not open it — [CEA listing found via search](https://cea.nic.in/wp-content/uploads/baseline/2026/09/User_Guide__Version_22.0.pdf)
- Delhi Metro traction: TERI document lists ~699,000 MWh traction electricity and 16.998 billion pax-km for a year (year unclear), which I computed as ~0.041 kWh/pax-km; scope and year are uncertain — [TERI](https://teriin.org/sites/default/transport/Per_passenger_emission_in_Delhi_Different_Modes.pdf)
- DMRC traction is ~65% of total energy; total network energy 1,117 million kWh in FY2018-19 — [Indian Infrastructure](https://indianinfrastructure.com/2025/12/10/optimising-energy-use-aiming-for-cleaner-more-cost-efficient-and-resilient-metro-networks/) (as summarized by the search tool)
- Delhi Metro UNFCCC CDM project 4463: ~516,307 tCO2e/yr reductions (renewal record); DMRC/UN framing is ~100 g CO2 avoided per 10 km trip for each rider who switches from car/bus (i.e. ~10 g/pax-km net), a project baseline estimate, not a measured benchmark — [UNFCCC CDM](https://cdm.unfccc.int/Projects/DB/SQS1297089762.41/view), [Deccan Herald](https://www.deccanherald.com/india/metro-gets-un-certification-earns-2445818)
- E-rickshaw energy: TERI Delhi estimates 1.8, 2.3 and 3.1 kWh/100 km for low, 750 W-class and e-scooter-class vehicles (most Delhi e-rickshaws are the 750 W class); national e-3W scheme eligibility ceiling 8 kWh/100 km; measured 53.76 kJ/pax-km (~0.015 kWh/pax-km, Majumdar and Jash 2015) — [TERI e-Rickshaw report](https://www.teriin.org/library/files/mobility-of-e-Rickshaw-final.pdf) (search-tool summary)
- Fuel carbon content (US factors for cross-check): diesel 10.21 kg CO2/gal, LPG 5.68 kg CO2/gal, gasoline ~8.78 kg CO2/gal (about 2.32 kg/L) — [EPA GHG Emission Factors Hub](https://www.epa.gov/system/files/documents/2022-04/ghg_emission_factors_hub.pdf) (as quoted by the search tool); EIA gives gasoline 8.49 and diesel 10.19 kg CO2/gal — [EIA](https://www.eia.gov/environment/emissions/CO2_vol_mass.php)
- DEFRA/UK 2025 factors exist but I could not open the spreadsheet; third-party sites disagree (bus 0.069-0.104 kg/pax-km; Underground 0.028; average car 0.17 kg/km), so do not hard-code UK numbers — [UK GHG conversion factors 2025](https://www.gov.uk/government/publications/greenhouse-gas-reporting-conversion-factors-2025)

**Regulatory NOx/PM limits (BS-VI, in force April 2020)**
- Passenger car limits g/km, BS-VI petrol: CO 1.0, HC 0.10, NOx 0.060, PM 0.0045 (direct injection only), PN 6x10^11/km; BS-VI diesel: CO 0.50, HC+NOx 0.17, NOx 0.08, PM 0.0045; BS-IV diesel was NOx 0.25, PM 0.025 — [transportpolicy.net India light-duty](https://www.transportpolicy.net/standard/india-light-duty-emissions/) (page labels BS-VI as "proposed" values; they match the final regulation per ICCT below)
- BS-VI vs BS-IV: diesel LDV NOx cut 68%; PM cut 82-93%; petrol NOx cut 25%; two-wheeler BS-VI CO/NOx/HC equal Euro 5 for class 1-3 SI, NOx cut 70-85% vs BS-IV, independent HC limit 0.10 g/km; CI two-wheeler NOx 0.09 g/km; no PN limit for GDI two-wheelers — [ICCT BS-VI policy update](https://theicct.org/sites/default/files/publications/India%20BS%20VI%20Policy%20Update%20vF.pdf)
- DieselNet confirms BS-VI two-wheelers align to Euro 5 — [DieselNet India 2- and 3-wheel](https://dieselnet.com/standards/in/2wheel.php). My attempt to fetch the exact BS-VI two-wheeler g/km table from transportpolicy.net failed.

**Non-exhaust PM2.5**
- The EMEP/EEA Guidebook (chapters 1.A.3.b.vi tyre and brake wear, 1.A.3.b.vii road wear) is the standard source with factors in mg/km by vehicle class and speed; I could not open the tables (HTTP 410 / connection refused) — [EEA Guidebook 2023 1.A.3.b.vi](https://www.eea.europa.eu/publications/emep-eea-guidebook-2023/part-b-sectoral-guidance-chapters/1-energy/1-a-combustion/1-a-3-b-vi). OECD notes about half of brake wear mass is not airborne — [OECD non-exhaust report](https://www.oecd.org/en/publications/non-exhaust-particulate-emissions-from-road-transport_4a4dc6ca-en/full-report/component-6.html)

### Inferences

**Recommended constants for the engine (per vehicle-km unless stated; central, range)**

| Mode | CO2 g/km (vehicle) | Default occupancy (pax) | CO2 g/pax-km | Basis |
|---|---|---|---|---|
| Petrol 2-wheeler (commuter) | 45 (30-55) | 1.0 (rider) [ASSUMP]; 1.3 optional | 45 (30-55) | India GHGP gives 29-54 g/km, but 34 g/km implies ~67 km/l at 2.27 kg/L, above the 35-60 km/l range the same paper quotes. 45 g/km = 2.27 kg/L / 50 km/l [DERIVED] |
| Petrol car | 145 (105-200) | 1.6 (TERI), solo = 1.0 | 90 at 1.6; 145 solo | TERI 0.144; India GHGP hatchback 0.117-0.130, sedan 0.142 |
| Diesel car | 150 (105-220) | 1.6 | 94 | TERI 0.150; India GHGP |
| CNG auto-rickshaw | 108 (100-135) | 2.0 [ASSUMP] (capacity 3 pax + driver) | 54 | India GHGP 0.10768 |
| City bus (CNG/diesel, intracity) | n/a | n/a | 15 (15-35) | India GHGP 15.2 g/pax-km is the only India-specific figure; upper end derived from IISc 705 g/vkm divided by 20-40 pax = 18-35 [DERIVED] |
| Metro (Delhi) | n/a | n/a | 30 (20-55) | 0.041 kWh/pax-km [DERIVED from TERI] x 0.727 kg/kWh = 30; range from 0.03-0.07 kWh/pax-km x 0.71-0.76. Add DMRC auxiliary energy at the high end |
| E-rickshaw | 36 (17-58) | 2.5 [ASSUMP] | 14 (7-23) | 0.023 (TERI) to 0.08 (scheme ceiling) kWh/km, central 0.05 midpoint [ASSUMP] x 0.727; per-pax figure consistent with measured 0.015 kWh/pax-km x 0.727 = 11 g |
| E-2W / EV car | formula: kWh/km x 0.727 | | | no India-sourced kWh/km retrieved; make `EV_KWH_PER_KM` a config placeholder (TERI gives 0.031 kWh/km for the e-scooter class, see e-rickshaw row source) |
| Bicycle, walk | 0 | | 0 | operational only |
| Carpool | car g/km / occupancy | user input | | formula only |

Engine formulas (all deterministic):
- `co2_g = distance_km * EF_vehicle / occupancy` for fuel modes; `co2_g = distance_km * kWh_per_km * GRID_EF * 1000 / occupancy` for electric modes. `GRID_EF` = 0.727 kg/kWh (range 0.71-0.76); consider reading from a config, since CEA publishes yearly updates.
- Always compute avoided CO2 as a difference between two modes and carry a range by pairing the lowest-saving and highest-saving ends. Do not display a single hard number when the interval straddles zero.
- Carpool: emission per person = vehicle EF / occupancy; avoided vs solo = EF x (1 - 1/occupancy).

**Honest CO2 caveat for the demo:** because the Indian grid is ~0.73 kg/kWh and Delhi two-wheelers are efficient, a 2-wheeler to metro switch saves roughly 15 g CO2/km (range about -20 to +30). The big CO2 wins are car to metro/bus/carpool (about 60-115 g/pax-km) and auto to metro. The DMRC "100 g per 10 km" figure is a CDM baseline against car/bus.

**NOx/PM2.5 handling:** use BS-VI limits as ceilings only and label them "type-approval limit, real-world can be higher":
- Petrol car NOx <= 0.06 g/km; diesel car NOx <= 0.08 g/km; two-wheeler (Euro 5-equivalent) NOx 0.06 g/km, CO 1.0 g/km, THC 0.10 g/km [last three from ICCT's Euro 5 equivalence; exact two-wheeler figures not opened, [ASSUMP]-flagged].
- Exhaust PM2.5: BS-VI cars <= 0.0045 g/km (PM limit applies to DI petrol and diesel only). Petrol two-wheelers have no PM mass limit under BS-VI, so no regulatory PM figure exists for them.
- Non-exhaust PM2.5 (brake, tyre, road wear): no numeric value is given here. Make it a named config placeholder (`NONEXHAUST_PM25_MG_PER_KM_BY_CLASS`) to be filled by the developer from the EMEP/EEA Guidebook tables; do not ship a number from this file.
- Recommendation: do not headline "g PM2.5 avoided per week". The values are mg-scale, mostly unsourced for Indian two-wheelers and dominated by non-exhaust and resuspension, and the user cannot perceive them. Prefer exposure units (section 3-4).

### Gaps
- No verified real-world (on-road) PM2.5 g/km for Indian petrol two-wheelers, CNG autos, CNG buses, or cars; ICCT/ARAI/CPCB inventory emission-factor tables were not retrieved.
- EEA non-exhaust tables not opened; two-wheeler non-exhaust factors may not exist in the guidebook.
- India GHGP document is a 2015 draft; 2-wheeler g/km looks optimistic vs the stated 35-60 km/l, hence my 45 g/km central.
- Metro kWh/pax-km (0.041) is derived from one TERI table with unclear year; DMRC annual report not found. India occupancy for bus/auto/2W is partly assumed.
- Delhi petrol price rose in 2026 (₹94.77/l in March; reported ₹99.51/l in May per search summary) and CNG ₹83.09/kg (July 2026); LPG domestic ₹942 per 14.2 kg (Oct 2026). Keep prices as config. Sources: [Sunday Guardian Mar 2026](https://sundayguardianlive.com/business/fuel-prices-today-13-march-2026-petrol-diesel-steady-at-9477l-in-delhi-lpg-holds-at-913-after-recent-hike-check-city-wise-rates-175941/), [Business Today CNG May 2026](https://businesstoday.in/india/story/cng-prices-hiked-again-delhi-rates-rise-to-rs81-09kg-amid-global-energy-pressures-532980-2026-05-23), [Business Today LPG 21 Oct 2026](https://www.businesstoday.in/india/story/lpg-cng-png-prices-today-october-21-check-latest-rates-in-delhi-mumbai-kolkata-other-cities-562661-2026-10-21).
- I did not verify any DEFRA number against the official spreadsheet.

---

## 2. Cooking: LPG vs firewood/dung emission factors and indoor PM2.5 contribution

### Takeaway
LPG is a very low PM2.5 emitter (lab ~53 mg/kg fuel, ~2.4 mg/MJ useful energy) versus roughly 10-23 g/kg for wood, crop residue and dung on traditional stoves, i.e. orders of magnitude higher. For a Delhi household already on LPG, the PM2.5 gain from induction is small compared to infiltration of outdoor smoke at AQI 350, while the CO2 comparison on the current grid favours LPG.

### Cited Findings
- LPG stoves, lab (89 tests, 5 stoves): thermal efficiency 51 +/- 6%; CO2 3302 +/- 144 g/kg fuel; PM2.5 53 +/- 37 mg/kg fuel (range 26-141, only n=9 above detection limit; ~90% of data below detection limit, emission rate <0.11 mg/min); 2.4 +/- 1.6 mg/MJ of useful energy; mean emission rate 0.20 +/- 0.16 mg/min; NOx 46 +/- 9 mg/MJ useful energy; CO 0.77 mg/MJ useful. Yellow-flame (low air) operation raises CO and PM2.5 — [Shen et al. 2018, Environ Sci Technol 52:904 (PMC7362386)](https://pmc.ncbi.nlm.nih.gov/articles/PMC7362386) (I read the table)
- Traditional chulha field measurements in India (as returned by search tool; underlying paper not verified, possibly a multi-country compilation): PM2.5 10.5 g/kg (7.7-13.4) fuelwood, 11.1 g/kg (7.7-15.5) agricultural residue, 22.6 g/kg (14.9-32.9) dung; 3-stone fires 7.6-73 g/kg; traditional mud stoves 5.3-19.7 g/kg — [search results page listing PMC6186446 table 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC6186446/table/T1) and [NAMaSTE Nepal paper, ACP 18, 2259](https://acp.copernicus.org/articles/18/2259/2018/acp-18-2259-2018.pdf) (the latter is Nepal wood and dung; I did not find the 22.6 figure in it, so attribution is unconfirmed)
- Haryana field study: biomass cookstoves 8.8 +/- 0.7 and 9.8 +/- 0.9 g PM2.5/kg dry fuel; biogas had no detectable PM — search-tool summary of the [ACP/PMC results](https://acp.copernicus.org/preprints/acp-2017-510/acp-2017-510.pdf)
- Rural India RCT (LPG vs biomass): average kitchen PM2.5 ~50% lower in LPG households; chimneys associated with ~60% lower PM2.5; ventilation can matter about as much as stove technology — [Islam/Marshall et al. (UW)](https://depts.washington.edu/airqual/Marshall_152.pdf)
- Induction vs traditional chulha in Indian households: kitchen PM2.5 reductions of ~200-450 ug/m3 during cooking hours (compares with biomass, not LPG) — [Utkarsh working paper](https://k-utkarsh.github.io/pdf/stoves_paper.pdf), [EFD research brief](https://efdinitiative.org/sites/default/files/publications/Research%20brief%20%20MS%20241.pdf)
- Lab study (158 m3 room): induction produced statistically higher PM2.5 than gas in one instrument pair but not another; about half of gas-cooking PM2.5 is <0.3 um, which optical sensors under-report — [LBL record](https://eta-publications.lbl.gov/bibcite/export/ris/bibcite_reference/36906)
- Delhi CONTAM modelling used the Shen LPG emission rate for cooking because Delhi has very high LPG coverage; the simulated Delhi 30 m2 apartment had an air exchange rate 0.3-4.5/h (annual mean 1.5/h); PM2.5 deposition rate 0.19/h — [Modeling the impact of an indoor air filter, Delhi (IJERPH 2019;16(8):1391; PMC6518106)](https://pmc.ncbi.nlm.nih.gov/articles/PMC6518106)
- Citywide source shares (not household cooking alone): TERI-ARAI 2018 transport 17-30%, biomass burning 14-23%, two-wheelers ~7% of winter PM2.5; CAQM Jan 2026: vehicles 23%, biomass burning (including cooking and warming fuel plus crop residue) 20% — [TERI press release](https://teriin.org/press-release/strong-policies-needed-clean-delhi-ncr-air-2025-arai-teri-report), [Down To Earth](https://www.downtoearth.org.in/air/from-episodic-smog-to-structural-pollution-why-vehicles-remain-delhis-biggest-challenge)

### Inferences
- LPG CO2: 3.0 kg CO2/kg (range 2.9-3.3); 3.30 from the lab test above, ~2.9 from EPA 5.68 kg/gal divided by ~1.93 kg/gal LPG density [DERIVED, density is my assumption]. One 14.2 kg cylinder ≈ 42 kg CO2 (41-47).
- LPG lower heating value ≈ 45.9 MJ/kg (3302 g CO2/kg divided by 72 g CO2/MJ in the same table) [DERIVED]. Useful energy per cylinder ≈ 14.2 x 45.9 x 0.51 = 332 MJ ≈ 92 kWh.
- Induction equivalent: 92 kWh / 0.85 efficiency [ASSUMP, range 0.80-0.90] ≈ 108 kWh x 0.727 = ~79 kg CO2 per cylinder-equivalent, i.e. ~1.9x the LPG CO2 (range 1.5-2.2x) on the current average grid. Induction only wins on CO2 with a cleaner grid, rooftop solar or marginal-hour renewable supply. Do not advertise induction as a CO2 saver for Delhi grid users. Cost check: 108 kWh x ₹6-8/kWh [ASSUMP tariff] = ₹650-860 vs ₹942 per cylinder.
- PM2.5 per cylinder (lab) ≈ 14.2 kg x 53 mg/kg ≈ 0.75 g (0.37-2.0 g). Biomass is ~200-400x per kg (10.5-22.6 g/kg vs 0.053 g/kg), though per-useful-energy ratio differs because wood has lower heating value and lower stove efficiency.
- Indoor cooking increment (well-mixed single-zone mass balance) over 24 h = (emission rate x cook minutes) / (V x (ACH + k) x 24 h). With LPG 0.20 mg/min x 90 min/day = 18 mg/day, V = 75 m3, ACH 0.5 -> ~14 ug/m3 daily mean; ACH 1.5 -> ~6 ug/m3. Treat as central ~10 (range 3-30; field kitchens with poor combustion can be several times higher, and this ignores oil-frying aerosol).
- Exhaust fan or chimney effect: central 50% reduction of the cooking-attributable increment (range 20-60%); 60% upper bound from the chimney finding in the rural RCT, lower bounds [ASSUMP] because a bathroom-grade fan with no hood captures poorly.
- Induction removes combustion PM2.5, NOx and CO from the stove but not frying/oil aerosol (not quantified here).
- In Delhi winter the cooking increment (~3-30 ug/m3) is small next to outdoor infiltration (~120-190 ug/m3 at 250 outdoor). So the honest message is "switching cooking fuel is a minor PM2.5 lever at high outdoor concentrations; it matters more for NO2/CO and for homes still on biomass."

### Gaps
- No peer-reviewed head-to-head India study of induction vs LPG PM2.5 with ventilation controlled.
- LPG field (not lab) PM2.5 EF in g/kg not retrieved (Islam et al. 2020 STOTEN, 253 in-home tests, not opened); Shen's lab value has 90% non-detects.
- Delhi-only share of household cooking in ambient PM2.5 not isolated; reports lump cooking into biomass.
- Provenance of the 10.5/11.1/22.6 g/kg values unconfirmed.
- Induction efficiency 0.85, electricity tariff, and LPG density are my assumptions; cooking duration is a user input.

---

## 3. Exposure reduction models (microenvironment sum, infiltration, purifier, N95, in-vehicle)

### Takeaway
Use personal exposure = sum of C_microenvironment x time, with commute concentrations as a ratio to ambient from Delhi on-road studies (AC car ~0.5, metro carriage ~0.8, open modes ~1.1-1.4, walking 1.4), and indoor concentrations from a one-line mass balance (infiltration factor ~0.5-0.7 closed, ~0.9 open). Inhaled dose = C x ventilation x time, so walking, cycling and station access carry a dose penalty that can cancel the in-carriage benefit.

### Cited Findings

**In-vehicle ratio to ambient (Delhi, IIT Delhi, 8.3 km arterial route, morning rush, Jan-May 2014, DustTrak, ambient 130-250 ug/m3)**
- Y = in-vehicle / ambient: walk 1.4, cycle 1.1 (text: 10% above ambient), motorised 2-wheeler 1.3, open-window car 1.3, auto-rickshaw 1.3, open bus 1.2, AC bus 1.2, bus stop 1.2, metro station 1.3; AC car 0.5 (50% lower), metro carriage 0.8 (20% lower). AC cars were set to recirculate. Open modes average Y 1.3; a 2-wheeler rider is exposed to ~2.6x the concentration of an AC-car passenger. Percent exceedance falls non-linearly as ambient rises; ratios are steeper-than-linear below 150 ug/m3. Confidence intervals are in the paper's Fig. 3 (not extracted) — [Goel et al. 2015, Atmospheric Environment 123:129-138](https://urbanemissions.info/wp-content/uploads/docs/2015-12-AE-Delhi-On-Road-Exposures.pdf) (read from full text)
- Same paper, travel speeds (km/h) and minute ventilation (L/min) assumed: cycle 17 / 35; 2W 24 / 10; open car 20 / 10; AC car 20 / 10; auto 22 / 10; open bus 14 / 10; AC bus 20 / 10; metro 32 / 10; walk 4 / 15; waiting at bus stop or metro station 10 L/min. Public-transport access/egress assumed 10 min walking plus 5 min waiting. PM2.5 inhaled per km while cycling is ~9x that of an AC car; ambient 165 ug/m3 assumed for dose calcs — [Goel et al. 2015](https://urbanemissions.info/wp-content/uploads/docs/2015-12-AE-Delhi-On-Road-Exposures.pdf)
- Monthly data from the same paper (ug/m3 means): April ambient 157; 2W 207; open car 180; AC car 56; auto 257; AC bus 140; metro 87; metro station 141 — [Goel et al. 2015, Table 2](https://urbanemissions.info/wp-content/uploads/docs/2015-12-AE-Delhi-On-Road-Exposures.pdf)
- Absolute means in a separate 11 km Delhi study (Feb 2018): auto-rickshaw 266 +/- 159; walking 259 +/- 102; non-AC car 149 +/- 13; bus 113 +/- 14; AC car 89 +/- 30; metro 72 +/- 11 ug/m3; window state and time of day significant. Published in Atmospheric Pollution Research 12(2):417-431, DOI 10.1016/j.apr.2020.12.003 (one search summary misnamed the journal; one news article misattributed the 113 value to autos) — [UWE repository record](https://uwe-repository.worktribe.com/output/6946307)
- Auto-rickshaw (Apte et al. 2011, Delhi): in-vehicle exceeded simultaneous ambient by 1.5x for PM2.5, 3.6x for BC, 8.4x for particle number; mean ~190 ug/m3 — [Apte et al. 2011, Atmos Env](https://ce.berkeley.edu/sites/default/files/assets/users/kirchstetter/Apte%20et%20al%2C%20Particles%20in%20Auto-Rickshaw%20Exhaust%2C%20Atm%20Env%202011.pdf)
- No Delhi study retrieved for in-cabin AC-car recirculation vs fresh-air mode; a 2026 SAE paper on in-car PM2.5 and cabin filters in Delhi exists (not opened) — [SAE 2026-26-0531](https://saemobilus.sae.org/papers/study-real-time-impact-automotive-cabin-air-quality-due-ambient-air-pollution-severely-polluted-city-2026-26-0531)

**Ventilation rates (US EPA Exposure Factors Handbook, 2011, Table 6-2, mean, m3/min x 1000 = L/min)**
- Sleep: age 3-<6: 4.3; 6-<11: 4.5; 11-<16: 5.0; 21-<31: 4.3; 41-<51: 5.0; 71-<81: 5.3
- Sedentary/passive: 3-<6: 4.5; 6-<11: 4.8; 11-<16: 5.4; 21-<31: 4.2; 41-<51: 4.8; 71-<81: 5.0
- Light: 3-<6: 11; 6-<11: 11; 11-<16: 13; 21-<31: 12; 41-<51: 13; 71-<81: 12
- Moderate: 3-<6: 21; 6-<11: 22; 11-<16: 25; 21-<31: 26; 41-<51: 28; 71-<81: 25
- High: 3-<6: 37; 6-<11: 42; 11-<16: 49; 21-<31: 50; 41-<51: 52; 71-<81: 47
- Long-term daily means (m3/day): 3-<6 10.1; 6-<11 12.0; 11-<16 15.2; adults 21-<51 ~15.7-16.0 — [US EPA Exposure Factors Handbook ch. 6](https://www.epa.gov/sites/production/files/2015-09/documents/efh-chapter06.pdf) (read the tables; US population, not Indian)

**Indoor infiltration and purifier**
- Delhi CONTAM apartment (30 m2, AER 0.3-4.5/h, mean 1.5/h, deposition 0.19/h): without filter, annual mean personal PM2.5 exposure 103 ug/m3 (CI 93-112) with no smoker, 137 with a smoker; Delhi 2017 population-weighted ambient mean 209 ug/m3, so simulated personal/ambient ~0.5. A CADR 200 cfm (5.66 m3/min) filter with HEPA efficiency 0.99, run 24 h/day, cut personal exposure to 29 ug/m3 (~72% reduction); filter use ranges 31-72% (smoker absent) and 38-78% (smoker present) across 8/15/24 h schedules and low/medium/HEPA efficiencies. Window opening raised AER from 1.5 to 3.3/h for 1 m2 opening 24 h/day. Modelled mortality (attributable burden) reduced 8-37% — [IJERPH 2019;16(8):1391 / PMC6518106](https://pmc.ncbi.nlm.nih.gov/articles/PMC6518106)
- Actual purifier CADR in homes: 66% of the rated CADR in an older leaky house (ACH50 4.8 h-1) and 90% in a newer tighter house (ACH50 2.1 h-1); actual CADR matched mass balance with infiltration rate ~ACH50/20 — [Efficacy of an air purifier at different outdoor PM2.5 in residences (PMC9610078)](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9610078/)
- In Delhi 24.1% of high-SES and 1.8% of low-SES households own a purifier; indoor PM2.5 rises faster than ambient — [EPIC IAQ research highlight](https://epic.uchicago.edu/wp-content/uploads/sites/5/2025/06/IAQ-Research-Highlight.pdf), [BFI working paper](https://bfi.uchicago.edu/working-paper/indoor-air-quality-information-and-socio-economic-status-evidence-from-delhi/)

**N95 and masks**
- Consumer masks in Beijing (Cherrie et al. 2018, Occup Environ Med 75:446-452): filter-material penetration 0.26-29%; volunteer total inward leakage of black carbon 3-68% sedentary, 7-66% active; only one of four mask types averaged <10% TIL; poor facial fit was the main cause — [Cherrie et al. 2018 (PMC5969371)](https://pmc.ncbi.nlm.nih.gov/articles/PMC5969371)
- N95 respirators against ambient PM2.5 in one reported table: total inward leakage ~27-32% (efficiency ~68-73%) (study setting not confirmed) — [PMC9904893 Table 7](https://pmc.ncbi.nlm.nih.gov/articles/PMC9904893/table/tab7)
- WHO cautions that evidence for health benefits of respirators in the general public in real-world conditions remains limited — [ThePrint on N95 and Delhi](https://theprint.in/theprint-essential/n95-kn95-or-cloth-mask-which-offers-protection-against-delhis-pollution/3094298/) (secondary)
- I did not find a Delhi-specific real-world N95 fit-factor study.

### Inferences

**Core formulas (code these)**
1. Personal exposure over a day: `E_TWA = sum_i(C_i * t_i) / sum_i(t_i)` (ug/m3). Inhaled dose: `D = sum_i(C_i * VR_i * t_i)` with VR in m3/min (ug = ug/m3 x m3).
2. Commute concentration: `C_commute = Y_mode * C_amb`, with Y from Goel et al. 2015: walk 1.4; cycle 1.1; 2W 1.3; auto 1.3; open car 1.3; open bus 1.2; AC bus 1.2; AC car 0.5; metro carriage 0.8; bus stop 1.2; metro station 1.3. Uncertainty band: about +/-0.2 (Y) [ASSUMP, since Fig. 3 CIs not extracted]. Absolute means from the 2021 study can be shown as a cross-check but are for one route and one month.
3. Indoor concentration, steady state: `C_in = (P * a * C_out + S/V) / (a + k + CADR_eff/V)`. Parameters: P penetration 0.8 (range 0.6-1.0) [ASSUMP, typical literature value I could not source this session]; a air exchange rate (1/h); k deposition 0.19/h (Delhi CONTAM source); S indoor source (ug/h); V volume (m3); `CADR_eff = CADR_rated x derate`, derate 0.7 (range 0.66-0.9, from the purifier-in-home study). Infiltration factor without purifier and sources: `Fa = P*a/(a+k)`. For P=0.8: a=0.3 -> 0.49; a=0.5 -> 0.58; a=1.0 -> 0.67; a=3 -> 0.75. This reproduces the 0.4-0.7 closed-window range; open windows give ~0.75-0.9 at a=3-10. CONTAM's annual personal/ambient ~0.5 supports the lower end.
4. Purifier removal fraction in the closed room (without indoor sources): `R = (CADR_eff/V) / (a + k + CADR_eff/V)`.
5. Transient (closing windows): first-order decay with time constant 1/(a+k) (~1.4 h at a=0.5). A steady-state calculation overstates the first 1-2 h benefit; either simulate the ODE with dt=0.01 h or apply a 0.7 factor.
6. Mask: `D_masked = D_unprotected * (1 - eff)` during wear time only. Use eff by usage class: "well-fitted, seal checked" 0.70 (range 0.50-0.90); "typical casual wear" 0.50 (range 0.20-0.75). These are [ASSUMP] anchored on the leakage data above (27-32% leakage for N95; Cherrie 3-68% for consumer masks); the nominal N95 filtration rating (>=95% at 0.3 um) is a lab definition, not a real-world fit factor.

**Recommended constants for indoor scenarios**
- Delhi closed-window winter home a = 0.3-1.0/h (central 0.5), open windows a = 3 (range 2-5) [CONTAM AER 0.3-4.5/h sets the plausible band].
- Bedroom purifier (child's room): 12 m2 x 2.5 m = 30 m3 [ASSUMP]; mass-balance removal 77-94% depending on CADR 100-200 cfm and ACH 0.3-1.0, but real-world derate (door opening, leakage, sensor/filter ageing, running only part of the night) means the app should report a central 70% reduction in bedroom PM2.5 (range 40-90%). The annual whole-day CONTAM result (31-72%) is the more conservative field-like benchmark.

**Worked examples, Delhi household, outdoor PM2.5 = 250 ug/m3 (24 h ambient; see AQI note below)**

AQI note: the brief says AQI 350 corresponds to PM2.5 ~250. Under India's CPCB NAQI (breakpoints from memory of the 2014 report, verify at [CPCB NAQI report copy](https://smartnet.niua.org/sites/default/files/resources/Air%20Quality%20Index.pdf)): PM2.5 121-250 ug/m3 maps to AQI 301-400 and >250 to 401-500, so PM2.5 = 250 is about AQI 400, while AQI 350 is about 185 ug/m3 by linear interpolation. The US AQI maps 250 ug/m3 to ~300. The app must state which AQI scale it uses and convert from PM2.5 concentrations, not the reverse.

*Example 1: 10 km one-way commute, two-wheeler to metro (adult, Goel parameters; 250 ug/m3 ambient)*
- 2W: Y=1.3, 325 ug/m3, 10 L/min, 25 min (10 km at 24 km/h) -> 0.25 m3 x 325 = **81 ug per trip**.
- Metro: in-carriage 10 km at 32 km/h = 18.8 min, Y=0.8 (200 ug/m3), 10 L/min -> 38 ug; 10 min walking access/egress at Y=1.4 (350 ug/m3), 15 L/min -> 53 ug; 5 min waiting at station Y=1.3 (325), 10 L/min -> 16 ug. Total **106 ug per trip**, i.e. +25 ug (+31%) vs the 2W. With only 5 min walking access: ~80 ug (a wash). Per day (2 trips) +50 ug, ~+3% of the reference adult day's inhaled dose (~1760 ug, defined in Example 4).
- Corroboration and a caveat from the source itself: Goel et al. report that out-of-vehicle movement contributes more than half of the inhaled dose for bus users and up to 80% for metro users (my split above is ~78%, consistent). However, the paper's text also ranks per-km dose as "AC car lowest, followed by metro", which would put metro below a 2W; I could not extract Fig. 5 values to see whether that ranking includes the 15-min access assumption on a 5 km trip. My 2W-vs-metro ordering is therefore my own calculation from their inputs and is sensitive to access time and trip length. The engine should compute it per user (access minutes as an input) and not hard-code "metro is lower/higher exposure".
- So for a 2W rider the exposure benefit of the metro is not guaranteed; do not promise one. The benefit is CO2 (~1.5 kg/week at 100 km/week: 2W 45 g/km = 4.5 kg vs metro 30 g/pax-km = 3.0 kg; range -2 to +3 kg), NOx/CO tailpipe load (a two-wheeler at the BS-VI limit emits up to ~0.6 g NOx per 10 km), lower crash risk, and fuel cost (~₹19-20 per 10 km petrol at 50 km/l and ₹95-100/l, versus a DMRC fare to be looked up).
- If the same commuter switched from open car or auto to metro, exposure falls: auto 10 km (Y=1.3, 22 km/h, 27 min) = 88 ug vs metro 106 ug -> still no gain unless access is short. Only AC car (Y=0.5, 10 km at 20 km/h = 30 min at 10 L/min: 125 ug/m3 x 0.3 m3 = ~38 ug) is lower-exposure than metro with access walking.

*Example 2: purifier in a child's bedroom (age 6-10, sleeping 9 h, 4.5 L/min, 30 m3, windows closed a=0.5/h, P=0.8, k=0.19)*
- No purifier: C_in = 0.8 x 0.5 x 250 / 0.69 = 145 ug/m3 -> dose 145 x 4.5 L/min x 540 min = **352 ug per night**.
- Purifier CADR 100 cfm (170 m3/h) rated, derated 0.7 = 119 m3/h (CADR/V = 4/h): C_in = 100/(0.5+0.19+3.97) = 21.5 ug/m3 -> 52 ug. Model avoids ~300 ug/night (-85%); with the central 70% real-world reduction, avoids ~247 ug (range 140-317; 40-90%). CADR 200 cfm model: 11.6 ug/m3 (-92%).
- As share of a reference child day (awake 15 h indoor at 8 L/min average, 145 ug/m3 = 1044 ug; sleep 352; total ~1400 ug): ~18% (range 10-23%) of daily inhaled dose avoided. The bedroom purifier is the strongest single indoor lever in these examples. The child also benefits as a fraction of respiratory risk, although I found no child-specific dose-response in this search.

*Example 3: closing windows during evening peak (4 h, a_open=3/h to a_closed=0.5/h, 250 ug/m3 outdoors, sedentary adult 4.8 L/min)*
- Open steady state: 0.8x3x250/3.19 = 188 ug/m3; closed steady state 145 ug/m3 (23% lower). My ODE simulation starting from open conditions gives a 4-h mean of 159 ug/m3 after closing (15% lower) because of the 1.4 h time constant.
- Dose over 4 h: open 217 ug; closed (transient) 184 ug; saving **~33 ug (15%; range 10-35% depending on leakiness: a_closed 0.3-1.0)**, about 2% of the reference adult day's inhaled dose (~1760 ug, see Example 4). Modest on its own; it matters because it costs nothing, and combines well with a purifier (purifier removal acts on the infiltrated air).
- The benefit disappears if indoor sources (cooking, incense, smoking) are active; the model adds S/V.

*Example 4: N95 for a 40-min 2W commute (adult, Y=1.3, 10 L/min, 250 ug/m3)*
- Unprotected dose: 325 ug/m3 x 0.4 m3 = **130 ug**. Casual-wear efficiency 0.5 avoids 65 ug; well-fitted 0.7 avoids 91 ug; plausible range 26-117 ug.
- As a share of a reference adult day (sleep 8 h at 4.3 L/min, 145 ug/m3 = 299 ug; commute 130; rest 15 h 20 min at 10 L/min indoors = 1334 ug; total ~1760 ug): avoids ~3.7-5.2% (range 1.5-6.6%) of the day's inhaled dose. A mask on the commute is a modest daily lever when indoor air stays at ~145 ug/m3; it is a good lever per minute worn (about 50% of that 40-min dose). The app should say that.

*Example 5: induction vs LPG, with and without exhaust fan (see section 2)*
- LPG stove, 90 min/day, 30 m2 flat (75 m3): +6 to +14 ug/m3 24-h mean (ACH 1.5 to 0.5), central ~10. Exhaust fan central -50% (20-60%) -> -5 ug/m3. Induction -> about -10 ug/m3 (range -3 to -30) excluding frying aerosol. Relative to indoor ~145 ug/m3 from infiltration, that is ~7% (2-20%) of the daily mean; the CO2 effect is the opposite sign: ~+37 kg CO2 per LPG-cylinder equivalent on the current grid.

### Gaps
- Infiltration factor and indoor/outdoor ratio for measured Delhi homes: no retrieved measurement; P=0.8 and the closed-window ACH range come from model assumptions and a CONTAM scenario, not field measurements.
- In-cabin PM2.5 of AC cars in recirculation vs fresh-air mode and with cabin filters: not extracted.
- Goel Y-values are from one 8.3 km corridor, Jan-May 2014 morning peak; no two-wheeler rider data in the 2021 study; Delhi's 2026 vehicle fleet (more CNG/EV buses, BS-VI) may change the ratios.
- N95 real-world fit factors for Delhi commuters, beard/seal issues, and breathing-rate effects at exertion not found.
- Only US ventilation rates (EPA EFH) found; Indian children/elderly ventilation data not retrieved.

---

## 4. Health translation: inhaled dose, cigarette equivalence, relative risk, life expectancy, limits

### Takeaway
Inhaled dose (ug) is a transparent physical quantity (C x VR x t). Cigarette equivalence (1 cig/day ≈ 22 ug/m3 long-term) is a rough, mortality-calibrated heuristic for 24-h average ambient exposure, not a dose equivalence, and should be shown with a caveat or only for daily averages. Relative-risk (Chen & Hoek RR 1.08 per 10 ug/m3) and AQLI (0.98 years per 10 ug/m3, sustained) describe population-level chronic exposure and must not be applied to a single day's action as an individual prediction.

### Cited Findings
- Berkeley Earth (Muller and Muller, 15 Dec 2015, updated 2023): "one cigarette per day is the rough equivalent of a PM2.5 level of 22 ug/m3". Derivation: 480,000 US smoking deaths/yr over ~350 billion cigarettes/yr gives 1.37 deaths per million cigarettes; 1.6 million deaths/yr in China at 52 ug/m3 average equals ~1.1 trillion cigarettes, or 864 per person-year (2.4/day), so 1 cigarette/day = 22 ug/m3. Table: US average (9 ug/m3) 0.4 cig/day; China avg 2.4; Beijing avg (85) 4.0; New Delhi at 547 ug/m3 ~25. The authors say the goal is only to help people appreciate the health effects, and that unlike smoking, pollution affects every age group. They reconcile their value with Arden Pope's lower ~0.3 cig/day for Beijing as a difference between comparing health impact and comparing mass of PM2.5 delivered (the Pope estimate is ~10x lower) — [Berkeley Earth, Air Pollution and Cigarette Equivalence](https://berkeleyearth.org/air-pollution-and-cigarette-equivalence/) (read the memo text; the first fetch via the standard tool returned HTTP 500 but a direct fetch worked)
- Chen and Hoek 2020 (Environ Int, DOI 10.1016/j.envint.2020.105974): pooled risk ratio for natural-cause mortality 1.08 (95% CI 1.06-1.09) per 10 ug/m3 PM2.5; no evidence of a threshold; the review treats natural-cause as equivalent to all-cause; a New Zealand report cites a steeper 1.17 (1.12-1.23) at <10 ug/m3 (unverified) — [Chen and Hoek 2020 record](https://www.ccacoalition.org/resources/long-term-exposure-pm-and-all-cause-and-cause-specific-mortality-systematic-review-and-meta-analysis), [ESR NZ summary](https://www.esr.cri.nz/media/uy0jjgsx/esr-environmental-health-report-health-effects-longterm-exposure-pm.pdf)
- WHO 2021 air quality guideline: PM2.5 annual 5 ug/m3 (was 10), 24-h 15 ug/m3 (was 25); WHO says ~80% of PM2.5 preventable deaths could be avoided if met (secondary source) — [IQAir newsroom summary of WHO 2021](https://www.iqair.com/newsroom/2021-WHO-air-quality-guidelines). I did not retrieve WHO's own page or AirQ+ documentation.
- AQLI: sustained exposure to an additional 10 ug/m3 PM2.5 reduces life expectancy by 0.98 years, converted from a PM10 estimate (0.64 years per 10 ug/m3 PM10) from the Huai River natural experiment (Chen et al. 2013; Ebenstein et al. 2017, PNAS); AQLI uses WHO guideline 5 ug/m3 as the benchmark; concentrations are satellite-derived, population-weighted, dust and sea salt removed; transferability from China to India not discussed — [AQLI methodology](https://aqli.epic.uchicago.edu/about/methodology), [AQLI/EPIC explainer](https://epic.uchicago.edu/?p=11321). NOTE: the fetch tool's summary of the methodology page claimed "0.98 years per 1 ug/m3" which is wrong: Delhi (88.4 ug/m3 in 2023) shows 8.2 years of loss vs the WHO guideline, which only works with 0.098 years per ug/m3 ((88.4-5) x 0.098 = 8.2).
- AQLI 2025 (2023 data): Delhi loses ~8.2 years of life expectancy vs the WHO guideline and ~4.7 years vs India's 40 ug/m3 standard; Delhi PM2.5 88.4 ug/m3 per EPIC (a PTI-based report gave 111.4); India average loss 3.5 years, global 1.9 — [EPIC India AQLI 2025 Delhi](https://epic.uchicago.in/delhi-residents-losing-8-2-years-of-their-lives-to-high-air-pollution-report/), [Tribune](https://www.tribuneindia.com/news/delhi/delhis-air-pollution-crisis-slashes-life-expectancy-by-8-2-years-warns-university-of-chicago-report), [Down To Earth](https://www.downtoearth.org.in/air/you-are-losing-eight-years-of-your-life-by-breathing-delhis-toxic-air)
- India deaths attributable to air pollution in 2017 (GBD): 1.24 million (12.5% of deaths) — [Delhi CONTAM paper citing GBD](https://pmc.ncbi.nlm.nih.gov/articles/PMC6518106)
- CONTAM/HAPIT: filter use cut modelled PM2.5-attributable mortality by 8-37% in Delhi — [PMC6518106](https://pmc.ncbi.nlm.nih.gov/articles/PMC6518106)

### Inferences

**Formulas**
- Dose: `D_ug = C_ug_m3 * VR_L_min/1000 * t_min`. Use EPA EFH ventilation by age and activity (listed in section 3). Dose avoided = baseline D minus scenario D. Report as ug/day. Note it is inhaled mass, not deposited or absorbed mass (a respiratory deposition fraction would be a further config parameter; I did not source one, so do not apply it).

**Convention for applying the health coefficients (ambient vs personal).** Chen & Hoek's RR, AQLI's 0.098 yr/ug and Berkeley's 22 ug/m3 are all calibrated per ug/m3 of AMBIENT (outdoor, population-average) concentration, and the underlying cohorts already spent most time indoors. Delhi's simulated personal/ambient ratio is ~0.5 (CONTAM: 103 vs 209 ug/m3). Rule for the engine: (a) quote baseline cigarette-equivalents on the 24-h ambient concentration (250/22 = ~11/day), since that is what the rule was calibrated on; (b) apply the coefficients as-is to the CHANGE in personal time-weighted exposure. Because one personal ug/m3 corresponds to about 1/0.5 to 1/0.7 ug/m3 of ambient-equivalent change, this convention likely UNDERSTATES the health effect of a personal exposure change by roughly 1.4-2x. That is the conservative direction and acceptable for a demo; say so in the methods tooltip. Hence the personal-TWA-based "~7 cigarette-equivalents" below (153/22) is a conservative personal-basis number, not comparable to the ambient-basis 11.
- Cigarette equivalents: `cig = C_24h_avg / 22` where C is a 24-h time-weighted personal average. For the reference adult day above (TWA ~153 ug/m3) that is ~7 cigarette-equivalents/day; at outdoor 250 ug/m3 it is ~11. Avoided cig-eq = (TWA_baseline - TWA_scenario)/22. Display it as "roughly X cigarette-equivalents" and attach a one-line caveat: this rule converts long-term average exposure into the health risk of smoking using mortality statistics; it does not mean the person inhaled the PM mass of X cigarettes (which is much less, hence the Pope discrepancy), and it should not be used to count the benefit of a single 40-min commute. Berkeley Earth's 22 is itself approximate; the underlying mortality numbers carry at least a factor 2 uncertainty.
- Mortality: `beta = ln(1.08)/10 = 0.0077 per ug/m3`; change in all-cause mortality for a sustained reduction dC: `1 - exp(-beta*dC)`; e.g. sustained -20 ug/m3 -> ~14% (range using 1.06-1.09: 11-16%) [DERIVED]. Valid only for years of sustained time-weighted exposure change, and the cohorts are largely lower-concentration; extrapolating to ~150 ug/m3 is uncertain (the estimate likely overstates the slope at very high concentrations, a general concentration-response concavity caveat I did not source here).
- Life expectancy: `LE_gain_years = 0.098 * dC_sustained_ug_m3` (0.98 per 10). 1 ug/m3 sustained ≈ 36 days. Example: a sustained -10 ug/m3 in personal time-weighted exposure ≈ +0.98 years of population-average life expectancy. This metric is population-average, linear, China-derived, based on sustained exposure from birth/long term, and for an individual action should be shown only as "if sustained for years". A 5% daily change in a 150 ug/m3 exposure (7.5 ug/m3) equates to ~0.7 years population-average, which looks implausibly large to users and would not be defensible as a prediction for one person; prefer to omit life-expectancy for single actions.

**Recommended impact units for a demo (ranked)**
1. **% reduction in daily inhaled PM2.5 dose** (ventilation-weighted, which is what every worked example above computes; it differs from the % reduction in time-weighted average concentration because the commute and exercise have higher breathing rates, so code one and label it "inhaled dose"; the TWA version is the right one only for the cigarette and mortality conversions) (with range): the best single headline; comparable across actions; honest about small commute effects (e.g. N95 commute ~4-5%, window closing ~2%, child bedroom purifier ~18% of the child's inhaled dose).
2. **ug of PM2.5 inhaled avoided per day** (ranges): concrete and physically defined; show with the % figure.
3. **kg CO2e avoided per week** (and per year), with ranges that may straddle zero for 2W-to-metro: transparent, easily recomputed from the formulas. Use only with a stated grid factor.
4. **Rupees**: fuel/LPG/electricity cost difference per week (parameters from config; fares need DMRC data). Good for behaviour change.
5. **Cigarette-equivalents/day**: engaging, but caveat it; only for daily average exposure comparisons.
6. Avoid: g PM2.5 avoided (unsourced for India, mg-scale), life-expectancy days for single actions, deaths averted for individuals.

**Uncertainty and wording (UI copy rules)**
- Always call numbers "estimated"; always show a range or "about".
- Suggested bands to apply to the engine's central values (my judgment based on the sources' spreads): commute exposure by mode +/-25% (central Y +/-0.2); purifier effect 40-90% (central 70%); window closing 10-35%; mask 20-75% casual / 50-90% well fitted; cooking increment x0.3 to x3; CO2 per km +/-30% (2W, bus), +/-25% (car), +/-35% (metro/EV via grid and kWh/km).
- Suggested copy: "Estimated: about 65 ug of PM2.5 avoided on this trip (range 26-117), roughly 4% of today's inhaled total. Based on average Delhi measurements; your fit, route and traffic will differ." "About 1.5 kg CO2 saved per week (could be anywhere from about 2 kg more to 3 kg less, depending on your scooter and the grid)." "Roughly 7 cigarette-equivalents per day at today's average exposure. This is a risk comparison, not the amount inhaled."
- Never say "will prevent", "adds N years to your life", or "safe". Add "These are population-based estimates, not a medical prediction" in the footer and cite Chen & Hoek, AQLI and Berkeley Earth by name.
- Show uncertainty drivers on tap (data tooltips: outdoor concentration source, assumed ACH, mask fit, occupancy).
- Distinguish the sensor/AQI inputs (CPCB monitor averages vs low-cost sensor) as another uncertainty; I did not source a sensor error band, so make it a config parameter.

### Gaps
- WHO AirQ+ documentation and its RR functions (GEMM/IER) not retrieved; WHO AQG 2021 only via secondary source.
- GBD India-specific relative-risk curves (e.g., GEMM nonlinearity at >100 ug/m3) not retrieved.
- Evidence on short-term (single-day) mortality/morbidity per 10 ug/m3 not retrieved; the RR above is long-term.
- Berkeley Earth rule has no India-specific validation; AQLI coefficient is from China and PM10 conversion; AQLI uncertainty intervals not found.
- Deposition fraction of inhaled PM2.5, child-specific risk, low-cost sensor error bands, EV car kWh/km and EMEP non-exhaust mg/km: not sourced (deliberately left as config placeholders above).
- CPCB NAQI PM2.5 breakpoints are quoted from memory (the search could not render the table cells); verify against the CPCB 2014 report before coding the AQI conversion.
