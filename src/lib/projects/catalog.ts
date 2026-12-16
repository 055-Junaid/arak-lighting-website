import type { FeaturedProject, ProjectRow } from "@/lib/projects-data";
import type { ProjectRecord } from "./types";

/** Just what a project card needs; the full gallery stays on the server. */
export type ProjectCardData = Omit<FeaturedProject, "gallery" | "blurb" | "arBlurb"> & { photoCount: number };

export interface ProjectCatalog {
  /** Published showcase projects, in website order, with their full galleries. */
  featured: FeaturedProject[];
  /** Published reference-only projects, in website order. */
  rows: ProjectRow[];
}

export function toCatalog(records: ProjectRecord[]): ProjectCatalog {
  const live = records.filter((p) => p.status === "published");
  return {
    featured: live
      .filter((p) => p.kind === "showcase")
      .map((p) => ({
        slug: p.slug,
        name: p.name,
        arName: p.arName,
        loc: p.loc,
        arLoc: p.arLoc,
        scope: p.scope,
        arScope: p.arScope,
        category: p.category,
        blurb: p.blurb,
        arBlurb: p.arBlurb,
        gallery: p.gallery,
        image: p.gallery[0]?.src,
      })),
    rows: live
      .filter((p) => p.kind === "reference")
      .map((p) => ({
        name: p.name,
        arName: p.arName,
        loc: p.loc,
        arLoc: p.arLoc,
        scope: p.scope,
        arScope: p.arScope,
        category: p.category,
      })),
  };
}

export function toCards(featured: FeaturedProject[]): ProjectCardData[] {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  return featured.map(({ gallery, blurb, arBlurb, ...card }) => ({ ...card, photoCount: gallery.length }));
}
