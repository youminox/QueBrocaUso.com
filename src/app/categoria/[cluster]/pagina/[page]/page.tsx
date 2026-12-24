import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedArticlesByCluster } from "@/lib/articles";
import { CLUSTERS, getClusterById, ITEMS_PER_HUB_PAGE, SITE_URL } from "@/lib/site";
import ClusterHubView from "@/components/ClusterHubView";

export const revalidate = 86400;

export async function generateStaticParams() {
  const params: { cluster: string; page: string }[] = [];
  for (const c of CLUSTERS) {
    const count = getPublishedArticlesByCluster(c.id).length;
    const pages = Math.max(1, Math.ceil(count / ITEMS_PER_HUB_PAGE));
    for (let p = 2; p <= pages; p++) {
      params.push({ cluster: c.id, page: String(p) });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cluster: string; page: string }>;
}): Promise<Metadata> {
  const { cluster: clusterId, page } = await params;
  const cluster = getClusterById(clusterId);
  const pageNum = Number(page);
  if (!cluster) return { title: "Categoría no encontrada", robots: { index: false, follow: false } };

  return {
    title: `${cluster.seoTitle} — Página ${pageNum}`,
    description: cluster.seoDescription,
    alternates: { canonical: `${SITE_URL}/categoria/${cluster.id}/pagina/${pageNum}/` },
    robots: { index: true, follow: true },
  };
}

export default async function ClusterPaginatedPage({
  params,
}: {
  params: Promise<{ cluster: string; page: string }>;
}) {
  const { cluster: clusterId, page } = await params;
  const cluster = getClusterById(clusterId);
  const pageNum = Number(page);
  if (!cluster) notFound();

  const articles = getPublishedArticlesByCluster(cluster.id);
  const totalPages = Math.max(1, Math.ceil(articles.length / ITEMS_PER_HUB_PAGE));
  if (!Number.isInteger(pageNum) || pageNum < 2 || pageNum > totalPages) notFound();

  return (
    <ClusterHubView
      title={`${cluster.name} — Página ${pageNum}`}
      eyebrow={`${cluster.icon} ${cluster.badge}`}
      description={cluster.description}
      articles={articles}
      currentPage={pageNum}
      basePath={`/categoria/${cluster.id}`}
      activeClusterId={cluster.id}
    />
  );
}
