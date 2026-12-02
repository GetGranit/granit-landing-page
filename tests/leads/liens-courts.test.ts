// `node --experimental-strip-types --test tests/leads/liens-courts.test.ts`
import { test } from "node:test";
import assert from "node:assert/strict";
import { LIENS_COURTS, reglesLiensCourts } from "../../liens-courts.mjs";

test("chaque lien court mène au site avec source, medium social et campagne", () => {
  for (const [code, cible] of Object.entries(LIENS_COURTS)) {
    assert.match(code, /^(fb|li|ig)-\d{4}$/, code);
    const u = new URL(cible);
    assert.equal(u.hostname, "getgranit.ai");
    assert.equal(u.searchParams.get("utm_medium"), "social");
    assert.ok(u.searchParams.get("utm_source") && u.searchParams.get("utm_campaign"), code);
    assert.equal(u.searchParams.get("utm_source"), { fb: "facebook", li: "linkedin", ig: "instagram" }[code.slice(0, 2)]);
  }
});

test("règles Nitro : /go/<code> en 302", () => {
  const r = reglesLiensCourts({ "fb-0101": "https://getgranit.ai/?utm_source=facebook" });
  assert.deepEqual(r, { "/go/fb-0101": { redirect: { to: "https://getgranit.ai/?utm_source=facebook", statusCode: 302 } } });
});
