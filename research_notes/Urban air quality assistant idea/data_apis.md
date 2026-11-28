# Free AQI / weather / geocoding data APIs for a no-login browser or serverless app (verified live 27-28 Nov 2026)

All "verified" items below were tested with curl from Linux (server-side) on 2026-11-27 19:3x UTC, and CORS items were additionally tested with `fetch()` from a real browser page at origin `https://example.com` (Browser pane). Scratch files: /tmp/claude-1000/aqi-api-scratch/.

## 1. Open-Meteo Air Quality API (primary AQ source)

### Takeaway
Keyless, CORS `*`, global, gives PM2.5/PM10/NO2/O3/SO2/CO plus precomputed US AQI and European AQI, current + hourly (past 92 days / forecast up to 7 days). It is CAMS *model* data (about 45 km global grid), not station readings, and it has NO Indian CPCB AQI, so compute CPCB client-side from PM2.5/PM10 24 h averages. Free tier is non-commercial only, CC BY 4.0 attribution required.

### Cited Findings
**Endpoint (verified, HTTP 200, no key):**
`GET https://air-quality-api.open-meteo.com/v1/air-quality?latitude=28.6139&longitude=77.2090&current=us_aqi,european_aqi,pm2_5,pm10,nitrogen_dioxide,ozone,sulphur_dioxide,carbon_monoxide,aerosol_optical_depth,dust&hourly=pm2_5,pm10,us_aqi&forecast_days=2&timezone=auto`

Real response (Delhi, trimmed; fetched 2026-11-28 ~00:30 IST):
```json
{"latitude":28.599998,"longitude":77.20001,"utc_offset_seconds":19800,"timezone":"Asia/Kolkata","timezone_abbreviation":"GMT+5:30","elevation":214.0,
 "current_units":{"time":"iso8601","interval":"seconds","us_aqi":"USAQI","european_aqi":"EAQI","pm2_5":"μg/m³","pm10":"μg/m³","nitrogen_dioxide":"μg/m³","ozone":"μg/m³","sulphur_dioxide":"μg/m³","carbon_monoxide":"μg/m³","aerosol_optical_depth":"","dust":"μg/m³"},
 "current":{"time":"2026-11-28T00:30","interval":3600,"us_aqi":238,"european_aqi":146,"pm2_5":255.2,"pm10":257.0,"nitrogen_dioxide":127.4,"ozone":0.0,"sulphur_dioxide":125.6,"carbon_monoxide":5061.0,"aerosol_optical_depth":0.51,"dust":2.0},
 "hourly_units":{"time":"iso8601","pm2_5":"μg/m³","pm10":"μg/m³","us_aqi":"USAQI"},
 "hourly":{"time":["2026-11-28T00:00","2026-11-28T01:00","2026-11-28T02:00", "..."],"pm2_5":[255.2,247.7,238.4,"..."],"pm10":[257.0,249.6,240.3,"..."],"us_aqi":[238,242,245,"..."]}}
```
(hourly arrays had 48 entries for forecast_days=2.) Source: live curl.

