import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { lireCgv } from "../../src/lib/cgv.ts";

const lire = (v: string) => lireCgv(readFileSync(`content/cgv/${v}.md`, "utf8"));

for (const [version, articles, libelle] of [
  ["2.1", 22, "Version 2.1 du 29 décembre 2026"],
  ["2.0", 20, "Version 2.0 du 6 novembre 2026"],
  ["1.1", 16, "Version 1.1"],
] as const) {
  test(`CGV ${version} : ${articles} articles numérotés, rien de perdu`, () => {
    const d = lire(version);
    assert.ok(d.version.startsWith(libelle));
    assert.ok(d.fin.includes(version));
    assert.deepEqual(
      d.sections.map((s) => Number(s.titre.split(".")[0])),
      Array.from({ length: articles }, (_, i) => i + 1),
    );
    for (const s of d.sections) assert.ok(s.blocs.length > 0, s.titre);
    assert.ok(!JSON.stringify(d).includes("**"), "balisage markdown resté dans le texte");
  });
}
