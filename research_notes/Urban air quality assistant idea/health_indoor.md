# Health guidance and indoor-air actions for winter smog (Delhi-NCR focus, global fallback) — research notes as of 28 Nov 2026

Conventions used below: **[P]** = primary/official document actually read in this session; **[S]** = secondary source (news, hospital, Wikipedia, vendor) or a search-engine summary of a source I could not open; **[BK]** = background knowledge, NOT verified in this session (re-check before shipping); **[UNCERTAIN]** = conflicting or weak. Tool limits this session: cpcb.nic.in returned a certificate error, many PDFs/NCBI pages blocked fetching, and shell downloads were denied, so several primary tables are only reachable via [S].

---

## 1. AQI scales and guideline values (CPCB NAQI, US EPA 2024, WHO 2021)

### Takeaway
The CPCB National AQI has six bands (Good 0-50, Satisfactory 51-100, Moderately Polluted/"Moderate" 101-200, Poor 201-300, Very Poor 301-400, Severe 401-500), uses 24-h averages (8-h for CO and O3), and reports the worst pollutant sub-index via linear interpolation. India's PM2.5 "Good" ceiling (30 ug/m3 for 24 h) is twice the WHO 24-h guideline (15), and US EPA's revised 2024 "Good" ceiling is 9.0 ug/m3 annual-standard-aligned; the three scales must never be mixed in one app display without labelling.

### Cited Findings

