/**
 * Retient d'où vient un visiteur pour l'envoyer avec le formulaire et avec la prise de RDV :
 * un lead venu du post d'un apporteur (…?utm_medium=partenaire&utm_campaign=jerome-alsfasser)
 * reste rattaché à lui même s'il revient plus tard sur le site sans le lien.
 *
 * Deux souvenirs, gardés dans le navigateur :
 * - le DERNIER contact (30 jours) : le dernier lien tracké gagne ;
 * - le PREMIER contact (90 jours) : jamais écrasé tant qu'il est valide.
 *
 * Sans utm_* dans l'adresse (Google, Perplexity, un lien partagé…), on garde le site d'où vient
 * le visiteur (`utm_source=<site>&utm_medium=referral`), mais seulement si aucun lien tracké
 * n'est déjà en mémoire : une visite par Google n'efface jamais un lien d'apporteur.
 *
 * `ref` = identifiant de la fiche Attio du destinataire (liens de prospection,
 * test 3 messages) : il relie un clic à une personne même sans formulaire.
 * L'outil PEC l'appelle `p` : on accepte les deux.
 */
const KEY = "granit_attribution";
const KEY_PREMIER = "granit_attribution_premier";
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
const PREMIER_MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000;
const PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "ref"] as const;
const ALIAS: Partial<Record<(typeof PARAMS)[number], string>> = { ref: "p" };
const PREFIXE_PREMIER = "premier_";

type Stored = { value: string; at: number };

/** Les utm_* et ref d'une adresse (« utm_source=linkedin&… »), ou "". */
export function lienTracke(search: string): string {
  const q = new URLSearchParams(search);
  return PARAMS.map((p) => {
    const v = q.get(p) ?? (ALIAS[p] ? q.get(ALIAS[p]!) : null) ?? "";
    return `${p}=${encodeURIComponent(v.trim().slice(0, 80))}`;
  })
    .filter((s) => !s.endsWith("="))
    .join("&");
}

/** Le site d'où arrive le visiteur, s'il est extérieur (« google.com »), ou "". */
export function siteReferent(referrer: string, hoteSite: string): string {
  try {
    const hote = new URL(referrer).hostname.replace(/^www\./, "");
    const maison = hoteSite.replace(/^www\./, "");
    if (!hote || hote === maison || hote.endsWith(".getgranit.ai") || hote === "getgranit.ai") return "";
    return hote.slice(0, 80);
  } catch {
    return "";
  }
}

function lire(cle: string, maxAge: number): string {
  try {
    const raw = window.localStorage.getItem(cle);
    if (!raw) return "";
    const stored = JSON.parse(raw) as Stored;
    if (!stored?.value || Date.now() - stored.at > maxAge) return "";
    return stored.value;
  } catch {
    return "";
  }
}

function ecrire(cle: string, value: string): void {
  const stored: Stored = { value, at: Date.now() };
  window.localStorage.setItem(cle, JSON.stringify(stored));
}

/** À appeler à chaque arrivée sur le site : mémorise le lien tracké, ou à défaut le site d'origine. */
export function rememberAttribution(): void {
  if (typeof window === "undefined") return;
  try {
    const tracke = lienTracke(window.location.search);
    const referent = siteReferent(document.referrer, window.location.hostname);
    const valeur = tracke || (referent ? `utm_source=${encodeURIComponent(referent)}&utm_medium=referral` : "");
    if (!valeur) return;
    // Un lien tracké remplace toujours le dernier contact ; un simple site d'origine seulement s'il n'y a rien.
    if (tracke || !lire(KEY, MAX_AGE_MS)) ecrire(KEY, valeur);
    if (!lire(KEY_PREMIER, PREMIER_MAX_AGE_MS)) ecrire(KEY_PREMIER, valeur);
  } catch {
    // Stockage bloqué (navigation privée, cookies refusés) : on perd juste l'attribution.
  }
}

/** Les paramètres mémorisés sous forme d'objet ({ utm_source: "linkedin", premier_utm_source: "google.com" }), ou {}. */
export function getAttributionParams(): Record<string, string> {
  return Object.fromEntries(new URLSearchParams(getAttribution()));
}

/**
 * Le dernier contact (« utm_source=linkedin&utm_medium=partenaire&… »), suivi du premier contact
 * préfixé `premier_` s'il est différent ; "" si rien n'est connu.
 */
export function getAttribution(): string {
  if (typeof window === "undefined") return "";
  const dernier = lire(KEY, MAX_AGE_MS);
  const premier = lire(KEY_PREMIER, PREMIER_MAX_AGE_MS);
  return assembler(dernier, premier);
}

/** Dernier contact puis premier contact préfixé, sans répéter un premier identique au dernier. */
export function assembler(dernier: string, premier: string): string {
  if (!premier || premier === dernier) return dernier;
  const prefixe = premier
    .split("&")
    .filter(Boolean)
    .map((kv) => PREFIXE_PREMIER + kv)
    .join("&");
  return [dernier, prefixe].filter(Boolean).join("&");
}

/**
 * Lien cal.com qui porte la provenance du visiteur : ses utm_source / utm_medium / utm_campaign
 * (et ref) remplacent celles du bouton, qui disaient seulement « getgranit.ai ». L'emplacement du
 * bouton reste dans utm_content et l'article dans utm_term. Sans provenance connue, rien ne change.
 */
export function lienCalcomAttribue(href: string, attribution: Record<string, string>): string {
  let u: URL;
  try {
    u = new URL(href);
  } catch {
    return href;
  }
  if (u.hostname !== "cal.com") return href;
  if (attribution.utm_source) {
    u.searchParams.set("utm_source", attribution.utm_source);
    for (const k of ["utm_medium", "utm_campaign"]) {
      if (attribution[k]) u.searchParams.set(k, attribution[k]);
      else u.searchParams.delete(k);
    }
    if (!u.searchParams.get("utm_content") && attribution.utm_content) {
      u.searchParams.set("utm_content", attribution.utm_content);
    }
  }
  if (attribution.ref) u.searchParams.set("ref", attribution.ref);
  return u.toString();
}

/**
 * Au clic sur n'importe quel lien cal.com du site, réécrit son adresse avec la provenance du visiteur.
 * Un seul écouteur pour tous les boutons (y compris les liens écrits en dur), posé une fois par la racine.
 * Rend la fonction qui le retire.
 */
export function installerLiensCalcom(): () => void {
  if (typeof document === "undefined") return () => {};
  const surClic = (e: Event) => {
    const cible = e.target as Element | null;
    const lien = cible?.closest?.('a[href*="cal.com/"]') as HTMLAnchorElement | null;
    if (!lien) return;
    const params = getAttributionParams();
    const dernier = Object.fromEntries(Object.entries(params).filter(([k]) => !k.startsWith(PREFIXE_PREMIER)));
    lien.href = lienCalcomAttribue(lien.href, dernier);
  };
  document.addEventListener("click", surClic, true);
  document.addEventListener("auxclick", surClic, true);
  return () => {
    document.removeEventListener("click", surClic, true);
    document.removeEventListener("auxclick", surClic, true);
  };
}
