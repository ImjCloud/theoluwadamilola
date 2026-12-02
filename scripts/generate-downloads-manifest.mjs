import { readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const publicDir = path.join(process.cwd(), "public");
const blocked = /\.(pdf|doc|docx|ppt|pptx|xls|xlsx|zip)$/i;
async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  }));
  return nested.flat();
}
if (existsSync(publicDir)) {
  const exposed = (await walk(publicDir)).filter((file) => blocked.test(file));
  if (exposed.length) throw new Error(`Public downloadable documents are forbidden: ${exposed.map((file) => path.relative(process.cwd(), file)).join(", ")}`);
}
console.log("Public asset scan passed. Downloadable documents must use the email-gated catalogue.");
