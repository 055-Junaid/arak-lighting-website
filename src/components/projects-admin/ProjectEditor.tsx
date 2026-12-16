"use client";
import Image from "next/image";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { deleteProjectAction, saveProjectAction, uploadProjectImageAction } from "@/lib/projects/actions";
import { slugify, type ProjectActionResult, type ProjectImage, type ProjectRecord } from "@/lib/projects/types";
import { MAX_BLOG_IMAGE_BYTES, MAX_BLOG_IMAGE_LABEL } from "@/lib/blog/types";
import shared from "@/components/blog/Blogs.module.css";
import team from "@/components/blog/Team.module.css";
import { EditorDialog } from "@/components/blog/EditorDialog";
import dialog from "@/components/blog/Editor.module.css";
import styles from "./ProjectsAdmin.module.css";

/**
 * The form for one project. Text fields post as a normal form; the photo list
 * is held here (uploads go up one at a time as they are chosen) and posts as
 * JSON in a hidden field, so captions and the order travel with the save.
 */
export function ProjectEditor({ project, justCreated }: { project?: ProjectRecord; justCreated?: boolean }) {
  const [dirty, setDirty] = useState(false);
  // Changes count as saved only once the server accepts them.
  const [state, action, pending] = useActionState<ProjectActionResult, FormData>(async (previous, form) => {
    const result = await saveProjectAction(previous, form);
    if (!result.error) setDirty(false);
    return result;
  }, justCreated ? { success: project?.status === "published" ? "Published. The project is now on the website." : "Saved as a draft. Add photographs, then publish when it’s ready." } : {});
  const [gallery, setGallery] = useState<ProjectImage[]>(project?.gallery ?? []);
  const [kind, setKind] = useState(project?.kind ?? "showcase");
  const [slug, setSlug] = useState(project?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(project));
  const [uploading, setUploading] = useState(0);
  const [uploadError, setUploadError] = useState("");
  const [confirm, setConfirm] = useState<null | "save" | "unpublish" | "delete">(null);
  const [leaving, setLeaving] = useState<null | (() => void)>(null);
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const replaceInput = useRef<HTMLInputElement>(null);
  const [replaceAt, setReplaceAt] = useState<number | null>(null);
  const [replacing, setReplacing] = useState<number | null>(null);

  const status = state.status ?? project?.status ?? "draft";
  const updatedAt = state.updatedAt ?? project?.updatedAt ?? "";
  const published = status === "published";
  const unsaved = dirty || uploading > 0 || replacing !== null;

  // With unsaved changes, any way out of the page asks first: closing or
  // reloading the tab, a link anywhere on the page, or Sign out.
  useEffect(() => {
    if (!unsaved) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); };
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search)) return;
      event.preventDefault();
      event.stopPropagation();
      setLeaving(() => () => router.push(url.pathname + url.search + url.hash));
    };
    const onSubmit = (event: SubmitEvent) => {
      const form = event.target as HTMLFormElement;
      if (form.dataset.projectForm !== undefined) return;
      event.preventDefault();
      event.stopPropagation();
      setLeaving(() => () => form.requestSubmit());
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("submit", onSubmit, true);
    };
  }, [unsaved, router]);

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
  // A missing required field would otherwise be pointed out behind the open dialog.
  const checkFields = (event: React.MouseEvent<HTMLButtonElement>) => {
    const form = document.getElementById("project-form") as HTMLFormElement | null;
    if (!form || form.checkValidity()) return;
    event.preventDefault();
    setConfirm(null);
    setTimeout(() => form.reportValidity(), 0);
  };
  const pickReplacement = (i: number) => { setReplaceAt(i); replaceInput.current?.click(); };

  return (
    <>
      <Link href="/team/projects" className={shared.back}>← All projects</Link>
      <form id="project-form" data-project-form action={action} onChange={() => setDirty(true)} onSubmit={() => setConfirm(null)}>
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
              {/* Both open a question first; nothing in the form submits on Enter. */}
              <button type="button" className={shared.button} onClick={() => setConfirm("save")} disabled={pending || uploading > 0 || replacing !== null}>{pending ? "Saving…" : "Save"}</button>
              {published && <button type="button" className={shared.secondary} onClick={() => setConfirm("unpublish")} disabled={pending || uploading > 0 || replacing !== null}>Unpublish</button>}
            </div>
            <p className={styles.hint} role="status">{pending ? "Saving…" : uploading > 0 || replacing !== null ? "Wait for the photos to finish uploading." : dirty ? "You have unsaved changes." : project ? (published ? "All changes saved. The project is live." : "All changes saved as a draft.") : ""}</p>
            {published && kind === "showcase" && gallery.length > 0 && project && <Link className={styles.hint} href={`/projects/${project.slug}`} target="_blank">View on the website ↗</Link>}
          </aside>
        </div>
      </form>
      {project && (
        <form id="project-delete-form" data-project-form action={deleteProjectAction} className={team.editorFooter}>
          <input type="hidden" name="id" value={project.id} />
          <input type="hidden" name="updatedAt" value={updatedAt} />
          <p>Deleting removes the project and its uploaded photographs.</p>
          <button type="button" className={styles.danger} onClick={() => setConfirm("delete")}>Delete this project</button>
        </form>
      )}

      {confirm === "save" && (
        <EditorDialog title={published ? "Save changes?" : "Save this project?"} onClose={() => setConfirm(null)}>
          <div className={dialog.dialogFields}>
            <p>{published ? "The project is live, so your changes appear on the website as soon as they are saved." : "Save it as a draft that only the team can see, or save it and publish it on the website now."}</p>
            <div className={dialog.buttons}>
              {published
                ? <button type="submit" form="project-form" onClick={checkFields} name="intent" value="save" className={dialog.primary}>Save changes</button>
                : <>
                    <button type="submit" form="project-form" onClick={checkFields} name="intent" value="publish" className={dialog.primary}>Save and publish</button>
                    <button type="submit" form="project-form" onClick={checkFields} name="intent" value="save" className={dialog.quietButton}>Save only</button>
                  </>}
              <button type="button" className={dialog.quietButton} onClick={() => setConfirm(null)}>Cancel</button>
            </div>
          </div>
        </EditorDialog>
      )}
      {confirm === "unpublish" && (
        <EditorDialog title="Unpublish this project?" onClose={() => setConfirm(null)}>
          <div className={dialog.dialogFields}>
            <p>It is taken off the website and kept here as a draft{dirty ? ", with your latest changes saved" : ""}. You can publish it again at any time.</p>
            <div className={dialog.buttons}>
              <button type="submit" form="project-form" onClick={checkFields} name="intent" value="unpublish" className={dialog.primary}>Unpublish</button>
              <button type="button" className={dialog.quietButton} onClick={() => setConfirm(null)}>Cancel</button>
            </div>
          </div>
        </EditorDialog>
      )}
      {confirm === "delete" && project && (
        <EditorDialog title="Delete this project?" onClose={() => setConfirm(null)}>
          <div className={dialog.dialogFields}>
            <p>“{project.name}” and its uploaded photographs are removed from the website and from this workspace. This cannot be undone.</p>
            <div className={dialog.buttons}>
              <button type="submit" form="project-delete-form" className={`${dialog.primary} ${styles.dangerFill}`} onClick={() => setDirty(false)}>Delete</button>
              <button type="button" className={dialog.quietButton} onClick={() => setConfirm(null)}>Cancel</button>
            </div>
          </div>
        </EditorDialog>
      )}
      {leaving && (
        <EditorDialog title="Leave without saving?" onClose={() => setLeaving(null)}>
          <div className={dialog.dialogFields}>
            <p>{uploading > 0 || replacing !== null ? "Photos are still uploading, and" : "You have"} changes that haven’t been saved. If you leave now, they are lost.</p>
            <div className={dialog.buttons}>
              <button type="button" className={dialog.primary} onClick={() => setLeaving(null)}>Keep editing</button>
              <button type="button" className={dialog.quietButton} onClick={() => { const go = leaving; setDirty(false); setLeaving(null); go(); }}>Leave without saving</button>
            </div>
          </div>
        </EditorDialog>
      )}
    </>
  );
}
