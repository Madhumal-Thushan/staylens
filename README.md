# StayLens

Find a place to stay (hotel, villa, cabana, guest house) and see how it scores
on location, rooms and facilities.

**Status:** step 1 of 3. The app runs on invented sample places and reviews.
No Google data, accounts or AI yet; "Ask AI" matches keywords for now.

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

## Next

2. Live Google places (needs a Google Cloud key and a Supabase project).
3. Sign-in, reviews and AI scoring (needs a Claude API key).
