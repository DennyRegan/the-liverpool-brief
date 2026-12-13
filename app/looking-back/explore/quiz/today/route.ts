import { edition } from "@/lib/content/daily";
export const dynamic = "force-dynamic";
export function GET() {
  return Response.json(edition(), { headers: { "Cache-Control": "no-store" } });
}
