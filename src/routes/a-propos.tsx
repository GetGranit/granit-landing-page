import type { ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { usePostHog } from "posthog-js/react";
import { SiteLayout } from "@/components/SiteLayout";
import { Reveal } from "@/components/Reveal";
import { useLanguage } from "@/lib/i18n";
import { SITE_URL, organizationLd } from "@/lib/seo";
import { calcomDemoUrl } from "@/lib/calcom";
import {
  chiffres,
  citations,
  content,
  equipe,
  histoire,
  type Lang,
  type Membre,
} from "@/lib/aProposCopy";

// Structure inspirée de vocca.com/fr/a-propos : hero, chiffres, problème → réponse, convictions,
// équipe, FAQ, CTA (histoire et cap retirés : boîte jeune). Textes et données dans src/lib/aProposCopy.ts.
// ⚠ Contient la levée de fonds : ne pas fusionner ni déployer avant l'annonce du 5 novembre 2026.

const TITRE = "À propos de Granit : l'équipe et la mission - Granit";
const DESCRIPTION =
  "Granit conçoit des agents IA pour le back-office des professionnels de santé, dans leurs outils. Fondée en 2026 par Jenny Mansour et Corneille Maréchal, 250+ structures équipées.";

export const Route = createFileRoute("/a-propos")({
  head: () => ({
    meta: [
      { title: TITRE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITRE },
      { property: "og:description", content: DESCRIPTION },
    ],
    // Polices de repli de la marque Galets (Bureau sous licence), chargées sur cette page seulement.
    links: [
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Geist:wght@400;500&family=Roboto+Serif:opsz,wdth,wght@20,94,300..400&display=swap",
      },
    ],
  }),
  component: AProposPage,
});

// Données structurées : toujours en français (langue rendue côté serveur et indexée).
const URL_PAGE = `${SITE_URL}/a-propos`;
const ldPage = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  "@id": URL_PAGE,
  url: URL_PAGE,
  name: TITRE,
  description: DESCRIPTION,
  inLanguage: "fr-FR",
  mainEntity: {
    ...organizationLd,
    "@context": undefined,
    description: content.fr.lead,
    foundingDate: "2026",
    foundingLocation: { "@type": "Place", name: "Paris, France" },
    funder: [
      { "@type": "Organization", name: "Seedcamp" },
      { "@type": "Organization", name: "Bpifrance" },
    ],
    founder: equipe
      .filter((m) => m.fondateur)
      .map((m) => ({
        "@type": "Person",
        name: m.nom,
        jobTitle: m.poste,
        image: m.photo ? SITE_URL + m.photo : undefined,
        sameAs: m.linkedin ? [m.linkedin] : undefined,
        alumniOf: m.ecoles?.map((name) => ({ "@type": "CollegeOrUniversity", name })),
      })),
  },
};
const ldFaq = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: content.fr.faq.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

const h2Style = { fontSize: "clamp(30px,3.6vw,44px)", lineHeight: 1.08 } as const;

