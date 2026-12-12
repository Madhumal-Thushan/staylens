# Design notes

Copied from the design canvas (draft name: StayScout) on 2026-12-12.
These are the original planning notes, not yet checked against Google's limits.
See [google-constraints.md](google-constraints.md).

## SEARCH

- Near me (GPS) or pick area on map
- Search by name: hotel / villa
- Type chips: Hotel, Villa, Cabana, Guest house
- Recent searches (stored on device)
→ Nearby Search / Text Search via Edge Function

## RESULTS

- List ⇄ Google map toggle
- Card: photo, Google rating, review count, quick AI badge
- Sort: rating, distance
- Filter: min rating, type
- Only place_id is stored long term

## PLACE DETAIL

- Photo carousel + Google attribution
- AI verdict: Location / Room / Facilities (1–5, or 'Not enough info')
- 'Based on 5 of N reviews' confidence
- Pros / cons + summary
- Original 5 reviews + Open in Google Maps
- Analysis generated on open, cached briefly

## SAVED

- Favourites = place_ids in Supabase
- Details re-fetched live on open
- Compare 2 places side by side (later)

## FILTERS (opened from Results)

- Type: Google place type + name/text match
- Stay as: Entire place / Private room — AI-detected
- Must have: Pool, Breakfast, Parking, Wi-Fi — AI-detected from reviews & photos, shown as 'likely'
- Rating + distance: direct from Google
- No guest count / availability: Google doesn't provide it

## ASK AI (own tab, separate from filter search)

1. User types area + a sentence
2. Edge Function: Text Search finds candidate stays in the area (~20)
3. Claude reads each place's 5 reviews + location, extracts the asks (private pool, sea view, quiet…) and scores fit
4. Returns ranked list with match % and evidence per ask
- Unknown ≠ no: shown as '?'
- Cost: ~20 places per query, so cache briefly and limit free use
