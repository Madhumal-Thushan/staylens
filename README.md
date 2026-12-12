# StayLens

Find a place to stay (hotel, villa, cabana, guest house) and see how it scores
on location, rooms and facilities.

**Status:** step 2 of 3 is deployed but waiting for a Google key. Without settings the app runs
on invented sample places. No AI yet; "Ask AI" matches keywords.

## Run it

```
cd mobile
npm install
npm start
```

Scan the QR code with Expo Go on your phone, or press `w` to open it in a browser.

```
npm test
```

## Layout

- `mobile/` - the Expo (React Native) app
- `design/` - screen mockups from the design canvas (they need the canvas runtime to render)
- `docs/superpowers/specs/` - the design
- `docs/google-constraints.md` - why AI scores use only StayLens reviews

## Connect live Google places

1. In Google Cloud, turn on billing, enable **Places API (New)**, create a key
   restricted to it, and set daily quota limits.
2. Create a Supabase project, apply `supabase/migrations/`, deploy the `places` function.
3. Add the Google key as the function secret `GOOGLE_PLACES_API_KEY`. Never commit it.
4. Copy `mobile/.env.example` to `mobile/.env` and fill in the project URL and anon key.

The function tests run with `npx deno test supabase/functions`.

## Next

3. Sign-in, shared reviews and AI scoring (needs a Claude API key).
