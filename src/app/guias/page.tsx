import type { Metadata } from "next";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";
import ClusterHubView from "@/components/ClusterHubView";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Todas las Guías de Perforación y Comparativas en Amazon`,
  description:
    "Explora todas las guías técnicas, rankings de brocas, comparativas de taladros percutores, rotomartillos SDS-Plus y tablas de tacos publicadas en QueBrocaUso.com.",
  alternates: { canonical: `${SITE_URL}/guias/` },
  robots: { index: true, follow: true },
};

export default function GuiasPage() {
  const published = getPublishedArticleIndex();
  return (
    <ClusterHubView
      title="Guías Técnicas y Comparativas de Herramientas"
      eyebrow={`Archivo Completo · ${SITE_DOMAIN}`}
      description="Todas las guías paso a paso, análisis por modelo y rankings de brocas, taladros, rotomartillos, tacos y accesorios publicados actualmente."
      articles={published}
      currentPage={1}
      basePath="/guias"
    />
  );
}
