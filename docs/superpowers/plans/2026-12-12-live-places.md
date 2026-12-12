# StayLens step 2: live Google places

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox syntax.

**Goal:** Real places, photos, Google reviews and an Android map, with the Google key kept on the server.

**Architecture:** A Supabase Edge Function `places` is the only thing that calls
Google. The app reads an async `StayData` with two versions: `sample` (default)
and `live` (used when the Supabase settings are present). Google content is held
in memory only.

**Tech Stack:** Places API (New), Supabase Edge Functions (Deno) and Postgres,
expo-location, react-native-maps. No AI in this step.

**Spec:** [design](../specs/2026-12-12-staylens-design.md)

## Global Constraints

- The Google key exists only as the Supabase secret `GOOGLE_PLACES_API_KEY`.
- Never write Google names, addresses, ratings, photos, coordinates or reviews to disk or database. Keep only `place_id`.
- Never derive a tag or score from Google content. Place cards show Google's own type label.
- Every screen with Google content shows the text "Google Maps"; photos and reviews credit their author and link to the source; reviews say "Sorted by relevance".
- Google places are plotted only on a Google map. No map on web or iOS in this step.
- Photos load only on the place page, never in lists.
- Daily caps, all users together: 30 searches, 30 place pages, 60 summaries, 30 photos. Per caller: 20 searches a day.
- Sample mode keeps working with no settings, and all tests run in it.

## Cost

| Call | Google tier | Free each month | Then, per 1,000 |
|---|---|---|---|
| Search | Text / Nearby Search Enterprise (ratings) | 1,000 | $35 |
| Place page | Details Enterprise + Atmosphere (reviews) | 1,000 | $25 |
| Saved list item | Details Enterprise | 1,000 | $20 |
| Photo | Place Photo | 1,000 | $7 |

