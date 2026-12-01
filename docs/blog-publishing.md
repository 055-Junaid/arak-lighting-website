# ARAK blog publishing

This branch contains a working local blog and an employee publishing workspace.
Development is on the `feature/internal-blogs` branch. Production launch requires
separate approval and the shared storage/company sign-in integration described below.

## What visitors see

- `/blogs`: a featured story, article grid, search, and category filters.
- `/blogs/<slug>`: cover, title, introduction, author, date, reading time, and article.
- `/ar/blogs` and `/ar/blogs/<slug>`: Arabic pages with right-to-left layout.
- Blog links in the website header and footer, in both languages.

An article belongs to its selected language and is not translated automatically.
The English and Arabic versions of the same story are two posts, written by the
team and linked to each other (see "English and Arabic versions" below).
Both blog pages list every published article. A linked article appears once, in
the page's language. An article without a published translation still appears
on the other page: on `/ar/blogs` it is tagged "مقال بالإنجليزية" and opens in
English, and the reverse on `/blogs`.
Every filter uses the same card grid. On phones, article tables turn into one
card per row.

The three design examples appear only in development. They are labeled as samples
and excluded from the sitemap. Production has an honest empty state until a
production content provider is connected.

## Employee workflow

1. Sign in at `/team/login` using an explicitly approved account.
2. Open **Create a blog** in `/team/blogs`.
3. Write directly on the canvas: title, short introduction, and article.
4. Use **Add cover photo** above the title to choose the main image and its description.
   Use **Post settings** for the category, language, URL, and publishing details.
5. Use **Preview** to check the actual article layout, including unsaved edits.
   It opens at the beginning; **Back to editor** returns to your writing position.
6. **Save draft** keeps the article private. **Publish article** makes it public.
7. Published articles can be edited with **Save changes**, or removed from the
   public website with **Move to draft**.
8. **Delete this article** at the bottom of Post settings removes an article and
   the images only it used, after a confirmation. It cannot be undone.

Every article belongs to one of three categories: **Media façade**, **Smart poles**
or **Maintenance**. A new or imported draft has none until the writer picks one;
publishing requires it, and the confirmation names the category. The category,
like everything else, can be changed after publishing with **Save changes**.

Approved members publish directly. There is no approval queue or public sign-up.
The visual editor supports paragraphs, headings, bold/italic text, links, bullet lists, pull quotes,
tables, and inline images. Select text for the formatting toolbar. The **+** follows the cursor on an empty
article line and expands into a row of block tools. The article uses a reading layout with automatic contents navigation. White is
the default; a Light/Dark control remembers each visitor's preference.
Formatting is visible while writing. Font sizes and colours follow the article design,
so employees do not need to style each post. Undo/redo and normal editing shortcuts work.
Drafts save explicitly with **Save draft** or Cmd/Ctrl+S; the header shows unsaved changes.
Publishing opens a final details check.

## English and Arabic versions

Each language is its own post with its own title, introduction, article, cover
description and URL. The team writes (or pastes, or imports) both; nothing is
machine-translated.

The **English | العربية** tabs at the top of the editor move between the two
versions. On an article with no other version yet, the tab reads **+ العربية**
(or **+ English**): it saves the draft and opens a new linked draft in the other
language, with the cover photo, category and URL copied. It works on a blank new
article too: a draft can be saved before it has a title or URL, and a version
without its own cover or URL takes the linked version's. Unsaved changes are
saved first, except on a published article, where saving would change the live
page; save or undo them first.

**Publish** checks the other version before anything goes live:

- **No other version yet:** **Add the Arabic version first** (saves this one as
  a draft and opens the new Arabic draft) or **Publish English only**.
- **Other version is a draft:** **Publish both** publishes the two together in
  one step, once both are complete (the panel lists what the other one still
  needs, and has a preview link to check it). **Publish English only** and
  **Open the Arabic version** are the alternatives.
- **Other version already published:** publishes as normal.

The recommended order: write the English, add the Arabic from the tab, check
both with **Preview**, then **Publish both**.

