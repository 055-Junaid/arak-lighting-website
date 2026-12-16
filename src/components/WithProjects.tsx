import type { ReactNode } from "react";
import { projectCatalog } from "@/lib/projects/store";
import { toCards } from "@/lib/projects/catalog";
import { ProjectsProvider } from "@/lib/projects/context";

/** Server wrapper: reads the edited projects and makes them available to the page below. */
export async function WithProjects({ children }: { children: ReactNode }) {
  const catalog = await projectCatalog();
  return <ProjectsProvider value={{ cards: toCards(catalog.featured), rows: catalog.rows }}>{children}</ProjectsProvider>;
}
