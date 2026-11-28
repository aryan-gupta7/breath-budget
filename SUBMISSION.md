# Submission pack

Ready-to-paste text for the Hack2skill form. Nothing here has been submitted. Edit the placeholders (`<...>`) and re-check the two character counts if you change a sentence.

## Form fields

1. **Public GitHub repository link:** `<https://github.com/YOUR-USER/breath-budget>` (must be public, under 10 MB; this repository is well under that).
2. **Project deployed link:** `<https://YOUR-APP.vercel.app>`
3. **Project demo video link:** `<unlisted YouTube or Drive link, access enabled; test it in a private window>`
4. **Description of changes/updates made in the deployed version** (1005 characters, limit 1024):

```
Breath Budget is a no-login, mobile-first web app (light and dark themes) that turns Delhi-NCR winter smog data into a ranked daily plan for one household. Users share location or search a city, then enter household details. A deterministic TypeScript engine, built on published methods (Nazaroff 2004 indoor mass balance, Goel 2015 Delhi commute exposure, EPA breathing rates, Cherrie 2018 mask leakage), estimates each action's share of the day's inhaled PM2.5 avoided, with low/central/high ranges (words where a rate would be invented). A commute card shows kg CO2/week for metro, bus or carpool as ranges, with no exposure claim. Show-the-math lists formulas, constants and sources. CPCB AQI is computed locally with a text label. Gemini only words the explanation, never numbers; with no key a rule-based explainer keeps the app working. Data: Open-Meteo (modelled, ~45 km) with cache and sample fallback. Quality: strict TypeScript, zod, Vitest, Playwright + axe, CI. Estimates, not medical advice.
```

5. **Gen AI services utilized and where** (988 characters, limit 1024):

```
Google Gemini (free tier, model via GEMINI_MODEL) via the @google/genai SDK, called only from the Vercel function api/explain.ts. Role: phrase and personalise the explanation of a plan the engine has already computed: a headline, a household note and one sentence per action, as structured JSON. The model gets no engine figures, only enums: region, AQI band, member age group and conditions, household categories (window habit, cooking fuel, purifier, commute mode), ordered action ids with verdict, confidence and carbon/size/safety flags. It never outputs numbers: it returns text with placeholder tokens and the UI fills every figure from the engine. Safeguards: server-side key, strict zod validation, per-field output checks (bad fields fall back to templates; unknown ids, digits and HTML are rejected), no personal data sent, size and token caps, best-effort rate limit, and a rule-based fallback when there is no key. AI-assisted development: Claude Code (planning, code, tests).
```

Before submitting: if you deploy **without** a `GEMINI_API_KEY`, the app runs on its rule-based explainer and says so on screen. Then keep this paragraph accurate by changing the first sentence to "Google Gemini is integrated (server-side proxy) but disabled in this deployment because no key is set; a rule-based explainer is active." Check `scripts/smoke.sh <url>`: `llm` or `mixed` means Gemini is live.

6. **LinkedIn post URL:** `<paste the post URL after publishing the draft below>`

## LinkedIn post draft

> Delhi's smog numbers tell you how bad the air is. They don't tell a parent what to do about it.
>
> For the Hack2skill PromptWars challenge on urban air quality I built **Breath Budget**: you describe your household (a toddler at home, a parent on a scooter, LPG cooking, windows closed) and it estimates how much PM2.5 each person inhales in a day, then ranks the actions that could avoid the most of it, with ranges and the math one tap away.
>
> What I liked building:
>
> - The LLM never produces a number, and never even sees one. A deterministic TypeScript engine (indoor mass balance after Nazaroff, Delhi commute exposure after Goel et al., EPA breathing rates, mask leakage after Cherrie et al.) does the arithmetic; Gemini only phrases the explanation with placeholder tokens that the app fills in. No hallucinated figures, and prompt injection can't change a result.
> - Honest results: where a rate would have to be invented (indoor smoke, a chulha kitchen) the app says "a moderate effect that we cannot put a number on" instead of printing a percentage.
> - A lesson from the numbers: a bedroom purifier for a child is the biggest lever on a severe day, a commute N95 is only a few percent of the day, and swapping a scooter for the metro can save carbon or not (the range includes zero) while a solo car to metro saves a lot. The ranking layer is my own composition of published models, and the app says that.
>
> It works with no API key too (rule-based explainer), has light and dark themes, WCAG 2.2 AA checks with axe, strict TypeScript, 270+ tests, and a strict CSP.
>
> Live: <URL> | Code: <repo URL> | 2:30 demo: <video URL>
>
> Built with Vite, React, TypeScript, zod, Vitest, Playwright, Vercel and Gemini, with Claude Code as my coding assistant. Not medical advice.
>
> <tag the Hack2skill organisers as the portal instructs> #Hack2skill #PromptWars #AirQuality #Delhi #GenAI #WebDev

