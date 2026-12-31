import { projectParams, projectMetadata, ProjectRoute } from "@/lib/detail-routes";

// Projects are edited by the team in /team/projects; saving refreshes these
// pages at once, and the interval is a backstop.
export const revalidate = 86400;

export const generateStaticParams = projectParams;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return projectMetadata(slug, "ar");
}

export default async function ProjectArabicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ProjectRoute slug={slug} locale="ar" />;
}
