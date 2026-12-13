import { getYears } from "./years.ts";
import { getLiveMatchRevisited, MATCH_REVISITED_PATH } from "./history.ts";
import { getResultArchive } from "./league.ts";
import { dateName, gamePath, seasonName, summary } from "../league.ts";
import { fixtures, questions } from "../explore.ts";
import { londonDay, type Edition, type Lineup, type Round } from "../daily.ts";
import teams from "../../content/league/lineups.json" with { type: "json" };
import references from "../../content/timeline/results.json" with { type: "json" };

export function lineups(now = new Date()): Lineup[] {
  const teamsByDay: Record<string, unknown> = teams;
  const sources: Record<string, string> = references;
  return getLiveMatchRevisited(now)
    .flatMap((m) => {
      const players = teamsByDay[m.eventDate] as Lineup["players"] | undefined;
      if (!players) return [];
      if (
        !sources[m.eventDate] ||
        players.length !== 11 ||
        new Set(players.map((p) => p[1])).size !== 11 ||
        new Set(players.map((p) => p[0])).size !== 11
      )
        throw Error("Check starting XI " + m.eventDate);
      return [
        {
          date: m.eventDate,
          competition: m.competition,
          opponent: m.opponent,
          players,
          source: sources[m.eventDate],
          href: MATCH_REVISITED_PATH + "/" + m.slug,
        },
      ];
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}
export function dailyData(now = new Date()) {
  const seasons = getResultArchive(now).seasons;
  return {
    teams: lineups(now),
    years: getYears(now),
    league: fixtures(seasons),
    stats: seasons.map((s) => ({ id: s.id, ...summary(s.games) })),
  };
}
export function edition(now = new Date(), data = dailyData(now)): Edition {
  const day = londonDay(now);
  let seed = Math.floor(Date.parse(day) / 86400000);
  const team = data.teams[seed % data.teams.length];
  function pick(n: number) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((seed / 4294967296) * n);
  }
  function draw<T>(rows: T[], size: number) {
    const copy = rows.slice();
    return Array.from({ length: size }, () => copy.splice(pick(copy.length), 1)[0]);
  }
  function options(answer: string, others: string[]) {
    const choices = draw(
      [...new Set(others)].filter((x) => x !== answer),
      3,
    );
    choices.splice(pick(4), 0, answer);
    return choices;
  }
  const five = questions(data.league, day).map((q) => ({
    ...q,
    label: q.date,
    hint: "Liverpool’s score first",
  }));
  const pool = data.league.filter((m) => !five.some((q) => q.href === m.href));
  const score: Round[] = draw(pool, 5).map((m) => {
    const club = m.alias || m.club;
    const [a, b] = m.score.split("–").map(Number);
    const nearby = [
      a + "–" + (b + 1),
      a + 1 + "–" + b,
      a + 1 + "–" + (b + 1),
      Math.max(0, a - 1) + "–" + b,
      a + "–" + Math.max(0, b - 1),
    ];
    return {
      label: dateName(m.date) + " · " + m.competition,
      title: "Liverpool v " + club,
      answer: m.score,
      choices: options(m.score, nearby),
      fact: "Liverpool " + m.score + " " + club,
      href: m.href,
      hint: m.venue === "H" ? "At Anfield" : "Away from home",
    };
  });
  const leaders = data.years.filter((y) => y.scorers.length === 1);
  const candidates = draw(leaders, leaders.length);
  const player: Round[] = [];
  for (const y of candidates) {
    const p = y.scorers[0];
    if (player.some((r) => r.answer === p.name)) continue;
    const others = leaders
      .filter((o) => Math.abs(parseInt(o.id) - parseInt(y.id)) <= 12)
      .map((o) => o.scorers[0].name);
    const choices = options(
      p.name,
      new Set(others).size >= 4 ? others : leaders.map((o) => o.scorers[0].name),
    );
    player.push({
      label: y.label + " · All competitions",
      title: "I led Liverpool’s scoring with " + p.goals + " goals. Who am I?",
      hint:
        "My initials are " +
        p.name
          .split(" ")
          .map((w) => w[0])
          .join(". ") +
        ".",
      answer: p.name,
      choices,
      fact: p.name + " · " + p.goals + " goals",
      href: "/looking-back/seasons/" + y.id + "#record",
    });
    if (player.length === 5) break;
  }
  const metrics = {
    wins: "league wins",
    clean: "league clean sheets",
    scored: "league goals scored",
    against: "league goals conceded",
    draws: "league draws",
  };
  const anchors = draw(data.stats, 5);
  const used = new Set(anchors.map((a) => a.id));
  const higher: Round[] = anchors.map((a, i) => {
    const key = (Object.keys(metrics) as (keyof typeof metrics)[])[i];
    const possible = data.stats.filter(
      (b) => !used.has(b.id) && b[key] !== a[key] && b.played === a.played,
    );
    const pool = possible.length
      ? possible
      : data.stats.filter((b) => !used.has(b.id) && b[key] !== a[key]);
    const b = pool[pick(pool.length)];
    used.add(b.id);
    return {
      label: seasonName(a.id) + " · " + a[key] + " " + metrics[key],
      title: "Was the number of " + metrics[key] + " higher or lower in " + seasonName(b.id) + "?",
      choices: ["Higher ↑", "Lower ↓"],
      answer: b[key] > a[key] ? "Higher ↑" : "Lower ↓",
      fact: seasonName(b.id) + " · " + b[key] + " " + metrics[key],
      href: gamePath(b.id),
    };
  });
  return { day, team, rounds: { five, score, player, higher } };
}
