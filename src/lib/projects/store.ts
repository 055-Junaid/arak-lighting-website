import "server-only";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { assertBlogStorage, BLOG_DATA_DIR, localBlogsEnabled, sharedBlogsEnabled, sharedBlogStore } from "@/lib/blog/storage";
import { cachedForPublic, refreshSoon } from "@/lib/public-cache";
import { toCatalog, type ProjectCatalog } from "./catalog";
import { SEED_PROJECTS } from "./seed";
import type { ProjectRecord } from "./types";

/**
 * Projects live next to the blog: the same Netlify Blobs store in production
 * and the same .blog-data folder in local development, under their own key.
 * Until the team saves a change nothing is stored, and the list written into
 * the code (SEED_PROJECTS) is what the website shows.
 */
const KEY = "projects.json";
const file = path.join(BLOG_DATA_DIR, KEY);

async function readStored(): Promise<ProjectRecord[] | null> {
  if (sharedBlogsEnabled()) return (await sharedBlogStore().get(KEY, { type: "json" })) as ProjectRecord[] | null;
  if (!localBlogsEnabled()) return null;
  try { return JSON.parse(await readFile(file, "utf8")); }
  catch (error) { if ((error as NodeJS.ErrnoException).code === "ENOENT") return null; throw error; }
}

/** Every project, drafts included, in website order. */
export async function allProjects(): Promise<ProjectRecord[]> {
  return (await readStored()) ?? SEED_PROJECTS;
}

const publicProjects = cachedForPublic("projects", allProjects);

/**
 * The published projects the public pages show. A storage outage (or a build
 * that cannot reach the store) falls back to the list in the code rather than
 * taking the projects off the website.
 */
export async function projectCatalog(): Promise<ProjectCatalog> {
  try { return toCatalog(await publicProjects()); }
  catch (error) {
    console.error("Projects could not be read; showing the built-in list", error);
    await refreshSoon();
    return toCatalog(SEED_PROJECTS);
  }
}

export async function projectById(id: string) { return (await allProjects()).find((p) => p.id === id); }

/** Applies a change to the whole list; a write only lands if nobody else saved in between. */
export async function changeProjects(change: (projects: ProjectRecord[]) => ProjectRecord[]) {
  assertBlogStorage();
  if (sharedBlogsEnabled()) {
    const store = sharedBlogStore();
    for (let attempt = 0; attempt < 5; attempt++) {
      const current = await store.getWithMetadata(KEY, { type: "json" });
      const next = change((current?.data as ProjectRecord[] | undefined) ?? SEED_PROJECTS);
      const result = await store.setJSON(KEY, next, current?.etag ? { onlyIfMatch: current.etag } : { onlyIfNew: true });
      if (result.modified) return next;
    }
    throw new Error("Another save is in progress. Try again.");
  }
  await mkdir(BLOG_DATA_DIR, { recursive: true, mode: 0o700 });
  const lock = path.join(BLOG_DATA_DIR, "projects.lock");
  let acquired = false;
  for (let attempt = 0; attempt < 30; attempt++) {
    try { await mkdir(lock); acquired = true; break; }
    catch (error) { if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error; await new Promise((r) => setTimeout(r, 50)); }
  }
  if (!acquired) throw new Error("Another save is in progress. Try again. If the server stopped during a save, remove .blog-data/projects.lock and restart it.");
  const temporary = `${file}.${randomUUID()}.tmp`;
  try {
    const next = change(await allProjects());
    await writeFile(temporary, JSON.stringify(next, null, 2), { mode: 0o600 });
    await rename(temporary, file);
    return next;
  } finally { await rm(temporary, { force: true }); await rm(lock, { recursive: true, force: true }); }
}

/** True if a published project shows this uploaded image. */
export async function publishedProjectUsesMedia(url: string) {
  return (await allProjects()).some((p) => p.status === "published" && p.gallery.some((g) => g.src === url));
}
