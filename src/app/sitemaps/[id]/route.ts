import { getPublishedArticleIndex } from "@/lib/articles";
import { CLUSTERS, LAUNCH_DATE_ISO, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const cleanId = id.replace(/\.xml$/i, "");
  const published = getPublishedArticleIndex();

  let urls: { loc: string; lastmod: string }[] = [];

  if (cleanId === "pages") {
    urls = [
      { loc: `${SITE_URL}/`, lastmod: LAUNCH_DATE_ISO },
      { loc: `${SITE_URL}/buscador/`, lastmod: LAUNCH_DATE_ISO },
      { loc: `${SITE_URL}/guias/`, lastmod: LAUNCH_DATE_ISO },
      ...CLUSTERS.map((c) => ({ loc: `${SITE_URL}/categoria/${c.id}/`, lastmod: LAUNCH_DATE_ISO })),
      { loc: `${SITE_URL}/sobre-nosotros/`, lastmod: LAUNCH_DATE_ISO },
      { loc: `${SITE_URL}/carlos-eden-lingan-borja/`, lastmod: LAUNCH_DATE_ISO },
      { loc: `${SITE_URL}/aviso-afiliados-amazon/`, lastmod: LAUNCH_DATE_ISO },
      { loc: `${SITE_URL}/politica-de-privacidad/`, lastmod: LAUNCH_DATE_ISO },
      { loc: `${SITE_URL}/terminos-y-condiciones/`, lastmod: LAUNCH_DATE_ISO },
      { loc: `${SITE_URL}/aviso-legal/`, lastmod: LAUNCH_DATE_ISO },
    ];
  } else if (cleanId === "transaccionales") {
    urls = published
      .filter((a) => a.type === "transactional")
      .map((a) => ({
        loc: `${SITE_URL}/${a.slug}/`,
        lastmod: a.updatedAt || a.releaseAt || LAUNCH_DATE_ISO,
      }));
  } else if (cleanId === "informativos") {
    urls = published
      .filter((a) => a.type === "informational")
      .map((a) => ({
        loc: `${SITE_URL}/${a.slug}/`,
        lastmod: a.updatedAt || a.releaseAt || LAUNCH_DATE_ISO,
      }));
  } else {
    return new Response("Not Found", { status: 404 });
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`).join("\n")}
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
    },
  });
}
