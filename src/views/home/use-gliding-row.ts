import { EASING, prefersReducedMotion } from "@/lib";
import { type RefObject, useEffect, useLayoutEffect, useRef } from "react";

type Timing = { duration: number; delay?: number };

export function useGlidingRow(
  rowRef: RefObject<HTMLElement | null>,
  contentKey: string,
  timingFor: (isGrowing: boolean) => Timing,
) {
  const paintedHeight = useRef<number>(null);
  const glide = useRef<Animation>(null);

  useEffect(() => {
    if (!rowRef.current) return;

    const observer = new ResizeObserver(([entry]) => {
      paintedHeight.current = entry?.contentRect.height ?? null;
    });
    observer.observe(rowRef.current);
    return () => observer.disconnect();
  }, [rowRef]);

  useLayoutEffect(() => {
    const row = rowRef.current;
    const from = paintedHeight.current;
    const to = row?.firstElementChild?.getBoundingClientRect().height;

    glide.current?.cancel();
    delete row?.dataset.gliding;
    if (!row || !to || from === null) return;
    if (Math.abs(to - from) < 1 || prefersReducedMotion()) return;

    glide.current = row.animate(
      { gridTemplateRows: [`${from}px`, `${to}px`] },
      { ...timingFor(to > from), easing: EASING, fill: "backwards" },
    );
    row.dataset.gliding = "";
    glide.current.onfinish = () => delete row.dataset.gliding;
  }, [rowRef, contentKey, timingFor]);
}
