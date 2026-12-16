"use client";

import Link from "next/link";
import { useLang } from "@/lib/lang";
import { localePath } from "@/lib/site";
import type { FeaturedProject } from "@/lib/projects-data";
import type { ProjectMention } from "@/lib/project-mentions";
import { ProjectGallery } from "@/components/ProjectGallery";
import styles from "./ProjectDetail.module.css";

/** Just enough of a neighbouring project to link to it, in both languages. */
type Neighbour = { slug: string; name: string; arName: string } | undefined;

/**
 * The body of a project page. It lives apart from the route file because the
 * route has to stay a server component — it owns `generateStaticParams` and
 * `generateMetadata` — while every label on the page has to follow the
 * language switch, which is client state.
 *
 * The project's own copy (name, location, scope, blurb) is carried in both
 * languages by projects-data, and every field on this page follows the switch
 * — the pager at the foot included, which is why Neighbour carries `arName`.
 */
export function ProjectDetail({
  project,
  mentions = [],
  previous,
  next,
}: {
  project: FeaturedProject;
  /** What the service pages say about this project, line by line. */
  mentions?: ProjectMention[];
  previous: Neighbour;
  next: Neighbour;
}) {
  const { lang } = useLang();
  const ar = lang === "ar";
  const count = project.gallery.length;

  // Arabic counts photographs in four forms rather than two.
  const photographs = ar
    ? count === 1
      ? "صورة واحدة"
      : count === 2
        ? "صورتان"
        : count <= 10
          ? `${count} صور`
          : `${count} صورة`
    : `${count} ${count === 1 ? "photograph" : "photographs"}`;

  return (
    <main id="main" tabIndex={-1}>
      <section className={`${styles.wrap} ${styles.intro}`}>
        <Link href={localePath("/projects", lang)} className={styles.back}>
          {/* Back points the way the page reads. */}
          <span aria-hidden="true">{ar ? "→" : "←"}</span> {ar ? "جميع المشاريع" : "All projects"}
        </Link>
        <h1 className={styles.title}>{ar ? project.arName : project.name}</h1>
        <p className={styles.blurb}>{ar ? project.arBlurb : project.blurb}</p>

        <div className={styles.facts}>
          <div>
            <span className={styles.factLabel}>{ar ? "الموقع" : "Location"}</span>
            <span className={styles.factValue}>{ar ? project.arLoc : project.loc}</span>
          </div>
          <div>
            <span className={styles.factLabel}>{ar ? "نطاق العمل" : "Scope"}</span>
            <span className={styles.factValue}>{ar ? project.arScope : project.scope}</span>
          </div>
          <div>
            <span className={styles.factLabel}>{ar ? "التخصص" : "Discipline"}</span>
            {/* Linked to the service line it proves, so a project page passes
                its weight to the page that sells the work, and a visitor who
                liked the project can see the offer behind it. */}
            <Link
              href={localePath(
                project.category === "controls" ? "/services/lighting-controls" : "/services/indoor-lighting",
                lang
              )}
              className={`${styles.factValue} ${styles.factLink}`}
            >
              {project.category === "controls"
                ? ar
                  ? "أنظمة التحكم والأتمتة"
                  : "Controls & automation"
                : ar
                  ? "وحدات الإضاءة"
                  : "Light fittings"}
            </Link>
          </div>
        </div>
      </section>

      {/* What was lit and how, in the words the service pages already use for
          these photographs, each linked to the service it proves. The page
          was about 65 words before this, the thinnest kind on the site. */}
      {mentions.length > 0 && (
        <section className={`${styles.wrap} ${styles.detail}`}>
          <h2 className={styles.detailTitle}>{ar ? "تفاصيل الإضاءة" : "The lighting in detail"}</h2>
          <div className={styles.detailGrid}>
            {mentions.map((m) => (
              <div key={m.slug}>
                <Link href={localePath(`/services/${m.slug}`, lang)} className={styles.detailService}>
                  {ar ? m.ar : m.en}
                </Link>
                <ul className={styles.detailList}>
                  {m.notes.map((n) => (
                    <li key={n.en}>{ar ? n.ar : n.en}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className={`${styles.wrap} ${styles.gallerySection}`}>
        <div className={styles.galleryHead}>
          <span className={styles.galleryLabel}>{photographs}</span>
          <span className={styles.rule} />
        </div>
        {/* The alt text names the lighting work, not just the building. Image
            search sends these photographs to people searching the building's
            name ("riyadh air head office") and says nothing about who lit it;
            naming the scope is what ties the result back to ARAK. */}
        <ProjectGallery
          eager
          images={project.gallery}
          // Captions the team wrote for this project's photographs, if any.
          captions={
            project.gallery.some((g) => g.caption || g.arCaption)
              ? project.gallery.map((g) => ({ en: g.caption || "", ar: g.arCaption || "" }))
              : undefined
          }
          projectName={
            ar
              ? `${project.arName}، ${project.arLoc}: ${project.arScope} من أراك`
              : `${project.name}, ${project.loc}: ${project.scope.charAt(0).toLowerCase() + project.scope.slice(1)} by ARAK`
          }
        />
      </section>

      <section className={styles.wrap}>
        <nav className={styles.pager}>
          {previous && (
            <Link href={localePath(`/projects/${previous.slug}`, lang)} className={styles.pagerLink}>
              <span className={styles.pagerLabel}>{ar ? "السابق" : "Previous"}</span>
              <span className={styles.pagerName}>{ar ? previous.arName : previous.name}</span>
            </Link>
          )}
          {next && (
            <Link
              href={localePath(`/projects/${next.slug}`, lang)}
              className={`${styles.pagerLink} ${styles.pagerNext}`}
            >
              <span className={styles.pagerLabel}>{ar ? "التالي" : "Next"}</span>
              <span className={styles.pagerName}>{ar ? next.arName : next.name}</span>
            </Link>
          )}
        </nav>
      </section>
    </main>
  );
}
