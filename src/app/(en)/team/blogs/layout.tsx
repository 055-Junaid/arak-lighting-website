import { TeamWorkspace } from "@/components/blog/TeamWorkspace";
import { TeamHeader } from "@/components/blog/TeamHeader";
import { requireMember } from "@/lib/blog/auth";
export default async function Layout({ children }: { children: React.ReactNode }) {
  const member = await requireMember();
  return <TeamWorkspace heading={<TeamHeader name={member.name} section="blogs" />}>{children}</TeamWorkspace>;
}
