# Gen AI service choice for a free-hosted hackathon app, and what AI code-judges reward (as of 28 Nov 2026)

Note on URLs: `ai.google.dev/gemini-api/docs/*` now 301-redirects to `aistudio.google.com/docs/*`; canonical aistudio URLs are cited below. The task's example model names (gemini-2.x) are stale: Gemini 2.5 Flash/Pro are deprecated and the current family is Gemini 4 / 3.x (see Q1).

## Q1. Gemini API free tier (AI Studio key): current models, limits, structured JSON, safety, SDK, data terms

### Takeaway
Use `gemini-3.5-flash-lite` (Stable, free, structured-output capable, default "minimal" thinking so it is fast and token-cheap) as the primary model, with `gemini-3.8-flash` or `gemini-4-hydrogen` as optional upgrades; do not pin any `gemini-2.5-*` or `gemini-2.0-*` ID. Per-model free-tier RPM/RPD numbers are NOT in the public docs (they are shown only in the logged-in AI Studio rate-limit page), so the app must assume a small, unknown quota and degrade gracefully. Free-tier content is used by Google to improve products, so never send personal data.

### Cited Findings
**Model names and status**
- Gemini 4 family listed: `gemini-4-carbon`, `gemini-4-neon`, `gemini-4-hydrogen`, `gemini-4-argon` (1M context). Gemini 3 family: `gemini-3.8-flash` (Stable), `gemini-3.6-flash` (Stable), `gemini-3.5-flash-lite` (Stable), `gemini-3.1-flash-lite` (Stable), `gemini-3.1-pro-preview` (Preview), `gemini-3-flash-preview` (Preview). — [Models](https://aistudio.google.com/docs/models)
- `gemini-2.5-flash` is deprecated, removed from AI Studio, and routes to `gemini-3.5-flash-lite` on Dec 1, 2026; `gemini-2.5-pro` is deprecated and routes to `gemini-3.8-flash` on Dec 1, 2026; `gemini-2.5-flash-lite` is "not deprecated; served until further notice" but new projects are told to use Gemini 4 Hydrogen or 3.5 Flash-Lite. `gemini-2.0-flash`, `gemini-2.0-flash-lite`, `gemini-3-pro-preview` and `gemini-3.1-flash-lite-preview` are shut down. — [Models](https://aistudio.google.com/docs/models)
- Free-of-charge on the Free tier (Standard pricing): `gemini-4-hydrogen`, `gemini-3.8-flash`, `gemini-3.6-flash`, `gemini-3.5-flash-lite`, `gemini-3.1-flash-lite`, `gemini-3-flash-preview`, `gemini-2.5-flash-lite` (and others). Not available on free tier: `gemini-4-carbon`, `gemini-4-argon`, `gemini-4-neon`, `gemini-3.1-pro-preview`, the image models, `gemini-omni-*`, `genie-4`. — [Pricing](https://aistudio.google.com/docs/pricing); [Rate limits](https://aistudio.google.com/docs/rate-limits) (omni and genie-4 shown as "Not supported" on Free)
- Paid-tier list prices per 1M tokens (in/out): `gemini-3.5-flash-lite` $0.30/$2.50; `gemini-3.1-flash-lite` $0.25/$1.50; `gemini-4-hydrogen` $1.50/$7.50; `gemini-3.8-flash` $0.75/$3.75 through Dec 31 2026, then $1.50/$7.50. Output price includes thinking tokens. Google Search grounding is "Not available" on the free tier for 3.x/4 models. — [Pricing](https://aistudio.google.com/docs/pricing)
- Thinking control: `thinkingLevel` is required for Gemini 4 and recommended for Gemini 3. `gemini-3.5-flash-lite` and `gemini-3.1-flash-lite` default to "minimal" (supports minimal/low/medium/high). `minimal` is "Not supported on Gemini 4 models or `gemini-3.8-flash`"; Gemini 4 Hydrogen/Neon default to `high` and support `xhigh`; Google warns `xhigh` "can cause overthinking or exhaust `max_output_tokens` on simpler prompts such as text or JSON extraction." — [Thinking](https://aistudio.google.com/docs/thinking.md?generate-content=true)

**Rate limits / quota mechanics**
- Limits are measured in RPM, input TPM and RPD; exceeding any one triggers an error. Limits apply "per project, not per API key"; RPD resets at midnight Pacific time; "Specified rate limits are not guaranteed and actual capacity may vary"; preview/experimental models are more restricted. — [Rate limits](https://aistudio.google.com/docs/rate-limits)
- The docs page does not publish free-tier numbers for the flash/flash-lite models; it directs users to the active limits shown in AI Studio (`aistudio.google.com/rate-limit`). The only free-tier row published is for "Gemini Decision 1" (200 RPM / 50K TPM / 10K RPD), which is not a general text model for this use case. — [Rate limits](https://aistudio.google.com/docs/rate-limits)
- Free tier: spend-based rate limit N/A; Tier 1 needs a linked billing account (cap $250). Grounding with Google Search on Gemini 3+ has a default 1,500 RPD per project cap on paid usage. — [Rate limits](https://aistudio.google.com/docs/rate-limits)
- Troubleshooting guidance: on `429 RESOURCE_EXHAUSTED` or `503 UNAVAILABLE` use exponential backoff; do not retry 400/402/403. The Python SDK auto-retries transient errors up to 4 times. — [Troubleshooting](https://aistudio.google.com/docs/troubleshooting.md)

**Structured JSON output (generateContent API, JS)**
- Pattern documented: `ai.models.generateContent({ model, contents, config: { responseMimeType: "application/json", responseJsonSchema: z.toJSONSchema(zodSchema) } })` then `zodSchema.parse(JSON.parse(response.text))`. — [Structured outputs](https://aistudio.google.com/docs/structured-output.md?generate-content=true)
- Structured output is supported on Gemini 4 (all four), 3.8 Flash, 3.6 Flash, 3.5 Flash-Lite, 3.1 Flash-Lite, 3.1 Pro Preview, 2.5 models; Gemini 2.0 needs an explicit `propertyOrdering`. — [Structured outputs](https://aistudio.google.com/docs/structured-output.md?generate-content=true)
- Limitations: only a JSON Schema subset is supported (unsupported properties are ignored); very large/deeply nested schemas return `400 INVALID_ARGUMENT`; advice is to move non-structural rules into field descriptions, flatten nesting, bound recursion, trim enums/anyOf, and "validate the response in your application code." — [Structured outputs](https://aistudio.google.com/docs/structured-output.md?generate-content=true)
- The newer Interactions API uses a different shape (`client.interactions.create({ response_format: { type: "text", mime_type: "application/json", schema } })`, parse `interaction.output_text`) and states that constraints such as `minLength`, `maxLength`, `minProperties`, `maxProperties`, `uniqueItems` are stripped/not enforced while `minItems`/`maxItems` are enforced. Do not mix the two request shapes. — [Structured output (Interactions API)](https://aistudio.google.com/docs/structured-output)

**Safety settings**
- Default block threshold is **Off** for current Gemini models ("Due to the model's inherent safety, additional filters are Off by default"); thresholds `BLOCK_LOW_AND_ABOVE`, `BLOCK_MEDIUM_AND_ABOVE`, `BLOCK_ONLY_HIGH`, `BLOCK_NONE`, `OFF` can be set per `HarmCategory` via `config.safetySettings` in `@google/genai`. — [Safety settings](https://aistudio.google.com/docs/safety-settings.md?generate-content=true)

**SDK**
- Official SDK is Google GenAI SDK; JS package `@google/genai` (`npm install @google/genai`), repo `googleapis/js-genai`; legacy libraries should be migrated. `new GoogleGenAI({})` reads the key from the environment per the docs' examples. — [Libraries](https://aistudio.google.com/docs/libraries.md); [Structured outputs](https://aistudio.google.com/docs/structured-output.md?generate-content=true)

**Data-use terms on the free tier**
- Pricing page: "Used to improve our products" = **Yes** on the Free tier, **No** on paid Standard. — [Pricing](https://aistudio.google.com/docs/pricing)
- Terms: unpaid services content (AI Studio and unpaid Gemini API quota) and responses are used to "provide, improve, and develop Google products and services and machine learning technologies"; human reviewers may read/annotate API input and output (disconnected from account/key/project); "Do not submit sensitive, confidential, or personal information to the Unpaid Services." — [Terms](https://aistudio.google.com/docs/terms)
- Terms: "You may use only Paid Services when making API Clients available to users in the European Economic Area" (also Switzerland/UK); paid-service data terms apply to all usage in those regions even if unpaid. — [Terms](https://aistudio.google.com/docs/terms)

### Inferences
- Model pick: `gemini-3.5-flash-lite` is the best default for a structured-JSON, low-latency, free-tier app because it is Stable, free, supports `responseJsonSchema`, and defaults to minimal thinking (fewer thinking tokens counting against TPM and fewer truncated JSON outputs). `gemini-4-hydrogen` is a quality upgrade but defaults to `high` thinking (cannot use `minimal`), so set `thinkingLevel: "low"` and a generous `maxOutputTokens` if used. Make the model ID an env var (`GEMINI_MODEL`) with a fallback list so a deprecation or reroute does not break the demo.
- Because the Dec 1, 2026 reroute of `gemini-2.5-*` falls inside a plausible judging window, pinning a 2.5 model is a avoidable risk.
- Because quota is per project (not per key), creating multiple keys in the same project does not raise capacity; a judge pasting their own key (BYOK) draws on their own project quota, which is the only reliable way to protect against exhaustion by many judges.
- Because free-tier data may be reviewed by humans and used for training, the app should send only non-personal inputs (e.g. city names, public sensor readings) and say so in the README/privacy note.
- A Google-run event (PromptWars is run by Google Developer Groups/Hack2skill) very likely favors Gemini for "Gen AI services used" alignment; this is inference, not stated in any rubric found.
- Set `safetySettings` explicitly (e.g. `BLOCK_MEDIUM_AND_ABOVE` for the four main categories) because the default is Off; a judge scanning for security/safety will see an intentional config.

### Gaps
- Exact free-tier RPM/TPM/RPD for `gemini-3.5-flash-lite`, `gemini-3.8-flash`, `gemini-4-hydrogen`: not published in docs reachable without login (AI Studio rate-limit page is gated). Third-party figures found (e.g. an OpenRouter blog says AI Studio free = "5-15 RPM, 20-1,500 RPD") are dated to April 2026, pre-date these models, and conflict across sources; treat as unverified. Recommend the builder open `aistudio.google.com/rate-limit` once and record the real numbers in the README.
- Whether new AI Studio keys may require project "verification" before free-tier use: docs say "some projects need verification" but give no detail.
- Latency numbers for the Gemini models: not found.

## Q2. Alternatives compared: Groq, OpenRouter, Cloudflare Workers AI, Hugging Face, Anthropic, Mistral

### Takeaway
For a judge-facing live demo, Gemini (free, native JSON schema, same-vendor alignment) remains the best primary; the best resilient secondary is Groq free (`openai/gpt-oss-120b` or `-20b`, fast, JSON schema support) or Cloudflare Workers AI (no extra key if hosted on Cloudflare). Mistral's API is no longer free per its own docs, Anthropic has no free tier evidenced, and OpenRouter `:free` models are too tightly capped (50 req/day on no-credit accounts per its blog) to survive judge traffic.

### Cited Findings
- **Groq free plan** (console docs table): `openai/gpt-oss-120b` 30 RPM / 1K RPD / 8K TPM / 200K TPD; `openai/gpt-oss-20b` same; `qwen/qwen3.8-27b` same; `openai/gpt-oss-safeguard-20b` 3 RPM / 1K RPD / 2K TPM / 200K TPD; Whisper 20 RPM / 2K RPD. Limits are per organization. No Llama chat model appears in the free table (only `llama-prompt-guard-2` safety classifiers at 30 RPM / 14.4K RPD). Groq also documents a Structured Outputs feature and is OpenAI-compatible. — [Groq rate limits](https://console.groq.com/docs/rate-limits)
- Third-party blog claims Groq runs Llama 3.3 70B at ~320 tokens/s and lists "Llama 3.3 70B, Mixtral" as free; contradicted by the Groq docs' current free table above (blog dated April 2026 data). — [OpenRouter blog](https://openrouter.ai/blog/tutorials/free-llm-apis-compared/); contradicted by [Groq rate limits](https://console.groq.com/docs/rate-limits)
- **OpenRouter**: free-model variants have IDs ending in `:free`; limits depend on credits purchased; making extra accounts/keys does not change limits ("we govern capacity globally"); 429s can come from OpenRouter or the upstream provider. The official docs page renders the numeric limits as template variables, so the figures come from OpenRouter's own blog: 20 RPM and 50 requests/day (1,000/day after a $10 top-up), no card needed, 20+ free models. — [OpenRouter limits docs](https://openrouter.ai/docs/api-reference/limits); [OpenRouter blog (updated 9/24/2026)](https://openrouter.ai/blog/tutorials/free-llm-apis-compared/)
- **Cloudflare Workers AI**: free allocation 10,000 Neurons/day on Workers Free (resets 00:00 UTC), $0.011 per 1,000 Neurons beyond that on Workers Paid; some newer models (Kimi, GLM, DeepSeek V4 etc.) require a paid method; pricing page last updated Nov 18, 2026. — [Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/). Per-task rate limits (e.g. ASR 720 RPM) are listed on [Workers AI limits](https://developers.cloudflare.com/workers-ai/platform/limits/index.md).
- OpenRouter blog (April 2026 data) says Cloudflare Workers AI has smaller context windows (2K-8K) than other options and "~10K neurons/day"; Hugging Face is "community / rate limited" with no fixed free quota; Google AI Studio free data-training applies outside EU/UK/EEA. — [OpenRouter blog](https://openrouter.ai/blog/tutorials/free-llm-apis-compared/)
- **Mistral**: Mistral's own docs state Free mode "doesn't include API access. Creating API keys and using the API require billing activation and pay-as-you-go." — [Mistral plans](https://docs.mistral.ai/deployment/laplateforme/tier/); contradicted by the OpenRouter blog's claim of ~1B tokens/month on a free Experiment tier — [OpenRouter blog](https://openrouter.ai/blog/tutorials/free-llm-apis-compared/) (primary source wins; the blog is likely stale).
- **Anthropic Claude API**: the rate-limit docs describe usage tiers (Start / Build / Scale / Custom) with monthly spend caps ($500 / $1,000 / $200,000); no free tier or free credits are mentioned on that page. — [Anthropic rate limits](https://docs.claude.com/en/api/rate-limits)
- Free Gemini limits cited in Q1 (per project, data used for training outside paid).

### Inferences
| Provider | Free quota (verified) | JSON reliability | Serverless fit | Judge-exhaustion risk |
|---|---|---|---|---|
| Gemini AI Studio | unknown RPM/RPD (gated), per project | native `responseJsonSchema`, schema-constrained | any (fetch/SDK) | medium; mitigate with BYOK + fallback |
| Groq free | 30 RPM / 1K RPD / 8K TPM / 200K TPD (gpt-oss) | JSON schema supported (Groq docs feature list) | any | low-medium; 8K TPM is the tight one (keep prompts short) |
| Cloudflare Workers AI | 10K neurons/day | model-dependent | best if app is on Workers (AI binding) | medium |
| OpenRouter :free | 20 RPM / 50 RPD (blog) | model-dependent | any | high |
| HF Inference | undocumented here | model-dependent | any | unknown |
| Mistral | no free API (docs) | good | any | n/a |
| Anthropic | no free tier found | excellent, but paid | any | n/a (cost) |

- Recommended order: (1) Gemini `gemini-3.5-flash-lite` with server key; (2) if 429/5xx, optionally Groq `openai/gpt-oss-20b`/`120b` via OpenAI-compatible fetch; (3) deterministic rule-based fallback. Keep a thin `LlmProvider` interface so this is a ~30-line adapter, which also reads well to a code-quality judge. Adding Groq doubles key management and README surface; for a 1-day build, Gemini + rule-based fallback is likely enough.
- Groq's 8K TPM (and 200K TPD) means a verbose prompt plus large JSON reply could hit TPM with ~5-10 requests/min; keep prompts compact.
- Latency: Groq is advertised as fastest (320 tok/s claim, blog); Gemini flash-lite with minimal thinking is also fast; no measured latency was found for either (see Gaps).

### Gaps
- Hugging Face Inference free quota and JSON-mode support for 2026: not verified (no official page fetched).
- Anthropic: could not confirm whether any free credits are offered to new accounts in Nov 2026; only the tier/spend-cap page was read.
- Measured latency/JSON-failure rates per provider: no benchmarks found.
- OpenRouter free-model numeric limits could not be confirmed from the official docs (template variables not rendered); only the blog gives them.

## Q3. Recommended pattern: server-side proxy, rate limiting, validation, prompt-injection defence, fallback, BYOK

### Takeaway
Hold the key in a serverless env var; accept only zod-validated, size-capped input; call Gemini with a response schema; re-validate the output with zod; per-IP rate-limit (Upstash Redis Free or an in-memory best-effort limiter); fall back to a deterministic rule engine when the key is absent or the call fails; optionally accept a judge's own key from the browser (sessionStorage only, sent per-request over HTTPS, never logged or persisted).

### Cited Findings
- OWASP LLM01 (Prompt Injection) states there are no known fool-proof defences and lists mitigations: constrain model behavior in the system prompt; define and validate expected output formats with deterministic code; input and output filtering; least-privilege (handle privileged functions in code, not by the model); human approval for high-risk actions; segregate and identify external/untrusted content; adversarial testing treating the model as an untrusted user. — [OWASP LLM01](https://genai.owasp.org/llmrisk/llm01-prompt-injection/)
- Gemini docs: structured output + "validate the response in your application code"; safety filters default Off; retry only on 429/408/5xx with exponential backoff. — [Structured outputs](https://aistudio.google.com/docs/structured-output.md?generate-content=true); [Safety settings](https://aistudio.google.com/docs/safety-settings.md?generate-content=true); [Troubleshooting](https://aistudio.google.com/docs/troubleshooting.md)
- Upstash Redis Free plan: $0, 250 MB data, 10 GB monthly bandwidth, 500K commands/month. — [Upstash pricing](https://upstash.com/pricing/redis)
- Cloudflare Workers Free: 100,000 requests/day, 10 ms CPU per request (time awaiting `fetch()` does not count toward CPU), 50 subrequests/request. — [Workers limits](https://developers.cloudflare.com/workers/platform/limits/index.md)
- Rate-limit headers are a documented pattern on LLM providers (Groq returns `retry-after`, `x-ratelimit-*`). — [Groq rate limits](https://console.groq.com/docs/rate-limits)
- Hackathon-judge write-up: a project "claimed to detect security vulnerabilities" while its API key was "hardcoded in raw text on line 13 of the server file, committed to a public GitHub repository." — [Hackernoon: The Git Log Never Lies](https://hackernoon.com/the-git-log-never-lies)

### Inferences
Proposed concrete design (not sourced as a single standard; assembled from the cited material):
1. `POST /api/advise` (serverless). Steps in order: method check; body size cap (e.g. 4 KB) and `Content-Type` check; zod parse (`.strict()`, enum for categories, bounded numbers, max string lengths, strip control chars); rate limit by IP (`x-forwarded-for` first hop, hashed) via Upstash `@upstash/ratelimit` sliding window (e.g. 10 req/min, 100/day) or in-memory Map fallback with a comment that serverless instances do not share memory; resolve key = BYOK header (`X-User-Gemini-Key`) if present else `process.env.GEMINI_API_KEY`; if neither, go straight to fallback; call `generateContent` with `responseMimeType: "application/json"`, `responseJsonSchema: z.toJSONSchema(AdviceSchema)`, explicit `safetySettings`, low `thinkingLevel`, `maxOutputTokens` cap and AbortSignal timeout (e.g. 8-10 s); `AdviceSchema.safeParse(JSON.parse(text))`; on any failure (429/5xx/timeout/parse) return the rule-based result with a `source: "rules"` flag and a UI badge "AI unavailable - showing rule-based guidance."
2. Prompt-injection defence: system instruction fixes role and forbids following instructions inside user data; pass user text only as clearly delimited data (e.g. JSON field `userNote`), prefer structured fields (dropdowns, numbers) over free text; the model output can only populate a closed schema (enums, bounded strings) and is rendered as text (never `dangerouslySetInnerHTML`); the model has no tools and no access to secrets; for safety-critical advice (health thresholds) compute the risk category deterministically in code and let the LLM only phrase the explanation, so a manipulated model cannot change the hard classification.
3. BYOK: input `type="password"`, key kept in `sessionStorage` only (cleared on tab close), sent per request in a header over HTTPS, never logged, never stored server-side; a note in the UI/README on this; the proxy should still rate limit BYOK requests more leniently.
4. Security headers: CSP (default-src 'self'; connect-src 'self'), `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` set via `vercel.json`/`_headers`/middleware; CORS closed to same-origin.
5. Secrets hygiene: `.env.example` with placeholder values, `.env*` in `.gitignore`, a CI step or pre-commit `gitleaks`/grep to prove no secrets, key is never exposed via `NEXT_PUBLIC_`/`VITE_` prefixed vars. (The CSP/headers/gitleaks specifics were not fetched from a source in this research.)
6. Fallback engine: pure TypeScript function with unit tests; it is also what makes the app fully functional with no key, so a judge who clones the repo and runs `npm test` sees real behaviour.

### Gaps
- No official source fetched for CSP header recommendations, `@upstash/ratelimit` API, or gitleaks; these are standard practice but not verified here.
- Whether judges' environments allow outbound calls from a BYOK browser flow (e.g. corporate proxy): unknown.
- No source on whether sending a user-supplied key in a header is penalised by AI security reviewers; treat as a trade-off and document it.

## Q4. Free hosting options and one recommended stack

### Takeaway
Vercel Hobby or Cloudflare Pages/Workers are the safest free hosts with serverless functions; avoid Netlify Free for a judged demo because exceeding its 300 monthly credits suspends the site for the rest of the month, and GitHub Pages cannot hold a secret key (static only, so BYOK-only AI). Recommended stack: Vite + React + TypeScript (strict) for the client with a small `api/` serverless function on Vercel (or Hono on Cloudflare Workers), tested with Vitest + Testing Library + Playwright/axe.

### Cited Findings
- **Vercel Hobby**: Functions max duration 300 s (default and max) and 2 GB / 1 vCPU; 100 deployments per day; 200 projects; Hobby teams cannot connect to repositories owned by Git organizations (use a personal repo). Functions run in a single region by default (iad1). — [Vercel limits](https://vercel.com/docs/limits); [Vercel Functions limitations](https://vercel.com/docs/functions/limitations)
- **Netlify Free**: $0, 300-credit limit, functions and AI models included, unlimited deploy previews, custom domains with SSL, basic rate limiting/firewall rules; credit costs: production deploy 15 credits, compute 10 credits/GB-hour, bandwidth 20 credits/GB, web requests 2 credits per 10k. — [Netlify pricing](https://www.netlify.com/pricing.md)
- Netlify (via search summary of its announcement): if a Free site exceeds its monthly limits "it will be suspended for the remaining days in the calendar month" until upgraded. — [Netlify: introducing free plan](https://www.netlify.com/blog/introducing-netlify-free-plan.md)
- **Cloudflare Workers Free**: 100,000 requests/day; CPU 10 ms/request (I/O wait excluded); 50 subrequests per request; request body up to 100 MB on Free domain plan. — [Workers limits](https://developers.cloudflare.com/workers/platform/limits/index.md)
- **GitHub Pages**: static hosting; published sites no larger than 1 GB; soft bandwidth limit 100 GB/month; soft limit 10 builds/hour (not applied for custom Actions workflows); deployments time out after 10 min. — [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
- Upstash Free (for rate limiting): 500K commands/month. — [Upstash pricing](https://upstash.com/pricing/redis)

### Inferences
| Host | Serverless fn | Free limits relevant | Deploy ease | Risk |
|---|---|---|---|---|
| Vercel Hobby | yes (Node/Edge) | 300 s, 2 GB; 100 deploys/day | `vercel` CLI / Git import, zero config for Vite/Next | commercial-use restriction on Hobby not verified (see Gaps) |
| Cloudflare Pages + Workers | yes (Workers/Pages Functions) | 100K req/day, 10 ms CPU (fetch waits free) | `wrangler`; slightly more config; Hono fits well | Workers AI as free secondary |
| Netlify Free | yes | 300 credits/month then suspended | easy | site suspension is a judging-window hazard |
| GitHub Pages | no | 1 GB, static | trivial via Actions | no server-side key; BYOK-only AI |

- Stack recommendation (1-day build, <10 MB repo): **Vite + React + TypeScript strict** (fast HMR, tiny bundle, simple Vitest integration) + **Vercel `api/advise.ts` function** (same-repo, zero infra) + Zod shared schema package folder (`/shared`). Alternative if the team prefers one framework: **Next.js App Router** (route handler + React in one project; heavier bundle and more config surface). Choose Hono-on-Workers only if you want the Workers AI fallback without another key.
- Testing toolchain: Vitest (unit + schema + fallback engine), Testing Library (components), Playwright with `@axe-core/playwright` (e2e + a11y), coverage via `vitest --coverage` (v8), GitHub Actions workflow running lint, typecheck, test, build. These tools are standard but were not source-verified in this research.
- Keep the repo small: no committed `node_modules`, no large images/GIFs (put demo video link in README), pinned lockfile.

### Gaps
- Vercel Hobby plan's "non-commercial/personal use" clause: the plans page was fetched but the relevant text could not be extracted; not verified. A hackathon demo is almost certainly non-commercial, so it is low impact.
- Vercel Hobby monthly invocation/bandwidth quotas: not extracted.
- Cloudflare Pages Functions-specific limits (they share Workers limits) were not separately checked.
- Netlify's per-function credit cost for a Gemini proxy: not found; only the generic compute credit rate.

## Q5. What AI code-judges look at, per-criterion checklists, and submission-form tips

### Takeaway
No published PromptWars/Hack2skill rubric for the six criteria was found. Credible practitioner write-ups show AI/human judges inspect the repository as evidence: commit history, `package.json`, working automated tests, hardcoded secrets, leftover scaffold/AI-config files, and whether README claims are actually implemented. Build to make each of the six criteria verifiable from the repo in under a minute, and name file paths for every claim in the submission text.

### Cited Findings
**Event context**
- PromptWars Virtual (Hack2skill/Google; India only): bi-weekly 14-day cycle; challenges released Mondays; you "must use Google Antigravity or other AI tools" (page also says Google Antigravity); submission by Day 13 has a Technical part (code and live preview) and a Narrative part (LinkedIn "Build-in-Public" post; one version of the page also lists a technical blog post); experts review, valid submissions earn Prompt Credits by rank. Plagiarism and multiple accounts are prohibited. — [PromptWars Virtual](https://promptwars.in/promptwarsVirtual.html)
- Search found no public rubric stating "code quality, security, efficiency, testing, accessibility, problem statement alignment" for PromptWars; the user's list is presumably from the event's own submission guidance. — search of [Unstop judging blog](https://unstop.com/blog/hackathon-judging-criteria-for-hiring) and similar returned only generic rubrics (innovation, execution, impact, presentation).

**Practitioner evidence on what judges inspect**
- A hackathon judge reports reading `git log --oneline` first: iterative commits (e.g. "integrate Gemini with fallback") correlate with better architecture and error handling; two-commit repos with ~6,000 lines suggest no iteration. — [Hackernoon: The Git Log Never Lies (Apr 2026)](https://hackernoon.com/the-git-log-never-lies)
- Same judge: reads `package.json` before source; default template names (e.g. `react-example`) and "ghost dependencies" (e.g. `@google/genai` listed but never imported) signal carelessness; pinned versions, separated dev dependencies and lint config signal intent to ship. — [Hackernoon](https://hackernoon.com/the-git-log-never-lies)
- Leftover `CLAUDE.md`/`AGENTS.md` in the repo root, one-off scripts like `replace.js`, hardcoded API keys in public repos are called out as negative signals. — [Hackernoon](https://hackernoon.com/the-git-log-never-lies)
- Tests: automated tests vs "manual scripts called tests"; examples of a `test.js` with one `fetch()` and zero assertions, and a test importing a non-existent module; one claimed "141 tests" and the judge counted 141 real test functions across 15 files with fixtures and mocked API calls. — [Hackernoon](https://hackernoon.com/the-git-log-never-lies)
- README claims vs code: "AI-powered" projects with no AI calls, a "Execute Fix" button that was a `setTimeout`; the best project under-promised, matched demo to README, and included an honest Roadmap of what was not built; graceful degradation preferred to crashing. — [Hackernoon](https://hackernoon.com/the-git-log-never-lies)
- Devfolio's AI judge: an agent walks the repo with `read`/`grep`/`ls`, checks claims in the submission text against the code, writes a cited audit, a cheaper model converts it to structured scores, aggregate score computed deterministically, humans decide. Example: it lowered "Technical Execution" because a claimed row-level-security isolation was bypassed by a service-role client. — [Devfolio: The Discerning Machine (May 2026)](https://devfolio.co/blog/the-discerning-machine/)
- Another judge: strong submissions show a before/after story, honest disclosure of how AI tools were used, clear README with architecture diagram, demo video, screenshots, setup steps and known limitations, plus security considerations, error handling, privacy, deployment readiness; "simple but complete can beat ambitious but unclear." — [DEV: What I Learned Reviewing Hackathon Projects (Jun 2026)](https://dev.to/amising6/what-i-learned-after-reviewing-many-ai-and-developer-projects-as-a-hackathon-judge-2g06)
- Accessibility reference: WCAG 2.2 (W3C Recommendation 5 Oct 2023) adds 9 success criteria incl. 2.4.11 Focus Not Obscured (Minimum, AA), 2.5.7 Dragging Movements (AA), 2.5.8 Target Size (Minimum, AA), 3.2.6 Consistent Help (A), 3.3.7 Redundant Entry (A), 3.3.8 Accessible Authentication (Minimum, AA); 4.1.1 Parsing was removed. — [W3C: What's New in WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/)
- Security reference for LLM apps: OWASP LLM01 mitigations (see Q3). — [OWASP LLM01](https://genai.owasp.org/llmrisk/llm01-prompt-injection/)

### Inferences
Checklists (the items marked "(std)" are standard engineering practice not fetched from a source in this research; items with a cited basis point to the evidence above):

**Code Quality**
- TypeScript `strict: true`, no `any`; ESLint (typescript-eslint) + Prettier configured and passing in CI; small modules (`/lib` pure logic, `/components`, `/api`, `/shared/schemas`); no dead code or unused deps (`npm ls`/`depcheck`; cited negative: ghost `@google/genai` dep); change `package.json` name/description from template defaults (cited); delete `CLAUDE.md`, `AGENTS.md`, scratch scripts before submitting (cited); iterative, descriptive commits (cited); README with install, env vars, architecture diagram, scripts, honest limitations/roadmap (cited).
**Security**
- No secrets in repo or history (cited negative); `.env.example` + `.gitignore`; key only server-side; zod validation and size caps on all inputs; rate limiting; security headers + CSP; output rendered as text; dependency hygiene (`npm audit`, Dependabot/`npm audit` in CI, minimal deps); prompt-injection mitigations per OWASP LLM01 (cited); explicit Gemini safety settings; never claim protections that code doesn't implement (cited via Devfolio claim-vs-code example).
**Efficiency**
- Small bundle (Vite, code-split heavy charts/maps, lazy load routes), debounce user input/API calls, cache responses (HTTP `Cache-Control`, in-memory/KV for repeated queries keyed by input hash), cap `maxOutputTokens`, use flash-lite with minimal thinking, abort timeouts, avoid N+1 API calls; report a Lighthouse score in README. (std; none fetched)
**Testing**
- Real automated tests that run in CI and assert behaviour: unit tests for the rule-based engine and zod schemas; API handler tests with mocked Gemini (success, malformed JSON, 429, timeout, injection strings); component tests with Testing Library; one Playwright e2e plus `axe` scan; a coverage report/badge; `npm test` works from a clean clone. Cited basis: judges distinguish assertion-bearing automated tests from manual scripts and check tests import real modules.
**Accessibility**
- Semantic landmarks/headings, labelled form controls, visible focus (WCAG 2.4.11), target size >= 24x24 CSS px (2.5.8), no drag-only interactions (2.5.7), colour contrast >= 4.5:1 and not colour-only for status (e.g. AQI categories need text/icon labels), `aria-live="polite"` for async results/errors, keyboard-only operability, `prefers-reduced-motion` and dark-mode support, skip link, `lang` attribute, alt text/`aria-label` on charts with a data-table alternative; `@axe-core/playwright` test in CI; document manual screen-reader check. (Contrast ratio and ARIA specifics are std; WCAG 2.2 criteria cited above.)
**Problem Statement Alignment**
- Put a "Challenge -> Feature -> File" mapping table at the top of the README quoting the challenge text and pointing to the implementing file paths; Devfolio-style judges grep claim by claim, so each claim should be findable; only list implemented features and keep a Roadmap for the rest (cited); include a clear user story/persona and demo path.

**Submission form tips** (std/inferred; character limits are the user's stated limits; no source fetched on how Hack2skill scores these fields)
- *Description of changes (<=1024 chars)*: lead with the problem and who benefits, then 4-6 concrete bullets naming files (`api/advise.ts` zod + rate limit, `lib/rules.ts` fallback, `a11y.spec.ts` axe test), then test/CI status and live URL. Avoid unverifiable claims (cited judge behaviour: claim vs code).
- *Gen AI services used and where (<=1024 chars)*: name exact model ID (`gemini-3.5-flash-lite`), SDK (`@google/genai`), where called (`/api/advise`), what it does (turns structured sensor data into plain-language advice constrained by a JSON schema), safeguards (server-side key, zod-validated output, prompt-injection defences, rules fallback, BYOK), and disclose AI-assisted development tools used (e.g. Antigravity), since judges reward honesty about AI use (cited DEV write-up).
- *Demo video*: 60-90 s: problem, live app on the deployed URL, show keyboard-only use, show fallback working with the key removed, show tests/CI green and the README mapping; avoid slideshow-only demos.
- *LinkedIn "Build-in-Public" post*: required by PromptWars Virtual (cited); include the problem, 2-3 screenshots/GIF, tech choices (Gemini model, Vercel), one lesson learned (e.g. quota fallback), repo + live links, relevant hashtags/tags of organizers.

### Gaps
- No published Hack2skill/PromptWars scoring rubric or weights for the six criteria was found; whether the evaluator is an LLM, humans, or both is not stated on the pages read. PromptWars Virtual currently shows "undergoing a brief refresh," so details may change.
- No official rubric for how the "Gen AI services used" or "description of changes" fields are scored.
- ESLint/Prettier/Vitest/Testing Library/Playwright/axe-core/Lighthouse/CSP checklists were not verified against primary docs in this research (marked "std" above).
- Little primary evidence on how LLM-based judges weight README vs code; the Devfolio and Hackernoon pieces are single-author accounts, not controlled studies.
