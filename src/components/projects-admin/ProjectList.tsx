"use client";
import Image from "next/image";
import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { moveProjectAction } from "@/lib/projects/actions";
import type { ProjectRecord } from "@/lib/projects/types";
import styles from "@/components/blog/Team.module.css";
import own from "./ProjectsAdmin.module.css";

/** Lower-cased, with Arabic letter variants and diacritics folded, so "الرياض" finds "الرياض". */
const fold = (text: string) =>
  text.toLowerCase().normalize("NFKD").replace(/[̀-ًͯ-ٰٟ]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");

const searchText = (p: ProjectRecord) => fold([p.name, p.arName, p.loc, p.arLoc, p.scope, p.arScope, p.slug].join(" "));

function Row({ project, first, last, ordering }: { project: ProjectRecord; first: boolean; last: boolean; ordering: boolean }) {
  const cover = project.gallery[0]?.src;
  const live = project.status === "published";
  const page = project.kind === "showcase" && project.gallery.length > 0;
  return (
    <article className={`${styles.row} ${own.row}`}>
      <div className={own.order}>
        {ordering && <>
          <form action={moveProjectAction}><input type="hidden" name="id" value={project.id} /><input type="hidden" name="direction" value="up" /><button className={own.move} disabled={first} aria-label={`Move ${project.name} up`}>↑</button></form>
          <form action={moveProjectAction}><input type="hidden" name="id" value={project.id} /><input type="hidden" name="direction" value="down" /><button className={own.move} disabled={last} aria-label={`Move ${project.name} down`}>↓</button></form>
        </>}
      </div>
      <div className={styles.thumbnail}>{cover && <Image src={cover} alt="" fill sizes="82px" quality={60} unoptimized={cover.startsWith("/blog-media/")} />}</div>
      <div>
        <h2><Link href={`/team/projects/${project.id}`}>{project.name || "Untitled project"}</Link></h2>
        {project.arName && <p className={styles.altTitle} dir="rtl" lang="ar">{project.arName}</p>}
        <div className={styles.rowMeta}>
          <span>{project.loc}</span>
          <span>{project.category === "controls" ? "Controls & automation" : "Light fittings"}</span>
          {project.kind === "showcase" && <span>{project.gallery.length} {project.gallery.length === 1 ? "photo" : "photos"}</span>}
        </div>
      </div>
      <span className={`${styles.status} ${live ? styles.published : ""}`}>{live ? "Published" : "Draft"}</span>
      <div className={styles.rowActions}>
        <Link href={`/team/projects/${project.id}`}>Edit</Link>
        {live && page && <Link href={`/projects/${project.slug}`} target="_blank" rel="noopener">View ↗</Link>}
      </div>
    </article>
  );
}

function Section({ title, note, all, shown, ordering }: { title: string; note: string; all: number; shown: ProjectRecord[]; ordering: boolean }) {
  if (!ordering && shown.length === 0) return null;
  return (
    <section className={own.section}>
      <h2 className={own.sectionTitle}>{title} <span>{ordering ? all : `${shown.length} of ${all}`}</span></h2>
      {ordering && <p className={own.sectionNote}>{note}</p>}
      <div className={styles.list}>
        {shown.map((p, i) => <Row key={p.id} project={p} first={i === 0} last={i === shown.length - 1} ordering={ordering} />)}
      </div>
    </section>
  );
}

export function ProjectList({ projects }: { projects: ProjectRecord[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | "published" | "draft">("all");
  const deferred = useDeferredValue(query);
  const words = fold(deferred).split(/\s+/).filter(Boolean);
  const filtering = words.length > 0 || status !== "all";
  const matches = (p: ProjectRecord) => (status === "all" || p.status === status) && words.every((w) => searchText(p).includes(w));
  const showcase = projects.filter((p) => p.kind === "showcase");
  const references = projects.filter((p) => p.kind === "reference");
  const shownShowcase = showcase.filter(matches);
  const shownReferences = references.filter(matches);
  return (
    <>
      <div className={own.search} role="search">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, location or scope, in English or Arabic" aria-label="Search projects" />
        <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} aria-label="Show">
          <option value="all">All</option>
          <option value="published">Published</option>
          <option value="draft">Drafts</option>
        </select>
      </div>
      {filtering && (
        <p className={own.searchNote} role="status">
          {shownShowcase.length + shownReferences.length === 0 ? "No projects match." : `${shownShowcase.length + shownReferences.length} matching ${shownShowcase.length + shownReferences.length === 1 ? "project" : "projects"}.`}
          {" "}The order arrows return when the search is cleared.{" "}
          <button type="button" onClick={() => { setQuery(""); setStatus("all"); }}>Clear</button>
        </p>
      )}
      <Section title="Top projects" note="Shown as cards in this order on the projects page and the service pages, and each one with photos gets its own page. The home page features Solitaire Mall, The Ritz-Carlton and Riyadh Air while they are published; if one is not, the next project with photos takes its place." all={showcase.length} shown={filtering ? shownShowcase : showcase} ordering={!filtering} />
      <Section title="Further references" note="Shown as one line each in the reference table on the projects page." all={references.length} shown={filtering ? shownReferences : references} ordering={!filtering} />
    </>
  );
}
