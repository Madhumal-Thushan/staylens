# StayLens design

2026-12-12. Status: waiting for approval.

## Intent

Help someone choose a place to stay (hotel, villa, cabana, guest house) by showing
how it does on **location, rooms and facilities**, instead of one star number.
Google finds the places. StayLens's own reviewers supply the opinions that AI reads.

## Goals

- Search near me or by area or name, and see results as a list or on a map.
- A place page with area scores, summary, pros and cons, built from StayLens reviews.
- Signed-in users write reviews.
- Ask AI: describe the stay you want and get a ranked list with evidence.
- Save places.

## Non-goals

Booking, prices, availability, guest counts, side-by-side compare, a web version.

## Anti-goals

- Any Google Maps content reaching an AI model, or being turned into new content.
- A score that looks confident when there is little or nothing behind it.

## Rules from Google

See [google-constraints.md](../../google-constraints.md). The app must:

- Keep only `place_id` long term. Names, ratings, photos and Google reviews are
  fetched when shown.
- Show Google content with attribution, on a Google map when it is on a map.
- Never send Google names, addresses, reviews, photos or coordinates to a model,
  and never derive a score or tag from them.

## Approaches

**Where scores come from**

1. StayLens's own reviews. Keeps scores and Ask AI; starts empty. **Chosen.**
2. Google's own review summary. Less work; no area scores or match ranking.
3. AI over Google reviews, as first drawn. Likely breaks the terms.

**How the app is built**

- Expo (React Native): one codebase for iPhone and Android. **Builder's pick.**
- Flutter: also one codebase, but a second language beside the TypeScript backend.
- Web app: easiest to share, but it is not the phone app that was drawn.

## Screens

The mockups in `design/` are the visual reference, renamed to StayLens.

| Screen | Changes from the mockup |
|---|---|
| Search | Subtitle no longer says Google reviews are read. |
| Results | Area score chips come from StayLens reviews; "No reviews yet" otherwise. |
| Filters | Type, rating and distance use Google data at the moment of search. Pool, breakfast, parking, Wi-Fi and entire place come from StayLens reviews. |
| Place detail | Verdict says "Based on N StayLens reviews". StayLens reviews and Google reviews are separate sections. Adds "Write a review". "Latest reviews" becomes "Reviews from Google". |
| Write a review (new) | Overall stars, text, and optional yes / no / not sure for each must-have. |
| Ask AI | Ranks only places with StayLens reviews. Walking distance claims are dropped. Says how many places had reviews. |
| Saved | No compare box. |

## Rules

- Google has no villa or cabana place type: choosing one adds the word to the
  Google search.
- A verdict needs at least **3 reviews**. Below that: "Not enough reviews yet",
  with the reviews themselves still listed. Ask AI uses the same threshold.
- Each area score is 1 to 5, or "Not enough info" if no review speaks about it.
- One review per user per place; editable. Each review has a report button, and
  reported reviews are hidden until checked.
- A must-have filter keeps places with no information, lists them last and marks
  them "?". Unknown is not the same as no.
- Verdicts are recalculated when a place's reviews change, and stored.
- Ask AI needs sign-in and is limited to 10 questions per user per day.

## Parts

- **App** (Expo, TypeScript): screens read from one data interface with two
  versions, sample and live.
- **Supabase**: sign-in by email code; tables for reviews, verdicts, saved
  `place_id`s and reports, with row-level security.
- **Edge Functions**: Google Places proxy (keeps the key off the phone), verdict
  builder, Ask AI. Model calls use Claude.

## Errors

No location permission: search by text instead. No network or Google failure:
message and retry. Verdict or Ask AI failure: the rest of the page still works.

## Build order

1. **App on sample data.** All screens, navigation, filters, saved places,
   review form. Needs no keys or accounts.
2. **Live places.** Supabase project and Google Places.
3. **Reviews and AI.** Sign-in, reviews, verdicts, Ask AI.

Each step gets its own plan. Sample places and reviews are invented and labeled
"Sample" in the app.

## Testing

Unit tests for filtering, sorting and the threshold rules. Screen tests for the
main flows. In step 3, a test that the model prompt is built only from StayLens
data.

## Needed from the owner (steps 2 and 3)

A Google Cloud key with billing, a Supabase project, a Claude API key. An iPhone
build with Google maps needs a cloud build and an Apple developer account;
Android can be tested from this Windows machine.

## Left to the builder

Folder layout, libraries, exact wording, the Claude model, sample content.
