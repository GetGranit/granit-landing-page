import { Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { Reveal } from "@/components/Reveal";
import { useLanguage } from "@/lib/i18n";
import type { CgvBloc, CgvDocument } from "@/lib/cgv";
import { CGV_ANTERIEURES } from "@/lib/cgvVersions";

const T = {
  fr: {
    eyebrow: "Mentions légales",
    title: "Conditions Générales de Vente",
    langue: null,
    provider: "Prestataire",
    contact: "Contact",
    archive: "Cette version n’est plus proposée aux nouveaux clients.",
    current: "Voir la version en vigueur",
    previous: "Versions antérieures",
  },
  en: {
    eyebrow: "Legal",
    title: "General Terms and Conditions of Sale",
    langue: "These terms are published in French only. The French text is the binding version.",
    provider: "Provider",
    contact: "Contact",
    archive: "This version is no longer offered to new clients.",
    current: "See the current version",
    previous: "Previous versions",
  },
} as const;

const TEXTE = "text-[15px] leading-[1.75]";

function Blocs({ blocs }: { blocs: CgvBloc[] }) {
  // Les puces qui se suivent forment une seule liste.
  const groupes: CgvBloc[][] = [];
  for (const b of blocs) {
    const dernier = groupes.at(-1);
    if (b.type === "li" && dernier?.[0].type === "li") dernier.push(b);
    else groupes.push([b]);
  }
  return groupes.map((g, i) =>
    g[0].type === "li" ? (
      <ul key={i} className={`list-disc space-y-1.5 pl-5 ${TEXTE}`}>
        {g.map((b) => (
          <li key={b.texte}>{b.texte}</li>
        ))}
      </ul>
    ) : (
      <p key={i} className={TEXTE}>
        {g[0].amorce && (
          <strong style={{ fontWeight: 600, color: "var(--text)" }}>{g[0].amorce}</strong>
        )}
        {g[0].texte}
      </p>
    ),
  );
}

/** Les CGV, version en vigueur ou antérieure (`archive`). */
export function CgvPage({ document: d, archive }: { document: CgvDocument; archive?: boolean }) {
  const { lang } = useLanguage();
  const t = T[lang];
  const discret = { color: "var(--text-muted)" };

  return (
    <SiteLayout>
      <section className="mx-auto max-w-[820px] px-6 pt-24 pb-12">
        <Reveal>
          <div className="eyebrow mb-5">{t.eyebrow}</div>
          <h1 className="h1-hero" style={{ fontSize: "clamp(36px,4.4vw,64px)" }}>
            {t.title}
          </h1>
          <p className="mt-6 text-[13px]" style={{ ...discret, fontFamily: "var(--font-mono)" }}>
            {d.version}
          </p>
          {archive && (
            <p className={`mt-6 ${TEXTE}`} style={{ color: "var(--text-soft)" }}>
              {t.archive}{" "}
              <Link to="/cgv" className="underline underline-offset-4">
                {t.current}
              </Link>
            </p>
          )}
          {t.langue && (
            <p className={`mt-6 ${TEXTE}`} style={{ color: "var(--text-soft)" }}>
              {t.langue}
            </p>
          )}
          {d.prestataire && (
            <dl className={`mt-10 space-y-3 ${TEXTE}`} style={{ color: "var(--text-soft)" }}>
              <div>
                <dt style={discret}>{t.provider}</dt>
                <dd lang="fr">{d.prestataire}</dd>
              </div>
              {d.contact && (
                <div>
                  <dt style={discret}>{t.contact}</dt>
                  <dd>
                    <a href={`mailto:${d.contact}`}>{d.contact}</a>
                  </dd>
                </div>
              )}
            </dl>
          )}
          {d.intro.length > 0 && (
            <div className="mt-10 space-y-5" style={{ color: "var(--text-soft)" }} lang="fr">
              <Blocs blocs={d.intro} />
            </div>
          )}
        </Reveal>
      </section>

      <section className="mx-auto max-w-[820px] px-6 pb-28">
        <div className="space-y-12" lang="fr">
          {d.sections.map((s, i) => (
            <Reveal key={s.titre} delay={Math.min(i * 0.02, 0.1)}>
              <h2
                className="font-serif text-[22px]"
                style={{ fontWeight: 400, letterSpacing: "-0.01em" }}
              >
                {s.titre}
              </h2>
              <div className="mt-4 space-y-3" style={{ color: "var(--text-soft)" }}>
                <Blocs blocs={s.blocs} />
              </div>
            </Reveal>
          ))}
        </div>

        <div
          className="mt-16 border-t pt-8 text-[13px]"
          style={{ ...discret, borderColor: "var(--border)", fontFamily: "var(--font-mono)" }}
        >
          <p lang="fr">{d.fin}</p>
          {!archive && (
            <>
              <p className="mt-6">{t.previous}</p>
              <ul className="mt-2 space-y-1">
                {CGV_ANTERIEURES.map((v) => (
                  <li key={v.slug}>
                    <Link
                      to="/cgv/$version"
                      params={{ version: v.slug }}
                      className="underline underline-offset-4"
                    >
                      {v.libelle}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>
    </SiteLayout>
  );
}
