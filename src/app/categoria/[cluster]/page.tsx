import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedArticlesByCluster } from "@/lib/articles";
import { CLUSTERS, getClusterById, SITE_URL } from "@/lib/site";
import ClusterHubView from "@/components/ClusterHubView";

export const revalidate = 86400;

export async function generateStaticParams() {
  return CLUSTERS.map((c) => ({ cluster: c.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cluster: string }>;
}): Promise<Metadata> {
  const { cluster: clusterId } = await params;
  const cluster = getClusterById(clusterId);
  if (!cluster) return { title: "Categoría no encontrada", robots: { index: false, follow: false } };

  return {
    title: cluster.seoTitle,
    description: cluster.seoDescription,
    alternates: { canonical: `${SITE_URL}/categoria/${cluster.id}/` },
    robots: { index: true, follow: true },
  };
}

export default async function ClusterPage({
  params,
}: {
  params: Promise<{ cluster: string }>;
}) {
  const { cluster: clusterId } = await params;
  const cluster = getClusterById(clusterId);
  if (!cluster) notFound();

  const articles = getPublishedArticlesByCluster(cluster.id);

  return (
    <ClusterHubView
      title={cluster.name}
      eyebrow={`${cluster.icon} ${cluster.badge}`}
      description={cluster.description}
      articles={articles}
      currentPage={1}
      basePath={`/categoria/${cluster.id}`}
      activeClusterId={cluster.id}
    />
  );
}
