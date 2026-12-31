import { serviceParams, serviceMetadata, ServiceRoute } from "@/lib/detail-routes";

// Projects are edited by the team in /team/projects; saving refreshes these
// pages at once, and the interval is a backstop.
export const revalidate = 86400;

export const generateStaticParams = serviceParams;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return serviceMetadata(slug, "ar");
}

export default async function ServiceArabicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ServiceRoute slug={slug} locale="ar" />;
}
