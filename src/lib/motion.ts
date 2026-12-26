export const ENTER_MS = 240;
export const EXIT_MS = 120;
export const EASING = "cubic-bezier(0.2, 0, 0, 1)";

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
