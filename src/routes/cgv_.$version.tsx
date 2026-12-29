import { createFileRoute, notFound } from "@tanstack/react-router";
import { CgvPage } from "@/components/cgv/CgvPage";
import { CGV_ANTERIEURES } from "@/lib/cgvVersions";

const trouver = (slug: string) => CGV_ANTERIEURES.find((v) => v.slug === slug);

/** Une version antérieure des CGV. Hors sitemap et noindex : seule la version en vigueur se cherche. */
export const Route = createFileRoute("/cgv_/$version")({
  beforeLoad: ({ params }) => {
    if (!trouver(params.version)) throw notFound();
  },
  head: ({ params }) => ({
    meta: [
      {
        title: `Conditions Générales de Vente, version ${trouver(params.version)?.numero ?? ""} - Granit`,
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: VersionAnterieure,
});

function VersionAnterieure() {
  const v = trouver(Route.useParams().version);
  return v ? <CgvPage document={v.document} archive /> : null;
}
