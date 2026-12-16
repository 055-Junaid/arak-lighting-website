"use client";

import Image from "next/image";
import Link from "next/link";
import { useLang } from "@/lib/lang";
import { localePath } from "@/lib/site";
import { Reveal } from "@/components/Reveal";
import {
  ARAK_ROLE,
  MAST_SYSTEMS,
  POLE_ANATOMY,
  POLE_DESIGN_COUNT,
  POLE_EXTRA_FUNCTIONS,
  POLE_LAYERS,
} from "@/lib/smart-poles-data";
import { PoleSeries } from "./PoleSeries";
import styles from "./page.module.css";
import { PHOTO_QUALITY } from "@/lib/images";

const PITCH = [
  {
    title: "It is already there.",
    arTitle: "إنه قائم أصلًا.",
    body: "Street lighting is the only public infrastructure that already stands every few dozen metres, already has a power feed, and already looks down at the street. Everything else a smart city wants to install has to find a home. Lighting has one.",
    arBody: "إنارة الشوارع هي البنية التحتية العامة الوحيدة التي تقف كل بضع عشرات من الأمتار، ولها تغذية كهربائية جاهزة، وتطلّ مباشرةً على الشارع. كل ما تريد المدينة الذكية تركيبه لا بدّ أن يجد له موضعًا؛ أما الإضاءة فلها موضعها بالفعل.",
  },
  {
    title: `One foundation, ${MAST_SYSTEMS} systems.`,
    arTitle: `قاعدة واحدة، ${MAST_SYSTEMS} أنظمة.`,
    body: "Every device you hang on a pole is a device you do not dig a separate trench for, pour a separate base for, or negotiate a separate wayleave for. The civil works are the expensive part of a smart city, and the pole pays them once.",
    arBody: "كل جهاز تعلّقه على العمود هو جهاز لا تحفر له خندقًا منفصلًا، ولا تصبّ له قاعدة مستقلة، ولا تتفاوض على تصريح مرور خاص به. الأعمال المدنية هي الجزء الأغلى في المدينة الذكية، والعمود يدفع كلفتها مرّة واحدة.",
  },
  {
    title: "It earns twice.",
    arTitle: "عائد مزدوج.",
    body: "Once in the energy an LED head and an intelligent control profile save against a legacy installation, and once in the cabinets, ducting and site works that never get built because the mast already carries the network.",
    arBody: "مرّة في الطاقة التي يوفّرها رأس LED وملفّ تحكّم ذكي مقارنةً بتركيب تقليدي، ومرّة في اللوحات والتمديدات وأعمال الموقع التي لا تُنفَّذ أصلًا لأن العمود يحمل الشبكة بالفعل.",
  },
];

/**
 * Where a pole ends up standing.
 *
 * Two of these were replaced. The set used to open on the Solitaire Mall
 * frontage captioned as an arterial road, and close on a street of gabled
 * roofs, attached garages and lawns captioned "residential districts and
 * compounds" — a North American suburb, sitting between two captions that say
 * Riyadh, on the one section of the page that claims to show real context.
 * Neither of the two had a smart pole anywhere in the frame.
 *
 * What leads now is a Riyadh arterial that has both: the city, unmistakably —
 * King Fahd Road, the Kingdom Centre on the skyline — and a run of masts
 * carrying signage panels and camera arms. Solitaire stays, named as ARAK's
 * own scheme rather than passed off as a pole installation.
 */
