import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: "Trip Planner",
  description:
    "A destination in, a trip-in-a-box out: stays, things to do, and places to eat — powered by Apify.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
