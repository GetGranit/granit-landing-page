import { createFileRoute } from "@tanstack/react-router";
import { CgvPage } from "@/components/cgv/CgvPage";
import { CGV_EN_VIGUEUR } from "@/lib/cgvVersions";

export const Route = createFileRoute("/cgv")({
  head: () => ({
    meta: [
      { title: "Conditions Générales de Vente - Granit" },
      {
        name: "description",
        content: "Conditions générales de vente applicables à tous les agents et services Granit.",
      },
      { property: "og:title", content: "Conditions Générales de Vente - Granit" },
      {
        property: "og:description",
        content: `Conditions générales de vente Granit, version ${CGV_EN_VIGUEUR.numero}.`,
      },
    ],
  }),
  component: () => <CgvPage document={CGV_EN_VIGUEUR.document} />,
});
