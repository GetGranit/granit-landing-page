/**
 * Données et textes de la page /a-propos, FR et EN.
 *
 * Sources : profils LinkedIn des fondateurs (export PDF d'octobre 2026) et communiqué de presse
 * de la levée de fonds (annonce du 5 novembre 2026). Aucun chiffre ni client hors de ces sources.
 * ⚠ Ne pas fusionner ni déployer avant l'annonce publique de la levée (jeudi 5 novembre 2026).
 */

export type Lang = "fr" | "en";
type Txt = { fr: string; en: string };

/* ============================================================
   ÉQUIPE : ajouter un membre = ajouter une ligne ici.
   `photo` : chemin sous /public (ex. "/equipe/jenny.jpg"), sinon initiales.
   `fondateur: true` : repris dans les données structurées (Organization.founder).
   ============================================================ */
export type Membre = {
  nom: string;
  initiales: string;
  /** Rôle affiché sous le nom (facultatif). */
  role?: Txt;
  /** Intitulé court pour schema.org (jobTitle), fondateurs seulement. */
  poste?: string;
  fondateur: boolean;
  photo?: string;
  linkedin?: string;
  /** Écoles citées dans le profil (schema.org alumniOf). */
  ecoles?: string[];
  /** 1 à 2 lignes de parcours, factuelles (preuve d'expérience). */
  parcours?: { fr: string[]; en: string[] };
};

// TODO Paul : vérifier les deux URL LinkedIn (coupées en fin de ligne dans les PDF).
export const equipe: Membre[] = [
  {
    nom: "Jenny Mansour",
    initiales: "JM",
    role: { fr: "CEO et cofondatrice", en: "CEO and co-founder" },
    poste: "CEO",
    fondateur: true,
    photo: "/equipe/jenny-mansour.jpg",
    linkedin: "https://www.linkedin.com/in/jenny-mansour-060016121",
    ecoles: ["École polytechnique", "HEC Paris"],
    parcours: {
      fr: [
        "Ex-Boston Consulting Group, détachée au ministère de la Santé (taskforce vaccins), puis directrice de BU Santé chez Galileo Global Education.",
        "École polytechnique, MSc X-HEC Entrepreneurs.",
      ],
      en: [
        "Former Boston Consulting Group, seconded to the French Ministry of Health (vaccine taskforce), then head of the Health business unit at Galileo Global Education.",
        "École polytechnique, MSc X-HEC Entrepreneurs.",
      ],
    },
  },
  {
    nom: "Corneille Maréchal",
    initiales: "CM",
    role: { fr: "CTO et cofondateur", en: "CTO and co-founder" },
    poste: "CTO",
    fondateur: true,
    photo: "/equipe/corneille-marechal.jpg",
    linkedin: "https://www.linkedin.com/in/corneille-marechal-43a210199",
    ecoles: ["École polytechnique", "HEC Paris"],
    parcours: {
      fr: [
        "Premier salarié et founding engineer d'apiday, puis engineering manager d'une squad qui mettait des fonctionnalités IA en production.",
        "École polytechnique, MSc X-HEC Entrepreneurs.",
      ],
      en: [
        "First employee and founding engineer at apiday, then engineering manager of a squad shipping AI features to production.",
        "École polytechnique, MSc X-HEC Entrepreneurs.",
      ],
    },
  },
  // TODO Paul : rôles du reste de l'équipe (champ `role`, facultatif).
  { nom: "Louis Viallard", initiales: "LV", fondateur: false, photo: "/equipe/louis-viallard.jpg" },
  { nom: "Arthur Pelong", initiales: "AP", fondateur: false, photo: "/equipe/arthur-pelong.jpg" },
  {
    nom: "Rebecca El Chidiac",
    initiales: "RE",
    fondateur: false,
    photo: "/equipe/rebecca-el-chidiac.jpg",
  },
  { nom: "Simon Coumes", initiales: "SC", fondateur: false, photo: "/equipe/simon-coumes.jpg" },
  {
    nom: "Alexandre Sioufi",
    initiales: "AS",
    fondateur: false,
    photo: "/equipe/alexandre-sioufi.jpg",
  },
  { nom: "Paul Pietra", initiales: "PP", fondateur: false, photo: "/equipe/paul-pietra.jpg" },
  {
    nom: "Begona Ruz Martinez",
    initiales: "BR",
    fondateur: false,
    photo: "/equipe/begona-ruz-martinez.jpg",
  },
];

