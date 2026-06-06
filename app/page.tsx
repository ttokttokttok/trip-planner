"use client";

import { useState } from "react";
import { PlaceCard } from "@/components/PlaceCard";
import type { TripResponse } from "@/components/types";
import type { Place } from "@/lib/trip";

const SUGGESTIONS = ["Lisbon", "Tokyo", "Mexico City", "Barcelona"];

export default function Page() {
  const [destination, setDestination] = useState("");
  const [loading, setLoading] = useState(false);
  const [trip, setTrip] = useState<TripResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(d = destination) {
    if (!d.trim()) return;
    setError(null);
    setLoading(true);
    setTrip(null);
    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ destination: d }),
      });
      const json = (await res.json()) as TripResponse;
      if (!res.ok || json.error) throw new Error(json.error || "Planning failed.");
      setTrip(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <header className="text-center">
        <div className="text-4xl">✈️</div>
        <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Trip Planner</h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
          Name a destination and get a trip-in-a-box — top-rated stays, things to do, and places to
          eat, assembled in seconds. Scraped on demand with Apify.
        </p>
      </header>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          run();
        }}
        className="mx-auto mt-7 flex max-w-xl gap-2"
      >
        <input
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          placeholder="Where to? (e.g. Lisbon)"
          className="flex-1 rounded-xl border border-border bg-card px-4 py-3 outline-none focus:border-primary"
        />
        <button
          disabled={loading}
          className="rounded-xl bg-primary px-6 py-3 font-bold text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
        >
          {loading ? "Planning…" : "Plan my trip"}
        </button>
      </form>

      {!trip && !loading && (
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <span className="text-xs text-muted-foreground">Try:</span>
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => {
                setDestination(s);
                run(s);
              }}
              className="rounded-full border border-border bg-card px-3 py-1 text-xs hover:border-primary"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {error && (
        <p className="mx-auto mt-4 max-w-xl rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading && (
        <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-border bg-card p-6">
          <div className="flex items-center gap-3 text-sm">
            <span className="h-2.5 w-2.5 rounded-full bg-primary shimmer" />
            <span>Assembling your trip — maxcopell/tripadvisor</span>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Stays · things to do · restaurants — ~30–90s.</p>
        </div>
      )}

      {trip && (
        <div className="mt-8 space-y-8">
          <p className="text-center text-sm text-muted-foreground">
            Your trip to <span className="font-semibold text-foreground">{trip.destination}</span>
            {trip.cached ? " · cached" : ""}
          </p>
          <Section emoji="🏨" title="Where to stay" places={trip.stays} />
          <Section emoji="🎟️" title="Things to do" places={trip.doing} />
          <Section emoji="🍽️" title="Where to eat" places={trip.eating} />
          {!trip.stays.length && !trip.doing.length && !trip.eating.length && (
            <p className="rounded-xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
              No results — try a well-known city.
            </p>
          )}
        </div>
      )}

      <footer className="mt-12 border-t border-border pt-6 text-center text-xs text-muted-foreground">
        Built on{" "}
        <a className="text-primary hover:underline" href="https://apify.com" target="_blank" rel="noreferrer">
          Apify
        </a>{" "}
        · maxcopell/tripadvisor
      </footer>
    </main>
  );
}

function Section({ emoji, title, places }: { emoji: string; title: string; places: Place[] }) {
  if (!places.length) return null;
  return (
    <section>
      <h2 className="mb-3 text-lg font-bold">
        {emoji} {title}
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {places.map((p, i) => (
          <PlaceCard key={i} place={p} />
        ))}
      </div>
    </section>
  );
}
