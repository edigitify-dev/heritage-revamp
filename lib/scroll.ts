import type Lenis from "lenis";

// Shared handle to the page's Lenis instance (set in app/page.tsx) so buttons
// can scroll through Lenis instead of fighting it with native smooth scroll.
export const scroller: { lenis: Lenis | null } = { lenis: null };

export function scrollToY(y: number, duration = 2.4) {
  if (scroller.lenis) scroller.lenis.scrollTo(y, { duration });
  else window.scrollTo({ top: y, behavior: "smooth" });
}