/* ============================================================
   CHIFFRES : tirés du communiqué de presse de la levée (novembre 2026).
   ============================================================ */
export const chiffres: { valeur: string | Txt; libelle: Txt }[] = [
  {
    valeur: "250+",
    libelle: {
      fr: "structures de santé équipées, en France et en Europe",
      en: "healthcare organisations equipped, in France and Europe",
    },
  },
  {
    valeur: "90 %",
    libelle: { fr: "de temps administratif en moins, au maximum", en: "less admin time, at most" },
  },
  {
    valeur: "5 M€",
    libelle: { fr: "levés en 2026, menés par Seedcamp", en: "raised in 2026, led by Seedcamp" },
  },
  {
    valeur: { fr: "< 7 jours", en: "< 7 days" },
    libelle: {
      fr: "pour démarrer, sans intégration lourde",
      en: "to go live, no heavy integration",
    },
  },
];

/* ============================================================
   HISTOIRE : étapes publiques uniquement.
   ============================================================ */
export const histoire: { quand: Txt; titre: Txt; texte: Txt }[] = [
  {
    quand: { fr: "T1 2026", en: "Q1 2026" },
    titre: { fr: "Création de Granit", en: "Granit is founded" },
    texte: {
      fr: "Jenny Mansour et Corneille Maréchal fondent Granit à Paris pour libérer les professionnels de santé de l'administratif.",
      en: "Jenny Mansour and Corneille Maréchal found Granit in Paris to free healthcare professionals from admin work.",
    },
  },
  {
    quand: { fr: "2026", en: "2026" },
    titre: { fr: "Plus de 250 structures de santé", en: "More than 250 healthcare organisations" },
    texte: {
      fr: "Les agents Granit sont déployés auprès de plus de 250 structures de santé en France et en Europe.",
      en: "Granit agents are deployed in more than 250 healthcare organisations in France and Europe.",
    },
  },
  {
    quand: { fr: "Novembre 2026", en: "November 2026" },
    titre: { fr: "Levée de 5 M€", en: "€5M raised" },
    texte: {
      fr: "3,5 M€ en fonds propres menés par Seedcamp et un pool d'investisseurs, et 1,5 M€ de financement non dilutif avec Bpifrance et un partenaire bancaire. Objectif : de nouvelles verticales de santé et l'expansion en Europe.",
      en: "€3.5M in equity led by Seedcamp with a pool of investors, plus €1.5M in non-dilutive funding with Bpifrance and a banking partner. Next: new healthcare verticals and expansion across Europe.",
    },
  },
];

/* ============================================================
   CITATIONS : extraites du communiqué de presse.
   ============================================================ */
export const citations: { texte: Txt; auteur: string; role: Txt }[] = [
  {
    texte: {
      fr: "Nous ne voulons pas ajouter un logiciel de plus dans le quotidien déjà saturé des professionnels de santé. Nous voulons que les outils qu'ils utilisent déjà travaillent pour eux, et non l'inverse.",
      en: "We don't want to add yet another piece of software to healthcare professionals' already overloaded days. We want the tools they already use to work for them, not the other way around.",
    },
    auteur: "Jenny Mansour",
    role: { fr: "Cofondatrice de Granit", en: "Co-founder, Granit" },
  },
  {
    texte: {
      fr: "Les tâches administratives répétitives et fragmentées prennent beaucoup trop de temps à des soignants déjà surchargés. Les agents de Granit prennent ce travail en charge directement dans les outils que les équipes utilisent déjà, et libèrent du temps pour le soin des patients.",
      en: "Repetitive, fragmented admin tasks take far too much time from already overstretched clinicians. Granit's agents take on that work directly inside the tools teams already use, freeing up time for patient care.",
    },
    auteur: "Felix Martinez",
    role: { fr: "Partner chez Seedcamp", en: "Partner, Seedcamp" },
  },
];

