import { seasonName } from "./league.ts";

export function campaignTitle(id: string) {
  return id.endsWith("-00") ? id.slice(0, 4) + "–" + (Number(id.slice(0,4)) + 1) : seasonName(id);
}

// These labels describe the scope of an individual record, never an
// instruction to include it in a player's career or an official total.
export function campaignScope(id: string, competition: string) {
  const conventional = ["first-division", "second-division", "premier-league"].includes(competition);
  const secretary = competition === "lancashire-section-principal-tournament" && id < "1918-19";
  const context = conventional ? "" : competition === "lancashire-league" ? "Lancashire League"
    : competition === "west-regional-championship" ? "First Division abandoned · Regional football"
    : competition === "football-league-north" ? "Regional football · FA Cup resumed"
    : "Regional football";
  const scoring = id === "1909-10" ? "LFChistory"
    : conventional ? "" : competition === "football-league-north" ? "FA Cup only"
    : competition === "west-regional-championship" ? "Western Division only"
    : competition === "lancashire-league" ? "League and FA Cup" : "Wartime programme";
  return { conventional, secretary, context, scoring };
}

// The heading already names the manager. Keep every qualification following
// the repeated sentence, without editing the underlying historical note.
export function managementDetail(note: string | undefined, names: string[]) {
  if (!note || names.length !== 1) return note;
  const intro = names[0] + " managed Liverpool. ";
  return note.startsWith(intro) ? note.slice(intro.length) : note;
}
