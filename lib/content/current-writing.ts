import { addDays } from "./go-live.ts";
import { getLondonToday } from "./london.ts";

// Input comes from getWriting, after the site's normal publication checks.
type Entry = {
  href: string;
  date: string;
  held?: boolean;
  draft?: boolean;
  aiAssisted?: boolean;
  assistedAnalysis?: boolean;
  staffColumn?: boolean;
};

export function currentWriting<T extends Entry>(writing: T[], now = new Date()) {
  const today = getLondonToday(now);
  const firstDay = addDays(today, -4);
  const signed = writing.filter(a =>
    a.href.startsWith("/articles/") && !a.held && !a.draft &&
    !a.aiAssisted && !a.assistedAnalysis && !a.staffColumn &&
    a.date >= firstDay && a.date <= today
  );
  return [...new Map(signed.map(a => [a.href, a])).values()]
    .sort((a, b) => b.date.localeCompare(a.date) || a.href.localeCompare(b.href));
}
