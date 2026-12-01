import { sendGAEvent } from "@next/third-parties/google";

/**
 * Google Analytics 4.
 *
 * Search Console already reports what people SEARCHED for and whether they
 * clicked through. What it cannot report is what happened next — which service
 * page they actually read, how long they stayed, whether they ever reached the
 * enquiry form. That is the half this measures, and the pair is what turns
 * "we appear for 'guest room management system' and get no clicks" from an
 * observation into a decision about what to write.
 *
 * The tag is loaded once, in RootShell, because both language trees render
 * through it. Google's own instructions say to paste the snippet "in the code
 * of every page", which is advice for a site made of HTML files; here there is
 * no such thing as every page, and one component covers all of them.
 */

/**
 * The measurement id, from the environment.
 *
 * `NEXT_PUBLIC_` because the tag runs in the browser. That makes the id public,
 * which is fine and unavoidable — Google prints it in a copy-paste box and it
 * is visible in any view-source. It names a property to write into; it grants
 * nothing and reads nothing.
 *
 * So the reason it is an environment variable is NOT secrecy. It is that an
 * unset value renders no tag at all, which is what keeps local development and
 * every Netlify deploy preview out of the production numbers. Without that
 * guard, a quiet week's "sessions" would be mostly us.
 *
 * Set it in Netlify (Site configuration -> Environment variables) as well —
 * .env.example is a record of what the build expects, it is not read.
 */
export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_ID ?? "";

/**
 * The outcomes that make a visit worth something, sent to GA4 as events.
 *
 * Page views alone say how many people came; these say whether any of them
 * got in touch. Mark all three as key events in GA4 (Admin -> Events) and the
 * Marketing dashboard's Key events panel starts reporting them by channel.
 *
 * - `generate_lead`: the enquiry form was accepted by the Sheet. GA4's own
 *   recommended name, so its lead reports pick it up without mapping.
 * - `phone_click`: a tel: link, which on a phone opens the dialler.
 * - `email_click`: a mailto: link, including the pre-written fallback the
 *   form offers when sending fails.
 *
 * Never send what a visitor typed. GA4's terms forbid personal data, and the
 * Sheet already holds the enquiry itself; the event only says one happened.
 */
export type LeadEvent = "generate_lead" | "phone_click" | "email_click";

/**
 * Blog events, on top of the page view GA4 records for every article.
 *
 * - `blog_view`: the article was opened. GA4's own page view counts each URL,
 *   so the English and Arabic pages stay apart there; this event carries
 *   `article_group`, so the two can be counted as one article.
 * - `blog_read`: the reader reached the end of the article, so a view can be
 *   told apart from a read.
 * - `blog_contact_click`: a contact link inside an article was clicked, either
 *   the button writers place in the text or the one at the end.
 *
 * Both carry `article` (the URL slug), `article_group`, `article_category`
 * and `article_language`. `article_group` is the same for an article's English
 * and Arabic versions (the English slug), so reports can count the article as
 * one, and split it by `article_language` for each version on its own.
 * The enquiry's `generate_lead` carries `from_article`: the last article read
 * in that browser tab, or "none". Register the four `article…` names and
 * `from_article` as event-scoped custom dimensions in GA4 (Admin -> Custom
 * definitions) to use them in reports.
 */
export type BlogEvent = "blog_view" | "blog_read" | "blog_contact_click";
export const LAST_ARTICLE_KEY = "arak-last-article";

export function trackEvent(name: LeadEvent | BlogEvent, params: Record<string, string> = {}) {
  // No id, no tag: nothing is listening, and sendGAEvent would only warn.
  if (!GA_MEASUREMENT_ID || typeof window === "undefined") return;
  sendGAEvent("event", name, params);
}
