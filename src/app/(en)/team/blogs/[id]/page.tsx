import { notFound } from "next/navigation";
import { requireMember } from "@/lib/blog/auth";
import { allPosts } from "@/lib/blog/storage";
import { missingForPublish } from "@/lib/blog/types";
import { BlogEditor, type TranslationOption } from "@/components/blog/BlogEditor";
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ translation?: string }> }) {
  const member = await requireMember();
  const { id } = await params;
  const posts = await allPosts();
  const post = id === "new" ? undefined : posts.find(p => p.id === id);
  if (id !== "new" && !post) notFound();
  // Articles that can be this one's other-language version.
  const translations: TranslationOption[] = posts.filter(p => !p.sample && p.id !== id).map(p => ({ id: p.id, title: p.title, locale: p.locale, status: p.status, translationId: p.translationId, missing: missingForPublish(p) }));
  return <BlogEditor key={id} post={post} author={member.name} translations={translations} newTranslation={!!(await searchParams).translation} />;
}