function AProposPage() {
  const { lang } = useLanguage();
  const posthog = usePostHog();
  const t = content[lang];
  return (
    <SiteLayout>
      {/* Nouvelle charte (marque Galets), appliquée à cette page seulement : voir src/marque-galets.css */}
      <div className="marque-galets">
        {[ldPage, ldFaq].map((ld, i) => (
          <script
            key={i}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
          />
        ))}

        {/* 1. Hero : ce qu'on est, une phrase factuelle, photo d'équipe */}
        <section className="mx-auto max-w-[1280px] px-6 pt-24 pb-16">
          <Reveal>
            <div className="eyebrow mb-5">{t.eyebrow}</div>
            <h1 className="h1-hero max-w-5xl" style={{ fontSize: "clamp(36px,4.6vw,68px)" }}>
              {t.title}
            </h1>
            <p className="body-lg mt-8 max-w-3xl">{t.hero}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <img
              src="/equipe/equipe-granit.jpg"
              alt={t.photoAlt}
              width={1280}
              height={854}
              className="mt-12 aspect-[3/2] w-full rounded-[16px] object-cover"
            />
          </Reveal>
        </section>

        {/* 2. Bandeau de chiffres (communiqué de presse de la levée) */}
        <section className="mx-auto max-w-[1280px] px-6 pb-20">
          <h2 className="sr-only">{t.chiffresTitre}</h2>
          <div
            className="grid grid-cols-2 gap-6 rounded-[12px] border p-8 md:grid-cols-4"
            style={{ borderColor: "var(--border)", background: "var(--bg2)" }}
          >
            {chiffres.map((c) => (
              <div key={c.libelle.fr}>
                <div className="text-[36px]" style={{ fontFamily: "var(--font-mono)" }}>
                  {c.valeur}
                </div>
                <div className="mt-1 text-[13px]" style={{ color: "var(--text-muted)" }}>
                  {c.libelle[lang]}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Problème → réponse */}
        <section className="mx-auto max-w-[1280px] px-6 pb-20">
          <Reveal>
            <h2 className="font-serif" style={h2Style}>
              {t.problemeTitre}
            </h2>
            <div
              className="mt-6 max-w-3xl space-y-5 text-[16px] leading-[1.75]"
              style={{ color: "var(--text-soft)" }}
            >
              {t.probleme.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </Reveal>
        </section>

        {/* 4. Nos convictions */}
        <Section titre={t.convictionsTitre}>
          <div className="grid gap-4 md:grid-cols-3">
            {t.convictions.map((c, i) => (
              <Reveal key={c.t} delay={i * 0.04}>
                <Bloc numero={i + 1} titre={c.t} texte={c.d} />
              </Reveal>
            ))}
          </div>
        </Section>

        {/* 5. Notre histoire */}
        <Section titre={t.histoireTitre}>
          <ol className="max-w-3xl border-l-2 pl-8" style={{ borderColor: "var(--border)" }}>
            {histoire.map((h) => (
              <li key={h.titre.fr} className="relative pb-10 last:pb-0">
                <span
                  aria-hidden
                  className="absolute -left-[41px] top-1 h-4 w-4 rounded-full"
                  style={{ background: "var(--terra)", border: "2px solid var(--terra)" }}
                />
                <div
                  className="text-[13px]"
                  style={{ fontFamily: "var(--font-mono)", color: "var(--terra)" }}
                >
                  {h.quand[lang]}
                </div>
                <h3 className="mt-1 text-[17px]" style={{ fontWeight: 500 }}>
                  {h.titre[lang]}
                </h3>
                <p className="mt-1 text-[15px] leading-[1.7]" style={{ color: "var(--text-soft)" }}>
                  {h.texte[lang]}
                </p>
              </li>
            ))}
          </ol>
        </Section>

        {/* 6. Citations (communiqué de presse) */}
        <Section titre={t.citationsTitre}>
          <div className="grid gap-4 md:grid-cols-2">
            {citations.map((c, i) => (
              <Reveal key={c.auteur} delay={i * 0.05}>
                <figure
                  className="h-full rounded-[8px] border bg-white/40 p-8"
                  style={{ borderColor: "var(--border)" }}
                >
                  <blockquote className="font-serif text-[19px] leading-[1.55]">
                    « {c.texte[lang]} »
                  </blockquote>
                  <figcaption className="mt-5 text-[14px]" style={{ color: "var(--text-muted)" }}>
                    <span style={{ color: "var(--text)", fontWeight: 500 }}>{c.auteur}</span>,{" "}
                    {c.role[lang]}
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </Section>

        {/* 7. L'équipe : ajouter un membre = une ligne dans `equipe` (aProposCopy.ts) */}
        <Section titre={t.equipeTitre} intro={t.equipeIntro}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {equipe.map((m, i) => (
              <Reveal key={m.nom} delay={i * 0.05}>
                <CarteMembre m={m} lang={lang} lienLabel={t.linkedin} />
              </Reveal>
            ))}
          </div>
        </Section>

        {/* FAQ en accordéon natif (<details>) : les réponses restent dans le HTML serveur, lisibles par les moteurs */}
        <Section titre={t.faqTitle}>
          <div className="max-w-3xl border-b" style={{ borderColor: "var(--border)" }}>
            {t.faq.map((f) => (
              <details
                key={f.q}
                className="group border-t"
                style={{ borderColor: "var(--border)" }}
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 [&::-webkit-details-marker]:hidden">
                  <h3 className="text-[17px]" style={{ fontWeight: 500 }}>
                    {f.q}
                  </h3>
                  <span
                    aria-hidden
                    className="text-[22px] leading-none transition-transform group-open:rotate-45"
                    style={{ color: "var(--terra)" }}
                  >
                    +
                  </span>
                </summary>
                <p className="pb-6 text-[15px] leading-[1.7]" style={{ color: "var(--text-soft)" }}>
                  {f.a}
                  {"lien" in f && f.lien && (
                    <>
                      {" "}
                      <Link to={f.lien.to} className="underline" style={{ color: "var(--terra)" }}>
                        {f.lien.label} →
                      </Link>
                    </>
                  )}
                </p>
              </details>
            ))}
          </div>
        </Section>

        {/* 8. CTA final : même bouton démo Cal.com que la page d'accueil */}
        <section className="mx-auto max-w-[1280px] px-6 pb-28">
          <Reveal>
            <div
              className="rounded-[12px] border p-10 text-center"
              style={{ borderColor: "var(--border)", background: "var(--bg2)" }}
            >
              <h2 className="font-serif" style={h2Style}>
                {t.ctaTitre}
              </h2>
              <p
                className="mx-auto mt-4 max-w-2xl text-[15px] leading-[1.7]"
                style={{ color: "var(--text-soft)" }}
              >
                {t.ctaTexte}
              </p>
              <a
                href={calcomDemoUrl("a_propos_cta", undefined, "a_propos")}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary mt-8 inline-flex"
                onClick={() =>
                  posthog?.capture("demo_booking_clicked", { placement: "a_propos_cta" })
                }
              >
                {t.ctaBouton} <span className="arrow">↗</span>
              </a>
            </div>
          </Reveal>
        </section>
      </div>
    </SiteLayout>
  );
}

/** Section standard : titre H2 (+ intro), puis contenu. */
function Section({
  titre,
  intro,
  children,
}: {
  titre: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <section className="mx-auto max-w-[1280px] px-6 pb-20">
      <Reveal>
        <h2 className="font-serif" style={h2Style}>
          {titre}
        </h2>
        {intro && (
          <p
            className="mt-4 max-w-3xl text-[15px] leading-[1.7]"
            style={{ color: "var(--text-soft)" }}
          >
            {intro}
          </p>
        )}
      </Reveal>
      <div className="mt-10">{children}</div>
    </section>
  );
}

function Bloc({ numero, titre, texte }: { numero: number; titre: string; texte: string }) {
  return (
    <div
      className="h-full rounded-[8px] border bg-white/40 p-6"
      style={{ borderColor: "var(--border)" }}
    >
      <div
        className="text-[11px] uppercase tracking-[0.04em]"
        style={{ fontFamily: "var(--font-mono)", color: "var(--terra)" }}
      >
        0{numero}
      </div>
      <h3 className="mt-3 text-[17px]" style={{ fontWeight: 500 }}>
        {titre}
      </h3>
      <p className="mt-2 text-[14px] leading-[1.65]" style={{ color: "var(--text-soft)" }}>
        {texte}
      </p>
    </div>
  );
}

/** Carte d'un membre : photo si fournie, sinon initiales. */
function CarteMembre({ m, lang, lienLabel }: { m: Membre; lang: Lang; lienLabel: string }) {
  return (
    <div
      className="h-full rounded-[8px] border bg-white/40 p-6"
      style={{ borderColor: "var(--border)" }}
    >
      {m.photo ? (
        <img
          src={m.photo}
          alt={m.nom}
          width={400}
          height={400}
          loading="lazy"
          className="aspect-square w-full rounded-[8px] object-cover"
        />
      ) : (
        <div
          aria-hidden
          className="flex aspect-square w-full items-center justify-center rounded-[8px] text-[40px]"
          style={{
            background: "var(--bg2)",
            color: "var(--terra)",
            fontFamily: "var(--font-mono)",
            fontWeight: 600,
          }}
        >
          {m.initiales}
        </div>
      )}
      <h3 className="mt-5 text-[19px]" style={{ fontWeight: 500 }}>
        {m.nom}
      </h3>
      <div className="text-[13px]" style={{ color: "var(--text-muted)" }}>
        {m.role[lang]}
      </div>
      <ul className="mt-4 space-y-2">
        {m.parcours[lang].map((p) => (
          <li key={p} className="text-[14px] leading-[1.6]" style={{ color: "var(--text-soft)" }}>
            {p}
          </li>
        ))}
      </ul>
      {m.linkedin && (
        <a
          href={m.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex text-[13px] underline"
          style={{ color: "var(--terra)" }}
        >
          {lienLabel} ↗
        </a>
      )}
    </div>
  );
}