From the [pricing page](https://developers.google.com/maps/billing-and-pricing/pricing), read 2026-12-12.
Billing must be on. The daily caps aim to stay inside the free amounts.

## Before Task 5 (owner)

1. Google Cloud project with billing; enable **Places API (New)**.
2. Create a key restricted to that API. Set daily quota limits in the console.
3. Approve creating a new Supabase project for StayLens.
4. Paste the key into that project's Edge Function secrets yourself. It never goes in chat or the repo.

Tasks 1 to 4 need none of this.

## Change to the design

Google has no "villa" or "cabana" place type. Choosing one adds the word to the
Google search instead of the app guessing from names. `Hotel` and `Guest house`
filter on Google's types.

## Review Focus

- Location permission refused: text search still works, distance is left out.
- Google or the function fails, or the phone is offline: message and "Try again"; saved ids are not lost.
- Daily cap reached: says so plainly, not a generic error.
- A place with no rating, photo or reviews: page renders without blanks or "undefined".
- A saved `place_id` that no longer exists: shown as unavailable with a remove button.
- A new search starts before the last one returns: the old result is ignored.

### Task 1: Async data

**Files:** Modify `mobile/src/data/{source,sample}.ts`, `mobile/src/domain/{types,rules}.ts`, all screens using places. Create `mobile/src/data/useLoad.ts`. Test `mobile/__tests__/load.test.tsx`, existing tests.

**Produces:**
- `Place { id; name; typeLabel: string; googleTypes: string[]; area; googleRating: number|null; googleRatingCount: number; location: {lat,lng}; distanceKm: number|null; tint }`
- `PlaceDetails { place; googleReviews: GoogleReview[]; photo: {uri; author; authorUri} | null; mapsUri: string }`
- `GoogleReview { author; authorUri; avatarUri; stars; text; when; uri }`
- `SearchParams { query: string; types: StayType[]; near: {lat,lng}|null; radiusKm: number }`
- `StayData { kind: 'sample'|'live'; search(p: SearchParams); summary(id): Promise<Place|null>; details(id): Promise<PlaceDetails|null> }`
- `useLoad<T>(load: () => Promise<T>, deps): { data?: T; error?: DataError; loading: boolean; retry(): void }`
- `DataError { kind: 'offline'|'limit'|'failed' }`
- Rules: a `null` distance passes the distance filter and sorts last; a `null` rating passes only "Any" and sorts last.

- [ ] Tests: `useLoad` ignores a stale result and recovers on retry; filter rules for `null` distance and rating; a missing saved place shows "Remove". Fail, implement, pass, commit.

### Task 2: Edge Function `places`

**Files:** Create `supabase/functions/places/{index,core}.ts`, `supabase/functions/places/core_test.ts`, `supabase/migrations/0001_usage.sql`.

**Produces:**
- `POST /functions/v1/places` with `{action:'search', ...SearchParams} | {action:'summary'|'details', id}`; returns `Place[]`, `Place`, `PlaceDetails`; errors `400 {error:'bad_request'}`, `404 {error:'not_found'}`, `429 {error:'limit'}`, `502 {error:'upstream'}`.
- `core.ts` (no Deno APIs): `parseRequest(body)`, `searchCall(params): {url, body, fieldMask}`, `toPlace(google, near)`, `toDetails(google, photoUri)`.
- `near` set and `query` empty: `searchNearby` with lodging types; otherwise `searchText`. Radius at most 50,000 m; 20 results; no paging.
- Photo: fetched inside `details` with `skipHttpRedirect=true`, `maxWidthPx=800`, returning `photoUri`.
- SQL: table `api_usage(day date, caller text, action text, count int)` with row-level security and no policies; function `take_quota(caller, action, per_caller, total) returns boolean`. `caller` is a salted hash of the IP, kept 2 days.

- [ ] Tests: bad bodies rejected (unknown action, query over 100 characters, radius out of range, id with `/`); nearby vs text choice; field masks exactly as tiers above; place with no rating or photo maps to `null`; results outside lodging types dropped.
- [ ] Run `npx deno test supabase/functions`: fail, implement, pass, commit.

### Task 3: Live source and Google display rules

**Files:** Create `mobile/src/data/{live,index}.ts`, `mobile/src/ui/Attribution.tsx`, `mobile/.env.example`. Modify `PlaceScreen`, `ResultsScreen`, `SavedScreen`, `AskScreen`, `AppState.tsx`. Test `mobile/__tests__/live.test.ts`, `attribution.test.tsx`.

**Produces:** `createLive(url, key, fetcher = fetch): StayData`; `data` chosen from `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY`.

- In live mode no sample reviews or verdicts appear; places show "No reviews yet".
- Saved screen uses `summary`; place page uses `details`.
- Ask AI in live mode searches the typed area and ranks only places with 3 StayLens reviews.
- Search screen links Google's Terms and Privacy Policy, which Google requires.

- [ ] Tests: status codes and network failure map to `DataError` kinds; place page shows author credits, "Sorted by relevance" and "Google Maps". Fail, implement, pass, commit.

### Task 4: Location and map

**Files:** Create `mobile/src/data/location.ts`, `mobile/src/ui/PlacesMap.tsx` and `PlacesMap.web.tsx`. Modify `SearchScreen`, `ResultsScreen`, `app.json`. Install `expo-location`, `react-native-maps` with `npx expo install`.

**Produces:** `currentLocation(): Promise<{lat,lng}|null>` (null when refused or unavailable); `PlacesMap({ places, onOpen })`, and `mapAvailable: boolean` (Android, or sample mode).

- [ ] Tests: refused permission leads to results by text with no distances; the Map chip is hidden when `mapAvailable` is false. Fail, implement, pass, commit.

### Task 5: Deploy and verify (needs the owner steps)

- [ ] Create the Supabase project, apply the migration, deploy the function.
- [ ] Put the project URL and publishable key in `mobile/.env` (ignored by git).
- [ ] One real search, place page and saved list; check the Google usage console matches the calls expected.
- [ ] Check the advisors for security warnings. Open the Android map in Expo Go.
- [ ] README update, commit, push.
