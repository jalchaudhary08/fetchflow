import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const file = new URL("../index.html", import.meta.url);
const html = readFileSync(file, "utf8");
const errors = [];

if (!/<html\b/i.test(html) || !/<\/html>/i.test(html)) {
  errors.push("HTML document is missing its opening or closing html tag.");
}
if (!/<head\b/i.test(html) || !/<body\b/i.test(html)) {
  errors.push("HTML document must include head and body elements.");
}

const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
const staticMarkup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
const ids = [...staticMarkup.matchAll(/\bid=["']([^"']+)["']/gi)].map((m) => m[1]);
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
for (const id of [...new Set(duplicates)]) errors.push("Duplicate static HTML id: " + id);

const inlineScripts = scripts
  .filter(([, attrs, body]) => !/\bsrc\s*=/.test(attrs) && body.trim());

if (inlineScripts.length === 0) errors.push("No inline application scripts were found.");

for (let i = 0; i < inlineScripts.length; i++) {
  const result = spawnSync(process.execPath, ["--check"], {
    input: inlineScripts[i][2],
    encoding: "utf8",
  });
  if (result.status !== 0) {
    errors.push("Inline script " + (i + 1) + " failed JavaScript syntax validation:\n" + (result.stderr || result.stdout));
  }
}

if (errors.length) {
  console.error("FetchFlow validation failed:\n- " + errors.join("\n- "));
  process.exit(1);
}

console.log("FetchFlow validation passed: " + html.length + " HTML characters, " + inlineScripts.length + " inline scripts, " + ids.length + " static IDs checked.");
