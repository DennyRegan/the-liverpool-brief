import { getWriting } from "./writing.ts";
import { getLondonToday } from "./homepage.ts";
import { getLiveMatchRevisited, getLiveBiographies } from "./history.ts";
import { isReganOnFootball } from "./regan-on-football.ts";
import { readMinutes } from "./history-article.ts";

const picks = [
  "/archive/liverpool-nottingham-forest-1988-five-at-anfield",
  "/looking-back/biographies/bill-shankly",
  "/archive/liverpools-manager-scored-after-21-seconds-at-goodison",
  "/looking-back/match-revisited/istanbul-from-three-down-to-champions-of-europe",
  "/articles/the-quiet-genius",
  "/articles/is-isak-liverpools-haaland",
  "/articles/not-this-year-arsenals-win-at-anfield",
  "/articles/regan-on-football-carrick-deserved-better",
];
export function annual(now = new Date()) {
  const today = getLondonToday(now);
  const entries = [
    ...getWriting()
      .filter((a) => a.date <= today)
      .map((a) => ({
        ...a,
        kind: isReganOnFootball(a)
          ? "Football Observed"
          : a.category === "History"
            ? "Feature"
            : a.category,
      })),
    ...getLiveBiographies(now).map((b) => ({
      ...b,
      href: "/looking-back/biographies/" + b.slug,
      kind: "Biography",
    })),
    ...getLiveMatchRevisited(now).map((m) => ({
      ...m,
      href: "/looking-back/match-revisited/" + m.slug,
      kind: "Match Revisited",
    })),
  ];
  return picks.flatMap((href) =>
    entries
      .filter((e) => e.href === href && e.date.startsWith("2026-"))
      .map(({ title, body, date, kind }) => ({
        href,
        title,
        body,
        date,
        kind,
        minutes: readMinutes(body),
      })),
  );
}
