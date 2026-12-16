# Blog fixes from the GEO report (December 2026)

The articles live in the blog's online storage, not in this code, so these
changes are made by a team member in the blog workspace (`/team/`), article by
article. Each item says what to change and why. The same change applies to the
Arabic version of each article.

Why any of this matters: AI answer tools (ChatGPT, Gemini, Perplexity) quote
pages they can trust. A number with a source, an image that says what it
shows, and a page that does not promise articles that never came are all
things they check for.

## 1. Image descriptions (alt text)

16 images inside the articles have no description. In the editor: click the
image, choose **Edit image**, fill in **Description**. Suggested text below.
Images marked *illustration* are AI-generated or rendered; the description
says so, so nobody reads them as photographs of delivered work.

| Article | Image | Suggested description |
|---|---|---|
| How media facades enhance urban identity | Saudi map with 19 styles | Map of Saudi Arabia showing the 19 Saudi architectural styles and the three design approaches |
| How media facades enhance urban identity | Four night views | Lit landmarks in Riyadh: KAFD, Diriyah Gate Arena, Kingdom Centre and Noor Riyadh |
| Smart poles reduce infrastructure clutter | Street with separate masts beside one pole | Illustration: a street with separate masts for each service, beside one smart pole carrying the same services |
| Smart poles reduce infrastructure clutter | Riyadh road at dusk | Illustration: smart poles along a Riyadh road at dusk, Kingdom Centre in the distance |
| Technical architecture of smart poles | Pole at a lit building | Illustration: a Cascade smart pole at a heritage-style site in Riyadh at dusk |
| Technical architecture of smart poles | Pole with labelled parts | The Cascade smart pole and its parts: body, finish, luminaires, optics, audio, Wi-Fi and cameras |
| Technical guide: pixel pitch | Four dot grids | Pixel pitch compared: P4, P10, P50 and P100, with the viewing distance each suits |
| Technical guide: pixel pitch | Four building facades | Examples of facades at pixel pitch P4, P10, P50 and P100 |
| What are smart poles | Pole on a palm-lined walkway | Illustration: a smart pole lighting a palm-lined heritage walkway at dusk |
| What are smart poles | Waterfront promenade | Illustration: smart poles along a waterfront promenade at sunset |
| What is a media facade | Four panels | The difference between an urban screen, lighting architecture, a media facade and media architecture |
| What is a media facade | Eiffel Tower | The Eiffel Tower lit at night, an early example of light used to give a structure an identity |
| What is a media facade | Lit mall with three labelled parts | How a media facade works: the light source, the control system and the content |
| What is a media facade | Five facade types | Types of media facade: LED glass, LED mesh, pixel grids, linear lighting and non-LED approaches |
| What is a media facade | Five Saudi towers | Media facades in Saudi Arabia: King's Road Tower, Kingdom Centre, Rafal Tower, Diriyah Gate Arena and Al Qasr Mall |
| Why lighting control systems need maintenance | Four steps | The maintenance loop: inspect, test, record, adjust |

(A code change on this branch also makes any image that has a caption but no
description use the caption as its description, so the KAFD image is covered
without anyone touching it.)

## 2. Numbers that need a source

Add a source in brackets or a link after each, e.g. "(Source: Ministry of
Municipalities and Housing, 2023)". If nobody can find a source, soften or
remove the sentence. Do not invent one.

| Article | Claim | What to do |
|---|---|---|
| What are smart poles | "Almost 5000" poles passed every day | No source likely exists. Rewrite as "Thousands of poles line the roads we use every day." |
| What are smart poles | Energy savings of 30 to 70% | Add the source the writer used, or change to "large energy savings, depending on how the lights are dimmed" |
| What are smart poles | Pilot programme launched in 2023 | Name who launched it and link the announcement |
| Smart poles reduce infrastructure clutter | Energy savings of 30-70% | Same source as above |
| How media facades enhance urban identity | $2.1 billion to GDP and 34,000 jobs by 2030 | Name the programme and link its announcement |
| How media facades enhance urban identity | PIF Tower 385 m; Noor Riyadh 2025 with 60 installations | Link the source |
| What is a media facade | King's Road Tower 10,000 m²; Rafal Tower 48,000 m² | Link the source |

Already fine: the maintenance article names each study (Lawrence Berkeley
2009, Energy Center of Wisconsin 2013, ACEEE 1996), and the 1.15 million riyal
figure names Al Eqtisadiah.

## 3. Promises to remove

In **What are smart poles**:

- "We cover consolidation, safety, and data in more detail in the following
  guides in this series." Replace with links to the two articles that now
  exist: *Smart poles reduce infrastructure clutter* and *Technical
  architecture of smart poles*.
- "...with detailed case studies available on various projects in GCC cities,
  which we cover in our upcoming topics." Delete everything after "across the
  Kingdom".

## 4. Links to add

- **What are smart poles**: link "infrastructure clutter" to the clutter
  article, and link "twenty different designs" to `/services/smart-poles`
  (the page listing all twenty), not only Cascade.
- **Technical guide: pixel pitch** and **What is a media facade**: link to
  each other. Neither links to any other article today.
- **The two maintenance articles**: link to each other, and to
  `/services/lighting-controls`.

## 5. Smart poles: supply, customisation and maintenance

Decided (16 December 2026): ARAK **supplies, customises and maintains** the
smart poles. ARAK does **not** install them and does **not** do the network or
system integration. The website now says this everywhere. Three articles still
claim integration and must be changed, in English and Arabic:

| Article | Now says | Change to |
|---|---|---|
| What are smart poles | "While we supply, integrate, and maintain the poles, we do not handle installation." | "We supply the poles, customise them to each project and maintain them after handover. Installation and network integration are carried out by the project's contractors." |
| Smart poles reduce infrastructure clutter | "While Arak Lighting provides integration and maintenance, installation is typically handled by separate contractors." | "Arak Lighting supplies the poles, customises them to each project and maintains them. Installation and network integration are handled by the project's contractors." |
| Technical architecture of smart poles | "While Arak Lighting manages integration and maintenance, installation is generally performed by different contractors." | Same as the line above. |

The media facade articles ("we work as a supplier: we do not carry out the
installation") are already right and stay as they are.
