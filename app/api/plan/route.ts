import { planTrip } from "@/lib/trip";

export const runtime = "nodejs";
export const maxDuration = 300;

const CACHE = new Map<string, { at: number; data: unknown }>();
const TTL_MS = 1000 * 60 * 60;

export async function POST(req: Request) {
  if (!process.env.APIFY_TOKEN) {
    return Response.json({ error: "APIFY_TOKEN is not set on the server." }, { status: 500 });
  }
  const body = (await req.json().catch(() => ({}))) as { destination?: string };
  const destination = String(body.destination ?? "").trim();
  if (!destination) return Response.json({ error: "Enter a destination." }, { status: 400 });

  const key = destination.toLowerCase();
  const hit = CACHE.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) {
    return Response.json({ ...(hit.data as object), cached: true });
  }

  try {
    const trip = await planTrip(destination);
    CACHE.set(key, { at: Date.now(), data: trip });
    return Response.json(trip);
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : "Planning failed." }, { status: 502 });
  }
}