- **Parameters verified:** `latitude`, `longitude` (comma-separated lists work and return a JSON *array* of results, verified with 2 cities), `current=`, `hourly=`, `forecast_days` (0-7; 16 gives HTTP 400 `{"reason":"Forecast days is invalid. Allowed range 0 to 7. Given 16.","error":true}`), `past_days` (verified 1; docs say 0-92), `timezone` (`auto` or IANA name), `domains` (`auto`|`cams_europe`|`cams_global`; verified `cams_global` accepted). `forecast_days=7` returned 168 hourly entries. `past_days=1&forecast_days=5` returned 144 hours (2026-11-27T00:00 to 2026-12-02T23:00). — live curl; [Open-Meteo AQ docs](https://open-meteo.com/en/docs/air-quality-api)
- **Variables verified returning data for Delhi:** pm2_5, pm10, carbon_monoxide, nitrogen_dioxide, sulphur_dioxide, ozone, uv_index, aerosol_optical_depth, dust, us_aqi, european_aqi, and sub-indices us_aqi_pm2_5, us_aqi_pm10, us_aqi_nitrogen_dioxide, us_aqi_ozone, us_aqi_sulphur_dioxide, us_aqi_carbon_monoxide, european_aqi_pm2_5. `ammonia` returned `null` (Europe-only per docs). — live curl; [docs](https://open-meteo.com/en/docs/air-quality-api)
- **Units:** all gases and PM in μg/m³ (CO also μg/m³, not mg/m³ — CPCB's CO scale is mg/m³ so divide by 1000). — live curl
- **Update cadence/resolution:** CAMS Global: 0.4° (~45 km), 3-hourly source, 5-day forecast, updated every 12 h; CAMS Europe: 0.1° (~11 km), 4-day forecast, daily update; `domains=auto` combines both. "Current" is derived from 15-minutely model data; response `current.interval` was 3600 s. — [docs](https://open-meteo.com/en/docs/air-quality-api)
- **US AQI definition (important for interpreting numbers):** max of six pollutant indices; PM uses 24 h rolling average, CO 8 h, O3 max(1 h, 8 h), SO2 max(1 h, 24 h), NO2 hourly. Uses the new EPA breakpoints (PM2.5 Hazardous from 225.5 µg/m³). Observation: Delhi PM2.5 255 µg/m³ instantaneous gave us_aqi_pm2_5=238 because of 24 h averaging, i.e. the "current" US AQI lags real-time spikes. — [docs](https://open-meteo.com/en/docs/air-quality-api); consistent with live data
- **European AQI:** bands 0-20 good ... >100 extremely poor (EEA 2024 revision), max of 5 pollutants, hourly concentrations. — [docs](https://open-meteo.com/en/docs/air-quality-api)
- **Timezone handling:** default timezone GMT; `timezone=auto` resolves from coordinates (verified: Asia/Kolkata, `utc_offset_seconds` 19800, times returned as local ISO strings without offset, e.g. `2026-11-28T00:30`). utc_offset is fixed at request time (DST ignored over the range); docs suggest `timeformat=unixtime` for DST-correct handling. — live curl; [docs](https://open-meteo.com/en/docs/air-quality-api)
- **Grid snapping:** requested 28.6139,77.2090 came back as 28.599998,77.20001 (grid cell centre). Cell selection defaults to land. — live curl
- **CORS (verified two ways):** preflight `OPTIONS` returns `access-control-allow-origin: *`, `allow-methods: GET, POST, OPTIONS`, `access-control-max-age: 600`; real browser `fetch()` from https://example.com returned 200 and body. Same for `api.open-meteo.com` and `geocoding-api.open-meteo.com`. — live curl + browser fetch
- **Rate-limit headers (verified):** responses include `X-RateLimit-Limit: 600.0`, `X-RateLimit-Window: 60`, `X-RateLimit-Cost` (1.3 for the multi-variable AQ call, 2.0 for the weather call), `X-RateLimit-Remaining`, `X-RateLimit-Reset`; CORS exposes these headers plus `retry-after`. So cost is weighted per request size (more variables/days = higher cost). — live curl
- **Documented free limits:** 600/min, 5,000/hour, 10,000/day, 300,000/month. Limits apply per IP *and* per application; shared hosts (Vercel, Netlify, Render) may hit limits sooner; Cloudflare Workers suggested. Free tier is non-commercial only (no ads/subscriptions); commercial needs API key and `customer-` URL prefix. — [Pricing](https://open-meteo.com/en/pricing); [Terms](https://open-meteo.com/en/terms)
- **Licence/attribution:** data CC BY 4.0; must credit Open-Meteo.com and the data provider (CAMS ENSEMBLE / Copernicus per docs). Provided without warranty or availability guarantee. — [Pricing](https://open-meteo.com/en/pricing); [Terms](https://open-meteo.com/en/terms); [AQ docs](https://open-meteo.com/en/docs/air-quality-api)
- **Error format:** HTTP 400 with `{"error":true,"reason":"..."}`, e.g. `Latitude must be in range of -90 to 90°. Given: 95.0.` and invalid variable name error. Ocean point (0,-30) still returns values (pm2_5 10.6, us_aqi 56), so no "no data" error for remote points. — live curl
- **Latency:** ~1.0 s total for a 3-day request from this machine (681 B response). — live curl
- **India CPCB AQI is NOT offered:** no `cpcb_aqi` variable exists in the documented variable list (only US and European AQI). — [docs](https://open-meteo.com/en/docs/air-quality-api)

**Computing CPCB AQI client-side.** CPCB breakpoints (concentration range -> AQI range) — [IES Arthapedia, National Air Quality Index](https://ies.gov.in/arthapedia/concept/national-air-quality-index):

| Category (AQI) | PM10 24h | PM2.5 24h | NO2 24h | O3 8h | CO 8h (mg/m³) | SO2 24h |
|---|---|---|---|---|---|---|
| Good (0-50) | 0-50 | 0-30 | 0-40 | 0-50 | 0-1.0 | 0-40 |
| Satisfactory (51-100) | 51-100 | 31-60 | 41-80 | 51-100 | 1.1-2.0 | 41-80 |
| Moderately polluted (101-200) | 101-250 | 61-90 | 81-180 | 101-168 | 2.1-10 | 81-380 |
| Poor (201-300) | 251-350 | 91-120 | 181-280 | 169-208 | 10-17 | 381-800 |
| Very poor (301-400) | 351-430 | 121-250 | 281-400 | 209-748 | 17-34 | 801-1600 |
| Severe (401-500) | 430+ | 250+ | 400+ | 748+ | 34+ | 1600+ |

Rules from the same source: sub-index = linear interpolation within the band; overall AQI = max sub-index; official overall AQI needs >= 3 pollutants with one of them PM2.5 or PM10, and >= 16 h data in the window; 24 h pollutants use the 24 h window ending at the hour. CPCB itself notes that platforms using instantaneous hourly readings or other breakpoints will not match the official index ([search summary of CPCB statement](https://newsable.asianetnews.com/india/cpcb-defends-aqi-methodology-amid-concerns-over-data-reporting-gaps-articleshow-qk8ebgg)).

Verified implementation (ran live): fetch `hourly=pm2_5,pm10&past_days=2&forecast_days=1&timezone=Asia/Kolkata`, take the 24 hourly values ending at the current hour, average, then interpolate. Result 2026-11-28T01:00 IST Delhi: 24 h avg PM2.5 = 170.8, PM10 = 172.6 -> CPCB sub-index PM2.5 = 339 ("Very Poor"), PM10 = 148 (Moderate); overall = 339. Script at /tmp/claude-1000/aqi-api-scratch/cpcb.py. PM2.5 band-top for the 400-500 band is not given by CPCB table ("250+"); the common implementation convention (assumed, not from the cited source) is to use 380 as the 500 anchor and clamp.

### Inferences
- Because Open-Meteo is a ~45 km model, values at city scale will differ from CPCB station readings (model PM2.5 255 vs. whatever the local station shows); the UI should label it "modelled estimate" and not claim official CPCB readings.
- The 24 h rolling definition of US AQI means "now" can understate acute spikes; showing raw pm2_5 alongside the AQI is more honest.
- Multi-location requests (comma-separated lat/lon) allow one call for several city cards, saving rate limit.
- Since `X-RateLimit-Cost` scales with request size, one combined request with only needed variables is cheaper than several.

### Gaps
- Exact attribution wording on the Open-Meteo page (docs mention a "full citation" not captured); safe form: "Air quality data by Open-Meteo.com, based on Copernicus Atmosphere Monitoring Service (CAMS), CC BY 4.0".
- Not tested: actual 429 behaviour (deliberately avoided bursting the shared free API).
- Not verified: the 10,000/day cap vs 600/min header (header limit 600/min matches docs; other windows come from docs only).

## 2. Open-Meteo Geocoding API (city search)

### Takeaway
Keyless, CORS `*`, supports `count`, `language`, `countryCode` filters; returns lat/lon, admin, timezone, population. Search-as-you-type is fine with debounce (names under 2 chars return empty). It has no reverse-geocoding endpoint (404).

### Cited Findings
- **Request (verified):** `GET https://geocoding-api.open-meteo.com/v1/search?name=Delhi&count=3&language=en&format=json`. Response (trimmed, live):
```json
{"results":[{"id":1273294,"name":"Delhi","latitude":28.65195,"longitude":77.23149,"elevation":227.0,"feature_code":"PPLA","country_code":"IN","admin1_id":1273293,"timezone":"Asia/Kolkata","population":11034555,"country_id":1269750,"country":"India","admin1":"National Capital Territory of Delhi"},
 {"id":5114824,"name":"Delhi","latitude":42.27814,"longitude":-74.91599,"country_code":"US","timezone":"America/New_York","population":3157,"country":"United States","admin1":"New York","admin2":"Delaware"}, "..."],"generationtime_ms":0.13}
```
— live curl
- `countryCode=IN` filter verified: `name=Pune&count=2&countryCode=IN` returned Pune (18.51957,73.85535, pop 3,124,458, admin1 Maharashtra) then Puneta. `language=hi` verified: Pune returned as "पुणे", country "भारत". — live curl
- **No match / too short:** `name=zzzzqqq` and `name=D` return `{"generationtime_ms":0.03}` with NO `results` key, so code must handle `data.results === undefined`. — live curl
- **Lookup by id:** `GET /v1/get?id=1273294` returns a single object. — live curl
- **Reverse geocoding:** `GET /v1/reverse` -> 404 `{"reason":"Not Found","error":true}`. Not available. — live curl
- **CORS:** browser `fetch()` from https://example.com succeeded (Mumbai result). — browser test
- Shares Open-Meteo free-tier terms (non-commercial, attribution; geocoding data is GeoNames-based, CC BY 4.0 — GeoNames attribution assumed from Open-Meteo docs, not re-verified). — [Terms](https://open-meteo.com/en/terms)

### Inferences
- Disambiguate in the UI with `name, admin1, country_code` (e.g. two "Delhi" results in US). For a India-focused app, default `countryCode=IN` with a toggle, or sort by population.
- Use `timezone` from the result to pass to AQ/forecast calls instead of `auto` if desired.

### Gaps
- Max `count` (docs say up to 100; not tested here).

## 3. Open-Meteo Forecast API (weather + inversion / dispersion proxies)

### Takeaway
Keyless, CORS `*`. `boundary_layer_height` IS available hourly (verified for Delhi) and 925/850 hPa temperatures give a direct inversion proxy. Current weather (temp, humidity, wind, precip, pressure) all verified.

### Cited Findings
- **Request (verified):** `GET https://api.open-meteo.com/v1/forecast?latitude=28.6139&longitude=77.2090&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,wind_speed_10m,wind_direction_10m,wind_gusts_10m,surface_pressure,cloud_cover,is_day&hourly=temperature_2m,boundary_layer_height,precipitation,wind_speed_10m,temperature_850hPa,temperature_925hPa,visibility&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&forecast_days=2&timezone=auto`
- Real `current` (2026-11-28T01:00 IST): `{"temperature_2m":16.3,"relative_humidity_2m":72,"apparent_temperature":16.2,"precipitation":0.0,"wind_speed_10m":3.1,"wind_direction_10m":45,"wind_gusts_10m":4.0,"surface_pressure":994.5,"cloud_cover":0,"is_day":0,"interval":900}`; units: °C, %, mm, km/h, °, hPa. — live curl
- Real hourly `boundary_layer_height` (m) Delhi first 24 h: `[30,30,30,20,15,10,20,25,35,80,165,345,805,910,930,910,15,10,15,35,50,40,35,35]` — shallow (10-35 m) overnight/morning, ~900 m mid-day: exactly the ventilation signal relevant to smog build-up. Also returned `temperature_925hPa` (e.g. 17.3 °C at 05:00 vs `temperature_2m` 14.1 °C, i.e. warmer aloft than at surface = temperature inversion) and `temperature_850hPa`, `visibility` (m; 7600 -> 5520), `wind_speed_925hPa`, `cape`, `lifted_index`, `convective_inhibition` all returned values. — live curl
- Daily: `{"temperature_2m_max":[23.5,22.7],"temperature_2m_min":[13.5,12.9],"precipitation_sum":[0.0,0.0]}`. — live curl
- Rate limit cost for this call: `X-RateLimit-Cost: 2.0` of 600/min. CORS `*`. — live curl

### Inferences
- Simple inversion flag: `temperature_925hPa - temperature_2m > 0` (or small/negative lapse) combined with `boundary_layer_height < ~100-200 m` and low wind (< 5 km/h) = "stagnant / trapped pollution" heuristic. Thresholds are my suggestion, not from a cited source.
- The Delhi night-time wind of 2-3 km/h + BLH 10-30 m + PM2.5 250 is a consistent, demonstrable story for a demo.

### Gaps
- Official docs page for forecast variables (open-meteo.com/en/docs) not fetched; availability relies on live responses. `visibility` and `boundary_layer_height` source model not confirmed.

## 4. OpenAQ API v3

### Takeaway
Requires a free API key (sign-up with account) in header `X-API-Key`; without a key every call returns 401, and browser calls fail CORS. v1/v2 are retired (HTTP 410). Not suitable as a no-login, key-less client-side source; usable only via a serverless proxy holding a key, as a secondary source of station data.

### Cited Findings
- **Verified:** `curl https://api.openaq.org/v3/locations?coordinates=28.6139,77.2090&radius=10000&limit=3` -> HTTP 401 `{"message": "Unauthorized. A valid API key must be provided in the X-API-Key header."}` (no CORS headers on the 401, also on OPTIONS preflight). Browser `fetch` from https://example.com, with and without `X-API-Key` header, threw `TypeError: Failed to fetch` (CORS blocked). — live curl + browser test
- **v2 retired:** `GET /v2/latest?...` -> HTTP 410 `{"message": "Gone. Version 1 and Version 2 API endpoints are retired and no longer available. Please migrate to Version 3 endpoints."}` — live curl
- **Key:** sign up at explore.openaq.org/register; key shown in account settings; header `X-API-Key`; treat like a password. — [OpenAQ API key docs](https://docs.openaq.org/using-the-api/api-key)
- **Free limits:** 60 requests/min and 2,000/hour per key; HTTP 429 "Too many requests" on exceed; repeated abuse may be banned; headers `x-ratelimit-used/limit/remaining/reset`. — [OpenAQ rate limits](https://docs.openaq.org/using-the-api/rate-limits)
- **Nearest stations:** `GET /v3/locations?coordinates=<lat>,<lon>&radius=<m>`; radius max 25,000 m (default 1000); `limit` default 100; `page`; `monitor=true` filters reference-grade; `iso=IN`; `bbox`; `parameters_id`; `order_by` allowed only `id`. Coordinates truncated to 4 decimals. — [OpenAQ locations operation](https://docs.openaq.org/api/operations/locations_get_v3_locations_get)
- **Latest values:** `GET /v3/locations/{locations_id}/latest` returns results with `datetime{utc,local}`, `value`, `coordinates`, `sensorsId`, `locationsId` (params `limit`, `page`, `datetime_min`). The location response lists `sensors[{id,name,parameter{id,name,units,displayName}}]` to map `sensorsId` to pollutant. — [OpenAQ latest operation](https://docs.openaq.org/api/operations/location_latest_get_v3_locations__locations_id__latest_get); [locations resource](https://docs.openaq.org/resources/locations)
- Location objects include `licenses[].attribution` — per-provider attribution must be displayed. — [OpenAQ locations resource](https://docs.openaq.org/resources/locations)

### Inferences
- Two-step station lookup (locations within radius -> latest per location -> map sensorsId to parameter) costs >= 2 calls per user query; pick nearest by `distance` or own haversine since `order_by` only supports id.
- For a "judge-friendly, no login" deployment, a hidden key in a serverless function is OK for the builder but adds setup; treat OpenAQ as optional enhancement.

### Gaps
- Could not test v3 responses (no key; I did not create an account on the user's behalf). Response shape above is from docs only.
- `limit` maximum not documented on the pages fetched. Whether a valid key makes the API CORS-friendly was not verifiable (CORS headers absent on 401; unknown with valid key).
- India coverage of OpenAQ (CPCB feed present?) not verified.

## 5. WAQI / aqicn.org API

### Takeaway
Token required (free, but registered via aqicn.org/data-platform/token). CORS is `*`, so a browser call works technically, but a token would be exposed in client code and the terms forbid caching/redistribution and paid use; the public `demo` token only returns Shanghai data for feed lookups. Good secondary station-based source for India (it carries CPCB station data) if the builder is willing to register a token and put it in a serverless proxy.

### Cited Findings
- **No token:** `GET https://api.waqi.info/feed/delhi/` -> `{"status":"error","data":"Invalid key"}`. — live curl
- **Demo token behaviour (verified):** `https://api.waqi.info/feed/geo:28.6139;77.2090/?token=demo` and `/feed/delhi/?token=demo` BOTH returned Shanghai (aqi 158, idx 1437, geo 31.20,121.45) — demo token ignores the requested location for feeds. `search/?keyword=delhi&token=demo` did work and returned real Indian stations (e.g. uid 8190 BTM Bangalore, aqi "93") — i.e. search is not locked to Shanghai, but results shown were Bangalore even for "delhi" keyword, so treat demo as unreliable. `v2/map/bounds?...&token=demo` -> `{"status":"error","data":"Invalid key"}`. — live curl
- **Response shape (live, trimmed):**
```json
{"status":"ok","data":{"aqi":158,"idx":1437,"attributions":[{"url":"https://waqi.info/","name":"World Air Quality Index Project"}],
 "city":{"geo":[31.2047,121.4489],"name":"Shanghai (上海)","url":"https://aqicn.org/city/shanghai"},"dominentpol":"pm25",
 "iaqi":{"co":{"v":8.2},"h":{"v":68.5},"no2":{"v":30.2},"o3":{"v":19.5},"p":{"v":1022},"pm10":{"v":93},"pm25":{"v":158},"so2":{"v":6.1},"t":{"v":13},"w":{"v":2.5}},
 "time":{"s":"2026-11-28 01:00:00","tz":"+08:00","iso":"2026-11-28T01:00:00+08:00"},
 "forecast":{"daily":{"pm25":[{"avg":162,"day":"2026-11-26","max":174,"min":138}],"pm10":[...],"o3":[...],"uvi":[...]}}}}
```
Note `aqi` is the US-EPA-scale AQI, not CPCB; `iaqi.*.v` are individual-pollutant AQI sub-values (not raw µg/m³). — live curl; docs: [aqicn.org/api](https://aqicn.org/api/)
- **CORS (verified):** `access-control-allow-origin: *`; browser `fetch` from https://example.com with `token=demo` succeeded. — live curl + browser test
- **Token/limits/terms:** own token required ("A valid key must be used"); all APIs "provided for free"; default quota 1,000 requests/second, no daily limit stated; attribution to World Air Quality Index Project "as well as originating EPA is mandatory"; data may not be sold, used in paid apps/services, or redistributed as cached/archived data; public use by for-profit companies needs explicit agreement, non-profits must notify by email; terms may change without notice. — [aqicn.org/api](https://aqicn.org/api/)
- **Endpoints named:** geo (lat/lng or IP) feed, city/station feed (`/feed/<city>/`, `/feed/@idx/`), station search by name, stations within map bounds; AQ forecast 3-8 days. Verified paths in live tests: `/feed/geo:lat;lng/`, `/feed/<name>/`, `/search/?keyword=`, `/v2/map/bounds`. — [aqicn.org/api](https://aqicn.org/api/); live curl

### Inferences
- Token registration is a hard stop for "no login/no key". Only usable if the builder registers once and stores the token (serverless env var); do not expose in the frontend repo.
- The no-caching clause means a serverless proxy should not persist responses beyond short-lived pass-through.

### Gaps
- Could not fetch `aqicn.org/json-api/doc/` (tool error), so exact documented rate limits/params beyond the API landing page are unconfirmed.
- Token issuance flow (email verification) not tested.

## 6. Other sources

### Takeaway
CPCB open data via data.gov.in needs a free-account API key (no-key call fails); IQAir needs a key; for browser geolocation -> place name, BigDataCloud client endpoint works keyless with CORS and is explicitly meant for this use, with Nominatim as backup under strict policy. Open-Meteo also has no reverse geocoder, so one of these is needed.

### Cited Findings
**CPCB via data.gov.in**
- `GET https://api.data.gov.in/resource/3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69?format=json&limit=2` without key -> HTTP 400 `{"error": "Authorization field missing"}`. — live curl (resource id taken from a third-party blog; confirmed it exists as an endpoint behind the gateway but dataset identity not independently confirmed)
- Dataset "Real time Air Quality Index from various locations": hourly CPCB station data (SO2, NO2, PM10, PM2.5, CO, O3), key via data.gov.in login > account dashboard; API does not provide historical values. A different data.gov.in resource ("sameer national air quality index") is documented as having no API. — [data.gov.in resource page](https://data.gov.in/resource/real-time-air-quality-index-various-locations) (via search snippet); third-party blog [listendata](https://www.listendata.com/2022/07/pollution-in-india-real-time-aqi-data.html?m=1)
- CEEW: CPCB live data (15 min updates) goes through no censoring/QA, unlike archived data. — [CEEW blog](https://www.ceew.in/blogs/indias-air-pollution-democratising-air-quality-data)

**IQAir / AirVisual**
- `GET https://api.airvisual.com/v2/nearest_city?lat=28.6&lon=77.2` without key -> HTTP 400 `{"status":"fail","data":{"message":"incorrect_api_key"}}`. Key required. — live curl

**Nominatim (OSM) reverse geocoding**
- Verified: `GET https://nominatim.openstreetmap.org/reverse?lat=28.6139&lon=77.2090&format=jsonv2&zoom=14&addressdetails=1` with a custom User-Agent -> 200: `{"licence":"Data © OpenStreetMap contributors, ODbL 1.0...","type":"suburb","name":"Raisina Hill","display_name":"Raisina Hill, New Delhi, Delhi, 110001, India","address":{"suburb":"Raisina Hill","city":"New Delhi","state_district":"New Delhi","state":"Delhi","postcode":"110001","country":"India","country_code":"in"}}`. — live curl
- Without a User-Agent -> HTTP 403 "Access denied. See https://operations.osmfoundation.org/policies/nominatim/"; a fake `Mozilla/5.0` UA with Origin/Referer from curl also got 403. Browser `fetch()` from https://example.com (real browser UA + Referer) returned 200 with data; responses carry `access-control-allow-origin: *`. — live curl + browser test
- Policy: absolute max 1 request/second for the whole app; valid identifying Referer or User-Agent required; attribution (ODbL) required; cache results; no client-side autocomplete; no periodic/bulk or grid reverse queries; apps must be able to switch it off; access can be withdrawn without notice. User-triggered requests at moderate volume are OK. — [OSMF Nominatim policy](https://operations.osmfoundation.org/policies/nominatim/)

**BigDataCloud free client-side reverse geocoding**
- Verified: `GET https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=28.6139&longitude=77.2090&localityLanguage=en` -> 200, `access-control-allow-origin: *`, no key; browser `fetch` from https://example.com succeeded. Response (trimmed): `{"latitude":28.6139,"longitude":77.209,"countryName":"India","countryCode":"IN","principalSubdivision":"Delhi","principalSubdivisionCode":"IN-DL","city":"New Delhi","locality":"New Delhi","postcode":"","plusCode":"7JWVJ675+HJ","localityInfo":{"administrative":[...]}}`. — live curl + browser test
- Fair-use policy: only for converting the *current* coordinates the user's device shared via Geolocation API, called from that same client; passing stored/third-party coordinates or calling from a server is forbidden (IP can be banned, HTTP 402); no numeric rate limit stated; no attribution requirement stated on the policy page. — [BigDataCloud fair use](https://www.bigdatacloud.com/support/fair-use-policy-for-free-client-side-reverse-geocoding-api)

### Inferences
- BigDataCloud fits the "browser geolocation -> city label" case best (keyless, permitted, no 1 req/s limit). Do NOT use it for searched-city coordinates (stored/other coordinates) — use Open-Meteo's geocoding result name directly in that case.
- Nominatim as fallback only; call once per geolocation fix and cache; keep UI attribution "© OpenStreetMap contributors".

### Gaps
- IQAir community-tier limits not verified (needs account; I recall a small free quota but have no cited source).
- Data.gov.in API key obtaining flow, rate limits and the live response sample not tested (requires account). Hourly freshness in Nov 2026 unverified.
- BigDataCloud attribution requirement: none stated on the policy page, but their ToS were not read.

## 7. Recommended primary + fallback architecture (no login, no paid plan)

### Takeaway
Primary: Open-Meteo (geocoding + air-quality + forecast), all keyless and CORS-open so a purely static front end can call them directly. Compute CPCB AQI client-side from 24 h PM averages. Use BigDataCloud (fallback Nominatim) for geolocation naming. Optional enrichment via WAQI/OpenAQ only behind a serverless proxy with a registered key.

### Cited Findings
- All three Open-Meteo hosts and BigDataCloud, Nominatim, WAQI return `access-control-allow-origin: *` and worked in a real-browser `fetch`; OpenAQ v3 did not (401 without CORS headers). — browser test (this research)
- Open-Meteo free-tier budget: 600/min, 5,000/h, 10,000/day per IP and application; weighted by cost header. — [Terms](https://open-meteo.com/en/terms)

### Inferences (recommended design)
1. **Primary data path (browser-direct, zero keys):**
   - City search: `geocoding-api.open-meteo.com/v1/search?name=<q>&count=5&countryCode=IN` (debounce 300 ms, min 2 chars, handle missing `results`).
   - Geolocation: `navigator.geolocation` -> lat/lon -> BigDataCloud `reverse-geocode-client` for a label (fallback: Nominatim with caching; final fallback: show "Your location (28.61, 77.21)").
   - AQ: one call with `current=us_aqi,european_aqi,pm2_5,pm10,nitrogen_dioxide,ozone,sulphur_dioxide,carbon_monoxide` and `hourly=pm2_5,pm10,us_aqi` with `past_days=1&forecast_days=3&timezone=auto` (past day gives the 24 h window for CPCB average and trend charts).
   - Weather/dispersion: `api.open-meteo.com/v1/forecast` with `current=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,precipitation` and `hourly=boundary_layer_height,temperature_925hPa,temperature_2m,wind_speed_10m,precipitation`.
   - Fire both Open-Meteo calls in parallel with `Promise.allSettled` so weather failure does not block AQ.
2. **Graceful degradation:**
   - Cache last successful response per rounded lat/lon (2 decimals) in `localStorage` with timestamp; on network/429/5xx show cached data with "Last updated HH:MM (offline/stale)" banner; honour `retry-after` header on 429 and back off.
   - Ship a small bundled JSON snapshot for a few Indian cities (e.g. Delhi, Mumbai, Bengaluru, Kolkata, Chennai) so the demo still renders if everything is down; mark clearly as "sample data".
   - If forecast API fails: hide the weather/inversion panel but keep AQ; if AQ fails: optionally try a serverless proxy for WAQI/OpenAQ; else show cached/sample.
   - Optional: a thin Cloudflare Worker / serverless function proxying Open-Meteo with edge caching (60-300 s) protects against per-IP limits on shared hosts (Open-Meteo terms say Vercel/Netlify shared IPs may hit limits sooner; Cloudflare Workers recommended). Not needed for a judging demo of light traffic when called direct from users' browsers (limits then apply per visitor IP).
3. **Optional secondary (needs registration):** WAQI via serverless function with token in env; pass-through only (no storing, per terms); display "World Air Quality Index Project" + originating EPA attribution. OpenAQ v3 similarly via function (60/min, 2,000/h). CPCB via data.gov.in only if a key is registered.
4. **Attribution footer:** "Air quality: Open-Meteo.com / Copernicus CAMS (CC BY 4.0); Geocoding: Open-Meteo / GeoNames; Reverse geocoding: BigDataCloud or © OpenStreetMap contributors; CPCB AQI computed locally using CPCB breakpoints, not an official CPCB reading." Keep the non-commercial constraint in mind (no ads/subscriptions).
5. **Display caveats:** show "modelled (CAMS, ~45 km)" label; explain US AQI vs CPCB AQI difference; US AQI from Open-Meteo is a 24 h average for PM, so also show raw PM2.5.

### Gaps
- No live station-based, key-less India source was found: every station-based option (OpenAQ, WAQI, CPCB/data.gov.in, IQAir) needs a key or token. So the key-less path is model-based only.
- Did not stress-test free limits or measure real browser latency/uptime; Open-Meteo offers no SLA (terms disclaim availability).
