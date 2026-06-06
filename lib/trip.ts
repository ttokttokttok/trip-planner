import { ApifyClient } from "apify-client";

const client = new ApifyClient({ token: process.env.APIFY_TOKEN });

export type Place = {
  name: string;
  category: string;
  rating: number | null;
  reviews: number | null;
  image?: string;
  ranking?: string;
  address?: string;
  url?: string;
  description?: string;
  lat?: number;
  lng?: number;
};

export type Trip = {
  destination: string;
  stays: Place[];
  doing: Place[];
  eating: Place[];
};

type Row = Record<string, unknown>;
const str = (v: unknown): string => (v == null ? "" : String(v));
const numOrNull = (v: unknown): number | null => {
  if (v == null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

function toPlace(r: Row): Place {
  return {
    name: str(r.name),
    category: str(r.category) || str((r.subcategories as string[])?.[0]),
    rating: numOrNull(r.rating),
    reviews: numOrNull(r.numberOfReviews ?? r.reviews),
    image: str(r.image) || undefined,
    ranking: str(r.rankingString) || undefined,
    address: str(r.address) || undefined,
    url: str(r.webUrl ?? r.website) || undefined,
    description: str(r.description) || undefined,
    lat: numOrNull(r.latitude) ?? undefined,
    lng: numOrNull(r.longitude) ?? undefined,
  };
}

const byRating = (a: Place, b: Place) => (b.rating ?? 0) - (a.rating ?? 0);

// `maxItemsPerQuery` is a TOTAL cap and the Actor returns restaurants first, so a
// single combined call yields only restaurants. We run one typed call per bucket
// in parallel and assign by source (not by the item's `type` string).
async function fetchType(
  destination: string,
  flag: "includeHotels" | "includeAttractions" | "includeRestaurants",
): Promise<Place[]> {
  try {
    const run = await client.actor("maxcopell/tripadvisor").call(
      {
        query: destination,
        maxItemsPerQuery: 6,
        includeHotels: flag === "includeHotels",
        includeAttractions: flag === "includeAttractions",
        includeRestaurants: flag === "includeRestaurants",
        includeTags: false,
        includeNearbyResults: false,
      },
      { timeout: 150 },
    );
    const { items } = await client.dataset(run.defaultDatasetId).listItems();
    return (items as Row[]).map(toPlace).filter((p) => p.name).sort(byRating).slice(0, 6);
  } catch {
    return [];
  }
}

export async function planTrip(destination: string): Promise<Trip> {
  const [stays, doing, eating] = await Promise.all([
    fetchType(destination, "includeHotels"),
    fetchType(destination, "includeAttractions"),
    fetchType(destination, "includeRestaurants"),
  ]);
  return { destination, stays, doing, eating };
}
