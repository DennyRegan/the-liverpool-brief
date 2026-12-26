// Exact published subjects, not new player tags. Never link an absent story.
// The scouting link and trophy guides point outwards only.
export const readingPairs = [
  ["biographies/alan-acourt", "match-revisited/alan-acourt-comes-in-from-the-left", "A’Court’s winner against Chelsea"],
  ["biographies/markus-babbel", "match-revisited/nine-goals-and-a-golden-own-goal", "Babbel’s header in Dortmund"],
  ["biographies/bill-lacey", "match-revisited/bill-lacey-and-the-west-ham-replay", "Lacey’s two goals against West Ham"],
  ["biographies/ray-lambert", "match-revisited/two-shots-at-jack-kelsey", "Lambert’s goal-line clearance at Highbury"],
  ["match-revisited/the-other-centre-forward", "match-revisited/both-full-backs-off", "Changes of shape against Wigan and Tottenham"],
  ["biographies/george-allan", "match-revisited/george-allan-red-shirt-olive-grove", "Allan’s two finishes"],
  ["biographies/sam-raybould", "match-revisited/1902-12-06-grimsby-town", "Raybould’s four goals"],
  ["biographies/arthur-goddard", "match-revisited/1915-11-06-blackpool", "Goddard at centre-half in wartime"],
  ["biographies/donald-mckinlay", "match-revisited/longworth-mckinlay-sunderland-1922", "McKinlay attacking from left-back"],
  ["biographies/ephraim-longworth", "match-revisited/longworth-mckinlay-sunderland-1922", "Longworth starting attacks from right-back"],
  ["biographies/harry-chambers", "match-revisited/chambers-four-united-1921", "Chambers against Manchester United"],
  ["biographies/gordon-hodgson", "match-revisited/1926-09-11-sheffield-united", "Gordon Hodgson’s first goal"],
  ["biographies/berry-nieuwenhuys", "match-revisited/1940-12-25-everton", "Regional football on Christmas Day"],
  ["biographies/phil-taylor", "series/from-kay-to-shankly/the-price-of-third-place", "Taylor at Leicester"],
  ["biographies/don-welsh", "series/from-kay-to-shankly/the-price-of-third-place", "Welsh at Leeds"],
  ["biographies/alan-acourt", "match-revisited/the-third-time-jimmy-melia-sent-alan-acourt-away", "Melia and A’Court on the left"],
  ["biographies/geoff-twentyman", "biographies/phil-neal", "The full-back Twentyman spotted"],
  ["biographies/steve-nicol", "match-revisited/nicol-at-newcastle", "Nicol’s changing role"],
  ["biographies/david-hodgson", "match-revisited/david-hodgson-goes-round-pat-jennings", "David Hodgson against Arsenal"],
  ["biographies/gary-gillespie", "series/liverpool-1987-88-the-making-of-a-masterpiece/who-had-gary-gillespie", "How Gillespie got free"],
  ["biographies/michael-robinson", "match-revisited/michael-robinson-keeps-his-shirt", "Robinson alongside Rush"],
  ["biographies/john-wark", "match-revisited/six-minutes-in-the-company-of-john-wark", "Wark in Dalglish’s team"],
  ["biographies/ray-houghton", "series/liverpool-1987-88-the-making-of-a-masterpiece/the-two-men-oxford-sold", "Houghton’s return to Oxford"],
  ["biographies/erik-meijer", "match-revisited/erik-meijer-danny-murphy-hull-1999", "Meijer at Hull"],
  ["biographies/fabio-aurelio", "match-revisited/the-two-benches-at-anfield", "Aurélio on the left against Lyon"],
  ["match-revisited/munich-april-1981", "biographies/ray-kennedy", "Ray Kennedy’s run from midfield"],
  ["explore/trophies/four-second-division-championships", "match-revisited/byrne-southampton-1962", "Promotion in 1962"],
  ["explore/trophies/shared-charity-shields", "match-revisited/a-city-divided-a-shield-between-them", "Winning the Shield outright"],
  ["explore/trophies/1986-football-league-super-cup", "biographies/john-wark", "Wark in the Super Cup"],
  ["explore/trophies/1986-football-league-super-cup", "biographies/jan-molby", "Mølby in the Super Cup"],
] as const;

const reasons = new Map<string, string>();
for (const [from, to, reason] of readingPairs) {
  reasons.set(from + " " + to, reason);
  if (!from.startsWith("explore/") && from !== "biographies/geoff-twentyman")
    reasons.set(to + " " + from, reason);
}

export function readingReason(from: string, to: string) {
  const prefix = "/looking-back/";
  if (from.startsWith(prefix) && to.startsWith(prefix))
    return reasons.get(from.slice(prefix.length) + " " + to.slice(prefix.length));
}
