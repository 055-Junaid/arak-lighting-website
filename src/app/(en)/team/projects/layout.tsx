import { TeamHeader } from "@/components/blog/TeamHeader";
import { requireMember } from "@/lib/blog/auth";
import styles from "@/components/blog/Team.module.css";
export default async function Layout({ children }: { children: React.ReactNode }) {
  const member = await requireMember();
  return <main id="main" tabIndex={-1} className={styles.workspace}><TeamHeader name={member.name} section="projects" />{children}</main>;
}
