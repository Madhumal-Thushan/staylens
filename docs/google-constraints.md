# Google Maps Platform limits that affect the design

Checked 2026-12-12. Not legal advice; re-read the terms before launch.

## Terms of Service, section 3.2.3
Source: https://cloud.google.com/maps-platform/terms

- (a) No scraping: no storing or copying of business names, addresses or user reviews.
- (b) No caching, except what the Service Specific Terms allow (place_id may be kept).
- (c) No creating content from Google Maps Content.

(c) appears to rule out the planned AI verdict and "Ask AI" match scores if they
are generated from Google reviews or photos by our own model.

The terms have separate wording for EEA customers, which was not checked.

## Reviews
Places API (New) returns at most 5 reviews per place, sorted by relevance.
The "newest" sort exists only in the legacy API. The design's "latest reviews"
wording does not match this.

- https://developers.google.com/maps/documentation/places/web-service/reference/rest/v1/places
- https://developers.google.com/maps/documentation/places/web-service/policies

## Open decision
Where the AI verdict comes from. Nothing is built until this is settled.
