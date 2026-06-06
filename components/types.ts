import type { Trip } from "@/lib/trip";

export type TripResponse = Trip & { cached?: boolean; error?: string };
