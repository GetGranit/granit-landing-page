// Liens courts des posts (Buffer, LinkedIn, Facebook) : getgranit.ai/go/<code> redirige vers la page
// avec ses utm, pour que le post affiche un lien propre et que la visite garde sa provenance.
// Une ligne par post. Code : <réseau>-<MMJJ> (fb = Facebook, li = LinkedIn, ig = Instagram).
// Redirection 302 : on peut changer la cible sans casser un post déjà publié.
const site = "https://getgranit.ai/";
const lien = (source, jour, page = "") =>
  `${site}${page}?utm_source=${source}&utm_medium=social&utm_campaign=post-${jour}`;

export const LIENS_COURTS = {
  "fb-1202": lien("facebook", "2026-12-02"),
  "fb-1208": lien("facebook", "2026-12-08"),
  "fb-1210": lien("facebook", "2026-12-10"),
  "fb-1217": lien("facebook", "2026-12-17"),
  "li-0106": lien("linkedin", "2027-01-06"),
  "fb-0106": lien("facebook", "2027-01-06"),
  "li-0113": lien("linkedin", "2027-01-13"),
  "fb-0113": lien("facebook", "2027-01-13"),
  "li-0120": lien("linkedin", "2027-01-20"),
  "fb-0120": lien("facebook", "2027-01-20"),
  // Carrousel « Le calcul n° 1 » : lien en commentaire vers le simulateur du coût du tiers payant.
  "li-1216": lien("linkedin", "2026-12-16", "outils/cout-tiers-payant"),
  "fb-1216": lien("facebook", "2026-12-16", "outils/cout-tiers-payant"),
};

/** Les règles Nitro : une redirection par code, servie par le CDN (aucune fonction appelée). */
export function reglesLiensCourts(liens = LIENS_COURTS) {
  return Object.fromEntries(
    Object.entries(liens).map(([code, cible]) => [`/go/${code}`, { redirect: { to: cible, statusCode: 302 } }]),
  );
}
