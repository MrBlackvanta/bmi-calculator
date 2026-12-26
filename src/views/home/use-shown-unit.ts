import { ENTER_MS, EXIT_MS, prefersReducedMotion, type Unit } from "@/lib";
import { useLayoutEffect, useState } from "react";
import { flushSync } from "react-dom";

function replaceFields(unit: Unit, update: () => void) {
  const { dataset } = document.documentElement;
  const direction = unit === "imperial" ? "forward" : "back";

  if (!("startViewTransition" in document) || prefersReducedMotion()) {
    dataset.direction = direction;
    update();
    return;
  }

  dataset.leaving = "";
  const { ready } = document.startViewTransition(() => {
    delete dataset.leaving;
    dataset.replaced = "";
    dataset.direction = direction;
    flushSync(update);
  });
  ready.catch(() => undefined);
}

export function fieldsTiming(isGrowing: boolean) {
  const oldFieldsAreLeaving = "replaced" in document.documentElement.dataset;

  return {
    duration: ENTER_MS,
    delay: !isGrowing && oldFieldsAreLeaving ? EXIT_MS : 0,
  };
}

export function useShownUnit(unit: Unit) {
  const [shownUnit, setShownUnit] = useState(unit);

  useLayoutEffect(() => {
    if (shownUnit === unit) return;

    let isOutdated = false;

    replaceFields(unit, () => {
      if (!isOutdated) setShownUnit(unit);
    });

    return () => {
      isOutdated = true;
    };
  }, [shownUnit, unit]);

  return shownUnit;
}
