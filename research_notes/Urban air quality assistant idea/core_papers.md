# Breath Budget: citable scientific core for a household PM2.5 dose estimator and action ranker (as of 28 Nov 2026)

Tags: **[P]** = I read the full text or the relevant sections this session (some via local PDF text extraction). **[S]** = abstract, search-tool summary or secondary page only. **[BK]** = from my memory, not verified this session. **[PRIOR]** = already read in `impact_models.md` or `health_indoor.md`, cross-checked here only where stated. Search-tool summaries are weaker than a page I opened, so every [S] item below should be re-opened before its numbers are shown in a UI. Tool budget (~37 calls) was exhausted before I could open Riley 2002, Chen & Zhao 2011, the Delhi University I/O paper, Carlsten 2020 and the Gani papers in full.

---

## 1. Shortlist and recommendation: which papers should the core model be "based on"?

### Takeaway
Base the engine explicitly on two papers: **Nazaroff 2004 (indoor particle mass balance, which already contains the penetration, deposition and recirculating-filter terms)** and **Goel et al. 2015 (Delhi on-road and microenvironment exposure ratios plus dose = C x ventilation x time)**. Use Liao et al. 2019 (Delhi CONTAM purifier model) as the Delhi benchmark the engine's outputs should roughly reproduce. Masks come from Cherrie et al. 2018 (total inward leakage). Everything else supports parameter ranges and honest wording.

### Cited Findings (shortlist, ordered by role in the app)
| # | Paper | Component | Status | Equation / parameters (units) | One-line limitation |
|---|---|---|---|---|---|
| 1 | Nazaroff WW (2004) Indoor particle dynamics. Indoor Air 14(Suppl 7):175-183. DOI 10.1111/j.1600-0668.2004.00286.x. Open PDF: https://escholarship.org/uc/item/7sq4x34d | Indoor PM2.5 of outdoor origin, ventilation timing, purifier term | [P] (text extracted locally; Fig. 5/6 values are plots and were not extractable) | `Ci = [E + Co*(QS(1-etaS) + QN + QL*P)] / [QF*etaF + beta*V + QS + QN + QL]`; ug/m3, m3/h, 1/h, ug/h | Single well-mixed zone; P(d) and beta(d) only in figures; no Delhi values |
| 2 | Goel R, Gani S, Guttikunda SK, Wilson D, Tiwari G (2015; full author list [BK], not seen in any result this session) On-road PM2.5 pollution exposure in multiple transport microenvironments in Delhi. Atmos Environ 123:129-138. https://urbanemissions.info/wp-content/uploads/docs/2015-12-AE-Delhi-On-Road-Exposures.pdf | Personal dose by commute mode | [PRIOR][P] | `C_mode = Y*C_amb`; `D = C*VR*t`; Y: walk 1.4, cycle 1.1, 2W 1.3, auto 1.3, AC car 0.5, metro 0.8; VR in L/min | One 8.3 km corridor, morning peak, Jan-May 2014 |
| 3 | Liao J et al. (2019) [first author and exact title wording [BK]; the title as seen in search results is "Modeling the Impact of an Indoor Air Filter..." for Delhi] Int J Environ Res Public Health 16(8):1391. https://mdpi.com/1660-4601/16/8/1391 (also https://pmc.ncbi.nlm.nih.gov/articles/PMC6518106) | Delhi benchmark: AER 0.3-4.5/h (mean 1.5), k 0.19/h, personal/ambient ~0.5, filter -31 to -72% exposure | [PRIOR][S this session: search summary re-confirmed AER 0.3-4.5/h, mean 1.5/h, 8-37% mortality reduction] | AER 0.3-4.5 1/h, k 0.19 1/h, CADR 5.66 m3/min (200 cfm), eta 0.99 | CONTAM simulation, not measured |
| 4 | Allen RW et al. (2012) Modeling the residential infiltration of outdoor PM2.5 in MESA Air. Environ Health Perspect 120(6):824-830. DOI 10.1289/ehp.1104447. https://pmc.ncbi.nlm.nih.gov/articles/PMC3385439/ | Field range for infiltration factor Finf | [P] | `Finf = P*a/(a+k)`; PM2.5 Finf 0.62 +/- 0.21 (dimensionless) | US homes; sulfur tracer biases Finf high when nitrate is present |
| 5 | Ebrahimifakhar A, Poursadegh M, Hu Y, Yuill DP, Luo Y (2024) Systematic review and meta-analysis of field studies of portable air cleaners. Sci Total Environ 912:168786. DOI 10.1016/j.scitotenv.2023.168786. https://impact.ornl.gov/en/publications/a-systematic-review-and-meta-analysis-of-field-studies-of-portabl/ | Real-world purifier effectiveness vs model | [S abstract page read] | field PM2.5 reduction 49 +/- 20 % (n=83 papers) | Heterogeneous studies; abstract only |
| 6 | Dal Porto R, Kunz MN, Pistochini T, Corsi RL, Cappa CD (2022) Characterizing the performance of a do-it-yourself (DIY) box fan air filter. Aerosol Sci Technol 56(6):564-572. DOI 10.1080/02786826.2022.2054674 | CADR by decay method; Corsi-Rosenthal box | [P: abstract and methods text; results partly] | `CADR = V*ACH_F` (m3/h; V in m3, ACH_F in 1/h) | Particles >0.5 um, 5-panel box; not PM2.5 mass |
| 7 | Cherrie JW et al. (2018) Effectiveness of face masks used to protect Beijing residents against particulate air pollution. Occup Environ Med 75(6):446-452. DOI 10.1136/oemed-2017-104765. https://pmc.ncbi.nlm.nih.gov/articles/PMC5969371 | Mask effectiveness = 1 - total inward leakage | [P] | `eff = 1 - TIL`; protection factor `PF = 1/TIL` (dimensionless) | n=10 volunteers, black-carbon tracer, chamber, Beijing products |
| 8 | US EPA (2011) Exposure Factors Handbook, ch. 6 Inhalation rates. https://www.epa.gov/sites/production/files/2015-09/documents/efh-chapter06.pdf | Ventilation rate by age and activity | [PRIOR][P] | VR in L/min by age and activity (e.g. adult sleep 4.3, light 12, moderate 26) | US population |
| 9 | Barwick PJ, Li S, Lin L, Zou EY (2024) From fog to smog: the value of pollution information. Am Econ Rev 114(5):1338-1381. DOI 10.1257/aer.20200956 | Information leads to avoidance behaviour | [S] | no equation; purchase-pollution elasticity about -2 to -3 % | China; measures purchases, not dose |
| 10 | Chen J, Hoek G (2020) Long-term exposure to PM and all-cause and cause-specific mortality. Environ Int 143:105974. DOI 10.1016/j.envint.2020.105974 (volume number is [BK]) | Wording limits; RR 1.08 per 10 ug/m3 | [PRIOR][S] | `beta = ln(1.08)/10` per ug/m3 (RR 1.08 per 10 ug/m3) | Long-term ambient cohorts, mostly at low concentrations |

