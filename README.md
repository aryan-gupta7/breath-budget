# Breath Budget

**A household plan for winter smog: which action avoids the most of the day's inhaled PM2.5, with ranges and the math shown.**
Built for Hack2skill Virtual PromptWars, Challenge 6: Urban Air Quality Assistant.

- Live demo: `<add the deployed URL>`
- Demo video (2:30): `<add the video link>`
- Repository: this one. MIT licence. No login, no tracking, no analytics.

![Plan, desktop dark theme](docs/screenshots/plan-desktop-dark.webp)

| Phone, light theme                                | Show the math                                | Commute emissions                                   |
| ------------------------------------------------- | -------------------------------------------- | --------------------------------------------------- |
| ![Phone](docs/screenshots/plan-mobile-light.webp) | ![Math](docs/screenshots/show-the-math.webp) | ![Commute](docs/screenshots/commute-emissions.webp) |

## What it does

1. Pick a place: device location (only when you press the button), city search, a sample city, or the labelled **Demo preset** (flat 250 ug/m3 Delhi severe day, so every figure in the video equals the fixtures in this repo).
2. Describe the household in about a minute: up to two members (age group, conditions, commute), home and bedroom size, window habit, cooking fuel, purifier, smoke sources.
3. Get **today's Breath Budget** for one focus member: modelled PM2.5 and PM10, a computed **CPCB AQI with band** (text label, shape glyph and colour), the estimated micrograms of PM2.5 inhaled over a day, and a ranked list of actions with the **share of that dose each could avoid, as a low/central/high range**:
   - HEPA purifier in the bedroom (sized by 4.8 air changes per hour, never sealed: a purifier does not remove CO2)
   - keep windows closed on smog days (withheld while a smoke source runs)
   - fitted N95 on the commute (never for under-12s)
   - move errands and play indoors (shown in words, never as a percentage)
   - **Your commute's emissions**: kg CO2 per week for a car, two-wheeler or auto commuter versus metro, bus, carpool or walking, as ranges that say when they include zero. It is a climate effect only and makes no exposure claim.
   - a **safety card** ("stop the smoke source first") for incense, coils, smoking, charcoal or chulha without an exhaust
4. **Show the math** on every action: the formula, the member's low/central/high figures, every constant used (tagged SRC, DERIVED or ASSUMPTION, with links to the sources), and where the method comes from.
5. A language model (Gemini) only **phrases** the explanation. It never produces a number and never receives one. With no API key a rule-based explainer writes the same text from templates, so the app is complete without any AI service.

## Challenge to feature to file

| Challenge text                                          | Feature                                                                                                                                                 | Files                                                                                                                      |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| "GenAI-powered assistant"                               | Gemini phrases the plain-language explanation as structured JSON; per-field validation; deterministic fallback                                          | `api/explain.ts`, `shared/server/{explainCore,gemini,prompt}.ts`, `shared/explain/*`                                       |
| "helps families and communities"                        | household profile with two members, a focus-member switch, per-member health advice                                                                     | `shared/schemas/profile.ts`, `src/components/HouseholdForm.tsx`, `shared/health/rules.ts`                                  |
| "navigate severe winter smog and urban air pollution"   | modelled PM2.5 and PM10, CPCB AQI with band, MoHFW guidance, CAQM link for Delhi-NCR                                                                    | `shared/aqi/cpcb.ts`, `src/data/*`, `shared/health/rules.ts`                                                               |
| "suggest low-emission daily routines"                   | commute emissions card, N95 on the commute, limit outdoor time                                                                                          | `shared/engine/commuteCo2.ts`, `src/components/CommuteCo2Card.tsx`, `shared/engine/actions/*`                              |
| "indoor air quality hacks"                              | purifier sizing and bedroom CO2 rule, window strategy with the source-safety rule, tips and myth flags                                                  | `shared/engine/actions/*`, `shared/health/rules.ts`                                                                        |
| "sustainable alternatives"                              | metro, bus, carpool, walk or cycle CO2 ranges; purifier electricity shown as a cost                                                                     | `shared/engine/commuteCo2.ts`, `shared/engine/actions/purifierBedroom.ts`                                                  |
| "tailored to their location and lifestyle"              | geolocation or search; household profile drives the engine                                                                                              | `src/data/geolocate.ts`, `src/data/geocode.ts`, `shared/engine/day.ts`                                                     |
| "clearly explaining the direct impact of their choices" | share of daily inhaled PM2.5 with ranges (words where a figure would be invented), before/after table, Show the math generated from the constants table | `shared/engine/plan.ts`, `src/components/BudgetSummary.tsx`, `src/components/MathPanel.tsx`, `shared/engine/provenance.ts` |

