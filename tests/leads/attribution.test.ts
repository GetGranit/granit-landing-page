// `node --experimental-strip-types --test tests/leads/attribution.test.ts`
// Provenance des visiteurs : dernier et premier contact, site d'origine, liens cal.com.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";

const stock = new Map<string, string>();
const fenetre = {
  location: { search: "", hostname: "getgranit.ai" },
  localStorage: {
    getItem: (k: string) => stock.get(k) ?? null,
    setItem: (k: string, v: string) => void stock.set(k, v),
  },
};
const doc = { referrer: "" };
Object.assign(globalThis, { window: fenetre, document: doc });

const A = await import("../../src/lib/attribution.ts");

function arrivee(search: string, referrer = "") {
  fenetre.location.search = search;
  doc.referrer = referrer;
  A.rememberAttribution();
}

beforeEach(() => stock.clear());

test("lien tracké : dernier et premier contact identiques au premier passage", () => {
  arrivee("?utm_source=chatgpt.com");
  assert.equal(A.getAttribution(), "utm_source=chatgpt.com");
});

test("premier contact gardé, dernier contact remplacé par un nouveau lien tracké", () => {
  arrivee("?utm_source=linkedin&utm_medium=partenaire&utm_campaign=jerome");
  arrivee("?utm_source=lemlist&utm_medium=email");
  const p = A.getAttributionParams();
  assert.equal(p.utm_source, "lemlist");
  assert.equal(p.premier_utm_source, "linkedin");
  assert.equal(p.premier_utm_medium, "partenaire");
});

test("sans utm : le site d'origine est gardé (Google, Perplexity…)", () => {
  arrivee("", "https://www.perplexity.ai/search?q=tiers+payant");
  assert.equal(A.getAttribution(), "utm_source=perplexity.ai&utm_medium=referral");
});

test("une visite par Google n'écrase pas un lien d'apporteur", () => {
  arrivee("?utm_medium=partenaire&utm_campaign=jerome&utm_source=linkedin");
  arrivee("", "https://www.google.com/");
  assert.equal(A.getAttributionParams().utm_campaign, "jerome");
});

test("navigation interne : rien n'est mémorisé", () => {
  arrivee("", "https://getgranit.ai/tarifs");
  assert.equal(A.getAttribution(), "");
});

test("lien cal.com : la provenance du visiteur remplace « getgranit.ai », l'emplacement reste", () => {
  const href = "https://cal.com/paul-pietra-granit/decouvrir-granit/?utm_source=getgranit.ai&utm_medium=site&utm_campaign=blog&utm_content=hero";
  const u = new URL(A.lienCalcomAttribue(href, { utm_source: "linkedin", utm_medium: "social", ref: "rec1" }));
  assert.equal(u.searchParams.get("utm_source"), "linkedin");
  assert.equal(u.searchParams.get("utm_medium"), "social");
  assert.equal(u.searchParams.get("utm_campaign"), null);
  assert.equal(u.searchParams.get("utm_content"), "hero");
  assert.equal(u.searchParams.get("ref"), "rec1");
});

test("lien cal.com sans provenance connue ou autre site : inchangé", () => {
  const href = "https://cal.com/paul-pietra-granit/decouvrir-granit/?utm_source=getgranit.ai";
  assert.equal(A.lienCalcomAttribue(href, {}), new URL(href).toString());
  assert.equal(A.lienCalcomAttribue("https://exemple.fr/?a=1", { utm_source: "x" }), "https://exemple.fr/?a=1");
});
