"use client";
import { useActionState, useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createTranslationAction, deleteBlogAction, linkTranslationAction, saveBlogAction } from "@/lib/blog/actions";
import { blogByline, CATEGORIES, isEmptyDraft, isPlaceholderSlug, languageName, missingForPublish, otherLocale, isCategory, MAX_BLOG_IMAGE_BYTES, MAX_BLOG_IMAGE_LABEL, blogPath, readingMinutes, type BlogPost } from "@/lib/blog/types";
import { blogBodyText } from "@/lib/blog/rich-text";
import { BlogArticle } from "./BlogArticle";
import { RichTextEditor } from "./RichTextEditor";
import { EditorDialog } from "./EditorDialog";
import styles from "./Editor.module.css";
function slugify(value: string) { return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 100).replace(/-$/g, ""); }
export type TranslationOption = Pick<BlogPost, "id" | "title" | "slug" | "locale" | "status" | "translationId" | "cover" | "coverWidth" | "coverHeight"> & { missing: string[] };
const tabName = (locale: BlogPost["locale"]) => locale === "ar" ? "العربية" : "English";
export function BlogEditor({ post, author, translations = [], newTranslation = false }: { post?: BlogPost; author: string; translations?: TranslationOption[]; newTranslation?: boolean }) {
  const router = useRouter();
  const [linking, setLinking] = useState(false);
  const [linkResult, setLinkResult] = useState<{ error?: string; success?: string }>({});
  const [switchError, setSwitchError] = useState("");
  const switchRef = useRef<HTMLButtonElement>(null);
  const [title, setTitle] = useState(post?.title || "");
  // A temporary URL (draft saved before it had a title) shows as empty and keeps following the title.
  const savedSlug = post?.slug && !isPlaceholderSlug(post.slug) ? post.slug : "";
  const [slug, setSlug] = useState(savedSlug);
  const [manualSlug, setManualSlug] = useState(!!savedSlug);
  const [body, setBody] = useState(post?.body || "");
  const [excerpt, setExcerpt] = useState(post?.excerpt || "");
  // A draft from the import, or from before the three categories, starts with none chosen.
  const [category, setCategory] = useState(post && isCategory(post.category) ? post.category : "");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [locale, setLocale] = useState(post?.locale || "en");
  const [coverAlt, setCoverAlt] = useState(post?.coverAlt || "");
  const [coverCaption, setCoverCaption] = useState(post?.coverCaption || "");
  // With no cover of its own, a version shows (and on save takes) the linked version's cover.
  const linkedCover = !post?.cover ? translations.find(t => t.id === post?.translationId && t.cover) : undefined;
  const [coverSize, setCoverSize] = useState(linkedCover ? { coverWidth: linkedCover.coverWidth, coverHeight: linkedCover.coverHeight } : { coverWidth: post?.coverWidth, coverHeight: post?.coverHeight });
  const [cover, setCover] = useState(post?.cover || linkedCover?.cover || "");
  const [preview, setPreview] = useState(false);
  const [settings, setSettings] = useState(false);
  const [coverDialog, setCoverDialog] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [fileError, setFileError] = useState("");
  const [leaveOpen, setLeaveOpen] = useState(false);
  const blobRef = useRef<string | null>(null);
  const fileRef = useRef<File | null>(null);
  const rootRef = useRef<HTMLElement>(null);
  const toolbarRef = useRef<HTMLElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const writingScroll = useRef(0);
  const nextScroll = useRef<number | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const saveRef = useRef<HTMLButtonElement>(null);
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const introRef = useRef<HTMLTextAreaElement>(null);
  const [publishState, setPublishState] = useState(post?.status || "draft");
  const [state, action, pending] = useActionState(async (previous: import("@/lib/blog/types").ActionResult, form: FormData) => {
    for (const [key, value] of Object.entries({title, slug, body, excerpt, category, locale, coverAlt, coverCaption})) form.set(key, value);
    if (fileRef.current) form.set("coverFile", fileRef.current);
    const result = await saveBlogAction(previous, form);
    setCoverDialog(false);
    if (result.error) { setPreview(false); setPublishing(false); setSettings(true); }
    else { setDirty(false); fileRef.current = null; if (result.cover) setCover(result.cover); if (result.coverWidth) setCoverSize({ coverWidth: result.coverWidth, coverHeight: result.coverHeight }); if (result.status) setPublishState(result.status); setSettings(false); }
    return result;
  }, {});
  // Preview uses the current unsaved draft and starts at the article's beginning.
  // Returning to the canvas restores the writer's place without remounting the editor.
  function togglePreview() {
    if (preview) nextScroll.current = writingScroll.current;
    else { writingScroll.current = window.scrollY; nextScroll.current = 0; }
    setPreview(!preview);
  }
  useLayoutEffect(() => {
    if (nextScroll.current === null) return;
    window.scrollTo({top: nextScroll.current, behavior: "instant"});
    nextScroll.current = null;
    if (preview) previewRef.current?.querySelector("h1")?.focus({preventScroll: true});
  }, [preview]);
  useEffect(() => {
    const toolbar = toolbarRef.current;
    if (!toolbar) return;
    const measure = () => rootRef.current?.style.setProperty("--editor-toolbar-height", `${toolbar.offsetHeight}px`);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(toolbar);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  useEffect(() => {
    const save = (event: KeyboardEvent) => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") { event.preventDefault(); if (!pending && !uploading) formRef.current?.requestSubmit(saveRef.current); } };
    document.addEventListener("keydown", save); return () => document.removeEventListener("keydown", save);
  }, [pending, uploading]);
  useEffect(() => {
    const fit = () => { for (const field of [titleRef.current, introRef.current]) if (field && field.offsetWidth) { field.style.height = "auto"; field.style.height = `${field.scrollHeight}px`; } };
    fit(); window.addEventListener("resize", fit);
    let width = 0;
    const observer = new ResizeObserver(entries => { const next = entries[0]?.contentRect.width || 0; if (next && next !== width) { width = next; fit(); } });
    const canvas = titleRef.current?.parentElement;
    if (canvas) observer.observe(canvas);
    return () => { observer.disconnect(); window.removeEventListener("resize", fit); };
  }, [title, excerpt, preview]);
  useEffect(() => () => { if (blobRef.current) URL.revokeObjectURL(blobRef.current); }, []);
  const draft: BlogPost = { id: post?.id || "preview", title, slug, body, excerpt, category, locale, author: post?.author || author, cover, coverAlt, coverCaption, ...coverSize, status: publishState, createdAt: post?.createdAt || new Date().toISOString(), updatedAt: state.updatedAt || post?.updatedAt || new Date().toISOString(), publishedAt: post?.publishedAt };
  const wordCount = blogBodyText(body).trim().split(/\s+/).filter(Boolean).length;
  // The other-language version is a separate post; linking is saved at once, apart from the draft.
  const partner = post?.translationId ? translations.find(t => t.id === post.translationId) : undefined;
  const thisLang = post?.locale || locale;
  const thisName = languageName(thisLang);
  const otherLang = otherLocale(thisLang);
  const otherName = languageName(otherLang);
  // An empty URL takes the linked version's real one when saved.
  const urlSlug = slug || (partner && !isPlaceholderSlug(partner.slug) ? partner.slug : "");
  const missing = missingForPublish({ category, title, slug: urlSlug, excerpt, body, cover, coverAlt });
  const candidates = translations.filter(t => t.locale === otherLang && !t.translationId);
  async function linkTo(partnerId: string) {
    if (!post) return;
    setLinking(true); setLinkResult({});
    const result = await linkTranslationAction(post.id, partnerId);
    setLinkResult(result); setLinking(false);
    if (!result.error) router.refresh();
  }
  async function createTranslation() {
    if (!post) return;
    setLinking(true); setLinkResult({});
    // On success the action opens the new draft.
    const result = await createTranslationAction(post.id);
    if (result?.error) { setLinkResult(result); setLinking(false); }
  }
  // The language tabs: open the linked version, or save and start it. Unsaved edits are
  // saved first, except on a published article, where saving would change the live page.
  function switchLanguage() {
    setSwitchError("");
    if (partner && !dirty) { router.push(`/team/blogs/${partner.id}`); return; }
    if (dirty && publishState === "published") { setSwitchError(`Save your changes first (this updates the live article), or undo them, then switch to ${otherName}.`); return; }
    formRef.current?.requestSubmit(switchRef.current);
  }
  const partnerPublished = partner?.status === "published";
  function openCover() { setSettings(false); setCoverDialog(true); }
  const coverFields = <>
          <label className={styles.field}>Cover photo<div className={styles.coverPicker}>{cover ? <div className={styles.coverPreview}><Image src={cover} alt={coverAlt || "Selected cover"} fill sizes="400px" unoptimized /></div> : <span className={styles.emptyCover}>+ Add a cover image</span>}<input type="file" accept="image/jpeg,image/png,image/webp" aria-label="Choose cover photo" onChange={e => {
            const file = e.target.files?.[0]; if (!file) return;
            if (file.size > MAX_BLOG_IMAGE_BYTES || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) { setFileError(`Choose a JPG, PNG or WebP image smaller than ${MAX_BLOG_IMAGE_LABEL}.`); e.target.value = ""; return; }
            setDirty(true); setFileError(""); fileRef.current = file; setCoverSize({ coverWidth: undefined, coverHeight: undefined }); if (blobRef.current) URL.revokeObjectURL(blobRef.current); blobRef.current = URL.createObjectURL(file); setCover(blobRef.current);
          }} /></div><small>JPG, PNG or WebP. Up to {MAX_BLOG_IMAGE_LABEL}. A wide image works best.</small></label>
          {fileError && <p className={styles.error} role="alert">{fileError}</p>}
          <label className={styles.field}>Cover description<input value={coverAlt} onChange={e => { setCoverAlt(e.target.value); setDirty(true); }} maxLength={240} placeholder="Describe what the cover image shows" dir="auto" /><small>Read by screen readers and search engines.</small></label>
          <label className={styles.field}>Cover caption (optional)<input value={coverCaption} onChange={e => { setCoverCaption(e.target.value); setDirty(true); }} maxLength={240} placeholder="Shown under the cover photo" dir="auto" /></label>
  </>;
  return <main ref={rootRef} id="main" tabIndex={-1} className={styles.editorShell}>
    <form ref={formRef} action={action} noValidate>
      <input type="hidden" name="id" value={post?.id || ""} /><input type="hidden" name="updatedAt" value={state.updatedAt || post?.updatedAt || ""} />
      <header ref={toolbarRef} className={styles.topbar}>
        <div className={styles.identity}><Link href="/team/blogs" aria-label="Back to all blogs" className={styles.back} onClick={e => { if (dirty) { e.preventDefault(); setLeaveOpen(true); } }}><span aria-hidden="true">←</span><span>All blogs</span></Link><span className={styles.separator} /><strong>ARAK</strong><span className={styles.draftLabel}>{publishState === "published" ? "Published" : "Draft"}</span><span className={styles.saveStatus} role="status">{pending ? "Saving…" : uploading ? "Uploading image…" : dirty ? "Unsaved changes" : post ? "Saved" : "New story"}</span></div>
        {!post?.sample && <div className={styles.langTabs} role="group" aria-label="Article language">
          <span className={styles.langTabOn} aria-current="page" lang={thisLang}>{tabName(thisLang)}</span>
          <button type="button" className={styles.langTab} disabled={pending || uploading || linking} onClick={switchLanguage} lang={otherLang} title={partner ? `Open the ${otherName} version` : `Save this draft and start the ${otherName} version`}>{partner ? tabName(otherLang) : `+ ${tabName(otherLang)}`}{partner && <small lang="en">{partnerPublished ? "Published" : "Draft"}</small>}</button>
        </div>}
        <div className={styles.buttons}>
          <button type="button" className={styles.quietButton} disabled={pending || uploading} aria-pressed={preview} onClick={togglePreview}>{preview ? "Back to editor" : "Preview"}</button>
          <button type="button" className={styles.quietButton} disabled={pending || uploading} onClick={() => { setPublishing(false); setSettings(true); }}>Post settings</button>
          <button ref={saveRef} type="submit" name="intent" value="save" className={styles.saveButton} disabled={pending || uploading}>{publishState === "published" ? "Save changes" : "Save draft"}</button>
          {publishState !== "published" && <button type="button" className={styles.primary} disabled={pending || uploading} onClick={() => { setPublishing(true); setSettings(true); }}>Publish</button>}
        </div>
      </header>
      {state.error && <p className={styles.noticeError} role="alert">{state.error}</p>}
      {switchError && <p className={styles.noticeError} role="alert">{switchError}</p>}
      {post && partner && !dirty && isEmptyDraft({ status: publishState, title, excerpt, body }) && <p className={styles.noticeSuccess}>Is the {thisName} text in a Google Doc? <Link href={`/team/blogs/import?for=${partner.id}`} className={styles.publicLink}>Import it into this version</Link> instead of typing it here.</p>}
      {state.success && !dirty && <p className={styles.noticeSuccess} role="status">{state.success}</p>}
      {newTranslation && post && !state.success && !dirty && <p className={styles.noticeSuccess} role="status">{languageName(post.locale)} version started and linked to {partner?.title ? <>“<span dir="auto">{partner.title}</span>”</> : `the ${otherName} article`}. {partner?.title ? "The cover photo, category and URL were copied. " : "Both versions share the cover photo and URL. "}Write the title, introduction, article and cover description in {languageName(post.locale)}, then publish.</p>}
      <div hidden={preview}>
        <fieldset disabled={pending || uploading} className={styles.canvas} dir={locale === "ar" ? "rtl" : "ltr"}>
          <section className={styles.coverSection} aria-label="Cover photo">
            {cover ? <>
              <div className={styles.coverSectionHeading}><span>Cover photo</span><button type="button" onClick={openCover}>Change cover photo</button></div>
              <button type="button" className={styles.canvasCover} aria-label="Edit cover photo" onClick={openCover}><Image src={cover} alt={coverAlt || "Selected cover photo"} fill sizes="(max-width: 850px) 100vw, 760px" unoptimized /></button>
            </> : <button type="button" className={styles.addCover} onClick={openCover}>
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5"/><circle cx="8" cy="8" r="1.5" stroke="currentColor" strokeWidth="1.5"/><path d="m3 17 5-5 4 4 4-6 5 7" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg>
              <span><strong>Add cover photo</strong><small>The main image for your article and blog listing.</small></span>
            </button>}
          </section>
          <label className={styles.srOnly} htmlFor="story-title">Article title</label><textarea ref={titleRef} id="story-title" className={styles.title} value={title} onChange={e => { setTitle(e.target.value); setDirty(true); if (!manualSlug && locale === "en") setSlug(slugify(e.target.value)); }} maxLength={160} rows={1} placeholder={locale === "ar" ? "عنوان المقال" : "Your story starts here"} dir="auto" />
          <label className={styles.srOnly} htmlFor="story-intro">Short introduction</label><textarea ref={introRef} id="story-intro" className={styles.intro} value={excerpt} onChange={e => { setExcerpt(e.target.value); setDirty(true); }} maxLength={320} rows={1} placeholder={locale === "ar" ? "مقدمة قصيرة تجذب القارئ…" : "Add a short introduction that draws your reader in…"} dir="auto" />
          <RichTextEditor initialBody={body} onChange={value => { setBody(value); setDirty(true); }} onBusyChange={setUploading} disabled={pending || preview} locale={locale} />
          <footer className={styles.canvasFooter}><span>{wordCount} {wordCount === 1 ? "word" : "words"} · {readingMinutes(body)} min read</span><span>Published as {blogByline(locale)}</span></footer>
        </fieldset>
      </div>
      {preview && <div ref={previewRef} className={styles.preview}><BlogArticle post={draft} preview /></div>}
      {coverDialog && <EditorDialog title="Cover photo" dismissible={!pending} onClose={() => setCoverDialog(false)}>
        <fieldset className={styles.settingsFields} disabled={pending}>
          <p className={styles.panelIntro}>This image appears at the top of your article and on its blog card.</p>
          {coverFields}
          <button type="button" className={styles.primary} disabled={pending} onClick={() => setCoverDialog(false)}>Done</button>
        </fieldset>
      </EditorDialog>}
      {settings && <EditorDialog title={publishing ? "Publish this article?" : "Post settings"} side dismissible={!pending} onClose={() => { if (!pending) setSettings(false); }}>
        <fieldset className={styles.settingsFields} disabled={pending || uploading} onChange={() => setDirty(true)}>
          {publishing && <p className={styles.panelIntro}>Publishing makes this article visible to everyone on the website.</p>}
          <fieldset className={styles.categoryChoice}><legend>Category</legend>
            {CATEGORIES.map(item => <label key={item} className={category === item ? styles.categoryChosen : ""}><input type="radio" name="category-choice" value={item} checked={category === item} onChange={() => setCategory(item)} /><span>{item}</span></label>)}
            {!isCategory(category) && <small>Choose where this article appears on the blog page.</small>}
          </fieldset>
          {coverFields}
          <div className={styles.settingPair}><label className={styles.field}>Language<select value={locale} disabled={!!partner} onChange={e => setLocale(e.target.value as "en" | "ar")}><option value="en">English</option><option value="ar">العربية</option></select>{partner && <small>Linked to its {otherName} version, so the language stays as it is.</small>}</label></div>
          <label className={styles.field}>Blog URL<input value={slug} onChange={e => { setManualSlug(true); setSlug(e.target.value); }} maxLength={100} placeholder={urlSlug || "your-story"} /><small>{locale === "ar" ? "/ar" : ""}/blogs/{urlSlug || "your-story"}{!slug && urlSlug ? ` · Same as the ${otherName} version.` : ""}{publishState === "published" ? " · Changing this changes the public link." : ""}</small></label>
          {post && !post.sample && !publishing && <section className={styles.translation} aria-labelledby="translation-heading">
            <h3 id="translation-heading">{otherName} version</h3>
            {partner ? <>
              <p className={styles.panelIntro}>Linked to <strong dir="auto">{partner.title || "Untitled draft"}</strong> ({partner.status === "published" ? "published" : "draft"}). {partner.status === "published" && publishState === "published" ? "Readers switching language on this article go straight to it." : "Once both are published, readers switching language go straight from one to the other."}</p>
              <div className={styles.translationActions}>
                <Link href={`/team/blogs/${partner.id}`} className={styles.saveButton} onClick={e => { if (dirty) { e.preventDefault(); setLinkResult({ error: "Save your changes first." }); } }}>Open {otherName} version</Link>
                <button type="button" className={styles.quietButton} disabled={linking} onClick={() => linkTo("")}>Unlink</button>
              </div>
            </> : <>
              <p className={styles.panelIntro}>Write this article in {otherName} as its own post. The two are linked, so the language switch takes readers from one to the other.</p>
              <div className={styles.translationActions}>
                <button type="button" className={styles.saveButton} disabled={linking || dirty} onClick={createTranslation}>{linking ? "Working…" : `Write the ${otherName} version`}</button>
                <Link href={`/team/blogs/import?for=${post.id}`} className={styles.quietButton} onClick={e => { if (dirty) { e.preventDefault(); setLinkResult({ error: "Save your changes first." }); } }}>Import it from Google Docs</Link>
              </div>
              {candidates.length > 0 && <label className={styles.field}>Or link an {otherName} article you already have<select value="" disabled={linking || dirty} onChange={e => { e.stopPropagation(); if (e.target.value) linkTo(e.target.value); }}><option value="">Choose an article…</option>{candidates.map(c => <option key={c.id} value={c.id}>{c.title || "Untitled draft"}{c.status === "draft" ? " (draft)" : ""}</option>)}</select></label>}
              {dirty && <small className={styles.translationNote}>Save your changes first.</small>}
            </>}
            {linkResult.error && <p className={styles.error} role="alert">{linkResult.error}</p>}
            {linkResult.success && <p className={styles.panelIntro} role="status">{linkResult.success}</p>}
          </section>}
          {publishing && <div className={styles.publishCheck}>{missing.length ? <><strong>A few details to finish</strong><p>{missing.join(", ")}. You can save a draft at any time.</p></> : <><strong>Publish in {category}?</strong><p>Everyone will see this article on the blog page under <b>{category}</b>, at {locale === "ar" ? "/ar" : ""}/blogs/{urlSlug}.</p></>}</div>}
          {/* Publishing one language while the other is missing or still a draft is a choice, not a default. */}
          {publishing && !post?.sample && !partnerPublished && <div className={styles.publishCheck}>
            {partner ? <>
              <strong>The {otherName} version is not published yet</strong>
              <p>{partner.missing.length ? <>It still needs: {partner.missing.join(", ")}. Finish it to publish both together, or publish the {thisName} article on its own now.</> : <>It is ready. Check it, then publish both together so readers can switch between them.</>}</p>
              <Link className={styles.publicLink} href={`/team/blogs/${partner.id}/preview`} target="_blank" rel="noopener noreferrer">Preview the {otherName} version ↗</Link>
            </> : <>
              <strong>There is no {otherName} version yet</strong>
              <p>Add it now, check both, and publish them together. Or publish the {thisName} article on its own and add the {otherName} version later.</p>
            </>}
          </div>}
          {state.error && <p className={styles.error} role="alert">{state.error}</p>}
          <div className={styles.panelActions}>
            {publishing && !post?.sample && !partnerPublished ? <>
              {partner
                ? <button type="submit" name="intent" value="publishBoth" className={styles.primary} disabled={!!missing.length || !!partner.missing.length}>{pending ? "Publishing…" : `Publish both (${thisName} and ${otherName})`}</button>
                : <button type="submit" name="intent" value="switch" className={styles.primary}>{pending ? "Saving…" : `Add the ${otherName} version first`}</button>}
              <button type="submit" name="intent" value="publish" className={styles.quietButton} disabled={!!missing.length}>Publish {thisName} only</button>
              {partner && <button type="submit" name="intent" value="switch" className={styles.quietButton}>Open the {otherName} version</button>}
            </>
            : publishing ? <button type="submit" name="intent" value="publish" className={styles.primary} disabled={!!missing.length}>{pending ? "Publishing…" : isCategory(category) ? `Yes, publish in ${category}` : "Publish article"}</button>
              : publishState === "published" ? <button type="submit" name="intent" value="save" className={styles.primary}>{pending ? "Saving…" : "Save changes"}</button>
              : <button type="button" className={styles.primary} onClick={() => setSettings(false)}>Done</button>}
            {publishState === "published" && <button type="submit" name="intent" value="unpublish" className={styles.quietButton}>Move to draft</button>}
          </div>
          {publishState === "published" && <Link className={styles.publicLink} href={blogPath(draft)} target="_blank" rel="noopener noreferrer">Open published article ↗</Link>}
          {post && !post.sample && !publishing && <button type="button" className={styles.deleteLink} onClick={() => { setDeleteError(""); setSettings(false); setDeleteOpen(true); }}>{partner ? `Delete the ${thisName} version` : "Delete this article"}</button>}
        </fieldset>
      </EditorDialog>}
      {/* Last in the form so Enter in a field never picks it as the default button. */}
      <button ref={switchRef} type="submit" name="intent" value="switch" hidden tabIndex={-1} aria-hidden="true" />
    </form>
    {deleteOpen && post && <EditorDialog title={partner ? `Delete the ${thisName} version?` : "Delete this article?"} dismissible={!deleting} onClose={() => { if (!deleting) setDeleteOpen(false); }}><div className={styles.dialogFields}>
      {partner
        ? <p>Only the {thisName} version{title ? <> (<strong dir="auto">{title}</strong>)</> : null} is deleted, with any images only it uses. This cannot be undone.{publishState === "published" ? ` It is removed from the website straight away.` : ""} The {otherName} version stays {partner.status === "published" ? "published" : "as a draft"} and keeps the shared cover photo; the blog list will show “+ {thisName}” for it again.</p>
        : <p><strong>{title || "Untitled article"}</strong> and its images will be deleted permanently. This cannot be undone.{publishState === "published" ? " It will also be removed from the website straight away." : ""}</p>}
      {deleteError && <p className={styles.error} role="alert">{deleteError}</p>}
      <div className={styles.buttons}>
        <button type="button" className={styles.dangerButton} disabled={deleting} onClick={async () => {
          setDeleting(true); setDeleteError(""); setDirty(false);
          // On success the action redirects to the blog list.
          const result = await deleteBlogAction(post.id, state.updatedAt || post.updatedAt);
          if (result?.error) { setDeleteError(result.error); setDeleting(false); }
        }}>{deleting ? "Deleting…" : "Delete permanently"}</button>
        <button type="button" className={styles.quietButton} disabled={deleting} onClick={() => setDeleteOpen(false)}>Keep it</button>
      </div>
    </div></EditorDialog>}
    {leaveOpen && <EditorDialog title="Leave this story?" onClose={() => setLeaveOpen(false)}><div className={styles.dialogFields}><p>Your latest changes haven’t been saved.</p><div className={styles.buttons}><button type="button" className={styles.primary} onClick={() => setLeaveOpen(false)}>Keep writing</button><Link href="/team/blogs" className={styles.quietButton} onClick={() => setDirty(false)}>Leave without saving</Link></div></div></EditorDialog>}
  </main>;
}
