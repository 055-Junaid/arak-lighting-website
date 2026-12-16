"use client";

import Link from "next/link";
import { useLang } from "@/lib/lang";
import { localePath } from "@/lib/site";
import { useProjects } from "@/lib/projects/context";
import type { ProjectCardData } from "@/lib/projects/catalog";
import { PhotoSlot } from "@/components/PhotoSlot";
import { Reveal } from "@/components/Reveal";
import styles from "./ProjectCards.module.css";

/**
 * Top projects as cards. `slugs` names an exact set, in the order given, for
 * teasers that pick their own projects; otherwise `limit` trims the list and
 * `imagesOnly` skips projects still awaiting photography so a teaser never
 * leads with a placeholder. The projects page renders all of them.
 */
export function ProjectCards({
  limit,
  imagesOnly,
  slugs,
  columns,
  eager,
}: {
  limit?: number;
  imagesOnly?: boolean;
  slugs?: string[];
  /** Wide-screen column count. Three by default; four suits a set of four. */
  columns?: 3 | 4;
  /**
   * Load the first row's photos now. Only where the cards open the page (the
   * projects index): lower down the home and service pages they used to load
   * eagerly too, about 90 KB a visit for photos nobody had scrolled to.
   */
  eager?: boolean;
}) {
  const { lang } = useLang();
  const { cards } = useProjects();
  // A named project the team has since unpublished or renamed drops out, and
  // the next published projects take its place so a teaser keeps its count.
  const named = slugs
    ? slugs
        .map((slug) => cards.find((p) => p.slug === slug))
        .filter((p): p is ProjectCardData => Boolean(p))
    : cards;
  const selected =
    slugs && named.length < slugs.length
      ? [...named, ...cards.filter((p) => p.image && !named.includes(p))].slice(0, slugs.length)
      : named;
  const pool = imagesOnly ? selected.filter((p) => p.image) : selected;
  const projects = limit ? pool.slice(0, limit) : pool;

  return (
    <div className={`${styles.grid} ${columns === 4 ? styles.four : ""}`}>
      {projects.map((project, i) => (
        <Reveal key={project.slug} delay={(i % 3) * 70} className={styles.card}>
          {project.image ? (
            // Only projects with photography have a page worth opening.
            <Link href={localePath(`/projects/${project.slug}`, lang)} className={styles.link}>
              <Card project={project} eager={!!eager && i < 3} ar={lang === "ar"} />
            </Link>
          ) : (
            <Card project={project} eager={!!eager && i < 3} ar={lang === "ar"} />
          )}
        </Reveal>
      ))}
    </div>
  );
}

function Card({
  project,
  eager,
  ar,
}: {
  project: ProjectCardData;
  eager: boolean;
  ar: boolean;
}) {
  const extras = project.photoCount - 1;

  return (
    <>
      <div className={styles.frame}>
        {project.image ? (
          <>
            <PhotoSlot
              src={project.image}
              alt={
                ar
                  ? `${project.arName}، ${project.arLoc}: ${project.arScope} من أراك`
                  : `${project.name}, ${project.loc}: ${project.scope.charAt(0).toLowerCase() + project.scope.slice(1)} by ARAK`
              }
              eager={eager}
            />
            {extras > 0 && <span className={styles.count}>+{extras}</span>}
          </>
        ) : (
          <div className={styles.pending}>
            <span className={styles.pendingLabel}>
              {ar ? "الصور قيد الإعداد" : "Photography to follow"}
            </span>
          </div>
        )}
      </div>
      <div className={styles.meta}>
        <h3 className={styles.name}>{ar ? project.arName : project.name}</h3>
        <p className={styles.loc}>{ar ? project.arLoc : project.loc}</p>
        <p className={styles.scope}>{ar ? project.arScope : project.scope}</p>
      </div>
    </>
  );
}
