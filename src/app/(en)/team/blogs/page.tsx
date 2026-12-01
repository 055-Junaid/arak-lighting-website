import Image from "next/image";
import Link from "next/link";
import { requireMember } from "@/lib/blog/auth";
import { allPosts, localBlogsEnabled } from "@/lib/blog/storage";
import { blogPath, categoryLabel, formatDate, type BlogPost } from "@/lib/blog/types";
import { AddTranslationButton } from "@/components/blog/AddTranslationButton";
import shared from "@/components/blog/Blogs.module.css";
import styles from "@/components/blog/Team.module.css";

// One row per article: an English post and its linked Arabic post are the same article.
function articleGroups(posts: BlogPost[]) {
  const seen = new Set<string>();
  return posts.flatMap(post => {
    if (seen.has(post.id)) return [];
    const partner = post.translationId ? posts.find(p => p.id === post.translationId) : undefined;
    seen.add(post.id); if (partner) seen.add(partner.id);
    const en = post.locale === "en" ? post : partner;
    const ar = post.locale === "ar" ? post : partner;
    return [{ en, ar, main: (en || ar)! }];
  });
}

function VersionTag({ post, lang }: { post: BlogPost; lang: "EN" | "AR" }) {
  const published = post.status === "published";
  return <Link href={`/team/blogs/${post.id}`} className={`${styles.versionTag} ${published ? styles.versionPublished : ""}`} title={`Edit the ${lang === "EN" ? "English" : "Arabic"} version`}><b>{lang}</b>{published ? "Published" : "Draft"}</Link>;
}

export default async function Page({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  await requireMember();
  const { deleted } = await searchParams;
  const posts = await allPosts();
  const groups = articleGroups(posts);
  const live = groups.filter(g => g.en?.status === "published" || g.ar?.status === "published").length;
  return <>{deleted && <p className={styles.success} role="status">The article was deleted.</p>}<div className={styles.heading}><div><h1>Your stories, in one place.</h1><p>Create a draft, check the preview, and publish when it’s ready.</p></div><div className={styles.actions}><Link className={shared.secondary} href="/team/blogs/import">Import from Google Docs</Link><Link className={shared.button} href="/team/blogs/new">Create a blog</Link></div></div><div className={styles.stats}><span><strong>{groups.length}</strong>All articles</span><span><strong>{live}</strong>Published</span><span><strong>{groups.length - live}</strong>Drafts</span><span><strong>{groups.filter(g => !g.main.sample && (!g.en || !g.ar)).length}</strong>Missing a language</span></div>
    <div className={styles.list}>{groups.map(({ en, ar, main }) => {
      const publicPost = [en, ar].find(p => p?.status === "published");
      return <article className={styles.row} key={main.id}><div className={styles.thumbnail}>{main.cover && <Image src={main.cover} alt="" fill sizes="82px" quality={60} unoptimized={main.cover.startsWith("/blog-media/")} />}</div>
        <div><h2><Link href={`/team/blogs/${main.id}`} dir="auto">{main.title || "Untitled draft"}</Link></h2>{en && ar && ar.title && <p className={styles.altTitle} dir="rtl" lang="ar">{ar.title}</p>}<div className={styles.rowMeta}><span>{categoryLabel(main.category, "en")}</span><span>Updated {formatDate([en, ar].reduce((latest, p) => p && p.updatedAt > latest ? p.updatedAt : latest, main.updatedAt))}</span>{main.sample && <span>Design sample</span>}</div></div>
        <div className={styles.versions} aria-label="Languages">
          {en ? <VersionTag post={en} lang="EN" /> : <><AddTranslationButton id={main.id} label="+ English" className={styles.versionAdd} /><Link href={`/team/blogs/import?for=${main.id}`} className={styles.versionImport}>Import EN</Link></>}
          {ar ? <VersionTag post={ar} lang="AR" /> : !main.sample && <><AddTranslationButton id={main.id} label="+ Arabic" className={styles.versionAdd} /><Link href={`/team/blogs/import?for=${main.id}`} className={styles.versionImport}>Import AR</Link></>}
        </div>
        <div className={styles.rowActions}><Link href={`/team/blogs/${main.id}`}>Edit</Link><Link href={publicPost ? blogPath(publicPost) : `/team/blogs/${main.id}/preview`}>View</Link></div></article>;
    })}</div>
    {groups.length === 0 && <div className={shared.empty}><h3>Your first story starts here.</h3><p>Create a draft and take your time. It stays private until you publish.</p><Link href="/team/blogs/new" className={shared.button}>Create a blog</Link></div>}
    {localBlogsEnabled() && <p className={styles.localNote}>Local workspace: posts and uploads are stored on this computer. Approved members can publish directly. Drafts and unpublished cover images are private.</p>}</>;
}