Supporting (not core): Riley et al. 2002 ES&T 36:200-207, DOI 10.1021/es010723y [S]; Chen & Zhao 2011 Atmos Environ 45:275-288 [S]; Fisk & Chan 2017 Indoor Air 27(5):909-920, DOI 10.1111/ina.12371 [S]; Carlsten et al. 2020 Eur Respir J 55(6):1902056, DOI 10.1183/13993003.02056-2019 [S]; Burnett et al. 2018 PNAS 115(38):9592-9597, DOI 10.1073/pnas.1803222115 [S]; Klepeis et al. 2001 J Expo Anal Environ Epidemiol 11(3):231-252, DOI 10.1038/sj.jea.7500165 [S]; Greenstone, Lee, Sahai 2021 AEA Papers & Proceedings 111:420-424 [S]; Gani et al. 2019 ACP 19:6843-6859 [S].

### Inferences
- Why Nazaroff + Goel: Nazaroff's single equation (below) contains every indoor lever the app ranks (ventilation a, penetration P via closing windows, deposition beta, purifier QF*etaF, indoor source E), and Goel supplies the only Delhi-measured commute/microenvironment concentration ratios and the dose formula. Together they cover 4 of the 5 actions (purifier, windows, commute, and the baseline for masks). Cooking-fuel change enters as the source term E (see `impact_models.md` section 2).
- Corrections to claims in the task brief: (a) Shakya et al. 2017 (J Expo Sci Environ Epidemiol 27:352-357, DOI 10.1038/jes.2016.42 [S]) is a lab filtration comparison of cloth vs N95 masks motivated by Kathmandu, not a Delhi fit study, and it does not measure leakage; (b) Dal Porto et al. 2022 is in Aerosol Science and Technology, not Building and Environment; (c) Derk et al. 2023 (Building and Environment 229, [S]) used breathing simulators and respiratory aerosols in a mock classroom, not PM2.5 mass, so it does not justify a PM2.5 CADR; (d) I could not locate a "Rajper et al. 2018" review, a "Cox 2018 Indoor Air" air-cleaner paper or a verifiable "Macneill 2012/2014" paper, so none is cited. Do not cite them without verification.

