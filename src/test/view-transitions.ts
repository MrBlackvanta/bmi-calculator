import { act } from "@testing-library/react";
import { vi } from "vite-plus/test";

export function stubViewTransitions(ready = Promise.resolve()) {
  const pendingUpdates: (() => void)[] = [];
  const start = vi.fn((update: () => void) => {
    pendingUpdates.push(update);
    return { ready };
  });

  Object.defineProperty(document, "startViewTransition", {
    value: start,
    configurable: true,
  });

  return {
    start,
    runNextUpdate: () => act(() => pendingUpdates.shift()?.()),
  };
}

export function removeViewTransitions() {
  Reflect.deleteProperty(document, "startViewTransition");
  delete document.documentElement.dataset.leaving;
  delete document.documentElement.dataset.replaced;
  delete document.documentElement.dataset.direction;
}
