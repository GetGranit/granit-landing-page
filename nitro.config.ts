import { defineNitroConfig } from "nitro/config";
import { reglesLiensCourts } from "./liens-courts.mjs";

// PostHog servi sous notre domaine (/rel) pour passer les bloqueurs de pub ; sur Vercel, Nitro en fait une rewrite CDN (pas de fonction appelée).
export default defineNitroConfig({
  routeRules: {
    // Liens courts des posts : getgranit.ai/go/<code> → page avec utm (voir liens-courts.mjs).
    ...reglesLiensCourts(),
    "/rel/static/**": { proxy: "https://eu-assets.i.posthog.com/static/**" },
    "/rel/array/**": { proxy: "https://eu-assets.i.posthog.com/array/**" },
    "/rel/**": { proxy: "https://eu.i.posthog.com/**" },
  },
});