### Cross-check of earlier notes (what changed)
- Consistent: Finf ~0.58 (engine) vs 0.62 +/- 0.21 (MESA Air, US) and ~0.5 (Delhi CONTAM); k = 0.19/h; Cherrie TIL ranges; Goel ratios; EPA VR; AER 0.3-4.5/h.
- Update: closing-windows saving likely larger than 15% once P_eff rises when windows are open (section 2).
- Update: purifier "typical" effect should sit near the field mean 49% +/- 20% (Ebrahimifakhar) not 70%; 70-85% is the ideal-mass-balance case.
- Flag: Dal Porto 1019-1444 m3/h CR box CADR is for >0.5 um particles and conflicts with UC Davis 280-406 m3/h at 0.3-1.0 um; use the latter for PM2.5.
- Flag: Delhi University I/O figures (1.6 Jan / 0.8 June) in `health_indoor.md` are not verified; the paper's DOI exists but I only have a search summary.
- Unverified references to drop from the brief unless confirmed: Rajper 2018, Cox 2018, Macneill 2012/2014, Shakya "Delhi" mask study.

### Gaps
- No single published paper implements the exact "rank household actions by % of daily inhaled PM2.5 avoided" model, so the app is a composition of the above (see section 9).

---

## 2. Indoor PM2.5 of outdoor origin (mass balance, penetration, deposition, air exchange)

### Takeaway
Nazaroff's steady-state solution gives the code-ready equation. Field infiltration factors for PM2.5 average ~0.6 (range of community means 0.47-0.82, US), which agrees with the engine's choice of P=0.8, a=0.5/h, k=0.19/h (Finf 0.58). Delhi has no measured Finf or P that I could retrieve; the Delhi inputs (AER 0.3-4.5/h, k 0.19/h) come from a CONTAM model.

