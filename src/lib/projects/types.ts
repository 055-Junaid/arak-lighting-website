import type { ProjectCategory } from "@/lib/projects-data";

/**
 * One project as the team edits it in /team/projects.
 *
 * A "showcase" project gets a card on the home, projects and service pages,
 * and once it has photographs a page of its own (until then its card reads
 * "Photography to follow"). A "reference" project is one line in
 * the "Further references" table. The order of the stored list is the order
 * the website shows them in.
 */
export interface ProjectImage {
  src: string;
  w: number;
  h: number;
  /** Short caption under the photograph. Optional; also its description. */
  caption?: string;
  arCaption?: string;
}

export type ProjectKind = "showcase" | "reference";

export interface ProjectRecord {
  id: string;
  slug: string;
  kind: ProjectKind;
  status: "published" | "draft";
  name: string;
  arName: string;
  loc: string;
  arLoc: string;
  scope: string;
  arScope: string;
  category: ProjectCategory;
  /** The description at the top of the project page. Showcase projects only. */
  blurb: string;
  arBlurb: string;
  /** Cover first. */
  gallery: ProjectImage[];
  createdAt: string;
  updatedAt: string;
}

export type ProjectActionResult = { error?: string; success?: string; updatedAt?: string; status?: ProjectRecord["status"] };

export const PROJECT_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** What still has to be filled in before a project can be published. */
export function missingForPublish(p: ProjectRecord) {
  const missing: string[] = [];
  if (!p.name) missing.push("English name");
  if (!p.arName) missing.push("Arabic name");
  if (!p.loc || !p.arLoc) missing.push("Location in both languages");
  if (!p.scope || !p.arScope) missing.push("Scope in both languages");
  if (!PROJECT_SLUG.test(p.slug)) missing.push("Page address");
  if (p.kind === "showcase") {
    if (!p.blurb || !p.arBlurb) missing.push("Description in both languages");
  }
  return missing;
}
