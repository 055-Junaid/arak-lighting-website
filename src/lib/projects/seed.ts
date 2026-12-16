import { FEATURED_PROJECTS, PROJECT_ROWS } from "@/lib/projects-data";
import { slugify, type ProjectRecord } from "./types";

/**
 * The projects as they were written into the code before the team could edit
 * them. Until the team saves its first change, this is what the website shows;
 * the first save stores this list (with the change) and the stored list is
 * what counts from then on.
 */
const SEEDED_AT = "2026-12-15T00:00:00.000Z";

export const SEED_PROJECTS: ProjectRecord[] = [
  ...FEATURED_PROJECTS.map((p): ProjectRecord => ({
    id: `seed-${p.slug}`,
    slug: p.slug,
    kind: "showcase",
    status: "published",
    name: p.name,
    arName: p.arName,
    loc: p.loc,
    arLoc: p.arLoc,
    scope: p.scope,
    arScope: p.arScope,
    category: p.category,
    blurb: p.blurb,
    arBlurb: p.arBlurb,
    gallery: p.gallery.map((g) => ({ src: g.src, w: g.w, h: g.h })),
    createdAt: SEEDED_AT,
    updatedAt: SEEDED_AT,
  })),
  ...PROJECT_ROWS.map((r): ProjectRecord => ({
    id: `seed-ref-${slugify(r.name)}`,
    slug: slugify(r.name),
    kind: "reference",
    status: "published",
    ...r,
    blurb: "",
    arBlurb: "",
    gallery: [],
    createdAt: SEEDED_AT,
    updatedAt: SEEDED_AT,
  })),
];
