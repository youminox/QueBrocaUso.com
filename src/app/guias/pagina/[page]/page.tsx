import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedArticleIndex } from "@/lib/articles";
import { ITEMS_PER_HUB_PAGE, SITE_DOMAIN, SITE_URL } from "@/lib/site";
import ClusterHubView from "@/components/ClusterHubView";

export const revalidate = 86400;

export async function generateStaticParams() {
  const totalPages = Math.max(1, Math.ceil(getPublishedArticleIndex().length / ITEMS_PER_HUB_PAGE));
  return Array.from({ length: Math.max(0, totalPages - 1) }, (_, i) => ({
    page: String(i + 2),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ page: string }>;
}): Promise<Metadata> {
  const { page } = await params;
  const pageNum = Number(page);
  return {
    title: `Guías y Comparativas — Página ${pageNum}`,
    description: `Archivo completo de guías de perforación, brocas y herramientas eléctricas en ${SITE_DOMAIN}, página ${pageNum}.`,
    alternates: { canonical: `${SITE_URL}/guias/pagina/${pageNum}/` },
    robots: { index: true, follow: true },
  };
}

export default async function GuiasPaginatedPage({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  const pageNum = Number(page);
  const published = getPublishedArticleIndex();
  const totalPages = Math.max(1, Math.ceil(published.length / ITEMS_PER_HUB_PAGE));
  if (!Number.isInteger(pageNum) || pageNum < 2 || pageNum > totalPages) notFound();

  return (
    <ClusterHubView
      title={`Guías Técnicas y Comparativas — Página ${pageNum}`}
      eyebrow={`Archivo Completo · ${SITE_DOMAIN}`}
      description="Explora todas las comparativas reales de Amazon y guías técnicas paso a paso sobre brocas, taladros y bricolaje."
      articles={published}
      currentPage={pageNum}
      basePath="/guias"
    />
  );
}
