import "server-only";
import { unstable_cache } from "next/cache";

/**
 * Storage reads for the public pages, kept so a visit does not run the server
 * function (Netlify bills its running time).
 *
 * Saving in /team calls revalidatePath for every page it changes, which also
 * discards the copy read here for that page. The day is only a backstop.
 *
 * Uncached reads cannot be used while Next renders a cached page: they throw.
 * Everything in /team must keep reading storage directly, never through this.
 */
const DAY = 86_400;
const SOON = 300;

// A build may not be able to reach the store. What it reads is kept apart from
// live reads and only briefly, so the first visits after a deploy correct it.
const building = process.env.NEXT_PHASE === "phase-production-build";

export const cachedForPublic = <T>(name: string, read: () => Promise<T>) =>
  unstable_cache(read, [name, building ? "build" : "live"], { revalidate: building ? SOON : DAY });

/** Makes the page being rendered refresh within minutes, for when it had to show fallback content. */
export const refreshSoon = unstable_cache(async () => true, ["refresh-soon"], { revalidate: SOON });
