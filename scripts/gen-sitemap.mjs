// Generates public/sitemap.xml from static routes + every article slug.
// Runs automatically before `vite build` (see package.json).
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { editionsEnLigne } from "./actualites/en-ligne.mjs";
import { articlesEnLigne, controler, redirections } from "./ressources/en-ligne.mjs";
import { decouvrirOutils, pagesSitemap } from "./outils/decouvrir.mjs";

const SITE = "https://www.getgranit.ai";
const ARTICLES = "src/lib/articles.ts";

function git(args) {
  try {
    return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    return "";
  }
}

// Commits at the edge of a shallow clone (Vercel clones with a limited depth)
// carry every older file: their date says nothing about the file, so skip them.
const shallowFile = git(["rev-parse", "--git-path", "shallow"]).trim();
const shallow = new Set(
  shallowFile && existsSync(shallowFile)
    ? readFileSync(shallowFile, "utf8").split("\n").filter(Boolean)
    : [],
);

/** YYYY-MM-DD of the last commit touching `files`, or undefined if unknown. */
function lastModified(files) {
  const [sha, date] = git(["log", "-1", "--format=%H %cs", "--", ...files])
    .trim()
    .split(" ");
  return sha && !shallow.has(sha) ? date : undefined;
}

// Per-article date: newest commit among the lines of each article block (git blame).
function articleDates() {
  const commitDate = new Map();
  const lineCommit = [];
  let sha;
  for (const line of git(["blame", "--porcelain", ARTICLES]).split("\n")) {
    const header = line.match(/^([0-9a-f]{40}) \d+ (\d+)/);
    if (header) {
      sha = header[1];
      lineCommit[Number(header[2])] = sha;
    } else if (line.startsWith("committer-time ")) {
      commitDate.set(sha, Number(line.slice(15)));
    }
  }
  const dates = new Map();
  let current;
  articlesSrc.split("\n").forEach((line, i) => {
    const m = line.match(/slug:\s*"([^"]+)"/);
    if (m) current = m[1];
    const c = lineCommit[i + 1];
    if (!current || !c || shallow.has(c)) return;
    dates.set(current, Math.max(dates.get(current) ?? 0, commitDate.get(c)));
  });
  return new Map(
    [...dates].map(([slug, t]) => [slug, new Date(t * 1000).toISOString().slice(0, 10)]),
  );
}

const articlesSrc = readFileSync(ARTICLES, "utf8");
// French articles only: the English market is out of scope for now, so the
// /ressources/<english-slug> pages stay online but out of the sitemap.
const frSrc = articlesSrc.slice(0, articlesSrc.search(/^\s*en:\s*\[/m));
const slugs = [...new Set([...frSrc.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]))];
const slugDates = articleDates();

// Ressources du moteur SEO : articles JSON en ligne (jamais l'aperçu) et pages catégorie non vides.
const ressources = articlesEnLigne(process.cwd());
// Anciens articles remplacés (301 vers le nouveau) : hors sitemap.
const remplaces = redirections(ressources);
controler(process.cwd(), ressources);
const { ordre } = JSON.parse(readFileSync("src/lib/ressources/categories.json", "utf8"));
const { rattaches } = JSON.parse(readFileSync("src/lib/ressources/anciens.json", "utf8"));
const categoryPages = ordre
  .map((category) => {
    const dates = [
      ...ressources.filter((a) => a.category === category).map((a) => a.dateModified),
      ...Object.entries(rattaches)
        .filter(([, c]) => c === category)
        .map(([slug]) => slugDates.get(slug)),
    ];
    if (!dates.length) return undefined;
    return { category, lastmod: dates.filter(Boolean).sort().at(-1) };
  })
  .filter(Boolean);

// Pages métier : à partir de 3 articles propres (même règle que le noindex de la page),
// sauf le métier principal (optique), toujours présent.
const verticalesData = JSON.parse(readFileSync("src/lib/ressources/verticales.json", "utf8"));
// Anciens slugs encore portés par des articles publiés (audio → optique, laboratoires → cliniques).
const fusion = (v) => (v in verticalesData.fusions ? verticalesData.fusions[v] : v);
const metierPages = verticalesData.ordre
  .map((v) => {
    const dates = [
      ...ressources
        .filter((a) =>
          (
            verticalesData.surcharges[a.slug] ??
            (a.verticales?.length ? a.verticales.map(fusion) : ["optique"])
          ).includes(v),
        )
        .map((a) => a.dateModified),
      // Anciens encore en ligne seulement (ni remplacés en 301, ni réécrits à la même adresse),
      // comme fichesVerticale() côté page.
      ...Object.entries(verticalesData.anciens)
        .filter(
          ([slug, vs]) =>
            Array.isArray(vs) &&
            vs.includes(v) &&
            !remplaces[slug] &&
            !ressources.some((a) => a.slug === slug),
        )
        .map(([slug]) => slugDates.get(slug) ?? ""),
    ];
    if (dates.length < 3 && v !== "optique") return undefined;
    return { v, lastmod: dates.filter(Boolean).sort().at(-1) };
  })
  .filter(Boolean);

