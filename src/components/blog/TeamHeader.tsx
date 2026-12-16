import Link from "next/link";
import { logoutAction } from "@/lib/blog/actions";
import styles from "./Team.module.css";

/** The bar across the top of every team page: workspace sections and the signed-in member. */
export function TeamHeader({ name, section }: { name: string; section: "blogs" | "projects" }) {
  return (
    <div className={styles.top}>
      <div className={styles.brand}>
        <strong>ARAK publishing</strong>
        <span className={styles.private}>Team only</span>
        <nav className={styles.sections} aria-label="Workspace">
          <Link href="/team/blogs" aria-current={section === "blogs" ? "page" : undefined}>Blogs</Link>
          <Link href="/team/projects" aria-current={section === "projects" ? "page" : undefined}>Projects</Link>
        </nav>
      </div>
      <div className={styles.account}>
        <span>{name}</span>
        <form action={logoutAction}><button className={styles.textButton}>Sign out</button></form>
      </div>
    </div>
  );
}
