import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

import {
  BlocSombre,
  Carte,
  Champ,
  EnTeteOutil,
  FormulaireOutil,
  GrandChiffre,
  champClass,
  champStyle,
  useSuiviOutil,
} from "@/components/outils/OutilShared";
import { SiteLayout } from "@/components/SiteLayout";
import {
  HEURES_PAR_SEMAINE,
  compterCout,
  euros,
  heures,
  semainesEnMots,
} from "@/lib/outils/calculs";

/**
 * Outil gratuit « coût du tiers payant » : combien d'heures par mois, et si l'opticien le veut,
 * combien d'euros, passent dans le tiers payant. Lead magnet de la dernière slide du carrousel
 * LinkedIn « Le calcul n° 1 » (100 dossiers × 20 à 25 min = 33 à 42 h par mois).
 *
 * Tout vient de l'opticien : ses dossiers, ses minutes, son coût horaire. Le coût horaire est
 * facultatif et vide au départ : on ne suppose aucun salaire ni aucun taux horaire (décision du
 * 14/12/2026, après le retrait du post qui en affichait un). Les dossiers et les minutes ont une
 * valeur d'exemple, et la page le dit.
 *
 * Page de campagne, comme heures-de-decembre : hors navigation, hors sitemap, en noindex.
 */
export const Route = createFileRoute("/outils/cout-tiers-payant")({
  head: () => ({
    meta: [
      { title: "Tiers payant : combien de temps il vous coûte - Granit" },
      { name: "robots", content: "noindex, nofollow" },
      {
        name: "description",
        content:
          "Deux chiffres que vous connaissez, et vous savez combien d'heures par mois le tiers payant prend à votre magasin.",
      },
      {
        property: "og:title",
        content: "Combien de temps le tiers payant coûte-t-il à votre magasin ?",
      },
      {
        property: "og:description",
        content:
          "Un calcul gratuit pour les opticiens, en heures, et en euros si vous le souhaitez.",
      },
    ],
  }),
  component: CoutTiersPayant,
});

const CHAMPS = [
  {
    cle: "dossiers",
    libelle: "Dossiers en tiers payant par mois",
    aide: "Tous magasins confondus.",
    max: 100000,
  },
  {
    cle: "minutes",
    libelle: "Minutes par dossier",
    aide: "Prise en charge, facture, suivi du virement, rejets, relances : votre estimation.",
    max: 240,
  },
  {
    cle: "cout",
    libelle: "Coût d’une heure au comptoir (€)",
    aide: "Facultatif. Le vôtre : nous n’en supposons aucun.",
    max: 1000,
  },
] as const;

type Cle = (typeof CHAMPS)[number]["cle"];

function CoutTiersPayant() {
  const { suivre, commence, resultat } = useSuiviOutil("cout-tiers-payant");
  // Valeurs d'exemple, celles du carrousel. Le coût horaire reste vide : c'est à l'opticien de le donner.
  const [v, setV] = useState<Record<Cle, string>>({ dossiers: "100", minutes: "20", cout: "" });

  const saisie = useMemo(
    () => ({
      dossiersParMois: Number(v.dossiers),
      minutesParDossier: Number(v.minutes),
      coutHoraire: Number(v.cout),
    }),
    [v],
  );
  const r = useMemo(() => compterCout(saisie), [saisie]);

  return (
    <SiteLayout>
      <EnTeteOutil
        titre="Combien de temps le tiers payant"
        accent="coûte-t-il à votre magasin ?"
        chapeau="Deux chiffres que vous connaissez. Le résultat s’affiche tout de suite, en heures, et en euros si vous indiquez votre coût horaire."
      />

      <div className="mx-auto flex max-w-[1120px] flex-col gap-7 px-4 py-10 md:px-8 md:py-16">
        <Carte>
          <h2 className="font-serif text-[24px]" style={{ fontWeight: 400, lineHeight: 1.15 }}>
            Vos chiffres
          </h2>
          <p className="mt-2 max-w-[62ch] text-[15px]" style={{ color: "var(--texte-secondaire)" }}>
            Les valeurs affichées sont un exemple : remplacez-les par les vôtres.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {CHAMPS.map((c) => (
              <Champ key={c.cle} libelle={c.libelle} aide={c.aide}>
                <input
                  type="number"
                  min={0}
                  max={c.max}
                  inputMode="decimal"
                  value={v[c.cle]}
                  placeholder={c.cle === "cout" ? "Facultatif" : undefined}
                  onChange={(e) => {
                    commence();
                    setV((x) => ({ ...x, [c.cle]: e.target.value }));
                  }}
                  className={champClass}
                  style={champStyle}
                />
              </Champ>
            ))}
          </div>
        </Carte>

        <div ref={resultat}>
          <BlocSombre>
            <p className="eyebrow">Chaque mois, sur le tiers payant</p>
            <GrandChiffre>{heures(r.heuresParMois)}</GrandChiffre>
            <p className="mt-4 text-[19px]" style={{ lineHeight: 1.4 }}>
              Soit <span className="accent-italic">{semainesEnMots(r.semainesParMois)}</span> de
              travail d’une personne à temps plein.
            </p>
            {r.eurosParMois != null && r.eurosParAn != null ? (
              <p className="mt-4 text-[19px]" style={{ lineHeight: 1.4 }}>
                À votre coût horaire :{" "}
                <span className="accent-italic">{euros(r.eurosParMois)} par mois</span>,{" "}
                {euros(r.eurosParAn)} par an.
              </p>
            ) : (
              <p className="mt-4 text-[16px]" style={{ color: "var(--sur-encre-secondaire)" }}>
                Indiquez votre coût horaire pour voir ce temps en euros.
              </p>
            )}
            <p className="mt-3 text-[14px]" style={{ color: "var(--sur-encre-secondaire)" }}>
              {Math.round(saisie.dossiersParMois || 0).toLocaleString("fr-FR")} dossiers à{" "}
              {saisie.minutesParDossier || 0} minutes chacun, soit {heures(r.heuresParAn)} sur un
              an. Une semaine à temps plein compte ici pour {HEURES_PAR_SEMAINE} heures.
            </p>
          </BlocSombre>
        </div>

        <p className="max-w-[62ch] text-[16px]" style={{ lineHeight: 1.55 }}>
          Ce temps ne se voit pas sur le planning : il est pris entre deux clients, ou le soir une
          fois le magasin fermé.
        </p>

        <FormulaireOutil
          outil="cout-tiers-payant"
          source="lead-magnet-cout-tiers-payant"
          formLocation="outil_cout_tiers_payant"
          titre="Recevez votre calcul par mail, pour le garder ou le partager."
          bouton="Recevoir mon calcul"
          merci="Votre calcul arrive dans la minute à {adresse}. Vous voulez voir ce que nos agents peuvent reprendre chez vous ?"
          suivre={suivre}
          resume={
            `Coût du tiers payant : ${Math.round(saisie.dossiersParMois || 0)} dossiers par mois, ` +
            `${saisie.minutesParDossier || 0} min par dossier, soit ${heures(r.heuresParMois)} par mois` +
            (r.eurosParMois != null ? ` (${euros(r.eurosParMois)} au coût horaire indiqué).` : ".")
          }
          proprietes={{
            dossiers_par_mois: Math.round(saisie.dossiersParMois || 0),
            minutes_par_dossier: saisie.minutesParDossier || 0,
            cout_horaire_indique: (saisie.coutHoraire || 0) > 0,
            heures_par_mois: Math.round(r.heuresParMois),
          }}
          mail={() => ({ outil: "cout-tiers-payant", saisie })}
        />
      </div>
    </SiteLayout>
  );
}
