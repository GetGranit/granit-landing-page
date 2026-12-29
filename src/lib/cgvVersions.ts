import v11 from "../../content/cgv/1.1.md?raw";
import v20 from "../../content/cgv/2.0.md?raw";
import v21 from "../../content/cgv/2.1.md?raw";
import { lireCgv } from "./cgv";

/** La version en vigueur, servie sur /cgv. */
export const CGV_EN_VIGUEUR = { numero: "2.1", document: lireCgv(v21) };

/** Les versions antérieures, servies sur /cgv/<slug> : des contrats signés y renvoient. */
export const CGV_ANTERIEURES = [
  {
    slug: "version-2-0",
    numero: "2.0",
    libelle: "Version 2.0 du 6 novembre 2026",
    document: lireCgv(v20),
  },
  { slug: "version-1-1", numero: "1.1", libelle: "Version 1.1", document: lireCgv(v11) },
];