## How it works

```
 BROWSER (Vite + React 19 + strict TypeScript, static files)
   React UI --> shared/engine (pure TS) --> Plan {actions, baseline, tips}
      |             ^           ^
      | profile     | shared/aqi (CPCB)   shared/schemas (zod)
      v (localStorage, validated)
   src/data: fetch + cache + sample ---> Open-Meteo Air Quality / Geocoding
        fallback chain: live -> cached (stale banner) -> bundled SAMPLE (labelled)
                                      \-> BigDataCloud (the device's own coordinates only)
   src/explain/client --POST /api/explain (same origin)--+
                                                           v
 VERCEL FUNCTION api/explain.ts (thin adapter) -> shared/server/explainCore.ts
   method / origin -> rate limit (best effort, per instance) -> content type, 8 KB cap -> zod .strict()
   -> buildPlan() again on the server (same engine: the action list sent to Gemini cannot be tampered with)
   -> Gemini generateContent, JSON schema output, 9 s timeout, one retry on 429/503
   -> per-field checks (ids, tokens, digits, length, verdict wording): all fields pass -> source "llm";
      some fail -> those fields come from templates ("mixed"); unusable or no key -> "rules"
```

**The LLM never produces or receives a figure.** It gets enums only (age group, window habit, band, action ids with a verdict, confidence and carbon-direction words) and returns prose with placeholder tokens such as `{pct:purifier_bedroom}`. The browser replaces every token from the engine. Any digit in model output is rejected, so a model cannot invent, round or contradict a number, and prompt injection cannot change a figure. This is both an anti-hallucination and a security choice.

## Methods and sources

The impact engine implements published component models; the ranking layer on top is our own composition (no published model that ranks household actions by the share of daily inhaled PM2.5 they avoid was found, and the app says so).

| Part                     | Method                                                                                         | Source                                                                                |
| ------------------------ | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Indoor concentration     | single-zone mass balance `C_in = (a P_eff C_out + S/V) / (a + k + Q/V)`                        | Nazaroff 2004 (our transcription; equation number not quoted)                         |
| Air exchange, deposition | 0.3-4.5/h (mean 1.5), k = 0.19/h                                                               | Liao et al. 2019 (Delhi)                                                              |
| Purifier effect          | `min(mass-balance reduction, field cap)`, cap 0.30 / 0.50 / 0.75                               | Ebrahimifakhar et al. 2024, Cheek et al. 2021; CADR after Shaughnessy and Sextro 2006 |
| Commute exposure         | `C_leg = Y x C_out`, dose `D = sum C x VR x t`, open-mode ratio by ambient bin 1.6/1.3/1.1/1.0 | Goel et al. 2015 (Delhi)                                                              |
| Breathing rates          | by age group and activity                                                                      | US EPA Exposure Factors Handbook 2011                                                 |
| Mask effect              | `1 - total inward leakage`                                                                     | Cherrie et al. 2018 (consumer masks; the seal-checked preset is an assumption)        |
| AQI                      | CPCB breakpoints, 16 h rule, round then band                                                   | IES Arthapedia / CPCB                                                                 |
| Health advice            | band by group table and rules                                                                  | NCDC/MoHFW advisory 2024                                                              |
| CO2                      | tailpipe factors; metro range is an assumption                                                 | India GHG Program                                                                     |

