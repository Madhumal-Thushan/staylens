# StayLens step 1: app on sample data

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox syntax.

**Goal:** Every StayLens screen working on invented sample data, with no keys or accounts.

**Architecture:** Pure rule functions in `src/domain`, data behind a `StayData`
interface (`sample` now, `live` in step 2), one state provider persisted on the
device, thin screens.

**Tech Stack:** Expo 58, TypeScript, React Navigation, AsyncStorage, Jest
(jest-expo), React Native Testing Library. react-native-web for checking in a browser.

**Spec:** [design](../specs/2026-12-12-staylens-design.md)

## Global Constraints

- Verdict needs at least 3 visible reviews: "Not enough reviews yet".
- Area score 1 to 5, or "Not enough info".
- One review per user per place, editable. Reported reviews are hidden.
- Must-have filters keep unknown places, last, marked "?".
- Sample places and reviews are invented and labeled "Sample".
- Ask AI ranks only places with 3 or more reviews and says how many had them.
- App code lives in `mobile/`.

## Review Focus

- Search that matches nothing: empty state, no crash.
- Damaged saved data on the device: app starts with defaults.
- Blank or very short review text: not accepted.
- Reporting a review drops a place below 3: verdict disappears.
- Ask AI sentence with nothing recognised: says so instead of ranking.

### Task 1: Rules and sample data

**Files:** `src/domain/types.ts`, `src/domain/rules.ts`, `src/data/source.ts`,
`src/data/sample.ts`, `__tests__/rules.test.ts`

**Produces:**
- `visibleReviews(reviews, placeId, reported): Review[]`
- `verdictFor(place, visible): {kind:'few',count} | {kind:'pending'} | {kind:'ready',verdict,count}`
- `featureOf(visible, key): 'yes'|'no'|'unknown'`
- `applyFilters(places, reviews, reported, filters, query): {place, unknown: FeatureKey[]}[]`
- `askPlaces(sentence, places, reviews, reported): {asks, checked, matches: {place, pct, checks}[]}`
- `validateReview({stars, text}): string | null` (text at least 20 characters after trimming)
- `StayData { places(): Place[]; reviews(): Review[]; googleReviews(placeId): GoogleReview[] }`

- [ ] Write tests for each rule and Review Focus lines 1, 3, 4, 5; run `npm test`, expect failure.
- [ ] Implement; run `npm test`, expect pass. Commit.

### Task 2: State

**Files:** `src/state/AppState.tsx`, `__tests__/state.test.ts`

**Produces:** `loadState(raw: string | null): Persisted`, `upsertReview(list, review): Review[]`,
`useApp()` with `saved, toggleSaved, reported, report, reviews, addReview, filters, setFilters, query, setQuery, recent`.

- [ ] Tests: damaged JSON and wrong shapes give defaults; second review by the same user replaces the first. Fail, implement, pass, commit.

### Task 3: Screens and navigation

**Files:** `App.tsx`, `src/ui/theme.ts`, `src/ui/components.tsx`,
`src/screens/{Search,Results,Filters,Place,WriteReview,Ask,Saved}Screen.tsx`, `__tests__/app.test.tsx`

Tabs Search, Ask AI, Saved; Results, Filters, Place, WriteReview on a stack.
Look follows `design/` (accent `#0F6E5A`, background `#F6F7F5`, ink `#17201C`).
The map is a labeled placeholder with pins.

- [ ] Tests: search to results to place; a few-review place shows "Not enough reviews yet"; saving shows in Saved; a submitted review appears; Ask AI lists matches. Fail, implement, pass, commit.

### Task 4: Verify and push

- [ ] `npm test`, `npx tsc --noEmit`, `npx expo export --platform android` all succeed.
- [ ] Click through every screen in the web preview.
- [ ] README says how to run it. Commit and push.
