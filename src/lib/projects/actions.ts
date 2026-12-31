"use server";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireMember } from "@/lib/blog/auth";
import { allPosts } from "@/lib/blog/storage";
import { postUsesMedia } from "@/lib/blog/content";
import { purgeBlogImages, removeBlogImage, saveUploadedBlogImage } from "@/lib/blog/media";
import { SERVICES } from "@/lib/services-data";
import { changeProjects, projectById } from "./store";
import { missingForPublish, PROJECT_SLUG, type ProjectActionResult, type ProjectImage, type ProjectRecord } from "./types";

const MAX_PHOTOS = 40;

function text(form: FormData, key: string, label: string, max: number) {
  const value = String(form.get(key) || "").trim().replace(/\r\n/g, "\n");
  if (value.length > max) throw new Error(`${label} is too long (maximum ${max} characters).`);
  return value;
}

/** Every public page that shows projects, refreshed after a change. */
function refreshPublicPages(slugs: string[]) {
  for (const root of ["", "/ar"]) {
    revalidatePath(root || "/");
    revalidatePath(`${root}/projects`);
    for (const slug of slugs) revalidatePath(`${root}/projects/${slug}`);
    for (const s of SERVICES) revalidatePath(`${root}/services/${s.slug}`);
  }
  // Every project page links to the ones before and after it, so all of them change.
  revalidatePath("/(en)/projects/[slug]", "page");
  revalidatePath("/(ar)/ar/projects/[slug]", "page");
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");
  revalidatePath("/team/projects");
}

/** Uploaded images that a change left unused anywhere: deleted, and cleared from the CDN. */
async function cleanUpMedia(before: ProjectImage[], projects: ProjectRecord[]) {
  const posts = await allPosts().catch(() => null);
  if (!posts) return;
  const gone = before
    .map((g) => g.src)
    .filter((src) => src.startsWith("/blog-media/"))
    .filter((src) => !projects.some((p) => p.gallery.some((g) => g.src === src)) && !posts.some((post) => postUsesMedia(post, src)));
  if (!gone.length) return;
  await purgeBlogImages(gone).catch((error) => console.error("Project image cache purge failed", error));
  await Promise.all(gone.map((src) => removeBlogImage(src.replace("/blog-media/", "")).catch(() => {})));
}

/** Uploads one photograph. It stays private until a published project uses it. */
export async function uploadProjectImageAction(form: FormData): Promise<{ error?: string; image?: ProjectImage }> {
  await requireMember();
  const upload = form.get("file");
  if (!(upload instanceof File) || upload.size === 0) return { error: "Choose a photograph to upload." };
  try {
    const image = await saveUploadedBlogImage(upload);
    return { image: { src: image.url, w: image.width, h: image.height } };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "The photograph could not be uploaded." };
  }
}

function readGallery(raw: string): ProjectImage[] {
  let parsed: unknown;
  try { parsed = JSON.parse(raw || "[]"); } catch { throw new Error("The photo list could not be read. Reload the page and try again."); }
  if (!Array.isArray(parsed)) throw new Error("The photo list could not be read.");
  if (parsed.length > MAX_PHOTOS) throw new Error(`A project can hold at most ${MAX_PHOTOS} photographs.`);
  return parsed.map((item) => {
    const g = item as Record<string, unknown>;
    const src = typeof g.src === "string" ? g.src : "";
    // Only the site's own photographs and team uploads; never an outside address.
    if (!/^\/(blog-media\/[a-f0-9-]{36}\.webp|projects\/[\w./-]+\.(jpe?g|png|webp))$/i.test(src) || src.includes("..")) throw new Error("One of the photographs is not a valid upload.");
    const w = Number(g.w), h = Number(g.h);
    if (!(w > 0 && h > 0)) throw new Error("One of the photographs has no size. Upload it again.");
    const caption = typeof g.caption === "string" ? g.caption.trim().slice(0, 240) : "";
    const arCaption = typeof g.arCaption === "string" ? g.arCaption.trim().slice(0, 240) : "";
    return { src, w, h, ...(caption ? { caption } : {}), ...(arCaption ? { arCaption } : {}) };
  });
}

