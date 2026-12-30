import {z} from "zod";

const SlugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a lowercase kebab-case slug");

// Connection tags, used by "Continue reading" (lib/content/related.ts) to link a
// piece to related pieces automatically. players: slugs from content/players.json;
// opponents: slugs from content/opponents.json (unknown slugs fail the build);
// season: "1985-86". All optional.
const PlayersSchema = z.array(SlugSchema).optional();
const OpponentsSchema = z.array(SlugSchema).optional();
const SeasonSchema = z.string().regex(/^\d{4}-\d{2}$/, 'Use a season such as "1985-86"').optional();

// Unknown frontmatter keys (including retired History relationship fields such as
// playerIds or relatedMatches) are ignored, so existing files parse unchanged.
export const ArchiveFeatureSchema = z.object({
    // The date of the historical event; date below remains the publication date.
    historicalEventDate: z.iso.date().optional(),
    title: z.string(),
    date: z.iso.date(),
    strand: z.literal("How Liverpool Played").optional(),
    reading: z.array(z.string().regex(/^\/looking-back\/(biographies|match-revisited)\/[a-z0-9-]+$/)).max(3).optional(),
    historicalPeriod: z.string(),
    // The decade of the event ("1980s"), shown as the Features kicker.
    decade: z.string().regex(/^\d{3}0s$/, 'Use a decade such as "1980s"').optional(),
    excerpt: z.string(),
    slug: SlugSchema,
    editorialMode: z.enum(["factual", "opinion"]).optional(),
    sources: z.array(z.string()).optional(),
    // Liverpool players the piece is mainly about (slugs from content/players.json).
    players: PlayersSchema,
    season: SeasonSchema,
    opponents: OpponentsSchema,
    body: z.string(),
}).refine(a => a.strand
    ? a.editorialMode === "factual" && !!a.historicalPeriod.trim() && !!a.excerpt.trim() &&
      !!a.reading?.length && new Set(a.reading).size === a.reading.length
    : !a.reading, "Football studies require factual mode, period, deck and distinct reviewed reading paths");

export type ArchiveFeature = z.infer<typeof ArchiveFeatureSchema>;

// Matchday pieces are tied to one fixture. Both fields are optional so a piece
// without them still parses and displays (it just isn't grouped under a fixture).
export const MATCH_TYPES = ["Preview", "Report", "Opinion on a match"] as const;
export const FixtureSchema = z.object({
    opponent: z.string().trim().min(1),
    date: z.iso.date(),
    competition: z.string().trim().min(1),
    venue: z.enum(["Home", "Away"]),
});

// A prediction quoted word for word from the article, and how it turned out.
export const CallSchema = z.object({
    claim: z.string().trim().min(1),
    status: z.enum(["open", "right", "wrong"]),
    note: z.string().trim().min(1).optional(),
}).strict();
export type Call = z.infer<typeof CallSchema>;

export const ArticleSchema = z.object({
    title: z.string(), date: z.iso.date(), slug: SlugSchema,
    category: z.enum(["Opinion", "Analysis", "Matchday"]).default("Opinion"),
    matchType: z.enum(MATCH_TYPES).optional(),
    fixture: FixtureSchema.optional(),
    fixtureId: SlugSchema.optional(),
    held: z.boolean().optional(),
    aiAssisted: z.boolean().optional(),
    staffColumn: z.literal(true).optional(),
    assistedAnalysis: z.literal(true).optional(),
    seoTitle: z.string().min(1).optional(),
    tags: z.array(z.string().min(1)).optional(),
    researchCutoff: z.iso.date().optional(),
    excerpt: z.string().optional(), sources: z.array(z.string()).optional(),
    whatMatters: z.array(z.string()).optional(),
    // Liverpool players the piece is mainly about (slugs from content/players.json).
    players: PlayersSchema,
    opponents: OpponentsSchema,
    calls: z.array(CallSchema).optional(),
    body: z.string(),
}).refine(a => !(a.fixture && a.fixtureId) && (!a.aiAssisted || (a.category === "Matchday" && !!a.excerpt?.trim() && !!a.fixtureId && (a.matchType === "Preview" || a.matchType === "Report"))), "Use one fixture reference and identify assisted Matchday writing")
  .refine(a => !a.staffColumn || (a.category === "Opinion" && a.tags?.includes("regan-on-football") &&
    !a.fixture && !a.fixtureId && !a.matchType && a.aiAssisted === undefined),
    "Staff column credit is reserved for Football Observed")
  .refine(a => !a.assistedAnalysis || (a.category === "Analysis" && !!a.excerpt?.trim() &&
    !a.fixture && !a.fixtureId && !a.matchType && a.aiAssisted === undefined),
    "Assisted Analysis needs a standfirst and no Matchday fields");
