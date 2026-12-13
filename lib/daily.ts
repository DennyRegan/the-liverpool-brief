export const modes = {
  five: "The Daily Five",
  player: "Who am I?",
  score: "Guess the score",
  higher: "Higher or lower",
  team: "Name the XI",
} as const;
export type Mode = keyof typeof modes;
export const keys = Object.keys(modes) as Mode[];
export type Round = {
  label: string;
  title: string;
  choices: string[];
  answer: string;
  href: string;
  fact: string;
  hint?: string;
};
export type Lineup = {
  date: string;
  opponent: string;
  competition: string;
  href: string;
  source: string;
  players: [number, string][];
};
export type Edition = { day: string; rounds: Record<Exclude<Mode, "team">, Round[]>; team: Lineup };
export type Progress = { answers: string[]; done: boolean; hints: number[] };
export const blank: Progress = { answers: [], done: false, hints: [] };
export function londonDay(now = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}
export function streak(days: string[], today: string) {
  const sorted = Array.from(
    new Set(days.filter((d) => /^\d{4}-\d\d-\d\d$/.test(d) && d <= today)),
  ).sort();
  let best = 0,
    current = 0,
    last = 0;
  for (const d of sorted) {
    const t = Date.parse(d);
    current = t - last === 86400000 ? current + 1 : 1;
    best = Math.max(best, current);
    last = t;
  }
  return { current: Date.parse(today) - last > 86400000 ? 0 : current, best };
}
function simplify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/ø/g, "o")
    .replace(/ł/g, "l")
    .replace(/[^a-z]/g, "");
}
export function identify(team: Lineup, guess: string) {
  const value = simplify(guess);
  if (!value) return -1;
  const aliases: Record<string, string> = {
    fabinho: "fabinhotavares",
    alisson: "alissonbecker",
    dietmarhamann: "didihamann",
    mohamedsissoko: "momosissoko",
    andrewrobertson: "andyrobertson",
    taa: "trentalexanderarnold",
  };
  const exact = team.players.findIndex(([, name]) => simplify(name) === (aliases[value] ?? value));
  if (exact >= 0) return exact;
  const hits = team.players.flatMap(([, name], i) =>
    name
      .split(" ")
      .slice(1)
      .some((_, j, a) => simplify(a.slice(j).join(" ")) === value)
      ? [i]
      : [],
  );
  return hits.length === 1 ? hits[0] : -1;
}
export function result(edition: Edition, mode: Mode, progress: Progress) {
  const marks =
    mode === "team"
      ? edition.team.players.map(([, name]) => progress.answers.includes(name))
      : edition.rounds[mode].map((q, i) => progress.answers[i] === q.answer);
  return { marks, score: marks.filter(Boolean).length, total: marks.length };
}
export function readProgress(value: string | null, edition: Edition, mode: Mode): Progress {
  try {
    const p = JSON.parse(value || "null");
    if (!p || !Array.isArray(p.answers) || !Array.isArray(p.hints) || typeof p.done !== "boolean")
      return blank;
    const choices = mode === "team" ? edition.team.players.map(([, name]) => name) : [];
    if (mode === "team") {
      if (
        new Set(p.answers).size !== p.answers.length ||
        !p.answers.every((v: string) => choices.includes(v))
      )
        return blank;
    } else if (
      !p.answers.every((v: string, i: number) => edition.rounds[mode][i]?.choices.includes(v)) ||
      p.done !== (p.answers.length === edition.rounds[mode].length)
    )
      return blank;
    return p;
  } catch {
    return blank;
  }
}
