import { notFound } from "next/navigation";
import { articleMetadata, BlogArticlePage, BlogsPage, listingMetadata } from "@/lib/blog/pages";

// Kept after the first visit; saving in /team/blogs refreshes it at once and
// the day is a backstop.
export const revalidate = 86400;

// The list and the articles share this route so that none is made during the
// build, which may not reach the blog store and would publish an empty list.
export function generateStaticParams() { return []; }

type Props = { params: Promise<{ slug?: string[] }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return slug ? articleMetadata(slug.join("/"), "en") : listingMetadata("en");
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (!slug) return <BlogsPage locale="en" />;
  if (slug.length > 1) notFound();
  return <BlogArticlePage slug={slug[0]} locale="en" />;
}
