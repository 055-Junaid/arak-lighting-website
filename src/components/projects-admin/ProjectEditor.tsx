"use client";
import Image from "next/image";
import Link from "next/link";
import { useActionState, useRef, useState } from "react";
import { deleteProjectAction, saveProjectAction, uploadProjectImageAction } from "@/lib/projects/actions";
import { slugify, type ProjectActionResult, type ProjectImage, type ProjectRecord } from "@/lib/projects/types";
import { MAX_BLOG_IMAGE_BYTES, MAX_BLOG_IMAGE_LABEL } from "@/lib/blog/types";
import shared from "@/components/blog/Blogs.module.css";
import team from "@/components/blog/Team.module.css";
import styles from "./ProjectsAdmin.module.css";

/**
 * The form for one project. Text fields post as a normal form; the photo list
 * is held here (uploads go up one at a time as they are chosen) and posts as
 * JSON in a hidden field, so captions and the order travel with the save.
 */
export function ProjectEditor({ project, justCreated }: { project?: ProjectRecord; justCreated?: boolean }) {
  const [state, action, pending] = useActionState<ProjectActionResult, FormData>(saveProjectAction, justCreated ? { success: project?.status === "published" ? "Published. The project is now on the website." : "Saved as a draft. Add photographs, then publish when it’s ready." } : {});
  const [gallery, setGallery] = useState<ProjectImage[]>(project?.gallery ?? []);
  const [kind, setKind] = useState(project?.kind ?? "showcase");
  const [slug, setSlug] = useState(project?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(project));
  const [uploading, setUploading] = useState(0);
  const [uploadError, setUploadError] = useState("");
  const [dirty, setDirty] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const replaceInput = useRef<HTMLInputElement>(null);
  const [replaceAt, setReplaceAt] = useState<number | null>(null);
  const [replacing, setReplacing] = useState<number | null>(null);

  const status = state.status ?? project?.status ?? "draft";
  const updatedAt = state.updatedAt ?? project?.updatedAt ?? "";
  const published = status === "published";

  const changeGallery = (next: ProjectImage[]) => { setGallery(next); setDirty(true); };
  const move = (from: number, to: number) => {
    if (to < 0 || to >= gallery.length) return;
    const next = [...gallery];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    changeGallery(next);
  };
  const setCaption = (i: number, key: "caption" | "arCaption", value: string) =>
    changeGallery(gallery.map((g, j) => (j === i ? { ...g, [key]: value } : g)));

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setUploadError("");
    const list = Array.from(files);
    const tooBig = list.filter((f) => f.size > MAX_BLOG_IMAGE_BYTES);
    if (tooBig.length) setUploadError(`${tooBig.map((f) => f.name).join(", ")}: each photo must be smaller than ${MAX_BLOG_IMAGE_LABEL}.`);
    const ok = list.filter((f) => f.size <= MAX_BLOG_IMAGE_BYTES);
    setUploading(ok.length);
    const added: ProjectImage[] = [];
    // One at a time: each request stays under the upload limit, and order is kept.
    for (const file of ok) {
      const form = new FormData();
      form.set("file", file);
      const result = await uploadProjectImageAction(form);
      if (result.image) added.push(result.image);
      else setUploadError((e) => [e, `${file.name}: ${result.error}`].filter(Boolean).join(" "));
      setUploading((n) => n - 1);
    }
    if (added.length) setGallery((g) => { setDirty(true); return [...g, ...added]; });
    if (fileInput.current) fileInput.current.value = "";
  }

  /** Swaps one photo for a new upload, keeping its place and its captions. */
  async function replace(files: FileList | null) {
    const i = replaceAt;
    const file = files?.[0];
    if (replaceInput.current) replaceInput.current.value = "";
    if (i === null || !file) return;
    setUploadError("");
    if (file.size > MAX_BLOG_IMAGE_BYTES) { setUploadError(`${file.name}: each photo must be smaller than ${MAX_BLOG_IMAGE_LABEL}.`); return; }
    setReplacing(i);
    const form = new FormData();
    form.set("file", file);
    const result = await uploadProjectImageAction(form);
    setReplacing(null);
    if (!result.image) { setUploadError(`${file.name}: ${result.error}`); return; }
    const image = result.image;
    setGallery((g) => { setDirty(true); return g.map((old, j) => (j === i ? { ...old, src: image.src, w: image.w, h: image.h } : old)); });
  }
  const pickReplacement = (i: number) => { setReplaceAt(i); replaceInput.current?.click(); };

  return (
    <>
      <Link href="/team/projects" className={shared.back}>← All projects</Link>
      <form action={action} onChange={() => setDirty(true)} onSubmit={() => setDirty(false)}>
        <input type="hidden" name="id" value={project?.id ?? ""} />
        <input type="hidden" name="updatedAt" value={updatedAt} />
        <input type="hidden" name="gallery" value={JSON.stringify(gallery)} />
        <div className={styles.editor}>
          <div className={styles.main}>
            {state.error && <p className={team.error} role="alert">{state.error}</p>}
            {state.success && !dirty && <p className={team.success} role="status">{state.success}</p>}

            <section className={styles.group}>
              <h2>Project</h2>
              <div className={styles.pair}>
                <label className={team.field}>Name (English)
                  <input name="name" defaultValue={project?.name} maxLength={140} required onChange={(e) => { if (!slugTouched) setSlug(slugify(e.target.value)); }} />
                </label>
                <label className={`${team.field} ${styles.ar}`}>الاسم (عربي)
                  <input name="arName" defaultValue={project?.arName} maxLength={140} lang="ar" />
                </label>
                <label className={team.field}>Location (English)
                  <input name="loc" defaultValue={project?.loc} maxLength={100} placeholder="Riyadh" />
                </label>
                <label className={`${team.field} ${styles.ar}`}>الموقع (عربي)
                  <input name="arLoc" defaultValue={project?.arLoc} maxLength={100} lang="ar" placeholder="الرياض" />
                </label>
                <label className={team.field}>Scope of work (English)
                  <input name="scope" defaultValue={project?.scope} maxLength={240} placeholder="Supply of light fittings" />
                </label>
                <label className={`${team.field} ${styles.ar}`}>نطاق العمل (عربي)
                  <input name="arScope" defaultValue={project?.arScope} maxLength={240} lang="ar" placeholder="توريد وحدات الإضاءة" />
                </label>
              </div>
            </section>

            {kind === "showcase" && (
              <section className={styles.group}>
                <h2>Description</h2>
                <p className={styles.hint}>Two or three sentences at the top of the project page: what the building is, who it was delivered with, and what ARAK supplied.</p>
                <div className={styles.pair}>
                  <label className={team.field}>Description (English)
                    <textarea name="blurb" defaultValue={project?.blurb} maxLength={2400} rows={7} />
                  </label>
                  <label className={`${team.field} ${styles.ar}`}>الوصف (عربي)
                    <textarea name="arBlurb" defaultValue={project?.arBlurb} maxLength={2400} rows={7} lang="ar" />
                  </label>
                </div>
              </section>
            )}
            {kind === "reference" && <><input type="hidden" name="blurb" value={project?.blurb ?? ""} /><input type="hidden" name="arBlurb" value={project?.arBlurb ?? ""} /></>}

            {kind === "showcase" && (
              <section className={styles.group}>
                <h2>Photographs</h2>
                <p className={styles.hint}>The first photo is the cover on the project card. Captions are optional: a short line under the photo, which also describes it to Google and screen readers. Only use real photographs of this project.</p>
                <div className={styles.photos}>
                  {gallery.map((g, i) => (
                    <div className={styles.photo} key={g.src}>
                      <div className={styles.thumb}>
                        <Image src={g.src} alt="" fill sizes="150px" quality={60} unoptimized={g.src.startsWith("/blog-media/")} />
                        {i === 0 && <span className={styles.coverTag}>Cover</span>}
                        {replacing === i
                          ? <span className={styles.thumbBusy}>Replacing…</span>
                          : (
                            <div className={styles.thumbTools}>
                              <button type="button" onClick={() => pickReplacement(i)} disabled={replacing !== null} aria-label={`Replace photo ${i + 1}`} title="Replace photo">
                                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.7M20 4v4.7h-4.7M20 12a8 8 0 0 1-13.7 5.6L4 15.3M4 20v-4.7h4.7" /></svg>
                              </button>
                              <button type="button" onClick={() => changeGallery(gallery.filter((_, j) => j !== i))} disabled={replacing !== null} aria-label={`Remove photo ${i + 1}`} title="Remove photo">
                                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" /></svg>
                              </button>
                            </div>
                          )}
                      </div>
                      <div className={styles.captions}>
                        <input aria-label={`Caption in English for photo ${i + 1}`} placeholder="Caption in English (optional)" value={g.caption ?? ""} maxLength={240} onChange={(e) => setCaption(i, "caption", e.target.value)} />
                        <input aria-label={`Caption in Arabic for photo ${i + 1}`} placeholder="التعليق بالعربية (اختياري)" value={g.arCaption ?? ""} maxLength={240} dir="rtl" lang="ar" onChange={(e) => setCaption(i, "arCaption", e.target.value)} />
                      </div>
                      <div className={styles.photoTools}>
                        <button type="button" onClick={() => move(i, 0)} disabled={i === 0}>Make cover</button>
                        <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label={`Move photo ${i + 1} up`}>↑ Up</button>
                        <button type="button" onClick={() => move(i, i + 1)} disabled={i === gallery.length - 1} aria-label={`Move photo ${i + 1} down`}>↓ Down</button>
                      </div>
                    </div>
                  ))}
                </div>
                <input ref={replaceInput} type="file" accept="image/jpeg,image/png,image/webp" hidden tabIndex={-1} aria-hidden="true" onChange={(e) => replace(e.target.files)} />
                <div className={styles.upload}>
                  <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" multiple aria-label="Add photographs" onChange={(e) => upload(e.target.files)} disabled={uploading > 0} />
                  <span className={styles.hint}>{uploading > 0 ? `Uploading ${uploading} photo${uploading === 1 ? "" : "s"}…` : `JPG, PNG or WebP, up to ${MAX_BLOG_IMAGE_LABEL} each. You can choose several at once.`}</span>
                </div>
                {uploadError && <p className={team.error} role="alert">{uploadError}</p>}
              </section>
            )}
          </div>

          <aside className={styles.sidebar}>
            <h2>{published ? "Published" : "Draft"}</h2>
            <div className={styles.choice} role="radiogroup" aria-label="Where it appears">
              <label><input type="radio" name="kind" value="showcase" checked={kind === "showcase"} onChange={() => setKind("showcase")} /><span>Top project<small>Card with photo, and its own page.</small></span></label>
              <label><input type="radio" name="kind" value="reference" checked={kind === "reference"} onChange={() => setKind("reference")} /><span>Reference only<small>One line in the reference table.</small></span></label>
            </div>
            <label className={team.field}>Type of work
              <select name="category" defaultValue={project?.category ?? "fittings"}>
                <option value="fittings">Light fittings</option>
                <option value="controls">Controls & automation</option>
              </select>
            </label>
            <label className={team.field}>Page address
              <input name="slug" value={slug} maxLength={80} onChange={(e) => { setSlugTouched(true); setSlug(e.target.value.toLowerCase()); }} placeholder="riyadh-air" />
              <small>arak-sa.com/projects/{slug || "…"}</small>
            </label>
            <div className={styles.buttons}>
              {published ? (
                <>
                  <button className={shared.button} name="intent" value="publish" disabled={pending || uploading > 0}>{pending ? "Saving…" : "Save changes"}</button>
                  <button className={shared.secondary} name="intent" value="unpublish" disabled={pending || uploading > 0}>Unpublish</button>
                </>
              ) : (
                <>
                  <button className={shared.button} name="intent" value="publish" disabled={pending || uploading > 0}>{pending ? "Saving…" : "Publish"}</button>
                  <button className={shared.secondary} name="intent" value="save" disabled={pending || uploading > 0}>Save draft</button>
                </>
              )}
            </div>
            {dirty && <p className={styles.hint}>You have unsaved changes.</p>}
            {published && kind === "showcase" && gallery.length > 0 && project && <Link className={styles.hint} href={`/projects/${project.slug}`} target="_blank">View on the website ↗</Link>}
          </aside>
        </div>
      </form>
      {project && (
        <form action={deleteProjectAction} onSubmit={(e) => { if (!confirm(`Delete “${project.name}”? It is removed from the website and cannot be restored.`)) e.preventDefault(); }} className={team.editorFooter}>
          <input type="hidden" name="id" value={project.id} />
          <input type="hidden" name="updatedAt" value={updatedAt} />
          <p>Deleting removes the project and its uploaded photographs.</p>
          <button className={styles.danger}>Delete this project</button>
        </form>
      )}
    </>
  );
}
