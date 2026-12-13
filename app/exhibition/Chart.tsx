import base from "@/lib/season-map/base.json";
import type { Game } from "@/lib/exhibition/model";

// Reuse the map's exact projection. Lines identify fixtures, not travel itineraries.
export function Chart({ games, view }: { games: Game[]; view: string }) {
  const finals = view === "days";
  const europe = games.filter((g) => g.cup === "European Cup");
  const stops = finals
    ? games.slice(-2)
    : [
        europe.find((g) => g.venue === "H")!,
        ...europe.filter((g) => g.venue !== "H"),
      ];
  const origin = stops[0];
  const coords = finals ? "90 375 520 385" : "0 180 1000 635";
  const colour = "#a51e2a";
  return (
    <figure className="ex-chart">
      <svg
        viewBox={coords}
        role="img"
        aria-label={
          finals
            ? "Wembley and Rome, final venues"
            : "European Cup venues. The list follows the map."
        }
      >
        <defs>
          <pattern
            id="coast"
            width="4"
            height="4"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M0 4L4 0"
              stroke="#eeebd9"
              strokeWidth=".6"
              opacity=".32"
            />
          </pattern>
        </defs>
        <path d={base.graticule} fill="none" stroke="#f5f0d8" opacity=".18" />
        <path d={base.land} stroke="url(#coast)" strokeWidth="18" fill="none" />
        <path d={base.land} fill="#eddfc3" stroke="#fffae5" strokeWidth="1.4" />
        <path d={base.borders} fill="none" stroke="#9a886f" strokeWidth=".9" />
        {stops.slice(1).map((g) => (
          <path
            key={g.number}
            d={`M${origin.x} ${origin.y} Q${(origin.x + g.x) / 2 + (g.y - origin.y) * 0.3} ${(origin.y + g.y) / 2 - (g.x - origin.x) * 0.3} ${g.x} ${g.y}`}
            fill="none"
            stroke={colour}
            strokeWidth={g === stops.at(-1) ? 4 : 2.2}
            strokeDasharray={g === stops.at(-1) ? undefined : "7 5"}
          />
        ))}
        {stops.map((g, i) => {
          const left = g.city === "Trabzon",
            below = g.city === "Saint-Étienne",
            top = g.city === "Belfast";
          const label = finals && i === 0 ? "Wembley" : g.city;
          return (
            <g key={g.number} transform={`translate(${g.x} ${g.y})`}>
              <circle
                r={i === 0 || i === stops.length - 1 ? 12 : 8}
                fill={colour}
                stroke="#fff7df"
                strokeWidth="3"
              />
              <circle r="3" fill="#fff7df" />
              <text
                x={left ? -12 : top ? 0 : below ? -12 : 17}
                y={below ? 25 : top ? -18 : 7}
                textAnchor={left || below ? "end" : top ? "middle" : "start"}
                fill="#171c25"
                fontSize={finals ? 19 : 27}
                fontWeight="700"
                stroke="#fff4dc"
                strokeWidth="6"
                paintOrder="stroke"
              >
                {label}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption>Fixture locations · Natural Earth</figcaption>
    </figure>
  );
}
