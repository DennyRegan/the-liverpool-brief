import { liveGuides } from "@/lib/content/trophy-guides";
import {
  lookingBackImage,
  lookingBackImageSize,
} from "@/lib/looking-back-card";
export const runtime = "nodejs";
export const size = lookingBackImageSize;
export const contentType = "image/png";
export const alt = "The Liverpool Brief · Trophy Room";
export const revalidate = 3600;
export function generateStaticParams() {
  return liveGuides().map(({ slug }) => ({ slug }));
}
export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const g = liveGuides().find((item) => item.slug === slug);
  if (!g) return new Response(null, { status: 404 });
  return lookingBackImage({
    kicker: ["Trophy Room", g.label],
    headline: g.title,
  });
}
