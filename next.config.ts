import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Internal browser QA origin; production hosting is unaffected.
  allowedDevOrigins: ["terminal.local"],
  // The old History section was removed on 31 October 2026; its old sub-section
  // links go to the homepage. The small History hub of 5 November moved into
  // Looking Back on 6 November, so its URLs (and individual pieces) redirect
  // permanently to their Looking Back equivalents. Specific rules come first.
  async redirects() {
    return [
      ...[
        "1994-08-20-crystal-palace-liverpool",
        "liverpool-manchester-united-1992-title-ended",
        "liverpool-manchester-united-1994-comeback",
      ].map(slug => ({
        source: `/archive/${slug}`,
        destination: `/looking-back/match-revisited/${slug}`,
        permanent: true,
      })),
      { source: "/history", destination: "/looking-back", statusCode: 301 },
      { source: "/history/biographies", destination: "/looking-back/biographies", statusCode: 301 },
      { source: "/history/biographies/:slug", destination: "/looking-back/biographies/:slug", statusCode: 301 },
      { source: "/history/series", destination: "/looking-back/series", statusCode: 301 },
      { source: "/history/series/:series", destination: "/looking-back/series/:series", statusCode: 301 },
      { source: "/history/series/:series/:slug", destination: "/looking-back/series/:series/:slug", statusCode: 301 },
      ...["matches", "seasons", "people", "explore", "on-this-day"].flatMap(section => [
        { source: `/history/${section}`, destination: "/", permanent: true },
        { source: `/history/${section}/:path*`, destination: "/", permanent: true },
      ]),
      // Anything else under /history lands on the Looking Back hub.
      { source: "/history/:path*", destination: "/looking-back", statusCode: 301 },
      // Keepsakes was renamed On This Day on 7 November 2026.
      { source: "/looking-back/keepsakes", destination: "/looking-back/on-this-day", statusCode: 301 },
      { source: "/this-week", destination: "/", permanent: true },
      { source: "/search", destination: "/", permanent: true },
      ...[
        "1995-10-28-liverpool-manchester-city", "alonso-ends-chelsea-home-run-2008",
        "chelsea-liverpool-2015-klopp-first-league-win", "liverpool-everton-1987-barnes-creates-derby-win",
        "liverpool-luton-1983-rush-five", "liverpool-southampton-1993-fowler-hat-trick",
        "west-brom-liverpool-1962-lawrence-debut",
      ].map(slug => ({ source: `/archive/${slug}`, destination: "/", permanent: true })),
    ];
  },
  // The image functions read the bundled font and already-published local photos.
  // Dynamic filesystem loaders need explicit approved content in serverless bundles.
  outputFileTracingExcludes: {
    "/*": ["./prototype/**/*", "./docs/editorial/**/*"],
  },
  outputFileTracingIncludes: {
    "/looking-back/seasons/*/exhibition": ["./content/exhibitions/1976-77/*.json", "./public/exhibitions/1976-77/*.jpg", "./content/looking-back/season-maps/1976-77/**/*"],
    "/*": ["./content/exhibitions/1976-77/release.json", "./content/articles/liverpool/*.md", "./content/archive/liverpool/*.md", "./content/looking-back/*.md", "./content/biographies/*.md", "./content/series/**/*", "./content/looking-back/seasons/*.json", "./content/looking-back/season-names.json"],
    "/articles/**/opengraph-image": ["./assets/social/**/*", "./public/**/*.{jpg,jpeg,png,webp,avif}"],
    "/archive/**/opengraph-image": ["./assets/social/**/*", "./public/**/*.{jpg,jpeg,png,webp,avif}"],
    "/looking-back/**/opengraph-image": ["./assets/social/**/*", "./node_modules/next/dist/compiled/@vercel/og/Geist-Regular.ttf"],
  },
};

export default nextConfig;
