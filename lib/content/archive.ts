import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { ArchiveFeatureSchema } from "./types.ts";
import { assertKnownTags } from "./opponents.ts";

import { getLondonToday } from "./london.ts";

export const featureAuthor = (piece: { strand?: string }) =>
    piece.strand === "How Liverpool Played" ? "The Liverpool Brief" : "Denny Regan";

function readFeatures(root: string, folder: string, study: boolean) {
    const dir = path.join(root, "content", folder);
    if (!fs.existsSync(dir)) return [];
    const filenames = fs.readdirSync(dir).filter(f => f.endsWith(".md")).sort();
    const articles = filenames.map(filename => {
        try {
            const slug = filename.replace(/\.md$/, "");
            const { data, content } = matter(fs.readFileSync(path.join(dir, filename), "utf-8"));
            if (data.slug !== undefined && data.slug !== slug) {
                throw new Error(`slug "${data.slug}" must match filename "${slug}"`);
            }
            const article = ArchiveFeatureSchema.parse({ ...data, slug, body: content.trim() });
            if (study !== !!article.strand) throw Error("Check the feature strand and folder");
            assertKnownTags(article);
            return article;
        } catch (error) {
            throw new Error(`Invalid Archive article ${filename}: ${error instanceof Error ? error.message : String(error)}`);
        }
    });
    return articles.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

// Staff work has a dedicated intake folder and shares the existing reader.
export function getArchiveFeatures(root = process.cwd(), now = new Date()) {
    const today = getLondonToday(now);
    const all = [...readFeatures(root, "archive/liverpool", false), ...readFeatures(root, "how-liverpool-played", true)];
    if (new Set(all.map(a => a.slug)).size !== all.length) throw Error("Duplicate historical feature URL");
    return all.filter(a => !a.strand || a.date <= today).sort((a,b) => b.date.localeCompare(a.date));
}

export function getArchiveFeature(slug: string, root = process.cwd()) {
    const article = getArchiveFeatures(root).find(article => article.slug === slug);
    if (!article) throw new Error(`Archive article not found: ${slug}`);
    return article;
}

// Listing category follows the stored editorialMode: opinion pieces are Opinion,
// factual historical pieces are History.
export function getArchiveCategory(article: { editorialMode?: "factual" | "opinion" }) {
    return article.editorialMode === "factual" ? "History" as const : "Opinion" as const;
}