const CONTEXT_SHOTS = [
  {
    src: "/home/riyadh-arterial-hero-v2.jpg",
    alt: "A Riyadh arterial road at first light, a run of smart poles carrying signage panels and camera arms down the central reservation",
    cap: "Arterial roads in Riyadh. At this scale one mast carries the road luminaire, the small cell, the camera arm and the signage face on a single shaft.",
    arAlt: "طريق شرياني في الرياض عند أول الضوء، وصفّ من الأعمدة الذكية يحمل لوحات رقمية وأذرع كاميرات على الجزيرة الوسطى",
    arCap: "الطرق الشريانية في الرياض. على هذا المقياس يحمل العمود الواحد وحدة إنارة الطريق والخلية الصغيرة وذراع الكاميرا وواجهة اللوحات على جسمٍ واحد.",
  },
  {
    src: "/smart-poles/ctx-street.jpg",
    alt: "Slim white smart poles along a landscaped city boulevard between office towers",
    cap: "Dense city boulevards, where the shaft has to stay slim and the signage sits at eye level rather than overhead.",
    arAlt: "أعمدة ذكية بيضاء نحيلة على امتداد شارع مدينيّ مشجَّر بين أبراج المكاتب",
    arCap: "الشوارع الحضرية الكثيفة، حيث يجب أن يبقى جسم العمود نحيلًا وأن تكون اللوحات عند مستوى النظر لا فوق الرؤوس.",
  },
  {
    src: "/smart-poles/ctx-park.jpg",
    alt: "White smart poles lining a waterfront park promenade",
    cap: "Waterfront promenades and parks, at the pedestrian scale, with banner panels and public WiFi built in.",
    arAlt: "أعمدة ذكية بيضاء تصطفّ على ممشى حديقة مطلّة على الماء",
    arCap: "الممشيات المطلّة على الماء والحدائق، بمقياس المشاة، مع لوحات إعلانية وواي فاي عام مدمجَين.",
  },
  {
    src: "/smart-poles/ctx-frontage-riyadh.jpg",
    alt: "The lit facade of Solitaire Mall on an arterial road in Riyadh at dusk",
    cap: "Civic and retail frontages: here, Solitaire Mall in Riyadh, an ARAK lighting scheme. In front of an elevation like this the pole has to stay quiet enough not to compete with it.",
    arAlt: "واجهة سوليتير مول المضاءة على طريق شرياني في الرياض عند الغسق",
    arCap: "الواجهات العامة والتجارية: وهنا سوليتير مول في الرياض، من تنفيذ أراك للإضاءة. أمام واجهة كهذه يجب أن يبقى العمود هادئًا بما لا ينافسها.",
  },
];

/**
 * The anatomy key beside the pole render, split into two columns that balance.
 *
 * Both halves — and the hero rail below — are slices of POLE_ANATOMY in
 * smart-poles-data.ts, which is the site's one statement of what the mast
 * carries. They used to be two hardcoded arrays here, which is how the count
 * came to disagree with the home page, the pitch headline and the page's own
 * SEO description. Deliberately the orientation set rather than the full
 * eighteen-line POLE_FUNCTIONS schedule, which follows in the section below.
 */
const HALF = Math.ceil(POLE_ANATOMY.length / 2);
const ANATOMY_START = POLE_ANATOMY.slice(0, HALF);
const ANATOMY_END = POLE_ANATOMY.slice(HALF);

/**
 * The hero rail. The same labels as the anatomy key, in the same order: the
 * rail is a preview of that diagram, so deriving both from one list is what
 * keeps them from drifting. Labels only, no numbers, since nothing in the hero
 * is pointing at a drawing yet.
 */
const HERO_CARRIES = POLE_ANATOMY;

