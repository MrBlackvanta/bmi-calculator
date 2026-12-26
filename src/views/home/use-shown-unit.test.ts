import type { Unit } from "@/lib";
import { installMatchMedia } from "@/test/media";
import { stubViewTransitions } from "@/test/view-transitions";
import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";
import { useShownUnit } from "./use-shown-unit";

const rootData = () =>
  Object.fromEntries(Object.entries(document.documentElement.dataset));

const showUnit = (unit: Unit) =>
  renderHook((current: Unit) => useShownUnit(current), { initialProps: unit });

describe("useShownUnit", () => {
  it("does not animate the unit the page opens on", () => {
    const { start } = stubViewTransitions();

    const { result } = showUnit("metric");

    expect(result.current).toBe("metric");
    expect(start).not.toHaveBeenCalled();
    expect(rootData()).toEqual({});
  });

  it.each<[string, Unit, Unit]>([
    ["forward", "metric", "imperial"],
    ["back", "imperial", "metric"],
  ])("captures the leaving fields, then moves %s", (direction, from, to) => {
    const { start, runNextUpdate } = stubViewTransitions();
    const { result, rerender } = showUnit(from);

    rerender(to);

    expect(start).toHaveBeenCalledOnce();
    expect(result.current).toBe(from);
    expect(rootData()).toEqual({ leaving: "" });

    runNextUpdate();

    expect(result.current).toBe(to);
    expect(rootData()).toEqual({ direction, replaced: "" });
  });

  it("stays put when the unit flips back before the change was shown", () => {
    const { start, runNextUpdate } = stubViewTransitions();
    const { result, rerender } = showUnit("metric");

    rerender("imperial");
    rerender("metric");
    runNextUpdate();

    expect(result.current).toBe("metric");
    expect(start).toHaveBeenCalledOnce();
  });

  it("swallows the rejection of a transition the browser skips", async () => {
    const { runNextUpdate } = stubViewTransitions(
      Promise.reject(new Error("skipped")),
    );
    const { result, rerender } = showUnit("metric");

    rerender("imperial");
    runNextUpdate();
    await new Promise((resolve) => setTimeout(resolve));

    expect(result.current).toBe("imperial");
  });

  it.each([
    [
      "motion is reduced",
      () => {
        installMatchMedia(["(prefers-reduced-motion: reduce)"]);
        return stubViewTransitions().start;
      },
    ],
    ["the browser has no view transitions", () => vi.fn()],
  ])("changes the fields at once when %s", (_, setUp) => {
    const start = setUp();
    const { result, rerender } = showUnit("metric");

    rerender("imperial");

    expect(result.current).toBe("imperial");
    expect(start).not.toHaveBeenCalled();
    expect(rootData()).toEqual({ direction: "forward" });
  });
});