In `/team/blogs` each article is one row, with an **EN** and an **AR** tag
showing whether that version is published or a draft; click a tag to edit that
version. An article without one of the languages shows **+ Arabic** (or
**+ English**) instead, which starts the missing version. This is also how to
add Arabic to articles published before this feature: click **+ Arabic** on
the row, write the Arabic, and publish.

**Arabic from a Google Doc:** choose **Import AR** on the article's row in
`/team/blogs` (or **Import it from Google Docs** under Post settings, or the link
shown in an empty Arabic draft). The doc becomes that article's Arabic draft,
already linked, with its category, and its cover and URL when the doc has none.
An Arabic draft that was started but left empty is replaced; one with content is
not (delete it first).

**Deleting one language:** in a linked article, Post settings offers **Delete
the Arabic version** (or English). It deletes only that version and images only
it uses; the other version stays as it is, keeps the shared cover, and shows
"+ Arabic" again.

An existing article in the other language (for example from a Google Doc import)
can be linked from **Post settings** with **Or link an Arabic article you
already have**. **Unlink** there separates them again.

Once both versions are published:

- The header language switch (ع / EN) on an article goes straight to the other
  version, and a "اقرأ بالعربية" / "Read in English" link appears above the title.
- `/blogs` shows only the English version and `/ar/blogs` only the Arabic one.
- The pages and the sitemap tell search engines the two are translations
  (hreflang), so they do not compete with each other in search.

Analytics: every blog event (`blog_view`, `blog_read`, `blog_contact_click`)
carries `article_group`, which is the same for both versions (the English URL
slug). Group a GA4 report by `article_group` to count an article once across
both languages, and add `article_language` to see each version on its own.
Register `article_group` as an event-scoped custom dimension in GA4 first.

Cover, category and URL are copied once when the second version is created;
after that each version is edited on its own. A linked article's language cannot
be changed. Deleting one version leaves the other published, unlinked.

## Import from Google Docs

**Import from Google Docs** in `/team/blogs` turns a finished Google Doc into a
private draft. The doc must be shared as "Anyone with the link" (Viewer); the
website downloads Google's own "Web page" export once. Later edits in the doc are
not synced: import again or edit the draft.

- The image above the title becomes the cover. An italic line directly under an
  image becomes its caption. Portrait covers are shown whole instead of cropped.
- Heading 1 is the title; the first paragraph under it (up to 320 characters) is
  the introduction. Heading 2 and 3 become sections and subheadings. Large bold
  lines that were not styled as headings are promoted and reported.
- Bold, italic, links, bullet lists, tables and images are kept. Fonts, sizes and
  colours follow the website design. Numbered and nested lists become bullets.
- A line reading "(add contact button)" becomes a contact button. Writers can
  also insert one from the **+** menu in the editor.
- After the import, a checklist names anything to fix before publishing: missing
  image descriptions, em dashes, leftover notes such as "(add map here)".

The import runs as one short request for the text and one per image, so no
request comes near Netlify's function time limit. Images go through the same
decode, resize and WebP re-encode as uploads. Only `docs.google.com` document
links are accepted; the server builds the download address itself.

Each image has a **description** (alt text, not shown) and an optional
**caption** (shown under it). Images saved before captions existed keep showing
their description as the caption.

## Run locally and add employees

From the `site-controls` checkout:

```sh
npm run dev -- --hostname 127.0.0.1 --port 3010
node scripts/blog-team.mjs add employee@company.com "Employee Name"
```

The account command prompts for a local password of 12–256 characters. Password
input is hidden. Do not reuse a real company password for development. Refresh
`/team/login` after adding the first member.

```sh
node scripts/blog-team.mjs list
node scripts/blog-team.mjs remove employee@company.com
```

Adding an existing email resets that account's password and revokes previous
sessions. Removing an account revokes its sessions on the next request. Members
can edit all articles; new articles take the signed-in member's name as author.

## Local storage and access

All runtime state is under the ignored `.blog-data/` folder:

- `posts.json`: drafts and published articles.
- `media/`: uploaded covers, decoded and re-encoded as WebP with a 2048 px limit.
- `team.json`: staff email/name, salted scrypt password hashes, and a signing key.

Keep this directory private. It is not a public folder and is not committed.
Back it up if you use the local workspace for real drafts. Copying the Git branch
alone does not copy its content or accounts.

