# Competitive landscape and open gaps: Urban Air Quality Assistant (GenAI, winter smog, families, India + global)

Research date: 2026-11-28. Method: web search + page fetches. Items I could not verify are in the Gaps sections, not the findings. Where a source is vendor marketing or an app-store blurb, that is stated.

## 1. What do the popular air-quality apps do, and what do they NOT do?

### Takeaway
Incumbent apps (Sameer, IQAir AirVisual, AQI India, Apple/Google weather AQI, Plume, Air Matters) are overwhelmingly "measure and display" products: current AQI, map, forecast, generic health tips. Personalised, profile-aware advice exists only in a handful of very recent (Oct 2026) hackathon builds (Saans, VayuSaathi), and none I found quantify the benefit of individual household actions (cooking fuel, commute mode, purifier, mask) or show the reasoning behind a recommendation.

### Cited Findings

**Official / Indian apps**
- Sameer (CPCB) provides hourly National AQI; a Sept 2025 update added an interactive station map, AQI calendar, location-based services and "personalised alerts", plus a citizen complaint-upload feature — [Zee News / coverage of Sameer](https://zeenews.india.com/technology/how-to-track-air-pollution-with-pollution-control-boards-sameer-app-2684823.html), [Apple App Store listing](https://apps.apple.com/in/app/sameer-indias-aqi/id1186664744). (How alerts are configured/triggered was not documented in anything I found.)
- Sameer had a 2.3-star Google Play rating (~1,700 reviews, 100k+ downloads) as of May 2026; recent reviews repeatedly mention complaints closed without resolution — [Down To Earth, 5 Jun 2026](https://www.downtoearth.org.in/environment/world-environment-day-india-can-measure-its-air-now-it-must-learn-how-to-respond)
- Users report big discrepancies between apps: e.g. AQI.in showed 1,039 while Sameer showed 368 in Delhi (Free Press Journal advised comparing trends, not absolute values) — [Free Press Journal](https://www.freepressjournal.in/tech/how-to-check-aqi-near-your-home-office-or-childs-school-5-smart-ways) (as summarised by search tool; I did not open the page myself)
- Down To Earth/PAVANA commentary: "AQI information alone does not protect people unless it triggers action"; no national protocol links AQI thresholds to defined health responses; frontline workers (ASHAs/ANMs) counselling children with asthma etc. get little guidance ("In most cases, none") — [Down To Earth, 5 Jun 2026](https://www.downtoearth.org.in/environment/world-environment-day-india-can-measure-its-air-now-it-must-learn-how-to-respond)
- AQI India (aqi.in) markets "personalized health advice" tied to local readings and parent planning of kids' outdoor activity — vendor claim only — [Digit](https://www.digit.in/?p=79724), [aqi.in blog](https://www.aqi.in/blog/ca/air-quality-app-great-way-check-real-time-air-quality/). Skymet AQI, AirML and AllergyAQI are marketed similarly (app-store copy, no independent testing) — [AllergyAQI](https://apps.apple.com/sr/app/allergyaqi/id6443454497), [AirML](https://apps.apple.com/au/app/airml-forecast/id6470841573)
- Roundup listicles consistently recommend Sameer (official), IQAir AirVisual (forecast, global), SAFAR (IITM), Google Maps AQI, Air Matters/Haze (UI) — editorial opinion, not accuracy tests — [Smartprix](https://www.smartprix.com/bytes/best-apps-to-keep-a-track-of-air-quality-index-in-your-region/), [BreatheSafeAir](https://breathesafeair.com/best-aqi-apps/), [News24](https://news24online.com/india/grap-iv-imposed-in-delhi-ncr-heres-the-top-5-apps-to-check-aqi-level-in-your-area/686741/)

**Global apps**
- IQAir AirVisual: App Store listing says "follow our advice to lower your health risk"; syncs with IQAir monitors/purifiers (fan speed, filter alerts); the iOS listing includes Hindi among ~20 languages (varies by storefront). The "recommendations" are exposure advice tied to readings, not a choose-your-purifier or household plan — [App Store](https://apps.apple.com/app/iqair-airvisual-air-quality/id1048912974), [IQAir app page](https://www.iqair.com/au/air-quality-monitors/air-quality-app)
- Apple Weather: air quality in India is supplied by BreezoMeter (not CPCB stations) — [Apple Support](https://support.apple.com/HT211777); HowToGeek notes custom AQI methodologies mean Apple's figures may differ from official scales — [HowToGeek](https://www.howtogeek.com/687481/how-to-check-your-local-air-quality-index-on-iphone-or-ipad/) (undated)
- BreezoMeter was acquired by Google (Sept 2022); its tech underlies Google's Air Quality API (100+ countries, 500 m resolution, 70+ indexes) — [Google Cloud blog](https://cloud.google.com/blog/ja/products/maps-platform/introducing-air-quality-api-promoting-resilience-changing-climate), [Google AQ API overview](https://developers.google.com/maps/documentation/air-quality/overview)
- Plume Labs (Flow sensor + Plume Air Report app: street-level maps, 72h forecast) was acquired by AccuWeather (closed Dec 2021, integrated Jan 2022); Flow app listing last updated Jan 2025 per a third-party aggregator — [TechCrunch](https://techcrunch.com/2022/01/24/accuweather-acquires-air-pollution-startup-plume-labs), [Flow App Store](https://apps.apple.com/us/app/-/id1332618814), [aggregator](https://appshunter.io/ios/app/1332618814)
- Air Matters (Air Matters Network Pty Ltd, Australia): real-time AQ for 180+ countries, in-app purchases — [App Store](https://apps.apple.com/us/app/-/id477700080). No further feature detail verified.

**Newest AQ + AI entrants (important: direct competitors, all Oct 2026 AWS hackathon posts)**
- Saans: onboarding profile (age group, outdoor time, home environment, health conditions; stored in browser only); profile-matched steps; 48h forecast with spike explanations; health page with WHO comparisons and indoor tips; trip planner comparing up to 3 routes by est. PM2.5; email alerts; "Ask Saans" in English/Hindi. Advice comes from reviewed rules; LLM (Bedrock) only for wording. Stated limits: AQI is indicative not CPCB, heuristics for smoke, educational not medical, clinician review is future work. Data: Open-Meteo, NASA FIRMS, OpenAQ, OSM/OSRM — [AWS Builder Center, 11 Oct 2026](https://builder.aws.com/content/3KZ7FdzxOyceYORY66hxJ3IUgHM/a-day-with-saans-an-air-quality-app-for-indian-cities-that-tells-you-what-to-do-not-just-what-the-aqi-is)
- VayuSaathi: one plain-language action, Go/Modify/Avoid activity check, WhatsApp share-to-family, SOS (dials 112, nearby hospitals), saved places (Home/Work/parent), profiles (e.g. parent with asthma), Hindi+English with Amazon Polly voice. Primary data Google AQ API (India NAQI), IQAir fallback, cached <3h; LLM "Explain" shown only if guardrails verify numbers/no medical advice. Team tested CPCB, OpenWeather and an open CPCB archive and found outages/inaccuracy/stale data — [AWS Builder Center, 11 Oct 2026](https://builder.aws.com/content/3KY15yZ5Pyeg3CrCvCA8tHWC6hB/from-an-aqi-to-decisions-building-vayusaathi)
- India Air Advisor: chat advisor ("should I go out? best time to run?"), 412-city map, email threshold alerts, Strands Agents + gpt-oss-120b on Groq, Open-Meteo (CAMS model estimates, not station data). Personalisation limited (no profiles). Hindi/regional is listed as future work — [AWS Builder Center, 11 Oct 2026](https://builder.aws.com/content/3KYfHZanNtZcDay9XCZ4seyeVGl/india-air-advisor-an-ai-that-tells-you-whether-its-safe-to-go-out-built-serverless-on-aws)

### Inferences
- The "profile + Hindi + Go/Modify/Avoid + LLM only for wording" pattern is already taken by Saans and VayuSaathi (Oct 2026). A generic "AQI + health tips chatbot" will look like a clone to judges who have seen these.
- Across everything I found, none quantify the benefit of specific household behaviours (e.g. "running a purifier in the kids' room cuts their overnight dose by ~X%") or let a family compare action options by estimated impact. Saans comes closest only via route PM2.5 comparison. This is the clearest open lane and also matches the brief's "explaining direct impact of choices".
- Cooking fuel, heating, indoor vs outdoor exposure and commute mode are essentially absent from consumer apps found (Saans has "home environment" and generic indoor tips, depth unknown).
- Incumbent apps are measurement-first and do not explain *why* an action is advised; the new entrants explain spikes (Saans) or numbers (VayuSaathi) but not the action-ranking logic.
- Data trust is a real pain point (Sameer vs AQI.in discrepancy; VayuSaathi's team found CPCB archive unreliable), which argues for showing data source/uncertainty and a fallback chain.

### Gaps
- Google Weather's AQI behaviour in India, SAFAR's current app status/features, AQI India's and Air Matters' actual feature depth, and Plume Air Report's current status were not verified (search returned no primary sources or only listing blurbs).
- No independent UX critiques/user-review analysis of Hindi/regional-language support, offline mode, or low-bandwidth use in these apps; I found no evidence either way, not evidence of absence.
- Whether IQAir's recommendations appear in Hindi (vs UI only) is unverified.

---

## 2. Previous hackathon / open-source projects on air quality + LLMs, and their typical weaknesses

### Takeaway
Projects range from wrapper chatbots (scrape/fetch AQI, prompt LLM for advice) to RAG health-guideline bots and text-to-code analytics tools. Documented weaknesses cluster around data reliability/staleness, coarse (city-level, model-estimated) data, brittle intent routing, unvalidated health content, and no quantification.

### Cited Findings
- VAYORA (GitHub, Gemini 2.5 flash-lite): WAQI live AQI (15-min cache), deterministic risk categories in code, OpenWeather forecast, FAISS+MiniLM RAG over a health-guidelines file, English/Hindi/Hinglish/Marathi, response modes (Balanced/Deep/Emergency). README admits keyword/regex intent routing, non-durable memory, a deployment "relation 'users' does not exist" error, wildcard CORS, no test suite/CI, and AQI thresholds needing validation against the official standard; no licence stated — [GitHub](https://github.com/parlhad/VAYORA)
- awesome-llm-apps "AI AQI Analysis Agent": two agents (AQI analyzer + health recommender) using Firecrawl scraping + OpenAI + Agno + Gradio; inputs city, medical conditions, planned activity. README warns scraped data "might not always match real-time values", needs user-supplied API keys, and does not describe how health advice is validated — [README](https://raw.githubusercontent.com/Shubhamsaboo/awesome-llm-apps/main/advanced_ai_agents/multi_agent_apps/ai_aqi_analysis_agent/README.md)
- VayuBuddy (IIT Gandhinagar, arXiv 2411.12760): LLM-to-Python over CPCB daily PM2.5 (2017–2023). Llama3.1 70B scored 39/45, Gemma 7B 7/45; failures were mostly non-working/wrong code; no model could do multi-station aggregation; code models struggled with outside knowledge (festivals); only PM2.5, zero-shot, 45 binary-scored questions — [arXiv](https://arxiv.org/html/2411.12760v1). Follow-up VayuChat (CODS 2025) is also analytics-oriented — [arXiv 2511.01046](https://arxiv.org/html/2511.01046v1)
- Devpost entries surfaced by search (I could not open them; Devpost returned HTTP 403): BreatheSafe (WAQI/CPCB data, Gemini daily summaries, chatbot), AirSight, AQAI (Gemini + MongoDB vector search added post-event), AirWise AI (RAG over WHO/CPCB guidance + live AQI), "AQI Don't Wanna Die" (Dialogflow, Seattle), AQ Check (WhatsApp via Twilio, daily updates, planned Arduino sensors), "somg analyzer". Descriptions here come from search-tool summaries, not the pages — [BreatheSafe](https://devpost.com/software/breathesafe-gfzptw), [AirSight](https://devpost.com/software/airsight), [AQAI](https://devpost.com/software/aqai), [AirWise AI](https://devpost.com/software/airwise-ai), [somg analyzer](https://devpost.com/software/somg-analyzer)
- Oct 2026 AWS "Environmental Hacks" entries (Saans, VayuSaathi, India Air Advisor) show the current bar: guardrailed LLM, rules-based fallback, Hindi, multi-source data fallback, honest "indicative, not medical" disclaimers (links above).

### Inferences
- Typical weaknesses (synthesised from the above): (1) LLM given raw AQI and asked to invent health advice, so advice is unvalidated; (2) single data source with no fallback, stale or scraped; (3) city-level granularity, not household-level; (4) generic advice not tied to household context; (5) no quantified impact or uncertainty; (6) infra/auth/DB complexity eating the time budget (VAYORA's deploy error is an example); (7) English-only or Hindi only in UI text.
- The winning pattern now is "deterministic engine decides, LLM explains/phrases, with guardrails and fallbacks". Copying this pattern is table stakes; the differentiation must be in *what* the engine computes.

### Gaps
- No hackathon results/rankings or judge feedback found, so "what won" cannot be stated.
- Devpost pages unreadable; no reliable data on the other Devpost projects' weaknesses.
- Hugging Face Spaces search was not done separately; no HF-specific AQ assistant identified.

---

## 3. Which differentiators are feasible in ~1 day by one developer with free APIs?

### Takeaway
Feasible: a deterministic household-exposure calculator (single-zone indoor/outdoor model) + forecast-aware "when to ventilate / when to go out" windows + LLM explanation in English/Hindi, using Open-Meteo (no key) and/or WAQI/OpenAQ/Google AQ. Not feasible/risky in a day: clinical validation, real station-level CPCB ingestion reliability, WhatsApp Business onboarding, true offline ML.

### Cited Findings
**Data sources (free tier facts)**
- Open-Meteo Air Quality API: PM2.5/PM10/NO2/SO2/O3/CO/dust, US & European AQI, `forecast_days` up to 7, `past_days` up to 92, global CAMS model at 0.4° (~45 km) 3-hourly, current from 15-min model data; `apikey` only required for commercial use; docs do not mention India accuracy — [Open-Meteo docs](https://open-meteo.com/en/docs/air-quality-api). (The same-vendor weather API gives wind/boundary-layer inputs; not verified in this session.)
- Google Air Quality API: India covered, default LAQI `ind_cpcb` (also US EPA, EAQI etc.); health recommendations for general public, children, elderly, pregnant women, athletes, asthma/heart-condition groups; hourly forecast up to 96 h; 500 m resolution — [Coverage](https://developers.google.com/maps/documentation/air-quality/coverage), [Overview](https://developers.google.com/maps/documentation/air-quality/overview). Billed per request: free cap 10,000 requests/month globally, 70,000 for India-priced accounts (needs a billing-enabled Cloud project) — [Usage & billing](https://developers.google.com/maps/documentation/air-quality/usage-and-billing), [Maps pricing](https://developers.google.com/maps/billing-and-pricing/pricing)
- WAQI (aqicn.org): free token; attribution mandatory; for-profit public use needs agreement; conflicting quota statements (1,000 req/sec on token page vs 1,000 req/min on ToS page) — [token page](https://aqicn.org/data-platform/token/), [API ToS](https://aqicn.org/api/tos)
- OpenAQ v3: free key, 60 req/min and 2,000/hour per docs (another docs page says 300 per 5 min); India station coverage in v3 not confirmed for all CPCB stations — [rate limits](https://docs.openaq.org/using-the-api/rate-limits), [usage limits](https://docs.openaq.org/docs/usage-limits)
- NASA FIRMS fire hotspots and OSRM routing were used by Saans (link above); VayuSaathi's team reported CPCB direct/archives unreliable (link above).

**Evidence base for quantifying actions (Delhi-relevant)**
- Delhi winter 2015–16 purifier experiment (single apartment, particle counts not mass): mean indoor count with purifier 8,826 vs outdoor 39,378 (~78% lower); indoor/outdoor ratio ≈0.34 (one DIY filter), 0.21 (two), 0.15 (ready-made purifier); effectiveness degrades as outdoor air worsens; DIY ~$50 vs ready-made ~$266; door-closing effect mostly not statistically significant; best-case conditions (no cooking, AC off, empty room) — [PMC5158316](https://pmc.ncbi.nlm.nih.gov/articles/PMC5158316/)
- Modeling study: indoor filter use associated with 8–37% reduction in PM2.5-attributable mortality in Delhi (simulation, not trial) — [PMC6518106](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6518106/) (snippet via search; page fetch failed)
- Review: HEPA filtration can cut indoor PM2.5 by 50%+ in randomized studies (North America/Europe); well-fitting N95 reduces exposure — [PMC7749091](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7749091/)
- Corsi-Rosenthal box (DIY box-fan filter) lab/field CADRs ~313–396 m³/h for PM2.5 in one study; kept ≥60% of initial CADR over 40 weeks; no standards for DIY construction (CDC); no Delhi-specific test found — [RSC EM 2024/25](https://pubs.rsc.org/en/content/articlepdf/2025/em/d4em00406j), [ACS press](https://www.acs.org/pressroom/presspacs/2025/march/do-it-yourself-box-filter-clears-the-air-of-indoor-pollutants.html)
- CEEW study: residential sector (cooking, space/water heating, lighting) was up to 40% of Delhi PM2.5 in Dec 2020–Jan 2021; vehicles 14% on average Oct 2020–Jan 2021 (note 40% bundles cooking+heating+lighting) — [Deccan Herald](https://www.deccanherald.com/india/household-heating-cooking-behind-40-of-delhis-pm-25-pollution-last-dec-jan-study-998567.html)
- Greenstone et al. (2021): winter indoor PM2.5 in Delhi households exceeded WHO guidelines by >20x and was not necessarily reflected by nearest outdoor monitor — [Chicago BFI summary](https://bfi.uchicago.edu/working-paper/indoor-air-quality-information-and-socio-economic-status-evidence-from-delhi/); [ThePrint on indoor entry](https://theprint.in/theprint-essential/delhis-pollution-is-not-just-outdoors-how-does-dirty-air-enter-your-home/3094228/)
- CSE: Dec 2025 saw more intense, widespread smog than the previous 2 months; vehicles ~half of local emissions — [Down To Earth](https://www.downtoearth.org.in/air/delhi-experienced-more-intense-widespread-smog-in-december-2025-than-previous-2-months-cse-analysis)

### Inferences
- A simple single-zone model (indoor = f(outdoor, infiltration/air-change rate, purifier CADR ÷ room volume, indoor sources like cooking), outdoor-exposure dose = concentration × minutes × breathing-rate factor × mask penetration) is implementable in tens of lines and defensible as "estimate with ranges", with parameter ranges anchored to the studies above. This is my inference about feasibility, not something found in a source.
- Because Open-Meteo CAMS is ~45 km and model-based, it should be labelled coarse; combining with WAQI/Google (station/high-res) as primary and Open-Meteo as fallback/forecast mirrors what VayuSaathi/Saans did.
- Hindi/Hinglish output is cheap with an LLM given structured results; offline/low-bandwidth can be approximated by a PWA with cached last-known plan, and a compact text "share card" (my inference; not verified as implemented elsewhere).
- Free-tier rates are adequate for a demo if responses are cached (e.g. 15 min).

### Gaps
- Gemini/Groq/other free LLM tier limits not researched here.
- No Delhi-specific evidence for mask-in-commute, cooking-fuel switch (LPG/induction vs chulha/biomass), or two-wheeler vs metro exposure; quantifying those would rely on rough assumptions and must be flagged as such. I found no source quantifying commute-mode exposure in Delhi.
- India accuracy of CAMS (Open-Meteo) not verified.

---

## 4. Three candidate ideas, pros/cons, and recommendation

### Takeaway
Recommend Idea A ("Breath Budget": a quantified, explainable household action planner). It occupies the least crowded lane (impact quantification + household specifics), is buildable in a day with a deterministic engine, and can borrow the proven guardrail pattern to stay credible.

### Cited Findings
(Candidates are my synthesis; the supporting facts are cited in Sections 1-3.)

**Idea A: "Breath Budget" household exposure planner (recommended)**
- What: Onboard a household (members' ages/conditions, home type, cooking fuel, heating, purifier/windows, commute mode and minutes). Pull AQ (Google/WAQI primary, Open-Meteo fallback/forecast). A deterministic model estimates each member's daily PM2.5 dose under "do nothing" vs. each action (purifier on in kids' room, N95 for commute, shift cooking time/use hood/switch fuel, ventilate in cleanest window, shift school-run/walk). Rank actions by estimated dose avoided with ranges. LLM turns the ranked plan into a plain Hindi/English explanation ("why this, how much, how sure") using only the numbers supplied.
- Pros: Unfilled lane (no competitor found quantifies action impact); directly satisfies "explaining direct impact of choices" and "tailored to lifestyle"; demoable in one screen (before/after bar); deterministic engine makes guardrails easy; works globally via geolocation (swap AQI standard).
- Cons: Model parameters uncertain (must show ranges and "estimate, not medical advice"); some actions (cooking fuel, commute) lack Delhi-specific evidence; risk of false precision; needs a short assumptions table that judges can interrogate.

**Idea B: Hindi/Hinglish voice-and-chat morning briefing bot (Telegram/WhatsApp), family profiles, low-bandwidth**
- What: Daily/threshold-triggered message and voice note per family ("today: keep kids indoors till 11, open windows 1-3 pm"), reply-to-ask in Hindi; compact text, no heavy UI.
- Pros: Reaches low-bandwidth users; strong "accessibility" story; VayuSaathi shares via WhatsApp and Saans/AQ Check have alerts, but none found combine Hindi chat + family profile + proactive push at scale.
- Cons: Closest to existing entrants (VayuSaathi, Saans, AQ Check); WhatsApp Business/Twilio onboarding friction (Telegram is easier for a demo); advice is still generic unless paired with quantification (i.e. Idea A).

**Idea C: Forecast-aware "clean-air windows" family week planner**
- What: Use 5–7 day hourly forecast + wind/mixing data to schedule when to ventilate, exercise, do school runs, run the purifier on high; calendar-style output and shareable plan.
- Pros: Proactive and visually clear; uses Open-Meteo forecast with no key; Saans has forecast/spike explanations but no household schedule found.
- Cons: Open-Meteo CAMS is ~45 km, 3-hourly, so hour-level windows are over-confident; forecast quality in the Indo-Gangetic plain unverified; weaker on household-specific/quantified impact; Saans overlaps (forecast + trip planner).

**Recommendation:** Build Idea A as the core, and borrow from C (a single "best ventilation window today" derived from hourly data) and from B (Hindi output + a copy-paste/WhatsApp share text) as small add-ons. Guardrail pattern: engine computes, LLM only narrates provided numbers, rules-based fallback if LLM/API fails, show data source/timestamp, disclaimer "educational, not medical". Suggested 1-day scope: (1) geolocation + data fetch with cache and fallback; (2) ~40-line indoor/outdoor dose model with a visible assumptions table; (3) 6-8 action modules; (4) LLM explanation with schema-constrained input in en/hi; (5) one comparison chart and a shareable summary.

### Inferences
- Judges who have seen Saans/VayuSaathi-style submissions will reward novelty in the engine and honesty about uncertainty more than another chat UI.
- Keep health claims conservative and cite the source behind each parameter in the UI; this answers the "explanation of reasoning" gap directly.

### Gaps
- No info on the target hackathon's judging criteria or whether Oct 2026 AWS hackathon entrants overlap with its participants.
- The "no competitor quantifies action impact" claim is based on the apps and projects I could check; I could not inspect every closed-source app (e.g. AQI India, Skymet, SAFAR), so treat it as "not found" rather than "does not exist".
