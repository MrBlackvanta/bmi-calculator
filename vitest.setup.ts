import { installMatchMedia } from "@/test/media";
import { installResizeObserver } from "@/test/resize-observer";
import { removeViewTransitions } from "@/test/view-transitions";
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach } from "vite-plus/test";

beforeEach(() => {
  installMatchMedia();
  installResizeObserver();
});

afterEach(() => {
  cleanup();
  removeViewTransitions();
});
