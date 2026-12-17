/**
 * Builds the icon sprite and its typed index from assets/icons.
 *
 *   node scripts/build-icons.mjs
 *
 * Reads   assets/icons/<slug>.svg and assets/icons/meta/<slug>.json
 * Writes  public/icons/sprite.svg, public/icons/credits.txt, lib/icons.generated.ts,
 *         assets/icons/SOURCES.md
 *
 * Every source is validated first. If any icon breaks the format, all the
 * problems are printed, nothing is written and the exit code is 1.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ICONS_DIR = path.join(ROOT, "assets/icons");
const META_DIR = path.join(ICONS_DIR, "meta");
const SPRITE_FILE = path.join(ROOT, "public/icons/sprite.svg");
const CREDITS_FILE = path.join(ROOT, "public/icons/credits.txt");
const INDEX_FILE = path.join(ROOT, "lib/icons.generated.ts");
const SOURCES_FILE = path.join(ICONS_DIR, "SOURCES.md");

const SIZE_AIM = 3 * 1024;
const SLUG = /^[a-z][a-z0-9]*$/;
const SVG_OPEN = /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 24 24"( fill="currentColor")?>/;
const TAG = /\s*<(\/?)([A-Za-z][\w:-]*)((?:\s+[\w:-]+="[^"<&]*")*)\s*(\/?)>/y;

const ELEMENTS = new Set(["g", "path", "circle", "ellipse", "rect", "line", "polygon", "polyline"]);
const ATTRIBUTES = new Set([
  "d", "points", "transform",
  "x", "y", "width", "height", "rx", "ry", "cx", "cy", "r", "x1", "y1", "x2", "y2",
  "fill", "fill-rule", "clip-rule",
  "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "stroke-miterlimit",
]);

const META_KEYS = ["slug", "title", "hex", "source", "license", "method"];
const METHODS = ["downloaded", "traced", "redrawn", "original"];

/** Returns the artwork inside the root element and every format problem found. */
function checkSvg(svg) {
  const open = svg.match(SVG_OPEN);
  if (!open || !svg.endsWith("</svg>")) {
    return {
      body: "",
      problems: ['root must be exactly <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">'],
    };
  }

  const body = svg.slice(open[0].length, -"</svg>".length).trim();
  const problems = [];
  const parents = [];
  let shapes = 0;
  let position = 0;

  while (position < body.length) {
    TAG.lastIndex = position;
    const tag = TAG.exec(body);
    if (!tag) {
      problems.push(`unexpected content: ${body.slice(position, position + 40)}`);
      return { body, problems };
    }
    position = TAG.lastIndex;
    const [, closing, name, attributes, selfClosing] = tag;

    if (closing) {
      if (parents.pop() !== name) problems.push(`mismatched </${name}>`);
      continue;
    }
    if (!selfClosing) parents.push(name);
    if (!ELEMENTS.has(name)) problems.push(`<${name}> is not allowed`);
    else if (name !== "g") shapes++;

    for (const [, key, value] of attributes.matchAll(/([\w:-]+)="([^"]*)"/g)) {
      if (!ATTRIBUTES.has(key)) {
        problems.push(`attribute ${key} is not allowed on <${name}>`);
      } else if ((key === "fill" || key === "stroke") && value !== "currentColor" && value !== "none") {
        problems.push(`hard-coded colour ${key}="${value}" on <${name}>`);
      } else if (/\.\d{3}/.test(value)) {
        problems.push(`${key} on <${name}> has more than 2 decimals`);
      }
    }
  }

  if (parents.length > 0) problems.push(`unclosed <${parents.at(-1)}>`);
  if (shapes === 0) problems.push("has no shapes");
  return { body, problems };
}

/** Returns the parsed sidecar and every problem found in it. */
function checkMeta(slug) {
  const file = path.join(META_DIR, `${slug}.json`);
  if (!fs.existsSync(file)) return { problems: [`missing sidecar meta/${slug}.json`] };

  let meta;
  try {
    meta = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    return { problems: [`sidecar is not valid JSON: ${error.message}`] };
  }
  if (meta === null || typeof meta !== "object" || Array.isArray(meta)) {
    return { problems: ["sidecar must be a JSON object"] };
  }

  const problems = [];
  for (const key of META_KEYS) {
    if (!(key in meta)) problems.push(`sidecar has no "${key}"`);
    else if (key !== "hex" && (typeof meta[key] !== "string" || meta[key].trim() === "")) {
      problems.push(`sidecar "${key}" must be a non-empty string`);
    }
  }
  for (const key of Object.keys(meta)) {
    if (!META_KEYS.includes(key)) problems.push(`sidecar has unknown key "${key}"`);
  }
  if (meta.slug !== slug) problems.push(`sidecar "slug" must be "${slug}"`);
  if (!METHODS.includes(meta.method)) problems.push(`sidecar "method" must be one of ${METHODS.join(", ")}`);
  if (meta.hex !== null && !/^[0-9A-Fa-f]{6}$/.test(meta.hex)) {
    problems.push('sidecar "hex" must be null or 6 hex digits without "#"');
  }
  return { meta, problems };
}

