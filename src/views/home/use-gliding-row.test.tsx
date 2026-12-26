import { installMatchMedia } from "@/test/media";
import { isObserved, paintHeight } from "@/test/resize-observer";
import { render, screen } from "@testing-library/react";
import { useRef } from "react";
import { describe, expect, it, vi } from "vite-plus/test";
import { useGlidingRow } from "./use-gliding-row";

const timingFor = (isGrowing: boolean) => ({ duration: isGrowing ? 200 : 100 });

function Row({ height, name }: { height: number; name: string }) {
  const rowRef = useRef<HTMLDivElement>(null);
  useGlidingRow(rowRef, name, timingFor);

  return (
    <div ref={rowRef} data-testid="row">
      <p
        ref={(content) => {
          if (content) {
            content.getBoundingClientRect = () => ({ height }) as DOMRect;
          }
        }}
      >
        {name}
      </p>
    </div>
  );
}

function setUp(height: number) {
  const animations: { cancel: () => void; onfinish?: () => void }[] = [];
  const animate = vi.fn((..._args: unknown[]) => {
    const animation = { cancel: vi.fn() };
    animations.push(animation);
    return animation;
  });
  const view = render(<Row name="first" height={height} />);
  const row = screen.getByTestId("row");
  row.animate = animate as unknown as typeof row.animate;
  paintHeight(row, height);
  return { ...view, row, animate, animations };
}

describe("useGlidingRow", () => {
  it.each([
    ["opens", 90, 236, 200],
    ["closes", 236, 90, 100],
  ])("%s from the painted height to the new one", (_, from, to, duration) => {
    const { rerender, animate } = setUp(from);
    expect(animate).not.toHaveBeenCalled();

    rerender(<Row name="second" height={to} />);

    expect(animate).toHaveBeenCalledExactlyOnceWith(
      { gridTemplateRows: [`${from}px`, `${to}px`] },
      expect.objectContaining({ duration }),
    );
  });

  it("marks the row while it glides and clears the mark at the end", () => {
    const { rerender, row, animations } = setUp(90);

    rerender(<Row name="second" height={236} />);
    expect(row).toHaveAttribute("data-gliding");

    animations[0]?.onfinish?.();
    expect(row).not.toHaveAttribute("data-gliding");
  });

  it("clears the mark when a change back leaves nothing to glide", () => {
    const { rerender, row, animate } = setUp(90);
    rerender(<Row name="second" height={236} />);

    rerender(<Row name="first" height={90} />);

    expect(animate).toHaveBeenCalledOnce();
    expect(row).not.toHaveAttribute("data-gliding");
  });

  it("turns around from wherever it got to", () => {
    const { rerender, row, animate, animations } = setUp(90);
    rerender(<Row name="second" height={236} />);
    paintHeight(row, 150);

    rerender(<Row name="first" height={90} />);

    expect(animations[0]?.cancel).toHaveBeenCalledOnce();
    expect(animate).toHaveBeenLastCalledWith(
      { gridTemplateRows: ["150px", "90px"] },
      expect.objectContaining({ duration: 100 }),
    );
  });

  it.each([
    ["the content is the same but taller", "first", 119, []],
    ["the new content is as tall as the old", "second", 90, []],
    ["motion is reduced", "second", 236, ["(prefers-reduced-motion: reduce)"]],
  ])("holds still when %s", (_, name, height, queries) => {
    const { rerender, animate } = setUp(90);
    installMatchMedia(queries);

    rerender(<Row name={name} height={height} />);

    expect(animate).not.toHaveBeenCalled();
  });

  it("stops watching a row that is gone", () => {
    const { row, unmount } = setUp(90);
    expect(isObserved(row)).toBe(true);

    unmount();

    expect(isObserved(row)).toBe(false);
  });
});