export const content = {
  fr: {
    eyebrow: "À propos de Granit",
    title: "Les agents IA qui prennent en charge l'administratif des professionnels de santé.",
    hero: "Fondée au premier trimestre 2026 par Jenny Mansour et Corneille Maréchal, Granit développe des agents IA qui font le travail administratif des professionnels de santé, directement dans leurs outils. Déjà déployée auprès de plus de 250 structures de santé en France et en Europe.",
    photoAlt: "L'équipe Granit dans ses bureaux à Paris",
    // Réponse citable à « Qu'est-ce que Granit ? » (40-60 mots) : sert aux données structurées.
    lead: "Granit est une start-up française, fondée en 2026 à Paris, qui développe des agents IA pour l'administratif des professionnels de santé. Connectés aux logiciels métier et aux plateformes externes, ils font la facturation, les relances, les corrections de rejets et les vérifications de prises en charge. Granit est déployée auprès de plus de 250 structures de santé en France et en Europe.",
    chiffresTitre: "Granit en chiffres",
    problemeTitre: "Pourquoi Granit",
    probleme: [
      "Les professionnels de santé se forment pendant des années pour soigner, mais une part croissante de leur temps part dans l'administratif. Dans une étude menée auprès de plus de 1 000 soignants dans cinq pays européens, 82 % estiment que ces tâches réduisent le temps consacré aux patients, et 65 % y passent plus d'une heure par jour (étude Time to Care, Tandem Health).",
      "Les agents Granit se connectent aux logiciels métier existants (DPI, logiciels de spécialité) et aux plateformes externes (mutuelles, Sécurité sociale, comptabilité). Ils font à la place des équipes le travail qu'elles feraient elles-mêmes : facturation, relances, corrections de rejets, vérifications de prises en charge. Le temps libéré revient au soin et à l'accueil des patients.",
    ],
    convictionsTitre: "Nos convictions",
    convictions: [
      {
        t: "Pas un logiciel de plus",
        d: "Les outils que les équipes utilisent déjà doivent travailler pour elles. Les agents s'y connectent : mise en place en quelques jours, sans intégration technique lourde.",
      },
      {
        t: "Spécialisés métier",
        d: "Chaque métier a ses règles, ses interlocuteurs et ses outils. Les agents sont construits pour ces règles, verticale de santé par verticale de santé.",
      },
      {
        t: "L'agent prépare, l'humain valide",
        d: "Les agents font le travail répétitif et préparent les dossiers. L'équipe garde la main et valide ce qui part.",
      },
    ],
    histoireTitre: "Notre histoire",
    citationsTitre: "Ils en parlent",
    equipeTitre: "L'équipe",
    equipeIntro:
      "Granit a été cofondé par Jenny Mansour et Corneille Maréchal, tous deux diplômés de l'École polytechnique et du MSc X-HEC Entrepreneurs.",
    linkedin: "LinkedIn",
    faqTitle: "Questions fréquentes",
    faq: [
      {
        q: "Que font les agents Granit ?",
        a: "Ils font le travail administratif des professionnels de santé, directement dans leurs logiciels métier et sur les plateformes externes (mutuelles, Sécurité sociale, comptabilité) : facturation, relances, corrections de rejets, vérifications de prises en charge. Granit permet de réduire jusqu'à 90 % du temps consacré à ces tâches.",
      },
      {
        q: "Qui est derrière Granit ?",
        a: "Granit a été cofondé par Jenny Mansour, CEO, et Corneille Maréchal, CTO. Jenny Mansour a travaillé au Boston Consulting Group, au ministère des Solidarités et de la Santé et chez Galileo Global Education. Corneille Maréchal a été le premier salarié et founding engineer d'apiday.",
      },
      {
        q: "Où sont hébergées les données ?",
        a: "L'hébergement, le chiffrement, les accès et la réversibilité des données de santé sont décrits sur la page Sécurité.",
        lien: { to: "/securite" as const, label: "Voir la page Sécurité" },
      },
      {
        q: "Granit a-t-elle levé des fonds ?",
        a: "Oui. En novembre 2026, Granit a levé 5 M€ : 3,5 M€ en fonds propres menés par le fonds britannique Seedcamp et un pool d'investisseurs, et 1,5 M€ de financement non dilutif, avec notamment Bpifrance. Cette levée finance de nouvelles verticales de santé, les équipes techniques et commerciales, et l'expansion en Europe.",
      },
      {
        q: "Combien de structures utilisent Granit ?",
        a: "Granit est déployée auprès de plus de 250 structures de santé en France et en Europe. La mise en place prend quelques jours, sans intégration technique lourde.",
      },
      {
        q: "Depuis quand Granit existe-t-il ?",
        a: "Granit a été fondée au premier trimestre 2026 par Jenny Mansour et Corneille Maréchal.",
      },
    ],
    ctaTitre: "Parlons de votre back-office",
    ctaTexte: "15 minutes en visio : on vous montre les agents Granit au travail, sur vos cas.",
    ctaBouton: "Voir une démo du produit",
  },
  en: {
    eyebrow: "About Granit",
    title: "AI agents that take over the admin work of healthcare professionals.",
    hero: "Founded in Q1 2026 by Jenny Mansour and Corneille Maréchal, Granit builds AI agents that do the admin work of healthcare professionals, directly inside their tools. Already deployed in more than 250 healthcare organisations in France and Europe.",
    photoAlt: "The Granit team in its Paris office",
    lead: "Granit is a French start-up, founded in 2026 in Paris, building AI agents for the admin work of healthcare professionals. Connected to business software and external platforms, they handle billing, follow-ups, rejection fixes and coverage checks. Granit is deployed in more than 250 healthcare organisations in France and Europe.",
    chiffresTitre: "Granit in numbers",
    problemeTitre: "Why Granit",
    probleme: [
      "Healthcare professionals train for years to provide care, yet a growing share of their time goes to admin. In a study of more than 1,000 clinicians across five European countries, 82% say these tasks reduce the time spent with patients, and 65% spend more than an hour a day on them (Time to Care study, Tandem Health).",
      "Granit agents connect to existing business software (EHR, specialty software) and external platforms (insurers, social security, accounting). They do the work teams would otherwise do themselves: billing, follow-ups, rejection fixes, coverage checks. The time saved goes back to patient care.",
    ],
    convictionsTitre: "What we believe",
    convictions: [
      {
        t: "Not one more piece of software",
        d: "The tools teams already use should work for them. The agents connect to them: live in a few days, with no heavy technical integration.",
      },
      {
        t: "Built for each profession",
        d: "Every profession has its own rules, counterparts and tools. The agents are built for those rules, one healthcare vertical at a time.",
      },
      {
        t: "The agent prepares, people approve",
        d: "The agents do the repetitive work and prepare the files. The team stays in control and approves what goes out.",
      },
    ],
    histoireTitre: "Our story",
    citationsTitre: "In their words",
    equipeTitre: "The team",
    equipeIntro:
      "Granit was co-founded by Jenny Mansour and Corneille Maréchal, both graduates of École polytechnique and the MSc X-HEC Entrepreneurs.",
    linkedin: "LinkedIn",
    faqTitle: "Frequently asked questions",
    faq: [
      {
        q: "What do Granit agents do?",
        a: "They do the admin work of healthcare professionals, directly inside their business software and on external platforms (insurers, social security, accounting): billing, follow-ups, rejection fixes, coverage checks. Granit cuts the time spent on these tasks by up to 90%.",
      },
      {
        q: "Who is behind Granit?",
        a: "Granit was co-founded by Jenny Mansour, CEO, and Corneille Maréchal, CTO. Jenny Mansour worked at Boston Consulting Group, the French Ministry of Health and Galileo Global Education. Corneille Maréchal was the first employee and founding engineer at apiday.",
      },
      {
        q: "Where is the data hosted?",
        a: "Hosting, encryption, access control and reversibility of health data are described on the Security page.",
        lien: { to: "/securite" as const, label: "See the Security page" },
      },
      {
        q: "Has Granit raised funding?",
        a: "Yes. In November 2026, Granit raised €5M: €3.5M in equity led by the UK fund Seedcamp with a pool of investors, and €1.5M in non-dilutive funding, notably from Bpifrance. The round funds new healthcare verticals, the tech and sales teams, and expansion across Europe.",
      },
      {
        q: "How many organisations use Granit?",
        a: "Granit is deployed in more than 250 healthcare organisations in France and Europe. Setup takes a few days, with no heavy technical integration.",
      },
      {
        q: "How long has Granit been around?",
        a: "Granit was founded in Q1 2026 by Jenny Mansour and Corneille Maréchal.",
      },
    ],
    ctaTitre: "Let's talk about your back office",
    ctaTexte: "15-minute video call: we show you Granit agents at work, on your cases.",
    ctaBouton: "See a product demo",
  },
};