Every constant has a tag (SRC, DERIVED, ASSUMPTION) and a range in `shared/engine/constants.ts`; the ranges are an **envelope** of unfavourable and favourable inputs, not a confidence interval. The full method, worked examples and references are in [`development.md`](development.md) (sections 4 to 6 and 16); the pitch and design decisions are in [`idea.md`](idea.md).

**Display rule.** A result that depends on an invented rate (indoor smoke sources, the assumed outdoor-time adherence, a biomass kitchen re-scaled to your air exchange) is shown in words with a size word, never as a percentage, and is always listed after the quantified actions so an invented rate cannot decide a position. Percentages are per action and overlap; they do not add up.

## Run it

Needs Node 22 or newer.

```bash
npm ci
npm run dev            # http://localhost:5173, the API runs locally through a Vite plugin
```

`npm run dev` mounts `api/explain.ts` at `/api/explain` and reads `.env` on the server side only. Copy `.env.example` to `.env`. Leave `GEMINI_API_KEY` empty to run on rules only.

| Script                                                      | Purpose                                                                                                           |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `npm run dev` / `npm run preview`                           | dev server / serve the build (with the `vercel.json` security headers)                                            |
| `npm run build`                                             | type-check then bundle                                                                                            |
| `npm run lint`, `npm run format:check`, `npm run typecheck` | zero-warning lint, Prettier, `tsc -b` over app, API and tooling projects                                          |
| `npm test`, `npm run test:cov`                              | Vitest: unit, component, API handler, contrast tokens                                                             |
| `npm run e2e`                                               | Playwright (first `npx playwright install --with-deps chromium`; set `PW_CHANNEL=chrome` to use installed Chrome) |
| `npm run size`                                              | gzip budget gate after a build                                                                                    |
| `npm run verify`                                            | lint, typecheck, coverage and build                                                                               |

### Environment variables (server only, never `VITE_`)

| Variable                                   | Meaning                                                                                                     |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `GEMINI_API_KEY`                           | Gemini key from https://aistudio.google.com/. Empty means rules only                                        |
| `GEMINI_MODEL`                             | default `gemini-3.5-flash-lite`; verify the current free-tier id at https://aistudio.google.com/docs/models |
| `GEMINI_THINKING_LEVEL`                    | `minimal`, `low`, `medium` or `high` (use `low` for models without `minimal`)                               |
| `RATE_LIMIT_PER_MIN`, `RATE_LIMIT_PER_DAY` | per-client limits (default 6 and 40), best effort per instance                                              |
| `IP_HASH_SALT`                             | random 32+ character string used to hash client IPs for the limiter key                                     |
| `ALLOWED_ORIGIN`                           | exact production origin for the Origin check, for example `https://breath-budget.vercel.app`                |

## Deploy (Vercel Hobby, free)

1. Push the repository to a **personal** GitHub account (public) and import it in Vercel: framework preset **Vite**, build `npm run build`, output `dist`, Node 22.
2. Add the environment variables above (Production and Preview), then redeploy.
3. Check: `curl -sI https://<your-url>/ | grep -i content-security-policy`, then `scripts/smoke.sh https://<your-url>` (posts the E0 fixture to `/api/explain`; expect `llm`, `mixed` or `rules`).
4. Netlify or Cloudflare Pages can host the static `dist/` too, but `api/explain.ts` is a Vercel-style function; on another host the app still works fully on its built-in rules (the client falls back silently when `/api/explain` is missing).

## Testing