### Cited Findings
- Notation and equation (units as stated by the paper): outdoor concentration Co (ug/m3); flows QS mechanical supply, QN natural ventilation, QL leakage (all m3/h); P fractional penetration applied only to the leakage path (no attenuation through natural ventilation openings); supply-air filter efficiency etaS; recirculating filter flow QF (m3/h) with single-pass efficiency etaF; E indoor emission (ug/h); beta first-order deposition loss coefficient (1/h); V volume (m3). Steady state (eq. 2): `Ci = [E + Co*(QS*(1-etaS) + QN + QL*P)] / [QF*etaF + beta*V + QS + QN + QL]`; numerator units ug/h, denominator m3/h — [Nazaroff 2004](https://escholarship.org/uc/item/7sq4x34d) [P]
- US residential air-exchange rates (QN+QL over V) are approximately lognormal with geometric mean 0.5/h and GSD 2.1 (N=2844) — [Nazaroff 2004](https://escholarship.org/uc/item/7sq4x34d) [P]
- Penetration P is the fraction of particles that survive the leakage path; it depends on crack geometry and particle size (accumulation-mode particles penetrate most readily, consistent with the paper's statement that "penetration = 1 - efficiency" for filters/cracks; numeric P(d) is only in a figure I could not read); deposition coefficient beta depends on particle size, airflow intensity and indoor surface area, with large between-experiment variability — [Nazaroff 2004](https://escholarship.org/uc/item/7sq4x34d) [P]
- Riley, McKone, Lai, Nazaroff 2002 derive size-resolved penetration coefficients, deposition loss rates and filter efficiencies for 0.001-10 um and an "indoor proportion of outdoor particles" for offices and homes; they conclude exposure to ambient-origin particles needs size-dependent removal — [Riley et al. 2002, ES&T 36:200](https://eta-publications.lbl.gov/publications/indoor-particulate-matter-outdoor) [S abstract only]
- Infiltration factor Finf = P*a/(a+k) (a air exchange, k deposition). In MESA Air (US, non-smoking homes, estimated from indoor/outdoor sulfur): PM2.5 Finf mean 0.62 +/- 0.21; community means 0.47 (Winston-Salem) to 0.82 (New York); outdoor-origin PM2.5 is roughly 80% of indoor PM2.5; cross-validated model R2 = 0.60 (cold season only 0.47); sulfur may overestimate Finf when nitrate is present (relevant to Delhi winter); example house AER 0.65/h annual, ~2/h windows open — [Allen et al. 2012](https://pmc.ncbi.nlm.nih.gov/articles/PMC3385439/) [P]. Paper gives no P or k values.
- Chen & Zhao (2011, Atmos Environ 45:275-288) review I/O ratio, infiltration factor and penetration factor; conclude the I/O ratio is hardly helpful for generalising because it mixes indoor emission, cracks and AER, and call penetration factor the key parameter — [ADS abstract](https://ui.adsabs.harvard.edu/abs/2011AtmEn..45..275C/abstract) [S]; DOI 10.1016/j.atmosenv.2010.09.048 is [BK], not verified.
- Seattle wildfire homes (single study via search summary): Finf 0.33-0.76 across 7 residences and PM2.5 deposition rate 0.10-0.49 per h — [search summary of Wei/UCL manuscript](https://discovery.ucl.ac.uk/id/eprint/10091705/3/Wei_Manuscript%20without%20changes%20marked.pdf) [S, unverified attribution]
- Delhi CONTAM apartment: AER 0.3-4.5/h (mean 1.5), k = 0.19/h, simulated personal/ambient ~0.5 (103 vs 209 ug/m3 annual) — [Liao et al. 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6518106) [PRIOR]
- Delhi University north-campus residences: a 2022-23 study (IOP, DOI 10.1088/2634-4505/acc88f) relates monthly I/O ratios to meteorology and notes limited air exchange from closed windows — [IOP](https://doi.org/10.1088/2634-4505/acc88f) [S; I did not open it, so the January ~1.6 / June ~0.8 figures in `health_indoor.md` remain unverified]
- A blower-door-derived air-exchange rate did not predict PM2.5 Finf or decay consistently in California homes — [ACEEE paper found by search](https://www.aceee.org/sites/default/files/proceedings/ssb26/pdfs/003_0959_1434_001168.pdf) [S]

### Inferences
- **Code this** (single zone, hourly time step): `dC/dt = a*P_eff*C_out - (a + k + CADR_eff/V)*C + S/V`; steady state `C_in = (a*P_eff*C_out + S/V)/(a + k + CADR_eff/V)`; units a 1/h, k 1/h, CADR m3/h, V m3, S ug/h, C ug/m3. This is Nazaroff's eq. 2 divided by V, with all outdoor exchange lumped. Use `P_eff = (QN + QL*P)/(QN+QL)`: Nazaroff applies P only to leakage, so opening windows raises BOTH a and P_eff toward 1, a point the earlier notes' "P = 0.8 always" simplification misses. Time constant after closing windows = 1/(a+k).
- Parameter table: closed windows a = 0.3-1.0/h (central 0.5; Nazaroff US GM 0.5, Delhi CONTAM 0.3-4.5), open windows a = 2-5/h; k = 0.19/h central, range 0.10-0.49/h; P (closed) 0.8 with range 0.6-1.0 remains [ASSUMP] because no P value was extracted. Result Finf 0.58 vs MESA 0.62 +/- 0.21 and CONTAM ~0.5: consistent, so keep, but widen the band to Finf 0.4-0.8.
- Cross-check of earlier notes: `impact_models.md` example 3 (closing windows saves ~15%) is mechanically consistent with Nazaroff once P_eff is included; with P_eff = 1 when open, the saving rises (open steady state 250*3/3.19 = 235 vs closed 145 ug/m3, i.e. -38% at steady state, ~25% over 4 h after the transient). The 15% figure is likely a lower bound. Analytic transient check: 4-h mean after closing = C_closed + (C_open - C_closed)*(tau/4)*(1 - exp(-4/tau)) with tau = 1/(a+k) = 1.45 h gives 145 + 90*0.3625*0.937 = ~176 vs 235 open, i.e. about -25%.
- Indoor sources break the I/O argument; keep E as a user-toggled input (cooking, incense, smoking).

### Gaps
- No peer-reviewed Delhi measurement of Finf, P or AER retrieved; no Chen & Zhao numeric table read; Riley 2002 values not read.
- Nazaroff Fig. 5/6 (P and beta versus diameter) unreadable in extracted text; take PM2.5 values from the plots manually if wanted.

---

## 3. Portable air cleaner effectiveness (CADR term, model vs field reality)

### Takeaway
The CADR/V loss term in the mass balance is textbook (Nazaroff's QF*etaF), but field studies show real reductions well below the ideal model: mean 49% (SD 20%) for PM2.5 across 83 field papers. Ship the model result as "best case if run continuously in a sealed, right-sized room" and the field mean as "typical".

### Cited Findings
- Meta-analysis of 148 field papers on portable air cleaners: of 83 papers measuring PM2.5, mean reduction 49%, SD 20%, range from non-significant to >90%; occupants run units shorter and at low fan settings (noise, draft, electricity cost), which "significantly reduces effectiveness" — [Ebrahimifakhar et al. 2024, Sci Total Environ 912:168786](https://impact.ornl.gov/en/publications/a-systematic-review-and-meta-analysis-of-field-studies-of-portabl/) [S]
- A 2023 meta-analysis of true versus sham filtration puts mean PAC efficiency against indoor PM2.5 at 59.8% (range 23-82%); a 2020 review reports 22.6-92.0% — as reported by search tool, authors not captured — [DOAJ record](https://doaj.org/article/87ef81e9564247719c5950c8e70619ba) [S, unverified attribution]
- CADR measured by particle-decay: CADR = V_R x ACH_F, where ACH_F is the decay rate attributable to the filter (total decay minus baseline ventilation+deposition decay), from exponential fits of particle concentration after injection — [Dal Porto et al. 2022, AST 56:564](https://doi.org/10.1080/02786826.2022.2054674) [P]
- Five-panel Corsi-Rosenthal box: size-integrated CADR 600-850 cfm (1019-1444 m3/h) increasing with fan speed, for particles >0.5 um (number-weighted median 1.2 um); two commercial HEPA units tested alongside had number-based CADR ~547 +/- 75 m3/h (rated 510) and ~113 cfm (rated 141 cfm) — [Dal Porto et al. 2022](https://doi.org/10.1080/02786826.2022.2054674) [P]. Conflict: UC Davis WCEC estimated 165-239 cfm (280-406 m3/h) for a standard CR box using filter efficiency at 0.3-1.0 um — [UC Davis case study](https://energy.ucdavis.edu/wp-content/uploads/Case-Study_DIY-Portable-Air-Cleaners-083121.pdf) [PRIOR][P]. The two differ in particle size range, method AND configuration (Dal Porto tested a 5-panel box; UC Davis a standard 4-filter box); MERV-13 is less efficient at accumulation-mode sizes that dominate PM2.5.
- Actual in-home CADR was 66% (leaky home) and 90% (tight home) of rated CADR — [PMC9610078](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9610078/) [PRIOR]
- Fisk & Chan 2017 modelled mortality reductions of ~0.25-2.4 per 10,000 population and benefit-cost ratios ~3.9-133, largest for continuously running portable HEPA cleaners in homes, especially elderly occupants (note a second Fisk & Chan 2017 paper on wildfire filtration is DOI 10.1111/ina.12285; do not confuse them) — [LBNL record](https://eta-publications.lbl.gov/publications/effectiveness-and-cost-of-reducing-pa) [S]
- Carlsten, Salvi, Wong, Chung (2020) review of personal strategies: qualified (GINA-graded) support for HEPA cleaners, avoiding solid-fuel cooking, limiting outdoor exertion on high-pollution days, using alerts; evidence on N95 and cardiopulmonary health is limited and masks may give false security; much guidance rests on expert opinion — [ERJ 55:1902056](https://publications.ersnet.org/content/erj/55/6/1902056) [S]
- Delhi: CADR 200 cfm HEPA run 24 h/day cut modelled personal exposure ~72%; across schedules 31-78% — [Liao et al. 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6518106) [PRIOR]

### Inferences
- Code: `CADR_eff = CADR_rated * derate` with derate 0.7 (0.66-0.9, in-home study), `run_fraction` as a user input, and report two numbers: mass-balance "ideal" and field-typical. The earlier central of 70% for a bedroom purifier is defensible only for continuous night-time use in a closed bedroom; for a generic "buy a purifier" the evidence supports a lower central (~50%, band 30-70%, from Ebrahimifakhar 49 +/- 20%).
- Do not use the Dal Porto 1019-1444 m3/h as a PM2.5 CADR for a CR box; it is for >0.5 um particles. Use 280-406 m3/h (UC Davis) unless the user supplies a measured value.
- Verifying rated CADR: AHAM-style CADR for smoke/dust/pollen; India lacks a standard labelling scheme (not found).

### Gaps
- Macneill 2012/2014 and Cox 2018 not found/verified. Indian purifier RCT: only Greenstone et al. (information, not purifier effectiveness) and an old-age-home study of uncertain design were found.

---

## 4. Personal dose (inhaled PM2.5 = C x VR x t) and time-activity

### Takeaway
Dose by microenvironment is a transparent sum; Goel et al. give Delhi mode ratios and the minute-ventilation assumptions, and the EPA EFH gives VR by age and activity. Time in enclosed buildings averages ~87% (US), so indoor air dominates for most households unless the commute is long.

### Cited Findings
- Goel et al. 2015 (Delhi, 8.3 km corridor, Jan-May 2014): in-vehicle/ambient ratio walk 1.4, cycle 1.1, 2W 1.3, auto 1.3, open car 1.3, AC car 0.5, metro carriage 0.8, metro station 1.3, bus 1.2; assumed VR walk 15 L/min, cycle 35, motorised 10; out-of-vehicle movement gives more than half of inhaled dose for bus users and up to 80% for metro users — [Goel et al. 2015](https://urbanemissions.info/wp-content/uploads/docs/2015-12-AE-Delhi-On-Road-Exposures.pdf) [PRIOR][P]
- US EPA EFH 2011 Table 6-2 mean VR (L/min): adults 21-<31 sleep 4.3, sedentary 4.2, light 12, moderate 26, high 50; children 6-<11 sleep 4.5, sedentary 4.8, light 11 — [EPA EFH ch. 6](https://www.epa.gov/sites/production/files/2015-09/documents/efh-chapter06.pdf) [PRIOR][P]
- NHAPS (n=9,386 US respondents): ~87% of time in enclosed buildings, ~6% in enclosed vehicles — [Klepeis et al. 2001](https://pubmed.ncbi.nlm.nih.gov/11477521/) [S; figure taken from a Berkeley Lab abstract export, not the PubMed page]
- Delhi-specific time-activity for households: not retrieved.

### Inferences
- Code: `D = sum_i C_i*VR_i*t_i` (ug = ug/m3 x m3/min x min; VR in L/min / 1000). Action value = `(D_base - D_scenario)/D_base x 100`. Weighted by VR, so a commute or exercise matters more per minute than a sedentary hour; label "inhaled dose" not "exposure".
- Inhaled is not deposited dose; no deposition fraction is applied.
- US VR and US time budgets are proxies; expose them as editable.

### Gaps
- Indian VR and time-use data not found; Dons et al. not searched.

---

## 5. Mask protective effect

### Takeaway
Effectiveness should be computed from total inward leakage (TIL, which already includes face-seal leakage), not from the filter's rated efficiency. Consumer masks showed 3-68% TIL in volunteers; a well-fitting N95 gave ~2% median TIL. Real-world use is far from the best case.

### Cited Findings
- 10 volunteers, 4 mask types, black carbon challenge: TIL = in-mask concentration / chamber concentration; sedentary average TIL 3-68%, active 7-66%; only one mask averaged <10%; 3M 9322 median 1.8% (IQR 0.6-4.7) vs Yi Jie PM2.5 median 67.3% (IQR 56.6-75.2); adjusted mean leakage best 2.3%, worst 61%; bending and head movement raised TIL; poor fit and ear-loop elastics were the main cause; filter-material PM2.5 penetration 0.3-29.3% at 40 L/min and higher at 80 L/min; protection factor = 1/leakage; authors call the study preliminary (convenience sample) — [Cherrie et al. 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC5969371) [P]
- Cloth masks vs N95 filtration: N95 outperformed cloth across particle sizes; cheapest cloth masks give very limited fine-particle protection; no mask 100% — [Shakya et al. 2017, JESEE 27:352](https://doi.org/10.1038/jes.2016.42) [S, abstract-level]
- N95/N99 only useful if fit instructions followed and exposure short — [MoHFW/NCDC advisory 2024](https://ncdc.mohfw.gov.in/uploads/pdf/Air%20Pollution%20advisory%20and%20letter%20by%20Sec%20Health-2024.pdf) [PRIOR][P]
- Evidence that N95 use improves cardiopulmonary health is limited; masks may give false security — [Carlsten et al. 2020](https://publications.ersnet.org/content/erj/55/6/1902056) [S]
- A 2024 modelling study of respirator use in Delhi exists (seen in a search snippet: 79% of daily PM2.5 values exceeded 100 ug/m3, Oct 2021 - Jan 2022); I did not retrieve its title or results — [S, lead only]

### Inferences
- Code: `D_mask = D_unprotected * TIL` during wear minutes; `eff = 1 - TIL`. Do not multiply filter efficiency by a separate leakage term (TIL already includes both).
- Presets (all [ASSUMP], anchored on Cherrie TIL spread and on the 27-32% N95 leakage table in `impact_models.md`): well-fitted N95-class with seal check: TIL central 0.30, plausible 0.10-0.50 (eff 0.50-0.90, central 0.70); this deliberately matches `impact_models.md` and is more conservative than Cherrie's best lab case (median 1.8%, adjusted mean 2.3%) because street fit is worse; typical casual or loose-fit: TIL central 0.50, range 0.25-0.80 (eff 0.20-0.75); cloth/surgical: eff ~0.1-0.3.
- Expose TIL as "fit quality" slider rather than a mask type.

### Gaps
- No Delhi commuter fit-factor study; no child N95 field data; Shakya full text not read.

---

## 6. Health translation and wording limits (Chen & Hoek, WHO, GEMM, AQLI)

### Takeaway
These are long-term, population-level, ambient-concentration relationships; use them only to justify "why this matters" wording and a footnote, never to compute single-day per-action outcomes.

### Cited Findings
- Natural-cause mortality RR 1.08 (95% CI 1.06-1.09) per 10 ug/m3 PM2.5, no evidence of threshold — [Chen & Hoek 2020](https://www.ccacoalition.org/resources/long-term-exposure-pm-and-all-cause-and-cause-specific-mortality-systematic-review-and-meta-analysis) [PRIOR][S]
- GEMM fits non-accidental mortality from 41 cohorts in 16 countries and estimates 8.9 million (95% CI 7.5-10.3) PM2.5-attributable deaths in 2015, ~30% above the five GBD causes; earlier models underestimated burden, especially at high concentrations — [Burnett et al. 2018, PNAS 115:9592](https://pmc.ncbi.nlm.nih.gov/articles/PMC6156628) [S]
- WHO 2021 AQG PM2.5: annual 5, 24-h 15 ug/m3 — [PRIOR][S] (WHO page itself not opened)
- AQLI 0.098 years per ug/m3 sustained (from PM10 Huai River estimates), 0.98 years per 10 ug/m3 — [AQLI methodology](https://aqli.epic.uchicago.edu/about/methodology) [PRIOR][S]

### Inferences
- Wording rules in `impact_models.md` section 4 stand. New caution from GEMM: concentration-response at Delhi levels (>100 ug/m3) is extrapolated; no per-action life-expectancy numbers.

### Gaps
- WHO AirQ+ and GBD exposure-response curves not opened; short-term (daily) risk coefficients not retrieved.

---

## 7. Personalised guidance and risk communication

### Takeaway
Evidence that information changes behaviour is real but mixed: nationwide disclosure in China produced avoidance (Barwick et al.), while a Delhi RCT of indoor monitors did not raise purifier take-up. So the app should give specific actions with numbers, not just AQI, and should not promise behaviour change.

### Cited Findings
- China's 2013 real-time monitoring and disclosure programme increased avoidance (purchase-pollution elasticity of roughly -2% to -3% depending on version), concentrated in deferrable outdoor activities (supermarket shopping, outdoor dining); authors estimate benefits at least an order of magnitude above costs — [Barwick et al. 2024, AER 114(5):1338-81, DOI 10.1257/aer.20200956](https://www.aeaweb.org/doi/10.1257/aer.20200956) [S: abstract/working-paper versions; exact AER figures not verified]
- Delhi field experiment (medium/high-SES households, monthlong): free indoor monitors had no measurable effect on take-up of subsidised purifier rentals or other defensive actions; awareness rose; EPIC summary reports high-SES indoor PM2.5 fell 8.6% during treatment with better ventilation habits; trial suffered survey non-response; 24% of high-SES vs 2% of low-SES households own a purifier — [Greenstone, Lee, Sahai](https://epic.uchicago.edu/research/indoor-air-quality-information-and-socioeconomic-status-evidence-from-delhi/) [S]
- Systematic review of personal exposure feedback (33 studies; air pollution, noise, temperature): feedback raises awareness and knowledge; behaviour change reported more for noise and temperature; air-pollution avoidance findings mixed; many air-pollution participants report low self-efficacy — [Springer review s40726-021-00209-0](https://link.springer.com/article/10.1007/s40726-021-00209-0) [S; authors and journal not captured]
- Perspective that access to air-quality data does not automatically change behaviour (McCarron et al. 2022) — via search summary of the same review set [S]

### Inferences
- Design implications: show a ranked, quantified action list; show the user's own context inputs; include self-efficacy-friendly (free/cheap) actions first (window timing, cooking ventilation); cite Barwick for "information can help" but not to claim effect sizes for Breath Budget.

### Gaps
- No peer-reviewed study of a personalised "dose estimator" app's effect on behaviour; Rajper 2018, Cornelius/AirNow, Hong Kong AQHI, Sun/Kahn not verified.

---

## 8. Ventilation timing and Delhi diurnal / boundary-layer evidence

### Takeaway
Delhi winter PM2.5 is tied to boundary-layer height (BLH) and the ventilation coefficient (BLH x wind speed), with shallow nocturnal/morning inversions and a daytime ventilation peak; a ceilometer study quantified about 13-14 ug/m3 lower PM per 100 m of mixing layer rise in Dec-Jan. That supports an hourly "window finder" but only for outdoor-air quality, and indoor decay lags.

### Cited Findings
- Delhi Aerosol Supersite (IIT Delhi): ventilation coefficient (BLH x wind speed) peaks in daytime; shallow winter inversions (<100 m) typical at night and morning; winter mean C-PM1 ~210 ug/m3 — [Gani et al. 2019, ACP 19:6843-6859](https://acp.copernicus.org/articles/19/6843/2019/) [S abstract]
- Ceilometer study, Lodi Road, Dec 2017 - Feb 2018: PM mass decreased by 14, 13 and 7 ug/m3 per 100 m increase of mixing layer height in Dec, Jan, Feb; winter AQI under very low wind is mainly set by MLH except during the morning stable-to-unstable transition (Murthy et al. 2020, J Atmos Sol-Terr Phys) — [IAS repository](https://repository.ias.ac.in/133357) [S snippet; I did not verify the page title]
- Gani et al. 2020 (ACP 20:8533) shows seasonal hour-of-day BLH and ventilation-coefficient profiles — [ACP](https://acp.copernicus.org/articles/20/8533/2020/) [S; numbers not retrieved]
- MoHFW: ventilate only if necessary 12-4 pm on poor-to-severe days — [PRIOR][P]
- Live Open-Meteo hourly `boundary_layer_height` for Delhi on one day ranged 10-35 m overnight to ~900 m mid-day — [data_apis.md live curl](file:///home/s1nn3r/Documents/h2s/research_notes/Urban%20air%20quality%20assistant%20idea/data_apis.md) [PRIOR]

### Inferences
- Window-finder rule: simulate `C_in(t)` with the ODE in section 2 for a candidate open window (a=3/h, P_eff~1) and compare with staying closed; open only if integrated dose over window + decay is lower (outdoor hourly PM2.5 is the primary input, BLH is supporting context, not a predictor you fit). Flag that CAMS-hour mismatch (section 9) can invert marginal choices.
- Honest limit: December afternoons may remain high (prior note), so output can be "no good window today".

### Gaps
- No published equation to convert BLH into PM2.5 for forecasting; Gani 2019 hourly values not extracted.

---

## 9. Data accuracy (CAMS/Open-Meteo PM2.5 over India) and existing decision-support tools

### Takeaway
I found no quantitative evaluation of CAMS PM2.5 against CPCB monitors in India (no NMB or RMSE to quote). Qualitative evidence: CAMS captures timing and regional extent of IGP episodes but underestimates peak intensity in some areas; grid is coarse (~45 km global). Treat modelled values as indicative and let users enter a local reading. For decision support, HAPIT/BAR-HAP exist for cooking-fuel interventions but not for dose ranking of urban commuters and purifiers.

### Cited Findings
- Copernicus on a Nov 2024 South Asia episode: CAMS flagged the high PM2.5 but "in some areas" underestimated intensity versus AERONET, AirNow and OpenAQ ground data; no bias statistics given — [CAMS note](https://atmosphere.copernicus.eu/cams-global-system-tracks-exceptional-air-pollution-episode-south-asia) [S]
- One IGP study reports CAMS EAC4 (includes nitrate) gives consistently higher PM2.5 than MERRA-2 in winter, while raw MERRA-2 is biased low (R2 0.28-0.42) — via search summary of [ResearchGate record](https://www.researchgate.net/publication/403132898_Estimation_of_surface_PM25_over_the_Indo-Gangetic_Basin_using_MERRA-2_reanalysis_and_machine_learning) [S, not CAMS vs CPCB]
- A regional chemical transport model (WRF-Chem, not CAMS) over South Asia had mean annual PM2.5 bias 0.2 +/- 16.9 ug/m3 (0 +/- 31%) across 288 sites — [ACP 26, 10533 (2026)](https://acp.copernicus.org/articles/26/10533/2026/) [S; shown only as an order-of-magnitude analogue]
- CAMS reanalysis fields are reported "overly smooth" versus in-situ data in a London study — via search summary [S]
- Open-Meteo is CAMS-based: global 0.4 deg (~45 km), CAMS Europe 0.1 deg does not cover India — [data_apis.md](file:///home/s1nn3r/Documents/h2s/research_notes/Urban%20air%20quality%20assistant%20idea/data_apis.md) [PRIOR]
- India has ~340 continuous monitors in 174 cities (Feb 2022), Delhi 40 — search summary [S]
- HAPIT (Household Air Pollution Intervention Tool): compares health benefits of cooking interventions from pre/post exposure, population and GBD-based exposure-response; BAR-HAP is a separate benefit-cost policy tool; HAPIN trial: LPG intervention associated with 92% lower kitchen and 74% lower personal PM2.5 — [CCAC HAPIT page](https://www.ccacoalition.org/resources/household-air-pollution-intervention-tool-hapit), [PMC8593210](https://pmc.ncbi.nlm.nih.gov/articles/PMC8593210) [S]
- No IIT Delhi personal-exposure app or published "intervention ranking by % dose" model found.

### Inferences
- Uncertainty statement for UI: "modelled regional PM2.5 (~45 km); can differ from a nearby monitor by tens of percent and under-reads severe peaks." The size (+/-30-50%) is [ASSUMP], motivated by the WRF-Chem 31% SD and the qualitative CAMS underestimate; not a CAMS statistic. Allow a user override with a nearby CPCB or sensor reading.
- Because dose-avoided percentages are ratios, a multiplicative bias in C_out cancels for purely multiplicative actions (purifier, mask, window), while additive terms (indoor sources, S/V) become sensitive to it. That is a defensible honesty note in the methods tooltip.
- Closest precedent to cite for the "ranking" idea: Liao et al. 2019 (Delhi filter scenarios) and HAPIT's pre/post exposure framework.

### Gaps
- A CAMS-vs-CPCB evaluation is needed (search "CAMS EAC4 CPCB validation", Indian Institute papers); also check whether Open-Meteo applies any bias correction (no evidence found).

---