function slugsIn(directory, extension) {
  return fs
    .readdirSync(directory)
    .filter((file) => file.endsWith(extension))
    .map((file) => file.slice(0, -extension.length))
    .sort();
}

function buildSprite(icons) {
  const symbols = icons.map(({ slug, body }) => {
    // The symbol sets the colour once. Keep explicit fills if the artwork also uses "none".
    const shapes = body.includes('fill="none"') ? body : body.replaceAll(' fill="currentColor"', "");
    return `<symbol id="${slug}" viewBox="0 0 24 24" fill="currentColor">${shapes}</symbol>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">\n${symbols.join("\n")}\n</svg>\n`;
}

function buildIndex(icons) {
  const entries = icons.map(
    ({ slug, meta }) => `  ${slug}: { title: ${JSON.stringify(meta.title)}, hex: ${JSON.stringify(meta.hex)} },`,
  );
  return `// Generated file, do not edit. Run "node scripts/build-icons.mjs" to rebuild it.

export const ICONS = {
${entries.join("\n")}
} as const;

export type IconName = keyof typeof ICONS;

export const ICON_NAMES = Object.keys(ICONS) as IconName[];
`;
}

function buildSources(icons) {
  const cell = (text) => text.replaceAll("|", "\\|");
  const rows = icons.map(
    ({ meta }) =>
      `| ${[`\`${meta.slug}\``, meta.title, meta.method, meta.source, meta.license].map(cell).join(" | ")} |`,
  );
  return `<!-- Generated file, do not edit. Change the sidecars in assets/icons/meta and run "node scripts/build-icons.mjs". -->

# Icon sources

| Slug | Title | Method | Source | Licence |
| --- | --- | --- | --- | --- |
${rows.join("\n")}

Product names and logos are trademarks of their respective owners. They are used here only to identify the tools, and
their use does not imply endorsement. Every icon was reduced to one colour, and some were simplified to stay legible at
small sizes. Where the table names a licence for a logo, that licence still applies to the version used here.
`;
}

/** Served with the site, because some logo licences ask for visible credit. */
function buildCredits(icons) {
  const entries = icons.map(({ meta }) => `${meta.title}\n  ${meta.source}\n  ${meta.license}`);
  return `Icon credits

Product names and logos are trademarks of their respective owners. They appear
on this site only to identify the tools. Every logo was reduced to one colour,
and some were simplified. Where a licence is named for a logo, it still applies
to the version used here.

${entries.join("\n\n")}
`;
}

function write(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

const slugs = slugsIn(ICONS_DIR, ".svg");
const icons = [];
const errors = [];
const warnings = [];

if (slugs.length === 0) errors.push("assets/icons has no .svg files");

for (const slug of slugs) {
  const svg = fs.readFileSync(path.join(ICONS_DIR, `${slug}.svg`), "utf8").trim();
  const { body, problems } = checkSvg(svg);
  const { meta, problems: metaProblems } = checkMeta(slug);
  if (!SLUG.test(slug)) problems.push("file name must be lowercase letters and digits, starting with a letter");

  errors.push(...[...problems, ...metaProblems].map((problem) => `${slug}: ${problem}`));
  if (svg.length > SIZE_AIM) warnings.push(`${slug}: ${svg.length} bytes, over the ${SIZE_AIM} byte aim`);
  icons.push({ slug, body, meta });
}

for (const slug of slugsIn(META_DIR, ".json")) {
  if (!slugs.includes(slug)) errors.push(`${slug}: sidecar has no matching ${slug}.svg`);
}

for (const warning of warnings) console.warn(`warning  ${warning}`);

if (errors.length > 0) {
  for (const error of errors) console.error(`error    ${error}`);
  console.error(`\n${errors.length} problem(s) in assets/icons. Nothing was written.`);
  process.exit(1);
}

const sprite = buildSprite(icons);
write(SPRITE_FILE, sprite);
write(INDEX_FILE, buildIndex(icons));
write(SOURCES_FILE, buildSources(icons));
write(CREDITS_FILE, buildCredits(icons));
console.log(`${icons.length} icons, sprite ${Buffer.byteLength(sprite)} bytes`);