// /produit, /cas-usage and /agents redirect to /metiers: they don't belong in the sitemap.
const staticPages = [
  {
    path: "/",
    files: ["src/routes/index.tsx", "src/components/home"],
    priority: "1.0",
    freq: "weekly",
  },
  {
    path: "/metiers",
    files: ["src/routes/metiers.index.tsx", "src/components/agents"],
    priority: "0.9",
    freq: "weekly",
  },
  {
    path: "/metiers/optique-audio",
    files: ["src/routes/metiers.$metier.tsx", "src/components/agents"],
    priority: "0.8",
    freq: "weekly",
  },
  { path: "/tarifs", files: ["src/routes/tarifs.tsx"], priority: "0.8", freq: "monthly" },
  { path: "/levee-de-fonds", files: ["src/routes/levee-de-fonds.tsx"], priority: "0.6", freq: "monthly" },
  {
    path: "/ressources",
    files: [
      "src/routes/ressources.index.tsx",
      "src/components/ressources/Hub.tsx",
      "src/lib/articles.ts",
      "content/ressources",
    ],
    priority: "0.8",
    freq: "weekly",
  },
  {
    path: "/affiliation",
    files: ["src/routes/affiliation.tsx", "src/lib/affiliationCopy.ts"],
    priority: "0.5",
    freq: "monthly",
  },
  { path: "/cgv", files: ["src/routes/cgv.tsx", "content/cgv"], priority: "0.3", freq: "yearly" },
  { path: "/privacy", files: ["src/routes/privacy.tsx"], priority: "0.3", freq: "yearly" },
];

// Actualités : seulement les éditions publiées. Sans édition publiée, la rubrique n'existe pas.
const editions = editionsEnLigne(process.cwd());
const pagesActualites = editions.length
  ? [
      {
        loc: `${SITE}/actualites`,
        lastmod: editions
          .map((e) => e.dateModified)
          .sort()
          .at(-1),
        freq: "weekly",
        priority: "0.7",
      },
      ...editions.map((e) => ({
        loc: `${SITE}/actualites/${e.slug}`,
        lastmod: e.dateModified,
        freq: "monthly",
        priority: "0.6",
      })),
    ]
  : [];

// Outils référentiels (src/lib/outils/<id>/, voir scripts/outils/decouvrir.mjs) : /outils puis le hub et
// les entrées publiées de chaque outil, découverts seuls. Sans dossier d'outil : aucune URL.
const outils = await decouvrirOutils(process.cwd());
const pagesOutils = pagesSitemap(outils).map((p) => ({
  loc: SITE + p.chemin,
  lastmod: p.lastmod,
  freq: p.frequence,
  priority: p.priorite,
}));

const urls = [
  ...staticPages.map((p) => ({
    loc: SITE + p.path,
    lastmod: lastModified(p.files),
    freq: p.freq,
    priority: p.priority,
  })),
  ...categoryPages.map((c) => ({
    loc: `${SITE}/ressources/categorie/${c.category}`,
    lastmod: c.lastmod,
    freq: "weekly",
    priority: "0.7",
  })),
  ...metierPages.map((m) => ({
    loc: `${SITE}/ressources/metier/${m.v}`,
    lastmod: m.lastmod,
    freq: "weekly",
    priority: "0.7",
  })),
  ...ressources.map((a) => ({
    loc: `${SITE}/ressources/${a.slug}`,
    lastmod: a.dateModified,
    freq: "monthly",
    priority: a.level?.startsWith("Pilier") ? "0.8" : "0.7",
  })),
  ...slugs
    .filter((s) => !remplaces[s] && !ressources.some((a) => a.slug === s))
    .map((s) => ({
      loc: `${SITE}/ressources/${s}`,
      lastmod: slugDates.get(s),
      freq: "monthly",
      priority: "0.7",
    })),
  ...pagesActualites,
  ...pagesOutils,
];

// Vercel clones with --depth=10: a page untouched in the last 10 commits has no git date there
// (11 URLs without <lastmod> online on 30/10/2026). Fallback: the date already written in the
// committed sitemap, generated with the full history. VERCEL_DEEP_CLONE=true on the Vercel
// project gives the full history and makes this fallback unnecessary.
const previousLastmod = new Map(
  existsSync("public/sitemap.xml")
    ? [
        ...readFileSync("public/sitemap.xml", "utf8").matchAll(
          /<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g,
        ),
      ].map((m) => [m[1], m[2]])
    : [],
);
for (const u of urls) u.lastmod ??= previousLastmod.get(u.loc);

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ""}
    <changefreq>${u.freq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>
`;

writeFileSync("public/sitemap.xml", xml);
const dated = urls.filter((u) => u.lastmod).length;
const undated = urls.filter((u) => !u.lastmod).map((u) => u.loc);
if (undated.length)
  console.warn(`sitemap.xml: ${undated.length} URL sans lastmod : ${undated.join(", ")}`);
console.log(
  `sitemap.xml written: ${urls.length} URLs (${slugs.length} articles + ${ressources.length} ressources + ${categoryPages.length} catégories + ${metierPages.length} métiers + ${staticPages.length} pages + ${outils.length} outils, ${dated} with lastmod)`,
);
