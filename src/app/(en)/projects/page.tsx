import { WithProjects } from "@/components/WithProjects";
import { ProjectsView } from "./ProjectsView";

// Cards and the reference table come from the team's projects editor. Saving
// there refreshes this page at once; the interval is a backstop.
export const revalidate = 86400;

export default function ProjectsPage() {
  return (
    <WithProjects>
      <ProjectsView />
    </WithProjects>
  );
}