**CPCB NAQI breakpoint table** (24-h avg unless noted; CO in mg/m3, 8-h; O3 8-h; others ug/m3). Numbers from [Wikipedia "Air quality index", Indian NAQI table](https://en.wikipedia.org/wiki/Air_quality_index) [S] and match my recollection of the CPCB 2014 table [BK]. NOTE: the Wikipedia fetch used non-CPCB category names for the upper bands ("Severe" for 301-400, "Hazardous" for 401-500); the correct CPCB labels are those in the column header below, confirmed by the MoHFW advisory [P] (see Q3) and [IES Arthapedia](https://ies.gov.in/arthapedia/concept/national-air-quality-index) [S].

| CPCB band (AQI) | PM10 | PM2.5 | NO2 | O3 (8h) | CO (8h, mg/m3) | SO2 | NH3 | Pb |
|---|---|---|---|---|---|---|---|---|
| Good (0-50) | 0-50 | 0-30 | 0-40 | 0-50 | 0-1.0 | 0-40 | 0-200 | 0-0.5 |
| Satisfactory (51-100) | 51-100 | 31-60 | 41-80 | 51-100 | 1.1-2.0 | 41-80 | 201-400 | 0.6-1.0 |
| Moderately polluted (101-200) | 101-250 | 61-90 | 81-180 | 101-168 | 2.1-10 | 81-380 | 401-800 | 1.1-2.0 |
| Poor (201-300) | 251-350 | 91-120 | 181-280 | 169-208 | 10.1-17 | 381-800 | 801-1200 | 2.1-3.0 |
| Very poor (301-400) | 351-430 | 121-250 | 281-400 | 209-748* | 17.1-34 | 801-1600 | 1200-1800 | 3.1-3.5 |
| Severe (401-500) | 430+ | 250+ | 400+ | 748+* | 34+ | 1600+ | 1800+ | 3.5+ |

(*O3 upper values flagged with an asterisk in the source, meaning unexplained in the fetched text [UNCERTAIN].) The PM2.5 sample sub-index values in IES (31 -> 51, 60 -> 100, 45 -> 75) are consistent with this table ([IES](https://ies.gov.in/arthapedia/concept/national-air-quality-index) [S]; also search summary of a PMC worked example).

**Sub-index method and rules** — [IES Arthapedia, National Air Quality Index](https://ies.gov.in/arthapedia/concept/national-air-quality-index) [S]:
- Sub-index is piecewise linear in concentration: upper AQI of the lower category + (reading - lower breakpoint) x (AQI category width / breakpoint range width). Worked examples given: PM2.5 = 150 -> 300 + (150-120) x 100/130 = 323; PM2.5 = 45 -> 30 + (45-30) x 50/30 = 75.
- Overall AQI = maximum sub-index (the "most problematic pollutant").
- 24-h average for each pollutant, 8-h for CO and O3; a sub-index needs >= 16 h of data; an overall AQI needs >= 3 pollutants with at least one being PM2.5 or PM10.
- The MoHFW advisory says the same ("highest sub-index is declared as AQI"; "AQI never indicates synergistic status") — [NCDC/MoHFW Health Advisory on Air Pollution 2024, p.6](https://ncdc.mohfw.gov.in/uploads/pdf/Air%20Pollution%20advisory%20and%20letter%20by%20Sec%20Health-2024.pdf) [P].
- CPCB has said (Nov 2026 news) that some platforms compute AQI from instantaneous hourly values and use different breakpoints, so they are not comparable with the official NAQI; also that the 500 cap is by design — [newkerala report summarised via search](https://www.newkerala.com/news/a/cpcb-clarifies-delhi-aqi-data-gaps-says-readings-150.htm) [S, UNCERTAIN].

**CPCB health statements per band** — [IES Arthapedia](https://ies.gov.in/arthapedia/concept/national-air-quality-index) [S] (the CPCB text):
- Good: minimal impact.
- Satisfactory: may cause minor breathing discomfort to sensitive people.
- Moderately polluted: may cause breathing discomfort to people with lung disease such as asthma, and discomfort to people with heart disease, children and older adults.
- Poor: may cause breathing discomfort to people on prolonged exposure, and discomfort to people with heart disease.
- Very poor: may cause respiratory illness on prolonged exposure; effects more pronounced in people with lung and heart disease.
- Severe: may cause respiratory impact even on healthy people, and serious health impacts on people with lung/heart disease; effects may be felt even during light physical activity.
- The CPCB bulletin short form (from a 2020 AQI bulletin, via search summary): "Severe: affects healthy people and seriously impacts those with existing diseases" — [CPCB AQI bulletin 2020-11-09](https://cpcb.nic.in//upload/Downloads/AQI_Bulletin_20201109.pdf) [S].

**US EPA AQI, PM2.5, 24-h, revised effective 6 May 2024** — [EPA "Final Updates to the AQI for PM" fact sheet](https://www.epa.gov/system/files/documents/2024-02/pm-naaqs-air-quality-index-fact-sheet.pdf) [P, read in full]:

| Category (AQI) | Old (2012) ug/m3 | New (2024) ug/m3 |
|---|---|---|
| Good (0-50) | 0.0-12.0 | 0.0-9.0 |
| Moderate (51-100) | 12.1-35.4 | 9.1-35.4 |
| Unhealthy for Sensitive Groups (101-150) | 35.5-55.4 | 35.5-55.4 |
| Unhealthy (151-200) | 55.5-150.4 | 55.5-125.4 |
| Very Unhealthy (201-300) | 150.5-250.4 | 125.5-225.4 |
| Hazardous (301+) | 250.5-350.4 and 350.5-500 | 225.5+ (the two Hazardous ranges were merged) |
EPA's annual PM2.5 NAAQS was lowered to 9.0 ug/m3; the 24-h NAAQS of 35 ug/m3 was retained (same source). (Wikipedia's rendering "225.5-325.4 for 301-500" is the old-style capped scale; the EPA sheet says 225.5+ [UNCERTAIN about the upper cap used by AirNow for index calculation].)

**WHO 2021 Air Quality Guidelines** (ug/m3):
- PM2.5: annual 5, 24-h 15 (99th percentile, i.e. 3-4 exceedance days/yr); previous 2005 values were 10 and 25 — [dieselnet summary](https://dieselnet.com/news/2021/09who.php) [S]; [WHO table via NCBI](https://www.ncbi.nlm.nih.gov/books/NBK574591/table/ch3.tab26/) [S, page itself blocked by captcha; value as reported in search summary].
- PM10: annual 15, 24-h 45 (2005: 20 / 50) — [Sante publique France](https://www.santepubliquefrance.fr/en/les-actualites/air-pollution-who-revises-its-guideline-values-major-air-pollutants) [S].
- NO2: annual 10, 24-h 25 (2005: annual 40, no 24-h) — same Sante publique France page [S].
- O3: peak-season (6-month) average 60; 8-h 100 (8-h unchanged) — [WHO table via NCBI](https://www.ncbi.nlm.nih.gov/books/NBK574591/table/ch3.tab26/) [S].
- Guidelines are non-binding health-based targets — [airclim](https://www.airclim.org/who-air-quality-guidelines) [S].

### Inferences
- Useful encode: for PM2.5, Delhi "Satisfactory" tops at 60 ug/m3 = 4x the WHO 24-h value, so a "WHO status" badge should show the multiple (reading / 15) alongside the CPCB band.
- Conversion rule for the app: compute CPCB AQI from raw 24-h PM2.5/PM10 using the table above; do not use "AQI" numbers from US-style apps (hourly NowCast, different breakpoints) for GRAP or advisory triggers. At PM2.5 = 60 ug/m3: CPCB AQI 100; EPA AQI ~ 154 (Unhealthy). That gap should be explained in-app (my calculation from the tables above).
- Beyond 500, CPCB scale is capped; the app can still show raw concentration.
- Implement the formula as I = ((I_hi - I_lo)/(BP_hi - BP_lo)) x (C - BP_lo) + I_lo using each band's (BP_lo, I_lo) pair; the IES "120/300" form differs only by <0.3 AQI points at band edges (my calculation).

### Gaps
- Could not open the CPCB brochure/FAQ PDF (certificate error) — table is from Wikipedia plus memory; verify against https://cpcb.nic.in/ before shipping.
- WHO SO2, CO and interim-target values NOT verified (WHO PDF returned 403; mirrors refused connection). From memory only, do not ship without checking: SO2 24-h 40 ug/m3; CO 24-h 4 mg/m3; PM2.5 24-h interim targets 75/50/37.5/25 and annual 35/25/15/10. Source to check: https://iris.who.int/bitstream/handle/10665/345329/9789240034228-eng.pdf. O3 asterisk meaning in the CPCB table is also unexplained.
- Rounding/truncation rule for concentrations in the CPCB manual not retrieved.

---

## 2. GRAP (Graded Response Action Plan, Delhi-NCR) — current stages and restrictions

### Takeaway
Under the revised GRAP (CAQM, finalised ~21 Nov 2025) the stages are Stage I = AQI 201-300 (Poor), Stage II = 301-400 (Very Poor), Stage III = 401-450 (Severe), Stage IV = >450 (Severe+). A further revised schedule (CAQM, 28 Sep 2026) reorganised the actions (25/8/10/5 in Stages I/II/III/IV) but the fetched coverage does not restate AQI triggers, so assume unchanged and flag as uncertain. Key hard restrictions are BS-III petrol / BS-IV diesel four-wheeler curbs and non-essential construction ban at Stage III, full construction ban, BS-IV truck entry ban, hybrid school classes and 50% office staffing at Stage IV.

### Cited Findings

**Thresholds**
- Stage I 201-300 (Poor), Stage II 301-400 (Very Poor), Stage III 401-450 (Severe), Stage IV >450 (Severe+) — [Down To Earth, 14 Dec 2025 (GRAP-IV invoked 13 Dec 2025)](https://www.downtoearth.org.in/air/what-is-grap-iv-now-in-force-in-delhi-and-the-national-capital-region) [S]; also [Business Today, 16 Jan 2026](https://www.businesstoday.in/india/story/grap-iii-curbs-imposed-across-delhi-ncr-as-aqi-threatens-to-turn-severe-check-what-is-banned-511273-2026-01-16) [S] (Stage III = Severe 401-450) and a [Daily Pioneer/search summary](https://www.dailypioneer.com/2024/state-editions/curbs-on-bs-iii-petrol--bs-iv-diesel-vehicles-as-air-severe.html) [S].
- Conflict: [Tribune, Nov 2025](https://www.tribuneindia.com/news/delhi/caqm-makes-grap-more-stringent-in-delhi-ncr-amid-worsening-air-quality) [S] labels one stage "very poor 301-400" and another "severe 401-450" in a confusing way; I treat the majority (Down To Earth, Business Today, Business Standard) as correct [UNCERTAIN until checked against the order].
- The AQI used is the CPCB AQI (hence the 401-450 "Severe" and >450 "Severe+" numbers; "Severe+" is a GRAP-only subdivision, AQI 451-500, of the top CPCB Severe band) — MoHFW advisory p.14 [P] says GRAP (notified 2017) added a "Severe+ or Emergency" category to the six AQI categories.

**Timeline of the current-season orders**
- ~21-22 Nov 2025: CAQM revised GRAP. Moved Stage II -> I: uninterrupted power supply to reduce diesel gensets, more traffic personnel at choke points, pollution alerts via media, more CNG/electric public transport and differential off-peak fares. Moved Stage III -> II: staggered office timings (Delhi, Gurugram, Faridabad, Ghaziabad, Gautam Buddh Nagar). Moved Stage IV -> III: offices (state, municipal, private) may operate at 50% staff with rest work-from-home; Centre may decide for its own staff — [Tribune](https://www.tribuneindia.com/news/delhi/caqm-makes-grap-more-stringent-in-delhi-ncr-amid-worsening-air-quality) [S]; [News On AIR 22 Nov 2025](https://www.newsonair.gov.in/caqm-tightens-grap-for-delhi-ncr) [S]; [Business Today 22 Nov 2025](https://www.businesstoday.in/india/story/grap-curbs-tightened-in-delhi-with-aqi-stuck-at-very-poor-central-panel-imposes-these-measures-503288-2025-11-22) [S].
- 13 Dec 2025: Stage IV invoked; 24 Dec 2025: CAQM sub-committee revoked Stage IV; Stages I-III stayed in force; sites closed for non-compliance stay closed — [Devdiscourse](https://www.devdiscourse.com/article/science-environment/3741116-caqm-revokes-grap-stage-iv-in-ncr-after-aqi-improves-stages-i-iii-to-continue) [S].
- 16 Jan 2026: Stage III imposed (Delhi AQI 354 at the time of the order, i.e. invoked on forecast/trend before AQI reached 401) — [Business Today](https://www.businesstoday.in/india/story/grap-iii-curbs-imposed-across-delhi-ncr-as-aqi-threatens-to-turn-severe-check-what-is-banned-511273-2026-01-16) [S].
- CAQM homepage snippet lists an order dated 18 Feb 2026 revoking Stage II and intensifying Stage I — [caqm.nic.in](https://caqm.nic.in/) [S via search summary, UNCERTAIN, not opened].
- 28 Sep 2026: CAQM approved a revised GRAP schedule: 25 actions in Stage I, 8 in II, 10 in III, 5 in IV (48 total); repeated dust/MSW/transport measures merged into Stage I; DG sets and inter-city buses moved Stage II -> I; BS-III petrol / BS-IV diesel LMV curbs extended to Sonipat (and border areas of Ghaziabad, Faridabad, GB Nagar); Stage III now specifies entry limits for outside-registered BS-IV diesel light/medium goods vehicles; C&D dust-control portal registration and camera video audits extended to sites >= 500 sq m outside municipal limits; citizen-charter actions rose from 22 to 34 — [News On AIR 29 Sep 2026](https://newsonair.gov.in/caqm-approves-revised-grap-schedule-for-national-capital-region/) [S]; [ThePrint 29 Sep 2026](https://theprint.in/environment/winter-pollution-playbook-updated-caqm-tightens-grap-2026-for-delhi/3056991/) [S]. Neither page states AQI thresholds.

**Stage-by-stage restrictions (as last reliably documented)**
- Stage I (Poor, 201-300): dust control at C&D sites, MSW management, curbs on open burning, public advisories, restrictions on polluting vehicles, plus the items moved in from Stage II (uninterrupted power, traffic management, more public transport) — [Business Standard summary via search](https://www.business-standard.com/india-news/delhi-ncr-invokes-grap-stage-iii-curbs-amid-sharp-dip-in-air-quality-125121300228_1.html) [S, page 403 on direct fetch], [Vajiram](https://vajiramandravi.com/current-affairs/grap-4-restrictions-in-delhi/) [S]. Full list not retrieved.
- Stage II (Very Poor, 301-400): restrictions on diesel generators and a ban on coal/firewood use with emergency exceptions (older schedule, via Business Standard search summary [S, UNCERTAIN]; DG sets moved to Stage I in the Sep 2026 revision); staggered office hours (post Nov 2025 revision).
- Stage III (Severe, 401-450) — [Business Today, 16 Jan 2026](https://www.businesstoday.in/india/story/grap-iii-curbs-imposed-across-delhi-ncr-as-aqi-threatens-to-turn-severe-check-what-is-banned-511273-2026-01-16) [S]: ban on all non-essential construction/demolition (earthwork, excavation, piling, trenching, welding, painting, RMC plants) and restrictions on movement of construction materials; BS-III petrol and BS-IV diesel four-wheelers barred in Delhi and adjoining NCR districts; outside-registered BS-IV diesel LCVs barred except essential goods; DG sets banned except emergency/essential; stone crushers, hot-mix plants and unclean industrial units shut; schools "advised to consider hybrid or online classes, particularly for younger students"; citizens urged to minimise outdoor activity. Plus 50% office staffing/WFH option (moved from Stage IV in Nov 2025).
- Stage IV (Severe+, >450) — [Down To Earth](https://www.downtoearth.org.in/air/what-is-grap-iv-now-in-force-in-delhi-and-the-national-capital-region) [S]: ban on entry of BS-IV (and below) diesel trucks into Delhi except essential commodities/services (CNG/LNG/electric/BS-VI allowed); ban on all construction and demolition including linear public projects (highways, flyovers, pipelines, power transmission, telecom); Classes VI-IX and XI in hybrid mode in Delhi-NCR; 50% office staffing. Class V and below reportedly already hybrid under a Delhi-government direction [S, UNCERTAIN, from search summary of several news items].
- Delhi state may add its own curbs (e.g. construction ban from 1 Nov, WFH for government staff announced at a Sep 2026 briefing); exact AQI triggers for those not stated — ThePrint above [S, UNCERTAIN].

### Inferences
- App encode: GRAP stage = f(CPCB AQI): 201-300 -> I, 301-400 -> II, 401-450 -> III, >450 -> IV. But actual invocation is by CAQM order (often on IMD/AQEWS forecast), so show "GRAP stage by AQI (indicative)" and link to the latest CAQM order rather than asserting a restriction is in force. (Forecast-based triggering is stated in Business Today for Jan 2026 where Delhi AQI was 354 at order time; broader claim is [BK].)
- For families, the actionable GRAP items are school mode (Stage III advisory for young children; Stage IV hybrid VI-IX, XI), office WFH (50% at Stage III onward), and vehicle curbs (BS-III petrol / BS-IV diesel at Stage III).

### Gaps
- Could not open the CAQM order PDFs (the PDF fetch returned only the page's accessibility toolbar). Stage I and II full action lists and the exact Sep 2026 text (and whether AQI triggers changed) are unverified; fetch https://caqm.nic.in/ "GRAP" section.
- Whether the 18 Feb 2026 order is the latest status for winter 2026-27 is unknown (as of 28 Nov 2026, current Delhi stage not retrieved).
- School rules for Classes up to V under Stage III/IV vary by source; treat Delhi Education Dept circulars (e.g. https://www.edudel.nic.in/upload/upload_2025_26/1053_dt_13122025.pdf [not opened]) as authoritative.

---

## 3. Health advice by AQI band and vulnerable group

### Takeaway
The Government of India (MoHFW/NCDC, Nov 2024) publishes an AQI-band x population table: from "Moderate" vulnerable people avoid prolonged exertion, at "Poor" everyone avoids outdoor exertion, and from "Very Poor" vulnerable people stay indoors with low activity. Vulnerable groups named: children (esp. under 5), elderly, pregnant women, people with respiratory/cardiovascular/cerebrovascular disease, low-SES households, and outdoor/household-chore workers. AirNow/EPA and Indian paediatric sources give more granular child guidance but I found no AQI-specific IAP or AIIMS table.

### Cited Findings

**MoHFW/NCDC Health Advisory on Air Pollution 2024, p.7 table** — [NCDC advisory PDF (D.O. 18 Nov 2024 + advisory)](https://ncdc.mohfw.gov.in/uploads/pdf/Air%20Pollution%20advisory%20and%20letter%20by%20Sec%20Health-2024.pdf) [P, read via images]. Technical Expert Group included AIIMS (Prof. Anand Krishnan, Prof. Anant Mohan), PGIMER, Safdarjung paediatrics, ICMR and CPCB.

| CPCB band | General population | Vulnerable population* |
|---|---|---|
| Good 0-50 | No special precautions | No special precautions |
| Satisfactory 51-100 | No special precautions | Do less prolonged or strenuous outdoor physical exertion |
| Moderate 101-200 | Do less prolonged or strenuous outdoor physical exertion | Avoid prolonged or strenuous outdoor physical exertion |
| Poor 201-300 | Avoid outdoor physical exertion | Avoid outdoor physical activities |
| Very Poor 301-400 | Avoid outdoor physical activities, especially during morning and late evening hours | Remain indoors and keep activity levels low |
| Severe 401-500 | Avoid outdoor physical activities | Remain indoors and keep activity levels low |

- Who is "vulnerable" (advisory p.8): children particularly under 5 years, old people; pregnant women ("exposure during pregnancy may have consequences for child in womb"); those with pre-existing respiratory, cardiovascular, cerebrovascular disease; poor nutrition / poor housing / fossil-fuel cooking households; outdoor workers (traffic police, construction, sweepers, rickshaw pullers, vendors); women burning biomass or sweeping dust — same [P].
- Burden: ICMR study cited — 1.7 million deaths (18% of total deaths) in India in 2019 attributable to air pollution (COPD 32.5%, ischaemic heart disease 29.2%, stroke 16.2%, lower respiratory infections 11.2%) — same [P].
- Social-media messages (AQI > 200): avoid outdoor morning/late evening walks and jogging; do not open windows in morning/late evening, ventilate between 12-4 pm if necessary; stay indoors and reschedule outdoor activities; high-risk people (pregnant women, young children, elderly) restrict outdoor movement; chronic cardio-pulmonary patients keep prescribed medicines handy, watch for exacerbation, seek medical advice if worsening — same [P], Annexures I-II.
- Symptoms to seek a doctor for: breathlessness, giddiness, cough, chest discomfort/pain, red or watery eyes — same [P].
- DGHS letter (19 Oct 2024): outdoor sports/exercise should be restricted especially for the elderly, pregnant women and those with pre-existing respiratory/cardiovascular disease; monitor AQI via government apps; use cleaner cooking fuels — same [P]. CPCB's app for hourly city AQI is "Sameer" — same [P].
- School advisory (p.21, same document [P]): from "poor and above" limit outdoor activity, keep break times indoors, postpone running/jogging/play, close classroom windows when AQI is poor or worse, wet mop floors before students arrive, use marker pens instead of chalk, display AQI to students; consider the commute (home-to-school transit, school gates) as the main exposure points; younger children and those with respiratory disease are more vulnerable.
- Hospital (secondary) child AQI cut-offs: Medanta suggests restricting outdoor time above AQI 200 and keeping children indoors above AQI 300; fitted children's N95 only for short trips above AQI 200 for children over 7; no filtering mask under age 2 — [Medanta](https://www.medanta.org/patient-education-blog/protecting-your-childs-lungs-from-air-pollution-a-parents-preventive-health-guide) [S via search summary, not opened, UNCERTAIN]. A Delhi school advisory says children under 8 should not play outside (school policy, not IAP) — [Sanskriti School advisory](https://sanskritischool.edu.in/News/Advisory%20on%20Air%20pollution.pdf) [S, UNCERTAIN].
- IAP: the only IAP-attributed guidance found is qualitative — schedule school outdoor activities at the cleanest, least sun-exposed time of day and ban vehicles from school premises ([Indian Pediatrics 2022](https://www.indianpediatrics.net/may2022/363.pdf) [S via search]); an IAP-commissioned 2021 consensus on allergy, asthma and air pollution exists ([Indian Pediatrics](https://indianpediatrics.net/epub052021/Recomm-00321.pdf) [S]) but its AQI recommendations were not retrieved.
- US EPA/AirNow (reproductions of the AirNow Air Quality Guide for Particle Pollution): at USG (101-150) sensitive groups (heart/lung disease, older adults, children and teens) reduce prolonged or heavy exertion; general public fine; Washington DOH children's version: limit to moderate-intensity outdoor activity — [CT DEEP guide](https://portal.ct.gov/-/media/deep/air/aqi/airqualityguidepm2013pdf.pdf), [WA DOH 334-332](https://doh.wa.gov/sites/default/files/legacy/Documents/Pubs/334-332.pdf) [S, via search summary; AirNow PDF itself not fetched]. AirNow category semantics: Unhealthy 151-200 "general public may feel effects, sensitive groups more serious"; Very Unhealthy 201-300 "health alert, risk increased for everyone"; Hazardous 301+ "emergency conditions" — [AirNow AQI basics](https://www.airnow.gov/aqi/aqi-basics/) [P].

### Inferences
- App rule table (derived, using MoHFW as the India-authoritative source and AirNow as a global fallback): sensitive = children, >60 yrs, pregnancy, asthma/COPD, heart disease; treat "age <5" as extra-sensitive per MoHFW p.8.
  - CPCB 101-200: sensitive -> no prolonged/strenuous outdoor activity; others -> reduce.
  - 201-300: everyone avoid outdoor exertion; sensitive avoid outdoor activities (take N95 for unavoidable trips).
  - >300: sensitive stay indoors with low activity; others avoid outdoor activity, especially morning and late evening.
  - US EPA fallback: 51-100 unusually sensitive reduce prolonged exertion; 101-150 sensitive reduce prolonged/heavy exertion; 151+ everyone reduce; 201+ everyone avoid. (Last two EPA lines are [BK], not verified.)
- Medanta thresholds (200/300) broadly align with MoHFW 201-300 / 301+ and could be shown as consistent with the national advisory, but should not be attributed to IAP.

### Gaps
- I read only the 2024 MoHFW/NPCCHH advisory (D.O. 18 Nov 2024). Searches surfaced a later "Health Advisory on Air Pollution, 2025" under NPCCHH and a Ministry D.O. dated 1 Nov 2025 (https://ncdc.mohfw.gov.in/wp-content/uploads/2025/11/Ministrys-DO-dated-01.11.2025-1.pdf), not opened; the AQI x population table above may have been revised.
- No AQI-specific AIIMS statement or IAP table found (only MoHFW advisory in which AIIMS experts participated).
- Pregnancy-specific outdoor limits and asthma action-plan advice (e.g. rescue-inhaler use) beyond "keep medicines handy" not found.
- AirNow PDF (document.airnow.gov/air-quality-guide-for-particle-pollution.pdf) not opened; the EPA 151-200/201+ wording is unverified.
- Mask advice for pregnant women with COPD (breathing resistance of N95) not found; recommend medical consultation (inference).

---

## 4. Masks (N95/FFP2, fit, cloth/surgical, children)

### Takeaway
Only a well-fitted N95/FFP2/N99 gives meaningful PM2.5 protection; cloth, paper, handkerchief, scarf and most surgical masks fail mainly through leakage and low filtration. MoHFW explicitly says so, frames masks as optional and short-exposure only, and children are poorly served by adult N95 sizes.

### Cited Findings
- MoHFW/NCDC advisory (p.16, Annexure I, III): "If you choose to use face mask, the disposable N95 or N99 is useful provided user instructions are followed. These masks may help provided the period of exposure is short. Masks should have proper fitting on users' mouth and nose... Paper masks, handkerchiefs, scarves and cloth are not effective." Also: on AQI > 200 days, consider close-fitted N95/N99; N95/N99 for fire-cracker smoke — [NCDC advisory](https://ncdc.mohfw.gov.in/uploads/pdf/Air%20Pollution%20advisory%20and%20letter%20by%20Sec%20Health-2024.pdf) [P]. (The school section of the same document mentions "covering nose with cloth or mask" in transit — in tension with the above; prefer the N95 statement.)
- NIOSH N95 must filter >= 95% of a near-worst-case 0.3 um aerosol; EU FFP2 >= 94%, Chinese KN95 >= 95%; NIOSH found many products marketed under international labels failed their claims; facial hair is a common reason for failed fit — [search summary of NIOSH/CDC sources](https://www.cdc.gov/niosh/ppe/php/community-respirators-masks/index.html) [S]. Fitted filtration efficiency of N95, KF94 and KN95 all declined as beard length increased — [PMC8130778](https://pmc.ncbi.nlm.nih.gov/articles/PMC8130778) [S].
- Measured filtration: N95/KN95 83-99%, surgical 42-88%, cloth 16-23%, bandana 9% — [NREL 2022 report](https://www.nrel.gov/docs/fy22osti/80567.pdf) [S via search summary].
- Mask performance is dominated by face-seal leakage; N95s were the only mask class with both high filtration and low total inward leakage — [PLOS ONE 2021, doi 10.1371/journal.pone.0258191](https://dx.doi.org/10.1371/journal.pone.0258191) [S via search summary].
- Children: a fit-testing study of respirators on children aged 6-13 found adult respirators generally too large and that an ear-loop clip improved fit — [Durham repository](https://durham-repository.worktribe.com/OutputFile/3743418) [S]; a Singapore trial found 106 children (7-14) achieved quantitative fit with a child-sized N95 — same search [S]. A surgical-mask study in a small child sample reported >= 66% exposure reduction (weak; same search [S, UNCERTAIN]).
- Union Health Ministry pre-Diwali alert reportedly advised N95/N99 outdoors and avoiding morning walks — [Deccan Herald](https://deccanherald.com/amp/story/india%2Fdelhi%2Fhealth-ministry-issues-alert-on-possible-spike-in-air-pollution-related-illnesses-ahead-of-diwali-2767268) [S].

### Inferences
- App rules: (1) recommend N95/FFP2 (BIS/NIOSH/EN-certified, avoid unbranded "KN95") only for unavoidable outdoor trips at AQI >= 200, especially commuting and outdoor workers; (2) say "cloth/surgical/dupatta/handkerchief not effective for PM2.5"; (3) check fit — seal check, no facial hair under the seal; (4) children: only child-sized respirators that fit, supervised, school-age; do not mask infants under 2 (Medanta, [S, UNCERTAIN] — standard paediatric suffocation caution); (5) people with COPD, heart disease or pregnancy should consult a doctor on N95 breathing resistance (not sourced).
- Masks reduce but do not cancel exposure; they are the weakest layer after avoidance and clean indoor air (framing, my inference).

### Gaps
- No peer-reviewed measured protection factor for child N95s under real Delhi conditions found; no India-specific BIS standard for respirators retrieved.
- Duration/reuse guidance (how many hours, when to discard) not sourced.
- Exhalation-valve respirators and pregnancy-specific evidence not found.

---

## 5. Indoor actions with quantified effects

### Takeaway
Best-evidenced: a correctly sized HEPA purifier running in the room where people spend time (typically 35-70% PM2.5 reduction in trials; ~70% in one north-India field case), a 4-filter MERV 13 Corsi-Rosenthal box (UC Davis: 306-443 CFM airflow, estimated CADR 165-239 CFM), and cutting indoor sources (biomass, incense, mosquito coils, sweeping). Ventilation timing: MoHFW says ventilate only 12-4 pm on poor-to-severe days; physical evidence supports midday mixing but December afternoons may still stay high. Plants do essentially nothing for air cleaning.

### Cited Findings

**HEPA / portable air cleaners**
- EPA sizing chart (CADR for particles, 8-ft ceiling): 100 sq ft -> 65 cfm; 200 -> 130; 300 -> 195; 400 -> 260; 500 -> 325; 600 -> 390 cfm; higher ceilings need a higher-CADR unit; higher fan speed and longer run time increase filtration; avoid ozone-generating "air cleaners" (ionizers, electrostatic precipitators, plasma, some UV); CADR rates particles only, no accepted gas rating; EPA does not endorse brands; HVAC filters MERV 13 recommended, replace every 60-90 days — [EPA Guide to Air Cleaners in the Home](https://www.epa.gov/indoor-air-quality-iaq/guide-air-cleaners-home) [P]. Window/ductless wall ACs offer limited filtration (same page).
- "2/3 rule": choose a CADR at least 2/3 of room floor area (sq ft) — [Montana DPHHS wildfire HEPA guide](https://dphhs.mt.gov/assets/publichealth/Asthma/wildfirehepafiltersguide.pdf) [S, not EPA wording; consistent with the EPA chart above: 65/100 = 0.65].
- ENERGY STAR/EPA suggests choosing models providing at least 4.8 air changes per hour for the stated room size — [ENERGY STAR](https://energystar.gov/products/ask-the-experts/how-choose-room-air-cleaner) [S via search summary].
- PM2.5 reductions in trials: ~50% reduction in PM2.5 in homes of children with asthma living with smokers (PREACH, Baltimore, 126 children) with more symptom-free days — [JAMA Pediatrics](https://jamanetwork.com/journals/jamapediatrics/fullarticle/2763826) [S via search summary]; 65.7% (95% CI 42.2-79.7) in wood-stove homes; 25-50% in urban studies counting particles rather than PM2.5; 35-55% in earlier studies at 6-12 months — [PMC7895332 / Yakima RCT summary](https://pmc.ncbi.nlm.nih.gov/articles/PMC7895332) [S, mapping of each figure to its paper not verified]; HEPA reduced poorly controlled asthma odds (IRR 0.45, 95% CI 0.21-0.97, n=75) — [HAPI trial](https://dx.doi.org/10.1186/s12940-021-00816-w) [S]; improved asthma control in 43 children exposed to traffic particles — [Cincinnati crossover](https://pubmed.ncbi.nlm.nih.gov/31743467/) [S].
- India/Delhi: HEPA purifiers in a South Delhi apartment produced substantial reductions in indoor particle counts (no clean percentage retrieved) — [Vyas, Srivastav, Spears, PLoS ONE 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC5158316) [S]; an old-age-home study in northern India (PM2.5 440 -> 131 ug/m3 with filtration, roughly -70% by my calculation, not stated by the authors; design/randomisation not confirmed) — [PMC12320120](https://pmc.ncbi.nlm.nih.gov/articles/PMC12320120) [S, UNCERTAIN]; CONTAM modelling estimated 8-37% lower PM2.5-attributable mortality for Delhi households using filters — [Liao et al. 2019](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6518106/) [S, model]; in a randomised Delhi trial (Greenstone et al.) giving indoor monitors/subsidised rentals did not increase defensive investments — [UChicago EPIC](https://epic.uchicago.edu/?p=2767) [S].
- Health effect size caveat from EPA: studies show small cardiovascular/respiratory improvements and mixed allergy/asthma benefit; filtration supplements, not replaces, source control and ventilation — EPA page above [P].

**Corsi-Rosenthal (CR) box** (box fan + 4 x MERV 13 20x20x2 in filters + cardboard shroud)
- UC Davis WCEC test: airflow 306-443 CFM depending on fan speed; estimated CADR 165-239 using the filters' 54% average efficiency at 0.3-1.0 um (tested at 492 fpm, real face velocity only 34-49 fpm so the estimate is conservative); 2.17-2.19 CADR/W; cost about $0.17-0.24 per CADR (commercial small units >= $0.71/CADR); noise 53-61 dB at 10 ft; a single-filter configuration gave CADR <= 83 and is not recommended; the cardboard shroud improved efficiency by 9-26%; filters costed $11.12 each, fans $30-58; not a substitute for ventilation/HVAC — [UC Davis WCEC case study (Aug 2021)](https://energy.ucdavis.edu/wp-content/uploads/Case-Study_DIY-Portable-Air-Cleaners-083121.pdf) [P, read].
- EPA chamber testing: single MERV 13 filter on box fan 111.2 +/- 1.3 CFM; four-filter CR design +261% (about 400 CFM for smoke); a vendor page reports 400.9 +/- 30.7 CFM — [Indoor Air/PMC9828579](https://pmc.ncbi.nlm.nih.gov/articles/PMC9828579) [S]; [filterbuy](https://filterbuy.com/resources/wildfire-smoke/box-fan-merv-13-filter-wildfire-smoke-tested) [S, vendor]. A medRxiv study found only ~50% gain for quad vs single filter versus 200-250% in UC Davis — [medRxiv](https://medrxiv.org/content/10.1101/2021.12.04.21267300v3.full-text) [S] (conflict; reported CADR varies with fan speed, filter and method).
- Rtings DIY build measured PM1.0 CADR 943 m3/h (555 CFM) at max fan speed — [Rtings](https://www.rtings.com/air-purifier/reviews/corsi-rosenthal/box) [S].

**Ventilation timing, closing windows, infiltration**
- MoHFW: on poor-to-severe days do not open external doors and windows in morning and late evening; "may ventilate if necessary between 12 p.m. to 4 p.m."; use cross-ventilation in cooking areas; close windows when air is poor ("restrict" ventilation) — [NCDC advisory pp.15-20](https://ncdc.mohfw.gov.in/uploads/pdf/Air%20Pollution%20advisory%20and%20letter%20by%20Sec%20Health-2024.pdf) [P].
- Physical basis: Delhi winter PM2.5 diurnal cycle is dominated by boundary-layer height and local emissions; shallow inversions (< 100 m) frequent at night and morning; ventilation coefficient peaks in daytime; BUT in December afternoons concentration "parity across neighborhoods" is not reached because the boundary layer stays low — [Aslam et al. 2017 / core.ac.uk](https://core.ac.uk/download/151499573.pdf), [Acharja et al., ACP 2019](https://acp.copernicus.org/articles/19/6843/2019/), [EGU22-9142](https://meetingorganizer.copernicus.org/EGU22/EGU22-9142.html) [S via search summaries]. Morning traffic rush shifts later (9-10 am) in winter (Chatterjee, via same search) [S]. Winter peaks reported in early morning and late evening (Faridabad study, [CWE](https://www.cwejournal.org/pdf/Vol20No2/CWE_Vol20_No2_p_635-656.pdf)) [S].
- Infiltration factor (F_inf): mean PM2.5 F_inf 0.55 across ~1,000 US + 150 European homes; Seattle wildfire homes 0.33-0.76 with air exchange 0.30-1.41/h; Massachusetts closed-window median air exchange 0.74/h winter, 0.36/h summer — [NASEM chapter 3](https://www.nap.edu/read/23531/chapter/3) [S]. Formula F_inf = P x a / (a + k) (a = air exchange rate, k = deposition/filter loss, P = penetration) — same [S].
- Delhi/India indoor-outdoor (I/O): University of Delhi residences I/O for PM peaked ~1.6 in January and lowest ~0.8 in June (a >1 winter ratio indicates indoor sources such as cooking, heating, smoking dominate) — [University of Delhi residences I/O study, one of the links returned by the search, e.g. doi 10.1088/2634-4505/acc88f](https://doi.org/10.1088/2634-4505/acc88f) [S, UNCERTAIN: the figure-to-link mapping and journal name were not verified]; Delhi household survey (2018-20): indoor winter PM2.5 well above WHO guidelines and above the nearest government monitor, spikes at cooking times — [Deccan Herald](https://www.deccanherald.com/india/study-reveals-hazardous-indoor-pm25-levels-in-both-rich-and-poor-households-in-delhi-1059013.html) [S, page blocked, via search summary]; Mumbai slum: outdoor air supplied ~81% of winter indoor PM2.5 — [Springer](https://link.springer.com/10.1007/s10668-021-01923-x) [S].

**Cooking, combustion sources**
- MoHFW: use clean fuels (LPG/electric); ventilate with window/door and exhaust fan; cross-ventilation; shift cooking time during poor air; cover pots, pre-soak foods to shorten cooking; keep elderly and children away from smoke; avoid burning wood/charcoal in closed rooms ("Anghiti" can be fatal due to CO and CO2 build-up); avoid mosquito coils and incense sticks in closed premises; avoid hawan/havan indoors when AQI is poor; reduce air fresheners/sprays; discourage tobacco/hookah indoors — [NCDC advisory pp.15, 17-20](https://ncdc.mohfw.gov.in/uploads/pdf/Air%20Pollution%20advisory%20and%20letter%20by%20Sec%20Health-2024.pdf) [P].
- Rural India trial: PM2.5 66% lower with exclusive improved chimney stove vs traditional; kitchens with a built-in chimney ~60% lower PM2.5 — [Marshall/UW](https://depts.washington.edu/airqual/Marshall_152.pdf) [S via search summary]. Biomass emitted 1.4-1.8x LPG PM in a 2026 chamber study and 10-12x PM2.5 in Brahmaputra Valley households — [E3S ICGEST 2026](https://www.e3s-conferences.org/articles/e3sconf/abs/2026/12/e3sconf_icgest2026_02002/e3sconf_icgest2026_02002.html), [PMC6013356](https://pmc.ncbi.nlm.nih.gov/articles/PMC6013356) [S]. LPG homes in Pune had mean PM2.5 141 ug/m3 in 57% of LPG-only homes (LPG is not automatically clean in practice) — [PMC6710971](https://pmc.ncbi.nlm.nih.gov/articles/PMC6710971) [S].
- Range hoods: a large-capture-volume hood at 108 L/s cut cooking pollutant concentrations 80-95% (LBNL); flow rate alone does not determine capture; recirculating (filter) hoods are less effective than vented ones — [LBNL/OSTI 1420274](https://www.osti.gov/servlets/purl/1420274) [S]; an India-focused study reports gas stoves ~2x PM2.5 of electric, and opening windows or running a hood more than doubled PM2.5 decay; cooking ~26% of daily indoor PM2.5 exposure — [gnest](https://journal.gnest.org/system/files/2025-12/gnest_07834_final.pdf) [S, UNCERTAIN, mapping approximate]. Optical monitors may under-report gas-cooking PM (about half the mass below 0.3 um) — same search [S]. No direct induction-vs-LPG Indian comparison found.
- Mosquito coil: one coil's PM2.5 equals roughly 75-137 cigarettes (formaldehyde up to 51 cigarettes) in the original chamber study; a charcoal-based coil emitted up to ~10x less; a 2025 Shanghai study ranked cigarettes > mosquito coils > candles in emission factors — [Liu et al., EHP 2003](https://pmc.ncbi.nlm.nih.gov/articles/PMC1241646), [Frontiers Public Health 2025](https://www.frontiersin.org/articles/10.3389/fpubh.2025.1540166/full) [S]. Treat the cigarette equivalence as order-of-magnitude. Incense/candle quantification beyond the ranking not found.
- Sweeping vs wet mopping: MoHFW says practise wet mopping instead of sweeping/vacuuming, use vacuums with HEPA filters, restrict dust-causing sweeping and shift it to afternoon — NCDC advisory pp.15, 17, 20 [P]. No quantitative study retrieved.
- Plants: median single-plant CADR 0.023 m3/h across 196 chamber results from 12 studies; matching ordinary 1 ACH ventilation would need roughly 10-1,000 plants per m2; a purifier is ~5,000x more effective — [Cummings & Waring 2019, summarised by Drexel](https://drexel.edu/news/archive/2019/november/potted-plants-do-not-improve-air-quality) [S]. (Study concerns VOCs; for PM nothing supports plants — inference.) MoHFW promotes "plant more trees" as outdoor/long-term, not indoor filtration — [NCDC advisory](https://ncdc.mohfw.gov.in/uploads/pdf/Air%20Pollution%20advisory%20and%20letter%20by%20Sec%20Health-2024.pdf) [P].
- AC recirculation / car cabin: MoHFW advises using "re-circulate" mode on ACs in buildings and vehicles on AQI > 200 and driving with windows closed — NCDC advisory pp.16-18 [P]. Simulation: 70% recirculation cut cabin PM2.5 by ~55% with a new cabin filter, ~39% with an aged filter; 90% recirculation -44% (one passenger); CO2 can reach 4,500 ppm in ~10 minutes with three passengers on full recirculation; 50-75% recirculation balanced CO2 and PM — [Wei et al. 2023 ESPR](https://link.springer.com/article/10.1007/s11356-023-25219-x), [Chalmers](https://research.chalmers.se/en/publication/534404) [S, model not measurement]. Window and ductless wall ACs offer limited filtration (EPA page above [P]).
- Humidifier/steam: tap water in ultrasonic humidifiers can raise indoor PM (particles ~13x more numerous than baseline, 95% < 1 um; PM > 50 ug/m3 after 35 min in a consumer test), distilled water produced little/none — [Univ. of Alberta](https://www.ualberta.ca/en/science/news/2020/november/ultrasonic-humidifiers.html), [Virginia Tech](https://cee.vt.edu/News-Menu/CEE_Article_Cache/IndoorAir.html), [Rtings](https://rtings.com/humidifier/learn/research/white-dust) [S]. Steam inhalation: Cochrane review of heated humidified air for the common cold found low-quality evidence and no sufficient basis to support it — [Cochrane CD001728](https://pubmed.ncbi.nlm.nih.gov/28849871/) [S]. No evidence found that steam or humidifiers remove or offset air-pollution effects.

### Inferences
- Room-sizing encode: required CADR (cfm) ~ 0.65 x floor area (sq ft) for 8-ft ceilings (EPA chart); in SI, CADR (m3/h) ~ 1.7 x CADR (cfm). Air changes per hour = CADR (m3/h) / room volume (m3) (standard definition); target >= 4.8 ACH (ENERGY STAR guidance) means CADR (m3/h) >= 4.8 x volume. E.g. 12 m2 bedroom x 2.7 m = 32 m3 -> >= 155 m3/h (~90 cfm); a 4-filter CR box at 165-239 cfm should cover about 2x that (my calculation from UC Davis numbers).
- Expected indoor PM2.5 with purifier (steady state, no indoor sources; standard mass-balance, consistent with the NASEM infiltration definition above): C_in/C_out = P x a / (a + k + CADR/V), adding S/V to the numerator for indoor sources. Example with P ~ 0.8, a ~ 0.74/h (closed-window winter median), k ~ 0.2/h, CADR/V = 4.8/h: ratio ~ 0.59/5.74 ~ 0.10 without a purifier vs 0.59/0.94 ~ 0.63; i.e. purifier cuts the indoor/outdoor ratio by ~85% in the ideal model (my calculation; P, k are assumed, not measured for Delhi). Real trials show smaller gains (35-70%) because of indoor sources, door opening and imperfect mixing, so quote the trial range in-app and keep the model for internal estimates only.
- Ventilation timing rule for the app: default "keep windows closed when outdoor AQI > 200 (CPCB)"; if the app has hourly outdoor data, open for 10-15 minutes only when outdoor PM2.5 is below the indoor reading (I/O logic); otherwise fall back to the MoHFW 12-4 pm window. Do not claim midday is always lowest in December.
- Indoor sources matter as much as infiltration in Delhi winters (I/O ratio >1 in January): prioritise "no coil/incense/anghiti/biomass indoors", cooking ventilation, wet mopping.
- AC rule: split ACs mostly recirculate indoor air already; the in-car recirculation advice should carry a CO2 caution (alternate: recirculate, then fresh air for a minute every ~10 min) — recommended by my inference from the CO2 data.

### Gaps
- No Delhi-specific measured infiltration factor found (only US/EU and Mumbai); no Indian MERV 13 / HEPA price or CADR labelling (e.g. BIS or AHAM-style) data retrieved.
- No quantitative study found for sweeping vs wet mopping, candles, incense in Indian homes, or kitchen exhaust fans in Indian kitchens; no India induction vs LPG PM2.5 data.
- CR box fire-safety/noise notes (use a modern fan with thermal protection, do not run unattended) are [BK] and not sourced.
- The PMC7895332 / HAPI / Cincinnati attributions are from a search summary; figure-to-paper mapping should be verified before citing in a UI.

---

## 6. Diet, hydration and folk remedies — evidence status

### Takeaway
The only official dietary statement is MoHFW's: a diet of fruit and vegetables rich in antioxidants and adequate water is a "no-regret" strategy, not proven protection. Jaggery, steam inhalation, and similar folk remedies lack human evidence for protecting lungs against pollution; the app should not present them as protective.

### Cited Findings
- MoHFW: "As a 'no-regret' strategy, healthy diet, with fruit and vegetables rich in antioxidants, and adequate amount of hydration by drinking water is advocated"; "eat seasonal fruits and vegetables rich in antioxidants and drink adequate water"; also "keep washing your eyes with running water regularly and do regular gargles with warm water" — [NCDC advisory p.15, 17](https://ncdc.mohfw.gov.in/uploads/pdf/Air%20Pollution%20advisory%20and%20letter%20by%20Sec%20Health-2024.pdf) [P]. No supporting trial cited in the advisory.
- Jaggery: no human trial shows it cleanses the lungs or protects against pollution; support is mainly older animal studies and traditional medicine; a Delhi pulmonologist ranks masks, purifiers and certain antioxidants/omega-3s higher on evidence — [Business Standard, 17 Nov 2025](https://www.business-standard.com/health/can-jaggery-really-protect-the-lungs-from-pollution-or-is-it-just-a-myth-125111700886_1.html) [S]; [Continental Hospitals](https://continentalhospitals.com/blog/can-jaggery-really-protect-you-from-air-pollution) [S] (says jaggery cannot act as a shield). Many wellness articles repeat the claim without citation.
- Steam inhalation: Cochrane (common cold) found low-quality, inconsistent evidence — [Cochrane via PubMed](https://pubmed.ncbi.nlm.nih.gov/28849871/) [S]; no evidence it counters air pollution; a systematic review of paediatric steam inhalation also found no grounds to encourage it — [Indian Pediatrics](https://indianpediatrics.net/dec2010/1047.pdf) [S, via search summary, not fully confirmed].
- MoHFW lists "avoid room fresheners" with the rationale that they "consume O2 in vicinity very fast" — [NCDC advisory p.15](https://ncdc.mohfw.gov.in/uploads/pdf/Air%20Pollution%20advisory%20and%20letter%20by%20Sec%20Health-2024.pdf) [P]. I found no evidence for that mechanism (see Gaps).

### Inferences
- Safe messaging: "Stay hydrated and eat a balanced diet with fruits/vegetables (MoHFW 'no-regret' advice) — this supports health but does not protect your lungs from smog." Mark jaggery, kadha, turmeric milk, steam, 'lung detox' drinks as "no evidence of protection; not a substitute for avoiding exposure or masks/purifiers".
- Steam/hot kettle near children carries burn risk (BK) — advise against steam as a pollution remedy.
- Warm-water gargling and eye rinsing are MoHFW suggestions of unknown efficacy; keep as comfort measures, not protection.

### Gaps
- I did not search specifically for turmeric, kadha, omega-3, vitamin C/E trials on air pollution (Business Standard says omega-3/antioxidants rank higher on evidence; the pulmonologist's claims were not independently checked).
- No Cochrane review specific to diet and air pollution located.
- MoHFW's room-freshener rationale ("consume O2") has no supporting evidence found; the plausible concern is VOC/particle/ozone-chemistry load from sprays (my background knowledge, unsourced) — do not repeat the oxygen claim in the app.
