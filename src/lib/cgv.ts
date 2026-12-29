// Lecture des CGV. Le texte vit en markdown dans content/cgv/, un fichier par version, copie exacte
// de la source du PDF remis aux clients : on ne réécrit jamais une clause ici.

export type CgvBloc = { type: "p" | "li"; amorce?: string; texte: string };
export type CgvSection = { titre: string; blocs: CgvBloc[] };
export type CgvDocument = {
  version: string;
  prestataire?: string;
  contact?: string;
  intro: CgvBloc[];
  sections: CgvSection[];
  fin: string;
};

/** Typographie française : apostrophes courbes et espaces insécables. */
function typo(s: string): string {
  return s
    .replace(/'/g, "’")
    .replace(/« /g, "«\u00a0")
    .replace(/ ([»:;?!%€])/g, "\u00a0$1");
}

function bloc(ligne: string): CgvBloc {
  if (ligne.startsWith("- ")) return { type: "li", texte: typo(ligne.slice(2)) };
  // « **9.3 Prélèvement SEPA.** texte », ou « « Agent » : définition »
  const m = ligne.match(/^\*\*([^*]+)\*\*\s*(.*)$/) ?? ligne.match(/^(«\s[^»]+\s»)\s*(:.*)$/);
  if (m) return { type: "p", amorce: typo(m[1]), texte: typo(` ${m[2]}`).trimEnd() };
  return { type: "p", texte: typo(ligne) };
}

export function lireCgv(md: string): CgvDocument {
  const doc: CgvDocument = { version: "", intro: [], sections: [], fin: "" };
  let entete = true;
  for (const brut of md.split("\n")) {
    const l = brut.trim();
    if (!l || l.startsWith("# ")) continue;
    if (l === "---") {
      entete = false;
    } else if (entete) {
      if (l.startsWith("**")) doc.version = typo(l.replace(/\*\*/g, "").replace(/\.$/, ""));
      else if (l.startsWith("Prestataire :")) doc.prestataire = typo(l.slice(13).trim());
      else if (l.startsWith("Contact :")) doc.contact = l.slice(9).trim();
    } else if (l.startsWith("## ")) {
      doc.sections.push({ titre: typo(l.slice(3)), blocs: [] });
    } else if (l.startsWith("Fin des Conditions")) {
      doc.fin = typo(l);
    } else {
      (doc.sections.at(-1)?.blocs ?? doc.intro).push(bloc(l));
    }
  }
  return doc;
}
