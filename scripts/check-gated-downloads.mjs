import { readdir, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const publicDir = path.join(root, "public");
const blocked = /\.(pdf|doc|docx|ppt|pptx|xls|xlsx|zip)$/i;
async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  }));
  return nested.flat();
}
const failures = [];
if (existsSync(publicDir)) {
  const exposed = (await walk(publicDir)).filter((file) => blocked.test(file));
  for (const file of exposed) failures.push(`Public document exposure: ${path.relative(root, file)}`);
}
const required = [
  "app/api/download-catalogue/route.ts",
  "app/api/download-requests/route.ts",
  "app/api/download-requests/claim/route.ts",
  "app/api/downloads/admin/route.ts",
  "app/api/downloads/admin/migrate/route.ts",
  "supabase-portfolio-downloads.sql",
  "components/gated-downloads.tsx",
];
for (const file of required) if (!existsSync(path.join(root, file))) failures.push(`Missing gated-download component: ${file}`);
const gitignore = await readFile(path.join(root, ".gitignore"), "utf8");
if (!gitignore.includes("private-migration/*.pdf")) failures.push("Local private migration PDFs are not excluded from Git.");
const sql = await readFile(path.join(root, "supabase-portfolio-downloads.sql"), "utf8");
for (const token of ["portfolio_download_documents", "portfolio_download_requests", "portfolio_download_events", "values ('portfolio-downloads','portfolio-downloads',false", "portfolio_consume_download_limit"]) {
  if (!sql.includes(token)) failures.push(`SQL migration is missing expected control: ${token}`);
}
if (failures.length) {
  console.error(failures.map((failure) => `✗ ${failure}`).join("\n"));
  process.exit(1);
}
console.log("Gated-download release checks passed: no public document files, private staging is ignored, and required delivery controls are present.");