- **Unit (Vitest, node and jsdom projects).** AQI: every vector of the spec including the 250/251 band edge. Engine: worked examples E0, E0b, E1, E1b, E2, E2c, E3 and E4 to two decimals, indoor-source relational tests, unit conversions, the Liao 2019 and Allen 2012 benchmarks, invariants over a grid (linearity, ceiling, monotonicity, ordering of ranges, 200 fuzzed profiles with no NaN). The two parameters fitted to the EPA daily-volume means are tested under the name `calibration regression` because that check is a calibration, not a validation.
- **API handler.** The payload sent to Gemini contains no number and no engine figure (asserted leaf by leaf); injection strings in enum fields, client-supplied AQI or band, oversized bodies, wrong methods and origins, rate limiting, hostile model output (digits in Latin and Devanagari, fractions, HTML, token spoofing, verdict wording), upstream failures, and that the key never appears in a response or log line.
- **Component.** Search debounce and abort, geolocation denial and focus, form validation and error summary, XSS as literal text, table semantics of the commute card.
- **Contrast.** `shared/aqi/tokens.contrast.node.test.ts` reads the CSS tokens and asserts WCAG ratios for both themes.
- **End to end (Playwright, Pixel 7 profile, frozen clock, all network mocked).** Happy path with the CSP violation listener, no-key and API-down fallbacks, a keyboard check (skip link, focus ring), and axe (WCAG 2.2 AA tags) on form, plan and dialog in light and dark.

Measured on 28 Nov 2026: 272 unit and component tests and 5 end-to-end runs, all passing; coverage 88 % statements, 79 % branches, 84 % functions, 90 % lines (the `aqi` and `engine` folders are gated at 90/85/90/90).

## Accessibility

Targets WCAG 2.2 AA: skip link, landmarks, one `h1`, labelled fields with an error summary and per-field messages, native `<dialog>` for Show the math, About and Settings (focus trap, Esc, focus return), live regions for loading and results, AQI never colour-only (label, glyph, border), 44 px targets, visible keyboard focus, no sticky UI, `prefers-reduced-motion` stops the haze layer and animation, light and dark themes with measured contrast. Automated: axe on three states in both themes. Not done: a screen-reader pass (NVDA, VoiceOver) and a Windows high-contrast check.

## Security and privacy

- Strict `Content-Security-Policy` (no inline script or style, no `eval`: zod runs in `jitless` mode), HSTS, `nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` in `vercel.json`; the e2e test fails on any CSP violation.
- Gemini key only on the server; the bundle is grepped for `AIza` and `GEMINI_API_KEY` in CI.
- `/api/explain`: POST only, same-origin check, 8 KB body cap counted while reading, strict zod validation with no input echoed in errors, the server recomputes AQI, band and plan, one Gemini call per request with a 900-token cap and 9 s timeout, no body or IP in logs, IPs hashed with a salt for the limiter.
- **The rate limiter is best effort per serverless instance**, not a security boundary. What actually bounds abuse and cost: the request caps above, the provider's free-tier quota (a free key cannot bill; when it is exhausted every request falls back to rules) and the rules fallback.
- Personal data stays in the browser (`localStorage`, zod-validated on read; Settings has "Clear my data"). The server forwards only categories to Gemini. Free-tier Gemini prompts may be reviewed by Google, and for the EEA, UK and Switzerland Google requires paid-tier terms for API clients: the public demo targets India, and elsewhere you can run rules only.
- BigDataCloud is called only from the browser with the device's own just-returned coordinates; never for searched places, stored coordinates or sample data.

## Performance

Initial JS 129.6 KB gzip (budget 150), CSS 7.3 KB (budget 15), no web fonts, no images; the math, About and Settings dialogs and the haze canvas are lazy chunks; the engine is pure arithmetic; air data cached 30 minutes; search debounced 300 ms with abort. The Arc component JS (Motion library, about 60 KB gzip) was deliberately not shipped: only the Arc tokens and CSS modules are used.

## Verification log (what was and was not verified)

