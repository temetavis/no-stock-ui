#!/usr/bin/env node
import { readdir, readFile, stat } from "node:fs/promises";
import { dirname, extname, join, relative, resolve, sep } from "node:path";

const SCANNED_EXTENSIONS = new Set([
  ".tsx",
  ".jsx",
  ".ts",
  ".js",
  ".mjs",
  ".cjs",
  ".css",
  ".scss",
  ".sass",
  ".html",
  ".vue",
  ".svelte",
  ".astro",
  ".mdx",
]);

const SKIPPED_DIRECTORIES = new Set([
  "node_modules",
  ".git",
  ".next",
  ".nuxt",
  ".svelte-kit",
  ".turbo",
  ".vercel",
  ".vibe",
  "dist",
  "build",
  "out",
  "coverage",
  "vendor",
  ".cache",
]);

const RULES = [
  {
    id: "accent-hue",
    family: "Accent hue",
    weight: 14,
    title: "indigo / violet / purple used as the accent",
    fix: "Pick one hue outside roughly 260-330 degrees and derive every accent from it. Reserve color for state and a single primary action.",
    patterns: [
      {
        label: "indigo/violet/purple utility",
        re: /\b(?:bg|text|border|ring|from|to|via|fill|stroke|divide|outline|decoration|caret|accent|shadow)-(?:indigo|violet|purple|fuchsia)-(?:3|4|5|6|7|8|9)00\b/,
      },
      {
        label: "token in the violet band",
        re: /--(?:primary|ring|accent|sidebar-primary)\s*:\s*oklch\(\s*[\d.]+\s+[\d.]+\s+(?:2[6-9]\d|3[0-3]\d)(?:\.\d+)?\s*\)/,
      },
      {
        label: "violet hex literal",
        re: /#(?:6366f1|4f46e5|4338ca|8b5cf6|7c3aed|6d28d9|a855f7|9333ea|818cf8|a78bfa|c4b5fd)\b/i,
      },
    ],
  },
  {
    id: "gradient",
    family: "Decorative gradient",
    weight: 8,
    title: "decorative gradient, often clipped to text",
    fix: "Remove the gradient. Where you want emphasis, use type weight, a rule, or space instead.",
    patterns: [
      {
        label: "gradient stop in the violet band",
        re: /\b(?:from|via|to)-(?:purple|violet|indigo|fuchsia)-\d{2,3}\b/,
      },
      {
        label: "violet-to-cool gradient",
        re: /\b(?:from|via)-(?:purple|violet|indigo)-\d{2,3}\b[^\n]*\bto-(?:blue|sky|cyan|pink|rose|teal)-\d{2,3}\b/,
      },
      {
        label: "css gradient with violet",
        re: /linear-gradient\([^)]*(?:#8b5cf6|#6366f1|#a855f7|violet|indigo|purple)/i,
      },
      { label: "gradient clipped text", re: /\bbg-clip-text\b/ },
    ],
  },
  {
    id: "radius",
    family: "Untouched radius",
    weight: 10,
    title: "shadcn default radius, large radii everywhere",
    fix: "Set --radius deliberately: 0, 2px, 6px, or full pill. A single consistent choice is identity; 0.625rem is the absence of one.",
    patterns: [
      { label: "shadcn default radius", re: /--radius\s*:\s*0?\.625rem\b/ },
      { label: "large rounded surface", re: /\brounded-(?:xl|2xl|3xl)\b/ },
    ],
  },
  {
    id: "card-surface",
    family: "Hedged card",
    weight: 10,
    title: "surface with border and shadow and tint at once",
    fix: "Commit to one surface model: borders only, shadows only, or flat tint. Never all three.",
    patterns: [
      {
        label: "border + bg-card + shadow",
        re: /^(?=[^\n]*\bborder\b)(?=[^\n]*\bshadow-(?:sm|md|lg|xl|2xl)\b)(?=[^\n]*\bbg-(?:card|background|white|black)\b)/,
      },
      {
        label: "rounded + border + shadow",
        re: /^(?=[^\n]*\brounded-(?:lg|xl|2xl|3xl)\b)(?=[^\n]*\bborder\b)(?=[^\n]*\bshadow-(?:sm|md|lg|xl)\b)/,
      },
      { label: "backdrop blur", re: /\bbackdrop-blur(?:-\w+)?\b/ },
    ],
  },
  {
    id: "neutral-default",
    family: "Default neutral",
    weight: 8,
    title: "zero-chroma gray, stock dark palette",
    fix: "Give neutrals a slight hue bias (warm or cool) and state it. Zero chroma reads as generated, not authored.",
    patterns: [
      {
        label: "slate/zinc/neutral dark surface",
        re: /\b(?:bg|text|border|from|to|ring|divide)-(?:slate|zinc|neutral|gray)-(?:800|900|950)\b/,
      },
      {
        label: "zero-chroma shadcn neutral",
        re: /oklch\(\s*0\.(?:145|205|269|922|97|985|556|708|753)\s+0\s+0\s*\)/,
      },
      { label: "stock next template palette", re: /#(?:0a0a0a|171717|ededed)\b/i },
    ],
  },
  {
    id: "display-type",
    family: "Single typeface",
    weight: 8,
    title: "one grotesque, bold tracking-tight display sizes",
    fix: "Define three type roles with jobs (display, text, data) and at least one that is not a default grotesque.",
    patterns: [
      { label: "Inter or Geist", re: /\b(?:Geist(?:_Mono)?|Inter(?:_Tight)?)\b/ },
      {
        label: "bold + tracking-tight heading",
        re: /^(?=[^\n]*\bfont-(?:bold|extrabold)\b)(?=[^\n]*\btracking-tight(?:er)?\b)/,
      },
      { label: "oversized display heading", re: /\btext-(?:5xl|6xl|7xl|8xl)\b/ },
    ],
  },
  {
    id: "hero-layout",
    family: "Hero + three cards",
    weight: 12,
    title: "centered hero, three-column feature grid",
    fix: "Derive section order from the content. If the content has four items or seven, the layout should show four or seven.",
    patterns: [
      {
        label: "centered hero block",
        re: /^(?=[^\n]*\bmax-w-(?:2xl|3xl|4xl)\b)(?=[^\n]*\bmx-auto\b)(?=[^\n]*\btext-center\b)/,
      },
      { label: "three-column grid", re: /\b(?:sm|md|lg|xl):grid-cols-3\b/ },
      {
        label: "default CTA copy",
        re: /\b(?:Get started|Start building|Book a demo|Request a demo|Try it free|Start for free|Learn more)\b/,
      },
    ],
  },
  {
    id: "containment",
    family: "Containment reflex",
    weight: 8,
    title: "one container width, one section rhythm",
    fix: "Vary measure and rhythm by content type. A dense control strip next to a spacious reading area is what reads as authored.",
    patterns: [
      { label: "max-w-7xl container", re: /\bmax-w-7xl\b/ },
      { label: "uniform section padding", re: /\b(?:py|pt|pb)-(?:16|20|24|28|32)\b/ },
      { label: "mx-auto container", re: /\bmx-auto\b[^\n]*\bmax-w-|\bmax-w-[^\n]*\bmx-auto\b/ },
    ],
  },
  {
    id: "nav-shell",
    family: "Floating navbar",
    weight: 5,
    title: "sticky blurred navbar, logo links CTA",
    fix: "Choose navigation from the number of sections and the user's job, not from the template.",
    patterns: [
      { label: "sticky header", re: /\bsticky\s+top-0\b/ },
      { label: "h-16 justify-between", re: /^(?=[^\n]*\bh-16\b)(?=[^\n]*\bjustify-between\b)/ },
      { label: "blurred bottom border", re: /^(?=[^\n]*\bbackdrop-blur\b)(?=[^\n]*\bborder-b\b)/ },
    ],
  },
  {
    id: "icon-tile",
    family: "Icon tile",
    weight: 3,
    title: "uniform glyph in a uniform rounded tile",
    fix: "Either draw the mark, or use no mark. Nested rounded rectangles around every idea is the composition to avoid.",
    patterns: [
      { label: "lucide-react", re: /from\s+["']lucide-react["']/ },
      {
        label: "uniform icon tile",
        re: /^(?=[^\n]*\bh-(?:8|10|12)\b)(?=[^\n]*\bw-(?:8|10|12)\b)(?=[^\n]*\brounded-(?:md|lg|xl|2xl)\b)(?=[^\n]*\bbg-(?:primary|muted|accent|secondary|indigo|violet|blue)\b)/,
      },
      {
        label: "emoji as feature icon",
        re: /<span[^>]*>\s*[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]\s*<\/span>/u,
      },
    ],
  },
  {
    id: "template-copy",
    family: "Template voice",
    weight: 10,
    title: "category copy instead of product copy",
    fix: "Replace every phrase with a sentence a real user said. Specific nouns are free differentiation.",
    patterns: [
      {
        label: "generic value phrasing",
        re: /\b(?:effortless(?:ly)?|seamless(?:ly)?|supercharge[sd]?|all-in-one|unlock(?:ing|s)?|empower(?:ing|s)?|revolutioniz(?:e|ing)|game-chang(?:er|ing)|next-generation|cutting-edge|beautifully simple|blazing(?:ly)? fast|built for modern teams|everything you need|take control of|from idea to production|ship(?:ping)? faster|work smarter|at the speed of)\b/i,
      },
      {
        label: "empty superlative",
        re: /\b(?:powerful|intuitive|modern|flexible|scalable|robust)\s+(?:and\s+(?:powerful|intuitive|modern|flexible|scalable|robust)\s+)?(?:platform|solution|experience|workflow|interface|way to)\b/i,
      },
    ],
  },
  {
    id: "stock-primitives",
    family: "Stock primitives",
    weight: 4,
    title: "unmodified shadcn primitive paths",
    fix: "Fine to keep the kit. Audit that globals.css was authored, not generated.",
    patterns: [
      { label: "shadcn ui path", re: /from\s+["']@\/components\/ui\// },
      { label: "shadcn cn helper", re: /from\s+["']@\/lib\/utils["']/ },
    ],
  },
];

const TOTAL_WEIGHT = RULES.reduce((sum, rule) => sum + rule.weight, 0);

function intensityFor(hitCount) {
  if (hitCount === 0) return 0;
  if (hitCount >= 20) return 1.3;
  if (hitCount >= 6) return 1.15;
  return 1;
}

function verdictFor(score) {
  if (score >= 75) return "stock";
  if (score >= 50) return "leaning stock";
  if (score >= 25) return "mixed";
  return "distinct";
}

function parseArgs(argv) {
  const options = {
    target: ".",
    json: false,
    failOver: null,
    top: 3,
    ignore: [],
    quiet: false,
  };
  const rest = [];
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--json") options.json = true;
    else if (arg === "--quiet") options.quiet = true;
    else if (arg === "--help" || arg === "-h") options.help = true;
    else if (arg === "--fail-over") options.failOver = Number(argv[(index += 1)]);
    else if (arg.startsWith("--fail-over=")) options.failOver = Number(arg.split("=")[1]);
    else if (arg === "--top") options.top = Number(argv[(index += 1)]);
    else if (arg.startsWith("--top=")) options.top = Number(arg.split("=")[1]);
    else if (arg === "--ignore") {
      options.ignore.push(
        ...String(argv[(index += 1)] ?? "")
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean),
      );
    } else if (arg.startsWith("--ignore=")) {
      options.ignore.push(
        ...arg
          .slice("--ignore=".length)
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean),
      );
    } else rest.push(arg);
  }
  if (rest.length > 0) options.target = rest[0];
  return options;
}

function usage() {
  return [
    "Usage: node tools/stock-ui-scan.mjs [path] [options]",
    "",
    "  --json               machine-readable output",
    "  --fail-over <score>  exit 1 when the score is at or above this value",
    "  --top <n>            show n findings per family (default 3)",
    "  --ignore <a,b>       skip paths, relative to the target",
    "  --quiet              summary only",
  ].join("\n");
}

async function resolveTarget(target, ignore) {
  const absolute = resolve(target);
  const info = await stat(absolute);
  if (info.isDirectory()) return { root: absolute, files: await walk(absolute, absolute, ignore) };
  return { root: dirname(absolute), files: [absolute] };
}

async function walk(current, root, ignore) {
  const collected = [];
  let entries;
  try {
    entries = await readdir(current, { withFileTypes: true });
  } catch {
    return collected;
  }
  for (const entry of entries) {
    const full = join(current, entry.name);
    const rel = relative(root, full).split(sep).join("/");
    if (ignore.some((prefix) => rel === prefix || rel.startsWith(`${prefix}/`))) continue;
    if (entry.isDirectory()) {
      if (SKIPPED_DIRECTORIES.has(entry.name)) continue;
      collected.push(...(await walk(full, root, ignore)));
    } else if (SCANNED_EXTENSIONS.has(extname(entry.name).toLowerCase())) {
      collected.push(full);
    }
  }
  return collected;
}

async function scan(root, files) {
  const buckets = new Map(RULES.map((rule) => [rule.id, []]));

  for (const file of files) {
    let text;
    try {
      text = await readFile(file, "utf8");
    } catch {
      continue;
    }
    if (text.length === 0) continue;
    const lines = text.split(/\r?\n/);
    const seen = new Set();

    for (const rule of RULES) {
      for (const pattern of rule.patterns) {
        for (let index = 0; index < lines.length; index += 1) {
          const line = lines[index];
          if (line.length > 6000) continue;
          if (!pattern.re.test(line)) continue;
          const key = `${rule.id}:${index}`;
          if (seen.has(key)) continue;
          seen.add(key);
          buckets.get(rule.id).push({
            file: relative(root, file).split(sep).join("/"),
            line: index + 1,
            label: pattern.label,
            text: line.trim().slice(0, 160),
          });
        }
      }
    }
  }

  const findings = RULES.map((rule) => {
    const hits = buckets.get(rule.id);
    return {
      ...rule,
      patterns: undefined,
      hitCount: hits.length,
      intensity: intensityFor(hits.length),
      contribution: Math.round(rule.weight * intensityFor(hits.length) * 10) / 10,
      hits,
    };
  });

  const raw = findings.reduce((sum, finding) => sum + finding.contribution, 0);
  const score = Math.min(100, Math.round(raw));
  const triggered = findings.filter((finding) => finding.hitCount > 0);

  return {
    root,
    score,
    verdict: verdictFor(score),
    familiesHit: triggered.length,
    familiesTotal: RULES.length,
    totalWeight: TOTAL_WEIGHT,
    findings: triggered.sort((a, b) => b.contribution - a.contribution),
    clean: findings.filter((finding) => finding.hitCount === 0).map((finding) => finding.id),
  };
}

function render(report, options) {
  const out = [];
  out.push(`stock-ui-scan  ${report.root}`);
  out.push("");
  out.push(`  score    ${report.score}/100  (${report.verdict})`);
  out.push(`  families ${report.familiesHit}/${report.familiesTotal} hit`);
  out.push("");

  if (report.findings.length === 0) {
    out.push("  No stock-UI tells found. Verify by eye anyway.");
    out.push("");
    return out.join("\n");
  }

  if (!options.quiet) {
    for (const finding of report.findings) {
      out.push(`  [${finding.weight}] ${finding.family}  x${finding.hitCount}`);
      out.push(`        ${finding.title}`);
      for (const hit of finding.hits.slice(0, options.top)) {
        out.push(`        ${hit.file}:${hit.line}  ${hit.text}`);
      }
      if (finding.hits.length > options.top) {
        out.push(`        ... ${finding.hits.length - options.top} more`);
      }
      out.push("");
    }
  }

  const advice = [...report.findings]
    .sort((a, b) => b.contribution - a.contribution)
    .slice(0, options.top);
  out.push("  Highest leverage");
  for (const finding of advice) {
    out.push(`    - ${finding.family}: ${finding.fix}`);
  }
  out.push("");
  return out.join("\n");
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    process.stdout.write(`${usage()}\n`);
    return 0;
  }

  let resolved;
  try {
    resolved = await resolveTarget(options.target, options.ignore);
  } catch (error) {
    process.stderr.write(`stock-ui-scan: cannot read ${options.target}: ${error.message}\n`);
    return 2;
  }

  const files = resolved.files;
  if (files.length === 0) {
    process.stderr.write(`stock-ui-scan: no scannable files under ${resolved.root}\n`);
    return 2;
  }

  const report = await scan(resolved.root, files);

  if (options.json) {
    process.stdout.write(
      `${JSON.stringify(
        {
          ...report,
          findings: report.findings.map((finding) => ({
            ...finding,
            hits: finding.hits.slice(0, 50),
          })),
          scannedFiles: files.length,
        },
        null,
        2,
      )}\n`,
    );
  } else {
    process.stdout.write(render(report, { ...options, quiet: options.quiet }));
  }

  if (options.failOver !== null && Number.isFinite(options.failOver)) {
    if (report.score >= options.failOver) {
      process.stderr.write(
        `stock-ui-scan: score ${report.score} is at or above --fail-over ${options.failOver}\n`,
      );
      return 1;
    }
  }
  return 0;
}

process.exitCode = await main();
