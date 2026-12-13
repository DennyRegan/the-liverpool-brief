export function target(view: string, id = "", panel = "") {
  const [value, anchor] = id.split("#");
  const params = new URLSearchParams({ view });
  if (value) params.set("id", value);
  if (panel) params.set("panel", panel);
  return "?" + params + (anchor ? "#" + anchor : "");
}
export const mapUrl = (season: string, n?: number) =>
  "/looking-back/seasons/" + season + "/map" + (n ? "#game-" + n : "");
export const numberLabel = (n: number) => String(n).padStart(2, "0");
