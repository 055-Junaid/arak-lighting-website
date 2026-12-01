import Image from "next/image";
import Link from "next/link";
import { requireMember } from "@/lib/blog/auth";
import { allPosts, localBlogsEnabled } from "@/lib/blog/storage";
import { blogPath, categoryLabel, formatDate } from "@/lib/blog/types";
import shared from "@/components/blog/Blogs.module.css";
import styles from "@/components/blog/Team.module.css";
export default async function Page({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  await requireMember();
  const { deleted } = await searchParams;
  const posts = await allPosts();
  return <>{deleted && <p className={styles.success} role="status">The article was deleted.</p>}<div className={styles.heading}><div><h1>Your stories, in one place.</h1><p>Create a draft, check the preview, and publish when it’s ready.</p></div><div className={styles.actions}><Link className={shared.secondary} href="/team/blogs/import">Import from Google Docs</Link><Link className={shared.button} href="/team/blogs/new">Create a blog</Link></div></div><div className={styles.stats}><span><strong>{posts.length}</strong>All articles</span><span><strong>{posts.filter(p => p.status === "published").length}</strong>Published</span><span><strong>{posts.filter(p => p.status === "draft").length}</strong>Drafts</span></div>
    <div className={styles.list}>{posts.map(post => <article className={styles.row} key={post.id}><div className={styles.thumbnail}>{post.cover && <Image src={post.cover} alt="" fill sizes="82px" quality={60} unoptimized={post.cover.startsWith("/blog-media/")} />}</div><div><h2><Link href={`/team/blogs/${post.id}`} dir="auto">{post.title || "Untitled draft"}</Link></h2><div className={styles.rowMeta}><span>{categoryLabel(post.category, "en")}</span><span>{post.locale === "ar" ? "Arabic" : "English"}</span>{post.translationId && posts.some(p => p.id === post.translationId) && <span>{post.locale === "ar" ? "English" : "Arabic"} version linked</span>}<span>Updated {formatDate(post.updatedAt)}</span>{post.sample && <span>Design sample</span>}</div></div><span className={`${styles.status} ${post.status === "published" ? styles.published : ""}`}>{post.status === "published" ? "Published" : "Draft"}</span><div className={styles.rowActions}><Link href={`/team/blogs/${post.id}`}>Edit</Link><Link href={post.status === "published" ? blogPath(post) : `/team/blogs/${post.id}/preview`}>View</Link></div></article>)}</div>
    {posts.length === 0 && <div className={shared.empty}><h3>Your first story starts here.</h3><p>Create a draft and take your time. It stays private until you publish.</p><Link href="/team/blogs/new" className={shared.button}>Create a blog</Link></div>}
    {localBlogsEnabled() && <p className={styles.localNote}>Local workspace: posts and uploads are stored on this computer. Approved members can publish directly. Drafts and unpublished cover images are private.</p>}</>;
}
