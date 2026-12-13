import { existsSync } from "node:fs";
import { join } from "node:path";

export function exhibitionEnabled(id: string, root = process.cwd()) {
  return id === "1976-77" && existsSync(join(root, "content/exhibitions", id, "release.json"));
}
