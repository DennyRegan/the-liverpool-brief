import { z } from "zod";
import records from "../../content/fixtures.json" with { type: "json" };
import { FixtureSchema, type Article } from "./types.ts";
import { getLondonToday } from "./london.ts";
import { addDays } from "./go-live.ts";
import { formatListDate } from "../format.ts";

// IDs are permanent. Neither the scheduled date nor the ground is a lookup key for new writing.
export const CentreSchema = FixtureSchema.extend({
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  date: z.iso.date().optional(),
  venue: z.enum(["Home", "Away", "Neutral"]),
  round: z.string().trim().min(1).optional(),
  provisional: z.boolean().optional(),
  weekCommencing: z.iso.date().optional(),
  ground: z.string().trim().min(1).optional(),
  kickoff: z.iso.datetime({ offset: true }).optional(),
  postponed: z.boolean().optional(),
  completed: z.boolean().optional(),
  finalScore: z.string().regex(/^\d+–\d+$/).optional(),
})
  .strict()
  .refine(
    (f) =>
      (!f.kickoff || getLondonToday(new Date(f.kickoff)) === f.date) &&
      (!f.weekCommencing || (!f.date && new Date(f.weekCommencing).getUTCDay() === 1)) &&
      (!f.provisional || (f.date && !f.completed)) &&
      (!f.finalScore || f.completed) &&
      (!f.completed || (f.date && !f.postponed)) &&
      (!f.postponed || !f.kickoff),
    "Inconsistent fixture schedule",
  );
export type Centre = z.infer<typeof CentreSchema>;
export function parseFixtures(data: unknown) {
  const list = z.array(CentreSchema).parse(data);
  if (
    new Set(list.map((f) => f.id)).size !== list.length ||
    new Set(
      list
        .filter((f) => f.date || f.weekCommencing)
        .map(
          (f) => (f.date ?? f.weekCommencing) + "|" + f.opponent.toLowerCase() + "|" + f.competition,
        ),
    ).size !== list.filter((f) => f.date || f.weekCommencing).length
  )
    throw Error("Duplicate Match Centre");
  return list;
}
export const centres = parseFixtures(records);
export const centrePath = (f: Centre) => "/matches/" + f.id;
export const pairing = (f: Centre) =>
  f.venue === "Away"
    ? f.opponent + " v Liverpool"
    : "Liverpool v " + f.opponent;
export function details(f: Centre) {
  const time =
    f.kickoff &&
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      hour: "2-digit",
      minute: "2-digit",
      timeZoneName: "short",
    }).format(new Date(f.kickoff));
  return [
    f.competition,
    f.round,
    f.venue === "Neutral" ? "Neutral venue" : null,
    f.ground,
    f.postponed
      ? "Postponed"
      : f.date
        ? formatListDate(f.date)
        : f.weekCommencing
          ? "Week commencing " + formatListDate(f.weekCommencing) + " · Date and kick-off TBC"
          : "Date to be confirmed",
    time || (!f.completed && !f.postponed && f.date ? "Kick-off TBC" : null),
    f.provisional ? "Subject to change" : null,
  ]
    .filter(Boolean)
    .join(" · ");
}
export function currentCentre(list: Centre[], now = new Date()) {
  const today = getLondonToday(now);
  const dated = list
    .filter((f) => f.date && !f.postponed)
    .sort((a, b) => a.date!.localeCompare(b.date!));
  const next = dated.find((f) => f.date! >= today);
  if (next?.date === today) return next;
  // A confirmed cup week can come before the next dated game. Never
  // interpret the start of that window as the actual match date.
  const window = list
    .filter((f) => f.weekCommencing && !f.postponed &&
      addDays(f.weekCommencing, 6) >= today &&
      (!next || f.weekCommencing < next.date!) &&
      !dated.some((d) => d.date! >= f.weekCommencing! && d.date! < today))
    .sort((a, b) => a.weekCommencing!.localeCompare(b.weekCommencing!))[0];
  return window ?? next ?? dated.at(-1);
}
export function centreFor(article: Article) {
  if (article.fixtureId) return centres.find((f) => f.id === article.fixtureId);
  // Existing published writing keeps its original frontmatter.
  if (article.slug === "liverpool-squad-update-barcola-available-brighton")
    return centres.find(
      (f) => f.id === "2026-27-brighton-hove-albion-home-premier-league",
    );
  const old = article.fixture;
  return (
    old &&
    centres.find(
      (f) =>
        f.date === old.date &&
        f.opponent === old.opponent &&
        f.venue === old.venue &&
        f.competition === old.competition,
    )
  );
}
export function visibleWriting(a: Article, today: string, now: Date) {
  if (a.held || a.date > today) return false;
  const f = centreFor(a);
  if (a.fixtureId && !f) throw Error("Unknown fixture for " + a.slug);
  if (a.aiAssisted && a.matchType === "Preview" && f?.date && a.date > f.date)
    throw Error("Post-match preview: " + a.slug);
  if (a.matchType === "Report" && f)
    return (
      !!f.completed &&
      !!f.date &&
      f.date <= a.date &&
      f.date <= today &&
      (!f.kickoff || Date.parse(f.kickoff) < now.getTime())
    );
  return true;
}
// Several reports were published together. Break publication ties by match
// date, never by the alphabetical order of their URLs.
export function latestReport(published: Article[]) {
  return published
    .filter((a) => a.matchType === "Report" && centreFor(a)?.completed)
    .sort((a, b) => b.date.localeCompare(a.date) ||
      centreFor(b)!.date!.localeCompare(centreFor(a)!.date!))[0];
}

export function centreWriting(f: Centre, articles: Article[]) {
  const rank = (a: Article) =>
    a.matchType === "Report" ? 0 : a.matchType === "Preview" ? 1 : 2;
  return articles
    .filter((a) => centreFor(a)?.id === f.id)
    .sort((a, b) => rank(a) - rank(b) || b.date.localeCompare(a.date));
}

// A later account can reveal the outcome in its headline. Keep the preview
// self-contained while retaining the link to the permanent fixture page.
export function previewExclusions(article: Article, articles: Article[]) {
  const f = centreFor(article);
  if (!f || article.matchType !== "Preview") return new Set<string>();
  return new Set(centreWriting(f, articles)
    .filter(a => a.slug !== article.slug && a.matchType !== "Preview")
    .map(a => "/articles/" + a.slug));
}

// Only the most recent fixture can supply a result. Never carry an older score
// across an unconfirmed match or promote a prediction to a result.
export function homeFixtures(list: Centre[], now = new Date()) {
  const today = getLondonToday(now);
  const current = currentCentre(list, now);
  const finished = (f: Centre) => f.completed && (!f.kickoff || Date.parse(f.kickoff) < now.getTime());
  const upcoming = current && !finished(current) && (!current.date || current.date >= today)
    ? {...current, completed: undefined, finalScore: undefined} : undefined;
  const last = list.filter(f => !f.postponed && f.date && f.date <= today &&
    (f.date < today || finished(f))).sort((a,b) => b.date!.localeCompare(a.date!))[0];
  const result = last && finished(last)
    ? last : undefined;
  return { upcoming, result };
}