| Item                                                                                  | Status                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit, component, handler and e2e tests, lint, type-check, build, axe in both themes   | run locally, passing                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Phone (375 px) and desktop widths, both themes, no horizontal scroll                  | checked in a real Chrome                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **Real Gemini call** (model id, `responseJsonSchema` acceptance, N of 10 calls valid) | **not run: no API key was available while building.** The SDK field names (`responseJsonSchema`, `thinkingConfig.thinkingLevel`, `abortSignal`, safety settings) type-check against `@google/genai` 3.6.1 and the handler is tested with a fake model. After deploying with a key, run `scripts/smoke.sh` ten times and record the `llm`, `mixed` and `rules` counts here. If the result is `upstream_error`, read the log line in Vercel: it carries `upstreamStatus` (404 means a wrong model id; 400 means the schema or `GEMINI_THINKING_LEVEL` was rejected, so try `low`). The `$schema` key that zod emits is stripped before the schema is sent |
| Free-tier model id `gemini-3.5-flash-lite`                                            | taken from the research notes, **unverified**; set `GEMINI_MODEL` if it is wrong                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Vercel function signature and `.js`-suffixed imports in `api/explain.ts`              | **not verified** (no Vercel login in the build environment). The adapter uses Web `Request`/`Response` named exports. If the function fails to resolve imports, drop the `.js` suffixes in `shared/server/*` and `api/explain.ts`                                                                                                                                                                                                                                                                                                                                                                                                                       |
| CPCB breakpoint table against cpcb.nic.in, MoHFW 2025 advisory, CAQM GRAP stage       | not re-checked (open items 3 to 5 in `development.md` 15.2)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Lighthouse                                                                            | not measured (the build machine was out of disk space); run `npx lighthouse <url> --form-factor=mobile` after deploying                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |

## Known limitations

Air data are CAMS **model** output on a 45 km grid, not station readings; the AQI is an estimate from two pollutants (PM2.5 above 250 uses a convention and PM10 above 430 is open ended). The dose model is a single-zone steady-state approximation with a daily-mean outdoor level; the commute figures describe a commute day and `days per week` only scales the CO2 card. Penetration, air exchange, activity mix, adherence, mask fit and indoor smoke rates are assumptions, listed in Show the math; breathing rates and time use are US proxies; constants come from Delhi studies. Purifier percentages use the field effect, not the ideal 85 %. The app does not compute life expectancy, health outcomes or GRAP stages. English only. This is not medical advice. See `development.md` section 15 for the full list.

## Design notes

The UI uses Arc's design tokens (`foundation.css`, accent green) and its button and badge styles; the pages are plain CSS on those semantic tokens. Spec-mandated labels (`SAMPLE DATA:`, `DEMO PRESET:`, the SRC/ASSUMPTION tags) keep their capitals on purpose: they are honesty labels. The smog-haze layer on the air card is a hand-written canvas (about 1 KB gzip, lazy, reacts to the AQI band, static under reduced motion or on weak devices, behind the air card only) rather than a WebGL globe, because a 3D library and remote textures would break the CSP and the bundle budget and add nothing the numbers need. No component registry beyond Arc was used.

## Gen AI usage and AI-assisted development

- **Gemini** (`GEMINI_MODEL`, free tier, server only, `@google/genai`): writes the headline, household note and one sentence per action as structured JSON from enums only; every figure is filled in by the engine.
- **Claude Code** assisted with planning, code and tests under human direction; the spec and judge reviews are in `idea.md` and `development.md`.
- **Arc UI** (uiarc.dev, free tier): design tokens and button and badge styles.

## Data attribution and licences

Air quality: modelled data from [Open-Meteo.com](https://open-meteo.com/) (CC BY 4.0), based on the Copernicus Atmosphere Monitoring Service (CAMS) ENSEMBLE, about 45 km resolution; the free tier is for non-commercial use, which this educational demo is. Place search: Open-Meteo / GeoNames. Device location name: BigDataCloud. CPCB AQI is computed here from CPCB breakpoints and is not an official CPCB reading. Code: MIT (see `LICENSE`). Vendored Arc CSS: see `src/components/arc/README.md`.
