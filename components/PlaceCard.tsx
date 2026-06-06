import type { Place } from "@/lib/trip";

export function PlaceCard({ place }: { place: Place }) {
  return (
    <a
      href={place.url || "#"}
      target="_blank"
      rel="noreferrer"
      className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition hover:shadow-md"
    >
      <div className="relative h-40 w-full overflow-hidden bg-muted">
        {place.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={place.image}
            alt={place.name}
            className="h-full w-full object-cover transition group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-3xl opacity-30">🗺️</div>
        )}
        {place.rating != null && place.rating > 0 && (
          <span className="absolute right-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-xs font-semibold text-white">
            ★ {place.rating}
            {place.reviews ? <span className="font-normal opacity-80"> · {compact(place.reviews)}</span> : null}
          </span>
        )}
      </div>
      <div className="p-3">
        <h3 className="line-clamp-1 font-semibold text-card-foreground">{place.name}</h3>
        {place.category && <p className="text-xs text-muted-foreground">{place.category}</p>}
        {place.ranking && <p className="mt-1 line-clamp-1 text-[11px] text-primary">{place.ranking}</p>}
      </div>
    </a>
  );
}

function compact(n: number): string {
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "k";
  return String(n);
}