## Demo video (2:30): script and shot list

Record at 1080p with a clear voice or captions. Hide bookmarks and any env or key screen. Use the **Demo preset** so every number on screen equals the fixtures in the repository. Say once that live values change daily.

| Time      | On screen                                                                                                                                                                                                                                                                                                    | Say                                                                                                                                                                                                               |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0:00-0:15 | Title, then the app's first screen                                                                                                                                                                                                                                                                           | "In Delhi winters an AQI number tells you how bad the air is, not what your family should do. Breath Budget turns it into a ranked plan."                                                                         |
| 0:15-0:30 | Deployed URL, first screen. Point at **Use my location** and the city search (do not press them if you want the exact demo numbers), then press **Demo preset**. The plan opens for the example household; the DEMO PRESET banner stays visible; the AQI chip reads 400, Very Poor, with the "modelled" note | "The air data are modelled, about 45 km. I'm using the labelled demo preset, a flat 250 micrograms, so these figures match the repo. Live values change daily."                                                   |
| 0:30-0:55 | Click **Edit household**: the form shows the example household, a toddler at home and a parent on a two-wheeler, 10 km, LPG, windows closed, no purifier. Click **Show my plan**                                                                                                                             | "One minute of answers: two people, LPG cooking, windows closed, no purifier. Nothing leaves the browser."                                                                                                        |
| 0:55-1:15 | Plan for the toddler: about 1,600 micrograms a day; rank 1 purifier, "about 12% (range 7.0-18%)"; the outdoor-time card in words ("a small effect"); the before/after table (about 1,600 to about 1,410); scroll to the static 12:00-16:00 window line and the CAQM link                                     | "Ranked by the share of the day's inhaled PM2.5 each action could avoid, with a range. Outdoor time is shown in words, because it rests on an assumption we won't turn into a percentage."                        |
| 1:15-1:30 | Tap **Member 2 (adult)**: commute N95 "about 2.8% (range 1.1-4.1%)"; then **Your commute's emissions**: two-wheeler about 4.5 kg CO2 a week, bus about 3.0 kg lower, metro about 1.5 kg lower, with "Range includes zero: metro is not automatically lower than a two-wheeler"                               | "For the parent, a mask is a modest lever. The commute card is a climate effect only: for a scooter the metro may not save carbon; for a solo car it saves a lot. It never claims you breathe less."              |
| 1:30-1:50 | Open **Show the math** on the purifier: formula, constants tagged SRC or ASSUMPTION, the separate 85 % ideal figure, the "plausibility envelope" sentence, the provenance line. Then on the N95: the commute legs and the "open-mode ratio 1.1" line                                                         | "Every number opens to its formula, constants and sources: Nazaroff's mass balance, Ebrahimifakhar's field study, Goel's Delhi commute data. The ranking is my composition of these papers, and the app says so." |
| 1:50-2:05 | The explanation card badge ("Rule-based explanation (no AI key configured)" or "AI-written wording (Gemini)"). Then in the repo: the handler test that asserts the Gemini payload has no numbers, and the injection tests                                                                                    | "Gemini only phrases the text. It never produces a number and never receives one; figures come from the engine through tokens. With no key a rule-based explainer takes over."                                    |
| 2:05-2:15 | Keyboard only: Tab to the skip link, Tab through the form, open and close a dialog with Esc; toggle the dark theme                                                                                                                                                                                           | "Keyboard-only, visible focus, light and dark themes, axe-checked for WCAG 2.2 AA."                                                                                                                               |
| 2:15-2:30 | Repo: green CI, README challenge-to-feature table; end on the live URL                                                                                                                                                                                                                                       | "Strict TypeScript, 270-plus tests, strict CSP, a README that maps every line of the challenge to a feature. Link below."                                                                                         |

Optional 10 seconds instead of the keyboard segment: choose "Wood, dung or charcoal" as the fuel to show the safety card and the plan with no percentages at all.

## Pre-submission checklist

- [ ] Repository is public, under 10 MB, no `.env`, no `node_modules`, no `dist`; `git count-objects -vH` is small.
- [ ] Deployed URL works in a private window; `scripts/smoke.sh <url>` output looks right; the form text above matches what is deployed (Gemini on or off).
- [ ] README top lines contain the live URL and the video link.
- [ ] Video link opens in a private window.
- [ ] LinkedIn post is public and tags the organisers.
- [ ] You have 3 attempts: submit a complete version early, use later attempts only for real improvements.
