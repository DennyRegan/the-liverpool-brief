export const sections = [
  {
    href: "/magazine",
    label: "The Magazine",
    intro: "Denny’s writing, columns and match reports",
    links: [
      ["/articles", "All writing"],
      ["/articles?type=opinion", "Opinion"],
      ["/regan-on-football", "Football Observed"],
      ["/matchday", "Match reports & Matchday"],
      ["/articles?type=features", "Editorial features"],
      ["/looking-back/features", "Historical features"],
      ["/calls", "Calls"],
      ["/newsletter", "The Sunday Brief"],
      ["/library/annual", "The 2026 annual"],
      ["/library/trails", "Reading trails"],
    ],
  },
  {
    href: "/looking-back",
    label: "The History",
    intro: "Seasons, series and the story of Anfield",
    links: [
      ["/looking-back/seasons", "Season by season"],
      ["/looking-back/series", "Documentary series"],
      ["/looking-back/timeline", "Historical timeline"],
      ["/looking-back/time-machine/1988", "Liverpool Time Machine"],
      ["/looking-back/explore/trophies", "Trophy room"],
      ["/looking-back/on-this-day", "On This Day"],
      ["/looking-back/transfers", "Transfer museum"],
      ["/looking-back/rivalries", "Great rivalries"],
      ["/looking-back/record-book", "Club records & scorers"],
      ["/looking-back/anfield", "Anfield history"],
    ],
  },
  {
    href: "/matches",
    label: "The Matches",
    intro: "Classic matches, results and European nights",
    links: [
      ["/looking-back/match-revisited", "Match Revisited"],
      ["/looking-back/explore/finder", "Match finder"],
      ["/looking-back/results", "Historical league results"],
      ["/looking-back/results#day", "Find a date"],
      ["/looking-back/europe", "European campaigns"],
      ["/matches#finals", "European Cup finals"],
      ["/looking-back/explore/atlas", "Liverpool Atlas"],
      ["/looking-back/statistics", "Statistics centre"],
    ],
  },
  {
    href: "/people",
    label: "The People",
    intro: "Players, managers and biographies",
    links: [
      ["/players", "Player directory"],
      ["/looking-back/biographies", "Biographies & historical personalities"],
      ["/looking-back/managers", "Managers & managerial eras"],
      ["/looking-back/record-book#careers", "Individual career records"],
      ["/looking-back/explore/connections", "Liverpool connections"],
    ],
  },
  {
    href: "/my-liverpool",
    label: "My Liverpool",
    intro: "Your seasons, saved reading and games",
    links: [
      ["/looking-back/your-years", "Your Liverpool years"],
      ["/looking-back/explore/lifetime", "My Liverpool lifetime"],
      ["/looking-back/explore/xi", "My greatest XI"],
      ["/looking-back/explore/quiz", "Daily games"],
      ["/my-liverpool#saved", "Saved reading"],
      ["/my-liverpool#progress", "Reading progress"],
      ["/my-liverpool#favourites", "Favourite players and matches"],
      ["/offline.html", "Offline reading"],
    ],
  },
] as const;
export function parentSection(path: string, historicalArchive = false) {
  if (path === "/looking-back/features") return sections[1];
  const direct = sections.find((s) => s.href === path);
  if (direct) return direct;
  const match = sections.find((s) =>
    s.links.some(
      ([url]) =>
        !/[?#]/.test(url) && (url === path || path.startsWith(url + "/")),
    ),
  );
  if (match) return match;
  if (path.startsWith("/matches/")) return sections[2];
  if (path.startsWith("/archive/")) return historicalArchive ? sections[1] : sections[0];
  if (path.startsWith("/looking-back/")) return sections[1];
}
