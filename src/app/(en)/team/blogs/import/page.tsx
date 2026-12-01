import { requireMember } from "@/lib/blog/auth";
import { postById } from "@/lib/blog/storage";
import { isEmptyDraft, languageName, otherLocale } from "@/lib/blog/types";
import { GoogleDocImport } from "@/components/blog/GoogleDocImport";
import styles from "@/components/blog/Team.module.css";
// ?for=<article id> imports the doc as that article's other-language version.
export default async function Page({ searchParams }: { searchParams: Promise<{ for?: string }> }) {
  await requireMember();
  const id = (await searchParams).for;
  const source = id ? await postById(id) : undefined;
  const partner = source?.translationId ? await postById(source.translationId) : undefined;
  const target = source && !source.sample && (!partner || isEmptyDraft(partner)) ? { id: source.id, title: source.title, language: languageName(otherLocale(source.locale)) } : undefined;
  return <><div className={styles.heading}><div>{target
    ? <><h1>Import the {target.language} version.</h1><p>The doc becomes the {target.language} version of <b dir="auto">{target.title || "this article"}</b>, linked to it as a private draft. Its category, and its cover photo and URL when the doc has none, come from the article.</p></>
    : <><h1>Import from Google Docs.</h1><p>Turn a finished Google Doc into a private draft, then review it in the editor and publish.</p></>}
  </div></div>{source && !target && <p className={styles.error} role="alert">That article already has a {languageName(otherLocale(source.locale))} version with content. This import creates a separate article; delete that version first if you want to replace it.</p>}<GoogleDocImport translationOf={target?.id} /></>;
}
