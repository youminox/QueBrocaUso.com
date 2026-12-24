import { GET as getIndex } from "@/app/sitemap-index.xml/route";

export const revalidate = 86400;

export async function GET() {
  return getIndex();
}
