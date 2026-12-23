/**
 * Crossing between signed out and signed in is always a full page load, never a move inside the app.
 *
 * The framework keeps the pages someone has visited alive in the background, with their state and
 * whatever was typed into them, and brings them back on the next visit. On a shared computer that
 * would hand one person's sign-in details and search text to the next. A full load throws all of
 * it away. Browser only.
 */

let leaving = false;

/** Load `path` as a new page. */
export function leaveTo(path: string) {
  leaving = true;
  window.location.assign(path);
}

/**
 * Sign-out is about to end the session on purpose. Until `releaseNavigation`, a request that comes
 * back "not signed in" is expected and must not send the page anywhere.
 */
export function holdNavigation() {
  leaving = true;
}

/** The sign-out did not go through: the page is staying after all. */
export function releaseNavigation() {
  leaving = false;
}

/**
 * A request came back "not signed in" while a portal page was open: the session ran out, or the
 * person signed out in another tab. Nothing on the page can work until they sign in again, so send
 * them to the sign-in page and bring them back here afterwards.
 */
export function sessionEnded() {
  if (leaving || typeof window === "undefined") return;
  const { pathname, search } = window.location;
  if (!/^\/dashboard(\/|$)/.test(pathname)) return;
  leaveTo(`/login?next=${encodeURIComponent(pathname + search)}`);
}

/** Pages that show an account's details, or take the details that open one. */
const ACCOUNT_PAGES = /^\/(dashboard|login|register)(\/|$)/;

/**
 * The browser's Back button can bring a page back exactly as it was left, without asking the server:
 * the portal after its owner signed out, or a sign-in form caught mid-submit. Such a copy is hidden
 * and loaded again, so the server decides what this visitor may see. Returns the function that
 * removes the listener.
 */
export function reloadRestoredAccountPages() {
  function onPageShow(event: PageTransitionEvent) {
    if (!event.persisted || !ACCOUNT_PAGES.test(window.location.pathname)) return;
    document.documentElement.style.visibility = "hidden";
    window.location.reload();
  }
  window.addEventListener("pageshow", onPageShow);
  return () => window.removeEventListener("pageshow", onPageShow);
}
