# ✈️ Trip Planner

Name a destination and get a **trip-in-a-box** — top-rated stays, things to do, and places to
eat, with photos and ratings, assembled in seconds. Scraped on demand with
[Apify](https://apify.com).

One of the [Apify example apps](../README.md): a small, real, cloneable product built on a
ready-made Actor.

## How it works

```
"Lisbon"
  → maxcopell/tripadvisor (server-side, token stays secret)
      one call returns hotels + attractions + restaurants, with images, ratings, rankings
  → grouped into 🏨 stays · 🎟️ things to do · 🍽️ where to eat, sorted by rating
```

A single Actor returns a whole itinerary's worth of data — hotels, attractions, and
restaurants — so the trip comes together in one shot.

> **Swap-in:** want Airbnb stays instead of hotels? `tri_angle/airbnb-scraper` works too — but it
> has no result cap and is slow, so this demo uses Tripadvisor's hotels for a snappy, reliable
> experience. Add a Google Maps Actor for a pinned map.

## Run it locally

```bash
npm install
cp .env.example .env.local        # add your APIFY_TOKEN
npm run dev                        # → http://localhost:3006
```

## Files

| Path | Role |
|------|------|
| `app/page.tsx` | The UI: destination input, three itinerary sections. |
| `app/api/plan/route.ts` | Runs the Actor, caches per destination. |
| `lib/trip.ts` | Buckets results into stays / doing / eating, sorts by rating. |
| `components/PlaceCard.tsx` | A single photo card. |

> ⚠️ Actors are paid per run. Results are cached per destination for an hour.
