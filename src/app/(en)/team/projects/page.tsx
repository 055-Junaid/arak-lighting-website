import Image from "next/image";
import Link from "next/link";
import { requireMember } from "@/lib/blog/auth";
import { localBlogsEnabled } from "@/lib/blog/storage";
import { allProjects } from "@/lib/projects/store";
import { moveProjectAction } from "@/lib/projects/actions";
import type { ProjectRecord } from "@/lib/projects/types";
import shared from "@/components/blog/Blogs.module.css";
import styles from "@/components/blog/Team.module.css";
import own from "@/components/projects-admin/ProjectsAdmin.module.css";

function Row({ project, first, last }: { project: ProjectRecord; first: boolean; last: boolean }) {
  const cover = project.gallery[0]?.src;
  const live = project.status === "published";
  const page = project.kind === "showcase" && project.gallery.length > 0;
  return (
    <article className={`${styles.row} ${own.row}`}>
      <div className={own.order}>
        <form action={moveProjectAction}><input type="hidden" name="id" value={project.id} /><input type="hidden" name="direction" value="up" /><button className={own.move} disabled={first} aria-label={`Move ${project.name} up`}>↑</button></form>
        <form action={moveProjectAction}><input type="hidden" name="id" value={project.id} /><input type="hidden" name="direction" value="down" /><button className={own.move} disabled={last} aria-label={`Move ${project.name} down`}>↓</button></form>
      </div>
      <div className={styles.thumbnail}>{cover && <Image src={cover} alt="" fill sizes="82px" quality={60} unoptimized={cover.startsWith("/blog-media/")} />}</div>
      <div>
        <h2><Link href={`/team/projects/${project.id}`}>{project.name || "Untitled project"}</Link></h2>
        {project.arName && <p className={styles.altTitle} dir="rtl" lang="ar">{project.arName}</p>}
        <div className={styles.rowMeta}>
          <span>{project.loc}</span>
          <span>{project.category === "controls" ? "Controls & automation" : "Light fittings"}</span>
          {project.kind === "showcase" && <span>{project.gallery.length} {project.gallery.length === 1 ? "photo" : "photos"}</span>}
        </div>
      </div>
      <span className={`${styles.status} ${live ? styles.published : ""}`}>{live ? "Published" : "Draft"}</span>
      <div className={styles.rowActions}>
        <Link href={`/team/projects/${project.id}`}>Edit</Link>
        {live && page && <Link href={`/projects/${project.slug}`} target="_blank" rel="noopener">View ↗</Link>}
      </div>
    </article>
  );
}

function Section({ title, note, projects }: { title: string; note: string; projects: ProjectRecord[] }) {
  return (
    <section className={own.section}>
      <h2 className={own.sectionTitle}>{title} <span>{projects.length}</span></h2>
      <p className={own.sectionNote}>{note}</p>
      <div className={styles.list}>
        {projects.map((p, i) => <Row key={p.id} project={p} first={i === 0} last={i === projects.length - 1} />)}
      </div>
    </section>
  );
}

export default async function Page({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  await requireMember();
  const { deleted } = await searchParams;
  const projects = await allProjects();
  const showcase = projects.filter((p) => p.kind === "showcase");
  const references = projects.filter((p) => p.kind === "reference");
  const live = projects.filter((p) => p.status === "published").length;
  return (
    <>
      {deleted && <p className={styles.success} role="status">The project was deleted.</p>}
      <div className={styles.heading}>
        <div>
          <h1>Projects on the website.</h1>
          <p>Add a project, its photographs and description, and publish when it’s ready. Use the arrows to set the order the website shows.</p>
        </div>
        <div className={styles.actions}><Link className={shared.button} href="/team/projects/new">Add a project</Link></div>
      </div>
      <div className={styles.stats}>
        <span><strong>{projects.length}</strong>All projects</span>
        <span><strong>{live}</strong>Published</span>
        <span><strong>{projects.length - live}</strong>Drafts</span>
      </div>
      <Section title="Top projects" note="Shown as cards in this order on the projects page and the service pages, and each one with photos gets its own page. The home page features Solitaire Mall, The Ritz-Carlton and Riyadh Air while they are published; if one is not, the next project with photos takes its place." projects={showcase} />
      <Section title="Further references" note="Shown as one line each in the reference table on the projects page." projects={references} />
      {localBlogsEnabled() && <p className={styles.localNote}>Local workspace: projects and uploads are stored on this computer, not on the live website.</p>}
    </>
  );
}