Every content mutation checks the current member on the server. Sessions are
HTTP-only, same-site cookies, signed and valid for seven days. Next Server Actions
provide the same-origin check for writes. Upload and post validations run on the
server. A draft article returns 404 publicly; its cover and inline images are available only
to authenticated members until they are used by a published article. Media responses
are not cached. Private routes are noindex and excluded from the sitemap.

Atomic file replacement and an exclusive writer lock protect local writes. A stale
editor cannot overwrite a newer save. If the server is forcibly stopped while
saving and reports a stale lock, stop the server, remove `.blog-data/write.lock`,
and restart it. Simultaneous CLI account changes are not supported.

The local server binds to this computer only. Local accounts, sample articles,
and local content storage are disabled when `NODE_ENV` is `production`.
This is intentional: this website deploys to Netlify, whose function filesystem
must not be used as a shared blog database. A production build is a deployment
check, not a way to preview the local CMS; use `npm run dev` for that.

## Verification

`npm run build` checks the full website. With the development server running,
`node scripts/check-blog-access.mjs http://127.0.0.1:3010` checks public routes,
private routes, draft and upload visibility, and signed/expired/tampered sessions.
The integration check is read-only and restricted to localhost.

## Going live on Netlify

Production stores posts and images in Netlify Blobs and signs staff in with
Microsoft. A person must pass both checks: a work account in the company tenant,
and an email listed in `BLOG_TEAM_EMAILS`. Guest accounts are refused.

1. In Microsoft Entra, register a single-tenant app. Add the Web redirect URI
   `https://arak-sa.com/team/auth/callback`, create a client secret, and record
   its expiry. Under the Enterprise application, set **Assignment required** to
   Yes and assign only the approved people.
2. In Netlify, set the variables listed in `.env.example`. Give `BLOG_STORE` a
   different value for Production and Deploy Previews.
3. Changing `BLOG_TEAM_EMAILS` needs a new deploy to take effect.
4. Test sign-in, upload, publish, and unpublish on a deploy preview before release.

Blobs are not backed up automatically. Export the store before relying on it for
content that does not exist anywhere else.

[The earlier storage and access plan](blog-production-plan.md) proposed Supabase.
It is kept for reference and is not what this branch implements.

## Article formatting

- Write normal paragraphs directly; press Enter for a new paragraph.
- Select text to reveal a floating toolbar with **Bold**, **Italic**, **Link**,
  **Heading**, **Subheading**, and **Quote**. Active formatting stays highlighted.
- On an empty article line, select the **+** beside the cursor to add images,
  headings/subheadings, lists, quotes, or a table. **Alt+Enter** opens these tools
  from the keyboard; from a line of text, it creates a new block below. Escape
  closes the tools and returns to writing.
- Headings automatically create the public article contents navigation.
- Tables have editable cells and contextual row/column controls (2–8 columns).
- Images require a description, which is also displayed as the public caption.
  Images inserted while working in a table/list are placed after that block.
- The cover photo stays visible above the title in the editor, with **Change cover photo**
  to replace it. It is separate from images inserted into the article body.
- Image, cover, link, and leave-confirmation dialogs are centred in the viewport.
  Post settings and publishing details use a right-side panel.
- Uploaded draft images remain private until used by a published post.
- Font-family, colour, arbitrary font sizing, embeds, and code tools are omitted.

New edits use a versioned structured document string in `body`; existing Markdown
posts open in the visual editor and convert on the next text edit. The renderer
accepts only supported text marks and local images. Raw HTML is never rendered.
Links accept only HTTP(S), email links, and local paths/anchors.

The private preview renders the same article design as the public page. Articles
without section headings use a centred reading column; articles with headings
include the contents navigation. Inline images retain their natural proportions. Desktop
readers get a sticky contents column; phone readers get a collapsible contents
list. Navigation, footer, and the logo follow the selected blog appearance on public blog pages.
The Light/Dark appearance control is separate from the existing Lights on/off
photography colour switch; it does not change image saturation.

Parser and media-reference checks:
`node --test scripts/blog-content.test.mjs`. This includes old-post conversion,
rich-document save/reopen, link safety, and media-reference checks.
