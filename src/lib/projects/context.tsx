"use client";
import { createContext, useContext, type ReactNode } from "react";
import type { ProjectRow } from "@/lib/projects-data";
import { toCards, toCatalog, type ProjectCardData } from "./catalog";
import { SEED_PROJECTS } from "./seed";

type Value = { cards: ProjectCardData[]; rows: ProjectRow[] };

const fallback = (() => { const c = toCatalog(SEED_PROJECTS); return { cards: toCards(c.featured), rows: c.rows }; })();
const ProjectsContext = createContext<Value>(fallback);

/** Hands the projects the server read from storage to the cards and the reference table. */
export function ProjectsProvider({ value, children }: { value: Value; children: ReactNode }) {
  return <ProjectsContext.Provider value={value}>{children}</ProjectsContext.Provider>;
}

export const useProjects = () => useContext(ProjectsContext);
