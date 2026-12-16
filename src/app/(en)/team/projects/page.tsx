import Link from "next/link";
import { requireMember } from "@/lib/blog/auth";
import { localBlogsEnabled } from "@/lib/blog/storage";
import { allProjects } from "@/lib/projects/store";
import { ProjectList } from "@/components/projects-admin/ProjectList";
import shared from "@/components/blog/Blogs.module.css";
import styles from "@/components/blog/Team.module.css";

export default async function Page({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  await requireMember();
  const { deleted } = await searchParams;
  const projects = await allProjects();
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
      <ProjectList projects={projects} />
      {localBlogsEnabled() && <p className={styles.localNote}>Local workspace: projects and uploads are stored on this computer, not on the live website.</p>}
    </>
  );
}