export function SmartPolesView() {
  const { lang } = useLang();
  const ar = lang === "ar";
  return (
    <main id="main" tabIndex={-1} className={styles.page}>
      {/* Hero */}
      <section className={styles.hero}>
        <Image
          quality={PHOTO_QUALITY}
          src="/smart-poles/hero.jpg"
          alt={ar ? "عمود إنارة ذكي مضاء منفردًا بين أبراج المدينة عند الغسق" : "A single lit smart light pole standing between city towers at dusk"}
          fill
          loading="eager" fetchPriority="high"
          sizes="100vw"
          className={styles.heroImg}
        />
        <div className={styles.heroVeil} />
        <div className={`${styles.shell} ${styles.heroInner}`}>
          <div className={styles.heroCopy}>
            {/* Arrow alone, no label. The crumb underneath already says in
                words where this goes; this is the one-tap way back for a
                visitor who arrived from /services and does not want to read a
                trail to leave. The name it needs for a screen reader is on
                the link, since there is nothing visible to read out. */}
            <Link
              href={localePath("/services", lang)}
              className={styles.heroBack}
              aria-label={ar ? "العودة إلى الخدمات" : "Back to services"}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M14.5 5 L7.5 12 L14.5 19" />
              </svg>
            </Link>
            <div className={styles.crumb}>
              <Link href={localePath("/services", lang)}>{ar ? "خدماتنا" : "Services"}</Link>
              <span aria-hidden="true">/</span>
              <span className={styles.crumbNow}>{ar ? "الأعمدة الذكية" : "Smart Poles"}</span>
            </div>
            <h1 className={styles.heroTitle}>
              {ar ? "أعمدة إنارة ذكية، نصمّمها لك أنت." : "Smart street light poles, designed for you."}
            </h1>
            <p className={styles.heroLead}>
              {ar
                ? "ليس عمودًا جاهزًا من الرفّ. كل عمود من أراك يُصمَّم لشارعك، وقابل للتخصيص بالكامل: الارتفاع والتشطيب وكل ما يحمله."
                : "Not off the shelf. Every ARAK pole is designed for your street and fully customizable: the height, the finish, and everything it carries."}
            </p>
            <div className={styles.heroTag}>
              {ar ? (
                <>أراك &nbsp;&middot;&nbsp; سلسلة أعمدة الإضاءة الذكية C&deg;LB &nbsp;&middot;&nbsp; عشرون تصميمًا</>
              ) : (
                <>ARAK &nbsp;&middot;&nbsp; C&deg;LB Smart Light Pole Series &nbsp;&middot;&nbsp; Twenty designs</>
              )}
            </div>
          </div>
          <div className={styles.heroAside}>
            <p className={styles.heroAsideHead}>
              {ar ? "على عمودٍ واحد" : "On one mast"}
            </p>
            <ul className={styles.heroCarries}>
              {HERO_CARRIES.map((item) => (
                <li key={item.no}>{ar ? item.ar : item.en}</li>
              ))}
            </ul>
            {/* Plain anchor driven by hand: the App Router updates the hash on a
                same-page Link but does not scroll to it, so the shortcut would
                silently do nothing. The href stays for middle-click and a11y. */}
            <a
              href="#designs"
              className={styles.heroJump}
              onClick={(e) => {
                e.preventDefault();
                const el = document.getElementById("designs");
                if (!el) return;
                const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
                history.replaceState(null, "", "#designs");
              }}
            >
              <span className={styles.heroJumpNum}>{POLE_DESIGN_COUNT}</span>
              <span className={styles.heroJumpLabel}>
                {ar ? "تصميم عمود" : "pole designs"}
              </span>
              <span className={styles.heroJumpCta}>
                {ar ? "استعرض السلسلة" : "see the series"}
                <span className={styles.heroJumpArrow} aria-hidden="true">
                  &darr;
                </span>
              </span>
            </a>
          </div>
        </div>
      </section>

      {/* Basics — the plain answer, before the catalogue. Short on purpose:
          one line, one paragraph and the labelled pole, so a reader who has
          never specified one of these knows what they are looking at by the
          time the twenty designs arrive underneath.

          Black rather than the render grey it used to sit on: the series band
          below is #383838 and two of those in a row read as one slab. The
          pole keeps its matching backdrop through the plate behind it.

          borderTop: 0 because this is the band that meets the hero — the
          divider would draw a line across the seam. */}
      <section className={`${styles.band} ${styles.bandDark}`} style={{ borderTop: 0 }}>
        <div className={styles.shell}>
          <Reveal>
            <span className={`${styles.eyebrow} ${styles.eyebrowLight}`}>
              {ar ? "الأساسيات" : "The basics"}
            </span>
            <h2 className={`${styles.sectionTitle} ${styles.sectionTitleLight}`}>
              {ar ? "ما هو العمود الذكي؟" : "What is a smart pole?"}
            </h2>
            <div className={styles.basics}>
              <p className={styles.basicsLead}>
                {ar
                  ? "العمود الذكي هو عمود إنارة يحمل أكثر من مجرّد مصباح."
                  : "A smart pole is a street light that carries more than a light."}
              </p>
              <p className={styles.basicsBody}>
                {ar
                  ? "لا يزال العمود ينير الطريق، غير أنّ الجسم نفسه يحمل كذلك شبكة الاتصالات والكاميرات وأجهزة استشعار البيئة واللوحات الرقمية وزرّ نداء الطوارئ، معتمدًا على التغذية الكهربائية والقاعدة التي يحتاجها عمود الإنارة أصلًا. عمود واحد بدل ستة، وخندق واحد بدل ستة."
                  : "The mast still lights the road. But the same shaft also holds the mobile network, the cameras, the environmental sensors, the digital signage and an emergency call button, running on the power feed and the foundation the street light already needed. One column instead of six. One trench instead of six."}
              </p>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className={styles.anatomy}>
              <ul className={`${styles.anatomyCol} ${styles.anatomyColStart}`}>
                {ANATOMY_START.map((a) => (
                  <li key={a.no} className={styles.anatomyItem}>
                    <span className={styles.anatomyNo}>{a.no}</span>
                    <h3 className={styles.anatomyName}>{ar ? a.ar : a.en}</h3>
                    <p className={styles.anatomyText}>{ar ? a.arText : a.enText}</p>
                  </li>
                ))}
              </ul>
              <div className={styles.anatomyStage}>
                <div className={styles.anatomyPole}>
                  <Image
                    quality={PHOTO_QUALITY}
                    src="/smart-poles/anatomy-pole.jpg"
                    alt={
                      ar
                        ? "عمود Quantum الذكي تظهر عليه وحدتا إضاءة وكاميرا وجهاز استشعار ولوحة رقمية وحيّز الخدمات في القاعدة"
                        : "The Quantum smart pole, showing two luminaire heads, a camera, an environmental sensor, a signage panel and the service enclosure at its base"
                    }
                    fill
                    sizes="(max-width: 900px) 38vw, 182px"
                  />
                </div>
                <p className={styles.anatomyNote}>
                  {ar
                    ? "عمود Quantum بإحدى تهيئاته. تُحدَّد الأجهزة لكل مشروع."
                    : "Quantum, in one configuration. The devices are specified per project."}
                </p>
              </div>
              <ul className={`${styles.anatomyCol} ${styles.anatomyColEnd}`}>
                {ANATOMY_END.map((a) => (
                  <li key={a.no} className={styles.anatomyItem}>
                    <span className={styles.anatomyNo}>{a.no}</span>
                    <h3 className={styles.anatomyName}>{ar ? a.ar : a.en}</h3>
                    <p className={styles.anatomyText}>{ar ? a.arText : a.enText}</p>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* The series, and the target of the hero shortcut. It sits second, on
          the render grey the catalogue photographs already carry: a specifier
          arrives wanting to see poles, and used to scroll past four screens of
          argument on desktop and nine on a phone before reaching one. Only the
          short answer above comes first now; the rest of the case follows. */}
      <section id="designs" className={`${styles.band} ${styles.bandRender} ${styles.jumpTarget}`}>
        <div className={styles.shell}>
          <Reveal>
            <div className={styles.sectionHead}>
              <div>
                <span className={`${styles.eyebrow} ${styles.eyebrowLight}`}>
                  {ar ? "المجموعة" : "The series"}
                </span>
                <h2 className={`${styles.sectionTitle} ${styles.sectionTitleLight}`}>
                  {ar ? "عشرون تصميماً" : "Twenty designs"}
                </h2>
              </div>
              <p className={`${styles.sectionNote} ${styles.sectionNoteLight}`}>
                {ar
                  ? "من أعمدة المدن الذكية الكاملة إلى التيجان الزخرفية للأحياء التراثية. كل تصميم يحمل الحزمة نفسها من الخدمات. افتح أي تصميم لقراءة تفاصيله."
                  : "From full smart-city masts down to ornamental crowns for heritage districts. Every design takes the same service payload. Open any design for its full detail."}
              </p>
            </div>
          </Reveal>

          <PoleSeries ar={ar} />
        </div>
      </section>

      {/* Functions. The second half of the payload answer, picking up after
          the catalogue: the eight in the diagram are the orientation set, and
          these twelve are what else the same shaft will take.

          POLE_EXTRA_FUNCTIONS, not the full eighteen — six of them named the
          same systems the anatomy diagram has already labelled. */}
      <section className={`${styles.band} ${styles.bandDark}`}>
        <div className={styles.shell}>
          <Reveal>
            <div className={styles.sectionHead}>
              <div>
                <span className={`${styles.eyebrow} ${styles.eyebrowLight}`}>
                  {ar ? "وظائف النظام" : "System functions"}
                </span>
                <h2 className={`${styles.sectionTitle} ${styles.sectionTitleLight}`}>
                  {ar ? "وما يمكن أن يحمله أيضاً" : "And what else it can carry"}
                </h2>
              </div>
              <p className={`${styles.sectionNote} ${styles.sectionNoteLight}`}>
                {ar
                  ? "إلى جانب الأنظمة الثمانية في الرسم أعلى الصفحة، يعمل العمود طبقةَ حملٍ وطرفيات للمدينة الذكية، قائمة على إنترنت الأشياء والحوسبة السحابية والبيانات الضخمة والمعلومات المكانية. وما يلي هو ما يمكن أن يحمله العمود، لا ما يحمله كل عمود: تُبنى المواصفة لكل مشروع على حدة."
                  : "Beyond the eight systems in the diagram at the top of this page, the mast is a carrier and terminal layer for the intelligent city, built on IoT, cloud computing, big data and spatial information. What follows is what a pole can carry rather than what every pole carries: the specification is built per project."}
              </p>
            </div>
          </Reveal>
          <div className={styles.functions}>
            {POLE_EXTRA_FUNCTIONS.map((f, i) => (
              <Reveal key={f.title} delay={(i % 3) * 80}>
                <div className={styles.fn}>
                  <h3 className={styles.fnTitle}>{ar ? f.arTitle : f.title}</h3>
                  <p className={styles.fnBody}>{ar ? f.arBody : f.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Pitch */}
      <section className={styles.band}>
        <div className={styles.shell}>
          <div className={styles.pitch}>
            {PITCH.map((p, i) => (
              <Reveal key={p.title} delay={i * 100}>
                <div className={styles.pitchItem}>
                  <h2 className={styles.pitchTitle}>{ar ? p.arTitle : p.title}</h2>
                  <p className={styles.pitchBody}>{ar ? p.arBody : p.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Architecture */}
      <section className={styles.band}>
        <div className={styles.shell}>
          <Reveal>
            <div className={styles.sectionHead}>
              <div>
                <span className={styles.eyebrow}>{ar ? "المفهوم التقني" : "Technical concept"}</span>
                <h2 className={styles.sectionTitle}>
                  {ar ? "ثلاث طبقات" : "Three layers, one system"}
                </h2>
              </div>
              <p className={styles.sectionNote}>
                {ar
                  ? "الإنارة الذكية للشوارع منظومة طبقات لا منتج واحد. والفصل بين الطبقات هو ما يتيح للمدينة تغيير برمجياتها دون إعادة تمديد كابلات الشارع."
                  : "Smart street lighting is a stack, not a product. Keeping the layers separate is what lets a city change its software without re-cabling the street."}
              </p>
            </div>
          </Reveal>
          <div className={styles.layers}>
            {POLE_LAYERS.map((l, i) => (
              <Reveal key={l.layer} delay={i * 90}>
                <div className={styles.layer}>
                  <h3 className={styles.layerName}>{ar ? l.arLayer : l.layer}</h3>
                  <p className={styles.layerDetail}>{ar ? l.arDetail : l.detail}</p>
                  <p className={styles.layerBody}>{ar ? l.arBody : l.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ARAK role */}
      <section className={`${styles.band} ${styles.bandPaper}`}>
        <div className={styles.shell}>
          <Reveal>
            <div className={styles.sectionHead}>
              <div>
                <span className={styles.eyebrow}>{ar ? "دورنا" : "Our role"}</span>
                <h2 className={styles.sectionTitle}>
                  {ar ? "ما تقدّمه أراك" : "What ARAK does"}
                </h2>
              </div>
              <p className={styles.sectionNote}>
                {ar
                  ? "تورّد أراك الأعمدة وتخصّصها لكل مشروع وتتولّى صيانتها بعد التسليم. أمّا التركيب والأعمال المدنية وربط الشبكات فيتولّاها مقاولو المشروع، ونزوّدهم بالمخططات والبيانات التي يحتاجونها."
                  : "ARAK supplies the poles, customises them to the project and maintains them after handover. Installation, civil works and network integration sit with the project's contractors, and we give them the drawings and data they need."}
              </p>
            </div>
          </Reveal>
          <div className={styles.roles}>
            {ARAK_ROLE.map((r, i) => (
              <Reveal key={r.no} delay={i * 70}>
                <div className={styles.role}>
                  <div className={styles.roleNo}>{r.no}</div>
                  <h3 className={styles.roleTitle}>{ar ? r.arTitle : r.title}</h3>
                  <p className={styles.roleBody}>{ar ? r.arBody : r.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Context gallery */}
      <section className={styles.band}>
        <div className={styles.shell}>
          <Reveal>
            <div className={styles.sectionHead}>
              <div>
                <span className={styles.eyebrow}>{ar ? "أين تُركّب" : "Where they go"}</span>
                <h2 className={styles.sectionTitle}>{ar ? "في الموقع" : "On the ground"}</h2>
              </div>
              <p className={styles.sectionNote}>
                {ar
                  ? "العمود الصحيح هو الذي يناسب الشارع الذي يقف فيه. يتغيّر المقياس والتشطيب والتاج، أما الخدمات داخل جسم العمود فلا تتغيّر."
                  : "The right pole is the one that suits the street it stands on. Scale, finish and crown change. The services inside the shaft do not."}
              </p>
            </div>
          </Reveal>
          <div className={styles.gallery}>
            {CONTEXT_SHOTS.map((s, i) => (
              <Reveal key={s.src} delay={(i % 2) * 90}>
                <figure className={styles.shot} style={{ margin: 0 }}>
                  <div className={styles.shotFrame}>
                    <Image
                      quality={PHOTO_QUALITY}
                      src={s.src}
                      alt={ar ? s.arAlt : s.alt}
                      fill
                      sizes="(max-width: 680px) 100vw, 50vw"
                    />
                  </div>
                  <figcaption className={styles.shotCap}>{ar ? s.arCap : s.cap}</figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className={`${styles.band} ${styles.bandDark}`} style={{ paddingBlock: 0 }}>
        <div className={`${styles.shell} ${styles.cta}`}>
          <Reveal>
            <h2 className={styles.ctaTitle}>
              {ar ? "لنخطط لشبكة أعمدتك الذكية" : "Send us the road, we will send back the pole run."}
            </h2>
            <p className={styles.ctaLead}>
              {ar
                ? "زوّدنا بمسار الطريق وتباعد الأعمدة والخدمات التي تريدها المدينة على العمود، وسيعود إليك فريقنا في الرياض بتصميم وجدول أجهزة وعرض سعر."
                : "Give us the alignment, the pole spacing and the services the city wants on the mast. Our Riyadh team will come back with a design, a device schedule and a quotation."}
            </p>
            <div className={styles.ctaRow}>
              <Link href={localePath("/contact", lang)} className={styles.ctaPrimary}>
                {ar ? "تحدث إلى فريقنا" : "Talk to our team"}
                <span aria-hidden="true">{ar ? "←" : "→"}</span>
              </Link>
              <Link href={localePath("/services", lang)} className={styles.ctaGhost}>
                {ar ? "كل الخدمات" : "All services"}
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

    </main>
  );
}
