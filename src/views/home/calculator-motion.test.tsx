import { paintHeight } from "@/test/resize-observer";
import { stubViewTransitions } from "@/test/view-transitions";
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import Calculator from "./calculator";

const choose = (unit: string) =>
  fireEvent.click(screen.getByRole("radio", { name: unit }));

const fieldNames = () =>
  screen.getAllByRole("textbox").map((field) => field.getAttribute("name"));

const fieldsRow = () =>
  screen.getByRole("group", { name: "Height" }).parentElement!.parentElement!;

function stubLayout(contentHeight: number) {
  const animate = vi.fn(() => ({ cancel: vi.fn() }));
  Object.defineProperty(Element.prototype, "animate", {
    value: animate,
    configurable: true,
  });
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({
    height: contentHeight,
  } as DOMRect);
  return animate;
}

afterEach(() => {
  Reflect.deleteProperty(Element.prototype, "animate");
});

describe("Calculator motion", () => {
  it("marks the new unit at once and swaps the fields when the old ones are captured", () => {
    const { runNextUpdate } = stubViewTransitions();
    render(<Calculator />);

    choose("Imperial");
    expect(screen.getByRole("radio", { name: "Imperial" })).toBeChecked();
    expect(fieldNames()).toEqual(["cm", "kg"]);

    runNextUpdate();
    expect(fieldNames()).toEqual(["ft", "in", "st", "lbs"]);
  });

  it("opens the extra row at once", () => {
    const { runNextUpdate } = stubViewTransitions();
    render(<Calculator />);
    const animate = stubLayout(236);
    paintHeight(fieldsRow(), 90);

    choose("Imperial");
    runNextUpdate();

    expect(animate).toHaveBeenCalledExactlyOnceWith(
      { gridTemplateRows: ["90px", "236px"] },
      expect.objectContaining({ duration: 240, delay: 0 }),
    );
  });

  it.each([
    ["after the old fields have left", 120, () => stubViewTransitions()],
    ["at once when nothing is seen leaving", 0, () => null],
  ])("closes the extra row %s", (_, delay, setUp) => {
    const transitions = setUp();
    render(<Calculator />);
    choose("Imperial");
    transitions?.runNextUpdate();
    const animate = stubLayout(90);
    paintHeight(fieldsRow(), 236);

    choose("Metric");
    transitions?.runNextUpdate();

    expect(animate).toHaveBeenCalledExactlyOnceWith(
      { gridTemplateRows: ["236px", "90px"] },
      expect.objectContaining({ duration: 240, delay }),
    );
  });
});
