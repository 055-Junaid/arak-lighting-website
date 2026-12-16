import { notFound } from "next/navigation";
import { requireMember } from "@/lib/blog/auth";
import { projectById } from "@/lib/projects/store";
import { ProjectEditor } from "@/components/projects-admin/ProjectEditor";

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  await requireMember();
  const { id } = await params;
  const project = id === "new" ? undefined : await projectById(id);
  if (id !== "new" && !project) notFound();
  return <ProjectEditor key={id} project={project} justCreated={!!(await searchParams).saved} />;
}
