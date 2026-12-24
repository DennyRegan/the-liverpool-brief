// A documentary follows a manager, not every player from his tenure.
// These are the same IDs used by the manager record and the biography.
export const managerSeries: Readonly<Record<string, string>> = {
  "tom-watson": "from-relegation-to-champions",
  "david-ashworth": "liverpools-first-back-to-back-championships",
  "george-kay": "george-kays-liverpool-the-1946-47-championship",
  "bill-shankly": "the-shankly-revolution",
  "bob-paisley": "the-paisley-era",
  "brendan-rodgers": "dalglish-rodgers-and-the-nearly-men",
  "kenny-dalglish": "kenny-dalglish-the-player-manager",
  "joe-fagan": "joe-fagans-liverpool-1983-84",
  "rafael-benitez": "benitezs-first-season-the-road-to-istanbul",
  "roy-evans": "evans-to-houllier",
  "gerard-houllier": "gerard-houlliers-liverpool-three-cups-and-third-place",
  "jurgen-klopp": "klopps-liverpool",
};

// The same reviewed campaigns supply chapter sources and reading links.
// A chapter spanning seasons still has no single season for ranking.
export function chapterSeasons(series: string, slug: string, season?: string) {
  if (series === managerSeries["david-ashworth"] && slug === "one-game-for-jock-mcnab") return ["1920-21", "1921-22"];
  if (series === "how-liverpool-came-to-anfield" && slug === "the-last-saturday-in-april") return ["1893-94", "1894-95", "1895-96"];
  const primary = season ? [season] : [];
  if (series === "evans-to-houllier") {
    if (slug === "the-place-for-neil-ruddock") return ["1993-94", "1994-95"];
    if (slug === "a-game-in-hand") return ["1996-97", "1997-98"];
  }
  if (series === "from-kay-to-shankly") {
    switch (slug) {
      case "the-same-eleven": return ["1946-47", "1947-48", "1948-49", "1949-50"];
      case "a-point-for-all-that": return ["1950-51", "1951-52"];
      case "ten-new-men": return ["1952-53", "1953-54", "1954-55"];
      case "the-price-of-third-place": return ["1955-56", "1956-57"];
      case "seven-days-in-october": return ["1957-58", "1958-59", "1959-60"];
    }
  }
  if (series === "the-shankly-revolution") {
    switch (slug) {
      case "a-place-in-the-first-division": return ["1962-63", "1963-64"];
      case "a-club-in-colour": return ["1963-64", "1964-65"];
      case "what-the-fog-concealed": return ["1966-67", "1967-68"];
      case "the-man-to-replace": return [...primary, "1974-75"];
    }
  }
  return primary;
}
