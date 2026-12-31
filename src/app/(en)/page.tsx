import { WithProjects } from "@/components/WithProjects";
import { HomeView } from "./HomeView";

// The project cards come from the team's projects editor. Saving there
// refreshes this page at once; the interval is a backstop.
export const revalidate = 86400;

export default function HomePage() {
  return (
    <WithProjects>
      <HomeView />
    </WithProjects>
  );
}
