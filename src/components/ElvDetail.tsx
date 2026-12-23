"use client";

import Image from "next/image";
import Link from "next/link";
import { useLang } from "@/lib/lang";
import { COMPANY, localePath } from "@/lib/site";
import { PHOTO_QUALITY } from "@/lib/images";
import { ELV, type Text, type TextItem } from "@/lib/elv-data";
import type { Service } from "@/lib/services-data";
import { ElvEnquiryForm } from "@/components/ElvEnquiryForm";
import { Reveal } from "@/components/Reveal";
import shared from "./ServiceDetail.module.css";
import styles from "./ElvDetail.module.css";

/**
 * The ELV Systems page: ARAK's supplied copy, in its supplied order, drawn
 * with the type, colours and spacing of the other service pages. The words
 * live in elv-data.ts; the few set here are headings and labels from the
 * same document.
 */
export function ElvDetail({ service }: { service: Service }) {
  const { lang } = useLang();
  const ar = lang === "ar";
  const t = (text: Text) => (ar ? text.ar : text.en);
  const arrow = <span aria-hidden="true">{ar ? "←" : "→"}</span>;

  const accordion = (items: TextItem[]) =>
    items.map((item) => (
      <details key={item.title.en} className={shared.faq}>
        <summary className={shared.faqQ}>
          <span>{t(item.title)}</span>
          <span className={shared.faqIcon} aria-hidden="true" />
        </summary>
        <p className={shared.faqA}>{t(item.body)}</p>
      </details>
    ));

  const head = (eyebrow: string, title: string, note?: string) => (
    <Reveal>
      <span className={shared.eyebrow}>{eyebrow}</span>
      <h2 className={shared.sectionTitle}>{title}</h2>
      {note && <p className={shared.proseText}>{note}</p>}
    </Reveal>
  );

  return (
    <main id="main" tabIndex={-1} className={shared.page}>
      {/* ---------- Hero ---------- */}
      <section className={shared.hero}>
        <div className={shared.shell}>
          <nav className={shared.crumb} aria-label={ar ? "مسار التنقل" : "Breadcrumb"}>
            <Link href={localePath("/services", lang)}>{ar ? "خدماتنا" : "Services"}</Link>
            <span aria-hidden="true">/</span>
            <span className={shared.crumbNow}>{ar ? service.ar : service.en}</span>
          </nav>
          <div className={shared.heroGrid}>
            <div className={shared.heroCopy}>
              <span className={shared.heroEyebrow}>
                {ar ? `خط الخدمة ${service.no}` : `Service line ${service.no}`}
              </span>
              <h1 className={shared.heroTitle}>{t(ELV.heading)}</h1>
              <p className={shared.heroLead}>{ar ? service.arLead : service.lead}</p>
              <p className={shared.heroBody}>{ar ? service.arBody : service.body}</p>
              <div className={shared.heroActions}>
                <a href="#contact" className={shared.cta}>
                  {ar ? "اسأل عن أنظمة التيار الخفيف ELV" : "Enquire about ELV systems"}
                  {arrow}
                </a>
                <Link href={localePath("/services", lang)} className={shared.ghost}>
                  {ar ? "كل خطوط الخدمة" : "All service lines"}
                </Link>
              </div>
            </div>
            <div className={`${shared.heroArt} ${styles.heroArt}`}>
              <Image
                quality={PHOTO_QUALITY}
                src={ELV.image.src}
                alt={t(ELV.image.alt)}
                fill
                loading="eager"
                fetchPriority="high"
                sizes="(max-width: 1000px) 100vw, 48vw"
                className={shared.heroImg}
              />
            </div>
          </div>
          <div className={shared.facts}>
            {ELV.facts.map((fact) => (
              <div key={fact.title.en} className={shared.fact}>
                <div className={shared.factValue}>{t(fact.title)}</div>
                <div className={shared.factLabel}>{t(fact.body)}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Detail and capabilities ---------- */}
      <section className={shared.band}>
        <div className={`${shared.shell} ${styles.two}`}>
          <div>
            {head(
              ar ? "نظرة أقرب" : "In more detail",
              ar ? "أنظمة لا يراها أحد حتى تتعطّل." : "The systems nobody sees until they fail."
            )}
            {ELV.detail.map((p) => (
              <p key={p.en} className={shared.proseText}>{t(p)}</p>
            ))}
          </div>
          <div>
            <h3 className={styles.capHead}>
              {ar ? "قدرات متكاملة للتيار الخفيف تحت سقف واحد" : "Complete ELV capabilities, under one roof"}
            </h3>
            <div className={shared.faqs}>{accordion(ELV.capabilities)}</div>
          </div>
        </div>
      </section>

      {/* ---------- Four things ---------- */}
      <section className={`${shared.band} ${shared.bandPaper}`}>
        <div className={shared.shell}>
          {head(
            ar ? "كيف ننفّذه" : "How we do it",
            ar ? "أربعة أمور تحسم النتيجة" : "The four things that decide the outcome"
          )}
          <div className={shared.blocks}>
            {ELV.outcomes.map((item, i) => (
              <article key={item.title.en} className={shared.block}>
                <span className={shared.blockNo}>{String(i + 1).padStart(2, "0")}</span>
                <h3 className={shared.blockTitle}>{t(item.title)}</h3>
                <p className={shared.blockBody}>{t(item.body)}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Buildings ---------- */}
      <section className={shared.band}>
        <div className={shared.shell}>
          {head(
            ar ? "أين تظهر الفائدة" : "Where it pays back",
            ar ? "نهج واحد لأنواع كثيرة من المباني" : "One approach, many kinds of building",
            ar
              ? "بنية تيار خفيف قابلة للتوسّع للمنشآت المعقّدة والأفراد والتشغيل اليومي."
              : "Scalable ELV infrastructure for complex facilities, people and day-to-day operations."
          )}
          <div className={styles.four}>
            {ELV.buildings.map((item) => (
              <article key={item.title.en} className={shared.block}>
                <h3 className={`${shared.blockTitle} ${styles.flushTitle}`}>{t(item.title)}</h3>
                <p className={shared.blockBody}>{t(item.body)}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Why ---------- */}
      <section className={shared.band}>
        <div className={shared.shell}>
          {head(
            ar ? "لماذا التيار الخفيف" : "Why choose ELV",
            ar ? "لماذا تختار أنظمة التيار الخفيف؟" : "Why choose ELV systems?"
          )}
          <p className={shared.proseText}>{t(ELV.why)}</p>
          <h3 className={shared.blockTitle}>{ar ? "كيف تفيد المبنى" : "How it helps"}</h3>
          <p className={shared.proseText}>{t(ELV.helps)}</p>
        </div>
      </section>

      {/* ---------- Division ---------- */}
      <section className={`${shared.band} ${shared.bandPaper}`}>
        <div className={`${shared.shell} ${styles.two}`}>
          <div>
            {head(
              ar ? "عن القسم" : "About the division",
              ar ? "شريكك في أنظمة التيار الخفيف من التصميم إلى التسليم." : "Your ELV partner from design to handover."
            )}
            {ELV.division.map((p) => (
              <p key={p.en} className={shared.proseText}>{t(p)}</p>
            ))}
          </div>
          <div className={shared.includes}>
            <ul className={shared.includesList}>
              {ELV.divisionPoints.map((point) => (
                <li key={point.en}>{t(point)}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ---------- Enquiry ---------- */}
      <section id="contact" className={`${shared.band} ${styles.contact}`}>
        <div className={`${shared.shell} ${styles.two}`}>
          <div>
            {head(
              ar ? "تواصل معنا" : "Get in touch",
              ar ? "لنتحدّث عن مشروعك القادم." : "Let’s discuss your next project.",
              ar
                ? "شاركنا بعض التفاصيل عن مشروعك، وسيتواصل معك فريقنا لفهم نطاق العمل والخطوات التالية."
                : "Share a few details about your project and our team can follow up to understand the scope and next steps."
            )}
            <dl className={styles.details}>
              <dt>{ar ? "الموقع" : "Location"}</dt>
              <dd>
                {ar
                  ? `${COMPANY.streetAr}، ${COMPANY.cityAr} ${COMPANY.postalCode}`
                  : `${COMPANY.street}, ${COMPANY.city} ${COMPANY.postalCode}`}
              </dd>
              <dt>{ar ? "الهاتف" : "Phone"}</dt>
              <dd><a href={`tel:${COMPANY.phone}`} dir="ltr">{COMPANY.phoneDisplay}</a></dd>
              <dt>{ar ? "البريد الإلكتروني" : "Email"}</dt>
              <dd><a href={`mailto:${COMPANY.email}`} dir="ltr">{COMPANY.email}</a></dd>
            </dl>
          </div>
          <ElvEnquiryForm />
        </div>
      </section>

      {/* ---------- Process ---------- */}
      <section className={shared.band}>
        <div className={shared.shell}>
          {head(
            ar ? "من المعاينة إلى التسليم" : "From survey to handover",
            ar ? "خطوات واضحة ونتيجة يُعتمد عليها." : "A clear process. A dependable result.",
            ar
              ? "نحافظ على تنفيذ منسَّق وشفّاف يركّز على الأداء."
              : "We keep delivery coordinated, transparent and focused on performance."
          )}
          <ol className={`${shared.steps} ${styles.steps}`}>
            {ELV.steps.map((step, i) => (
              <li key={step.title.en} className={shared.step}>
                <span className={shared.stepNo}>{String(i + 1).padStart(2, "0")}</span>
                <h3 className={shared.stepTitle}>{t(step.title)}</h3>
                <p className={shared.stepBody}>{t(step.body)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- Questions ---------- */}
      <section className={`${shared.band} ${shared.bandPaper}`}>
        <div className={`${shared.shell} ${shared.faqGrid}`}>
          {head(
            ar ? "أسئلة شائعة" : "Questions we are asked",
            ar ? "قبل أن تطلب أنظمة التيار الخفيف" : "Before you specify ELV systems"
          )}
          <div className={shared.faqs}>{accordion(ELV.faqs)}</div>
        </div>
      </section>

      {/* ---------- Pager and close ---------- */}
      <section className={shared.band}>
        <div className={shared.shell}>
          <nav className={shared.pager} aria-label={ar ? "خطوط خدمة أخرى" : "More service lines"}>
            <Link href={localePath("/services/smart-poles", lang)} className={shared.pagerLink}>
              <span className={shared.pagerLabel}>{ar ? "السابق" : "Previous"}</span>
              <span className={shared.pagerName}>{ar ? "الأعمدة الذكية" : "Smart Poles"}</span>
            </Link>
            <Link href={localePath("/services", lang)} className={`${shared.pagerLink} ${shared.pagerNext}`}>
              <span className={shared.pagerLabel}>{ar ? "كل الخدمات" : "All services"}</span>
              <span className={shared.pagerName}>{ar ? "العودة إلى الخدمات" : "Back to services"}</span>
            </Link>
          </nav>
          <div className={shared.close}>
            <div className={shared.closeGlow} />
            <h2 className={shared.closeTitle}>{ar ? "تخطّط لمشروع تيار خفيف؟" : "Planning an ELV project?"}</h2>
            <p className={shared.closeLead}>
              {ar
                ? "شاركنا متطلباتك، ولنبنِ معًا حلًّا يُعتمد عليه."
                : "Bring us your requirements. Let’s build a reliable solution together."}
            </p>
            <a href="#contact" className={shared.closeCta}>
              {ar ? "اطلب عرضًا لأنظمة التيار الخفيف" : "Request an ELV proposal"}
              {arrow}
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