export type Article = z.infer<typeof ArticleSchema>;

// Looking Back: one short keepsake a week. Strict, so unknown keys (such as a
// sources list) fail the build; attribution belongs in the prose.
export const LookingBackSchema = z.object({
    title: z.string().trim().min(1),
    slug: SlugSchema,
    date: z.iso.date(),
    eventDate: z.iso.date(),
    dateline: z.string().trim().min(1),
    scoreline: z.string().trim().min(1).optional(),
    // Only an explicitly approved companion Short; construct the embed URL on the site.
    youtubeShortId: z.string().regex(/^[A-Za-z0-9_-]{11}$/).optional(),
    // Connection tags; the season comes from eventDate automatically.
    players: PlayersSchema,
    opponents: OpponentsSchema,
    excerpt: z.string().trim().min(1)
        .refine(text => /[.!?]$/.test(text) && !/[.!?]["”’]?\s+\S/.test(text), "The excerpt must be one sentence"),
    body: z.string().trim().min(1),
}).strict().refine(piece => piece.eventDate <= piece.date, { message: "eventDate cannot be after the publication date", path: ["eventDate"] });
export type LookingBack = z.infer<typeof LookingBackSchema>;


// Match Revisited: one long-form write-up of a classic Liverpool match, weekly.
// Strict, like the other Looking Back types. Field names follow Looking Back
// (eventDate, scoreline, excerpt) and Biographies (decade), and it uses the
// shared connection tags (players, opponents). The retired History taxonomy
// (entities, eras, relatedMatches) is deliberately not part of it.
export const MatchRevisitedSchema = z.object({
    aiAssisted: z.literal(true).optional(),
    title: z.string().trim().min(1),
    // The big display headline on the piece's own page; title stays for lists and search.
    headline: z.string().trim().min(1).optional(),
    slug: SlugSchema,
    // Publication date; the piece goes live on the Monday of its week (go-live.ts).
    date: z.iso.date(),
    // The day the match was played.
    eventDate: z.iso.date(),
    opponent: z.string().trim().min(1),
    scoreline: z.string().trim().min(1),
    competition: z.string().trim().min(1),
    decade: z.string().regex(/^\d{3}0s$/, 'Use a decade such as "1980s"'),
    excerpt: z.string().trim().min(1),
    // Connection tags for "Continue reading"; the season comes from eventDate.
    players: PlayersSchema,
    opponents: OpponentsSchema,
    body: z.string().trim().min(1),
}).strict().refine(piece => piece.eventDate <= piece.date, { message: "eventDate cannot be after the publication date", path: ["eventDate"] });
export type MatchRevisited = z.infer<typeof MatchRevisitedSchema>;

// History: a small hub with Biographies and Series (Looking Back is separate).
// Strict, so unknown keys (a sources list, retired History taxonomy fields) fail the
// build; attribution stays inline in the prose. `role` (for the header dateline,
// for example "Forward") is optional.
export const BiographySchema = z.object({
    title: z.string().trim().min(1),
    slug: SlugSchema,
    date: z.iso.date(),
    historicalPeriod: z.string().trim().min(1),
    decade: z.string().regex(/^\d{3}0s$/, 'Use a decade such as "1950s"'),
    excerpt: z.string().trim().min(1),
    role: z.string().trim().min(1).optional(),
    // Others the biography is mainly about. Its own subject counts automatically
    // when the biography's slug is in content/players.json.
    players: PlayersSchema,
    body: z.string().trim().min(1),
}).strict();
export type Biography = z.infer<typeof BiographySchema>;

export const SeriesPartSchema = z.object({
    seriesSlug: SlugSchema,
    partNumber: z.number().int().positive(),
    title: z.string().trim().min(1),
    slug: SlugSchema,
    date: z.iso.date(),
    excerpt: z.string().trim().min(1),
    players: PlayersSchema,
    season: SeasonSchema,
    opponents: OpponentsSchema,
    body: z.string().trim().min(1),
}).strict();
export type SeriesPart = z.infer<typeof SeriesPartSchema>;

// content/series/series.json: one entry per series (its name and length). Parts
// are separate files, so a new part needs only a new file; a new series needs one
// entry here.
export const SeriesDefinitionSchema = z.object({
    slug: SlugSchema,
    title: z.string().trim().min(1),
    totalParts: z.number().int().positive(),
}).strict();
export type SeriesDefinition = z.infer<typeof SeriesDefinitionSchema>;
