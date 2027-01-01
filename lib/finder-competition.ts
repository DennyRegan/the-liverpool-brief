// Finder values are also saved in URLs. Add a parent choice without ever
// replacing a published label or merging competitions across different eras.
const stageParents = new Map([
  ["FA Cup first qualifying round", "FA Cup"],
  ["FA Cup 1st round replay", "FA Cup"],
  ["FA Cup 2nd round", "FA Cup"],
  ["FA Cup 3rd round", "FA Cup"],
  ["FA Cup 4th round", "FA Cup"],
  ["Champions League third qualifying round, second leg", "Champions League"],
  ["European Super Cup, second leg", "European Super Cup"],
]);

export function broadCompetition(label: string) {
  return stageParents.get(label) ?? label;
}

export function matchesCompetition(selected: string, label: string) {
  return !selected || selected === label || selected === broadCompetition(label);
}

export function competitionOptions(labels: string[]) {
  const options = new Set<string>();
  for (const label of labels) {
    options.add(broadCompetition(label));
    options.add(label);
  }
  return [...options].sort();
}