export async function saveProjectAction(_: ProjectActionResult, form: FormData): Promise<ProjectActionResult> {
  await requireMember();
  const intent = String(form.get("intent") || "save");
  const isNew = !form.get("id");
  let saved: ProjectRecord;
  let previous: ProjectRecord | undefined;
  try {
    const id = text(form, "id", "id", 80) || randomUUID();
    previous = await projectById(id);
    if (!isNew && !previous) return { error: "This project no longer exists. Go back to the project list." };
    const kind = form.get("kind") === "reference" ? "reference" : "showcase";
    const category = form.get("category") === "controls" ? "controls" : "fittings";
    const slug = text(form, "slug", "Page address", 80).toLowerCase();
    if (!PROJECT_SLUG.test(slug)) return { error: "The page address can only use lowercase English letters, numbers and single hyphens, like riyadh-air." };
    const status: ProjectRecord["status"] = intent === "publish" ? "published" : intent === "unpublish" ? "draft" : previous?.status || "draft";
    const now = new Date().toISOString();
    saved = {
      id,
      slug,
      kind,
      status,
      category,
      name: text(form, "name", "English name", 140),
      arName: text(form, "arName", "Arabic name", 140),
      loc: text(form, "loc", "English location", 100),
      arLoc: text(form, "arLoc", "Arabic location", 100),
      scope: text(form, "scope", "English scope", 240),
      arScope: text(form, "arScope", "Arabic scope", 240),
      blurb: text(form, "blurb", "English description", 2400),
      arBlurb: text(form, "arBlurb", "Arabic description", 2400),
      gallery: readGallery(String(form.get("gallery") || "[]")),
      createdAt: previous?.createdAt || now,
      updatedAt: now,
    };
    if (status === "published") {
      const missing = missingForPublish(saved);
      if (missing.length) return { error: `Before publishing, add: ${missing.join(", ")}.` };
    }
    const expected = text(form, "updatedAt", "updatedAt", 40);
    const projects = await changeProjects((list) => {
      const existing = list.find((p) => p.id === id);
      if (existing && existing.updatedAt !== expected) throw new Error("This project was changed in another window. Reload before saving so you do not overwrite those changes.");
      if (!existing && !isNew) throw new Error("This project no longer exists.");
      if (list.some((p) => p.id !== id && p.slug === slug)) throw new Error("Another project already uses this page address. Choose a different one.");
      // A new project goes first in its section; an edited one keeps its place.
      return existing ? list.map((p) => (p.id === id ? saved : p)) : [saved, ...list];
    });
    if (previous) await cleanUpMedia(previous.gallery, projects);
    refreshPublicPages([saved.slug, ...(previous && previous.slug !== saved.slug ? [previous.slug] : [])]);
    revalidatePath(`/team/projects/${id}`);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "The project could not be saved. Try again." };
  }
  if (isNew) redirect(`/team/projects/${saved.id}?saved=1`);
  return {
    success: saved.status === "published" ? "Saved. Your changes are now on the website." : "Saved as a draft. Only the team can see it.",
    updatedAt: saved.updatedAt,
    status: saved.status,
  };
}

export async function deleteProjectAction(form: FormData) {
  await requireMember();
  const id = String(form.get("id") || "");
  const expected = String(form.get("updatedAt") || "");
  const existing = await projectById(id);
  if (!existing) redirect("/team/projects");
  const projects = await changeProjects((list) => {
    const current = list.find((p) => p.id === id);
    if (current && current.updatedAt !== expected) throw new Error("This project was changed in another window. Reload before deleting it.");
    return list.filter((p) => p.id !== id);
  });
  await cleanUpMedia(existing.gallery, projects);
  refreshPublicPages([existing.slug]);
  redirect("/team/projects?deleted=1");
}

/** Moves a project one place up or down the order the website shows. */
export async function moveProjectAction(form: FormData) {
  await requireMember();
  const id = String(form.get("id") || "");
  const by = form.get("direction") === "up" ? -1 : 1;
  const moved = await projectById(id);
  if (!moved) return;
  await changeProjects((list) => {
    // Moves past the nearest project of the same kind, since each kind is its own list on the site.
    const at = list.findIndex((p) => p.id === id);
    let to = at + by;
    while (to >= 0 && to < list.length && list[to].kind !== moved.kind) to += by;
    if (at < 0 || to < 0 || to >= list.length) return list;
    const next = [...list];
    [next[at], next[to]] = [next[to], next[at]];
    return next;
  });
  refreshPublicPages([]);
}

