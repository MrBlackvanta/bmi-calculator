import { assessBody, type Unit } from "@/lib";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import ResultPanel from "./result-panel";

function translatePage(root: HTMLElement) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];

  while (walker.nextNode()) texts.push(walker.currentNode as Text);
  for (const text of texts) {
    const translation = document.createElement("span");
    translation.textContent = text.data;
    text.replaceWith(translation);
  }
}

describe("ResultPanel", () => {
  it("never leaves the old verdict beside a new score on a page the browser translated", () => {
    const healthy = assessBody({ heightCm: 185, weightKg: 80 }, "metric");
    const obese = assessBody({ heightCm: 185, weightKg: 120 }, "metric");
    const { container, rerender } = render(
      <ResultPanel assessment={healthy} unit="metric" />,
    );
    translatePage(container);

    rerender(<ResultPanel assessment={obese} unit="metric" />);

    expect(container).toHaveTextContent("35.1");
    expect(container).toHaveTextContent("Your BMI suggests you’re obese.");
    expect(container).not.toHaveTextContent("a healthy weight");
  });

  it("counts the score up on the first result only", () => {
    const first = assessBody({ heightCm: 185, weightKg: 80 }, "metric");
    const second = assessBody({ heightCm: 185, weightKg: 85 }, "metric");
    const { rerender } = render(
      <ResultPanel assessment={null} unit="metric" />,
    );

    rerender(<ResultPanel assessment={first} unit="metric" />);
    expect(screen.getByText("23.4").parentElement).toHaveAttribute(
      "data-counts",
    );

    rerender(<ResultPanel assessment={null} unit="metric" />);
    rerender(<ResultPanel assessment={second} unit="metric" />);
    expect(screen.getByText("24.8").parentElement).not.toHaveAttribute(
      "data-counts",
    );
  });

  it("keeps the same score element through edits and unit changes, so it never counts again", () => {
    const metric = assessBody({ heightCm: 185, weightKg: 80 }, "metric");
    const heavier = assessBody({ heightCm: 185, weightKg: 85 }, "metric");
    const imperial = assessBody({ heightCm: 185, weightKg: 85 }, "imperial");
    const { rerender } = render(
      <ResultPanel assessment={metric} unit="metric" />,
    );
    const score = screen.getByText("23.4");

    rerender(<ResultPanel assessment={heavier} unit="metric" />);
    rerender(<ResultPanel assessment={imperial} unit="imperial" />);

    expect(screen.getByText("24.8")).toBe(score);
  });

  it("brings in a new sentence when the verdict or the unit changes, not on every edit", () => {
    const sentence = () => screen.getByText(/Your BMI suggests/);
    const show = (weightKg: number, unit: Unit) => (
      <ResultPanel
        assessment={assessBody({ heightCm: 185, weightKg }, unit)}
        unit={unit}
      />
    );
    const { rerender } = render(show(80, "metric"));
    const healthy = sentence();

    rerender(show(81, "metric"));
    expect(sentence()).toBe(healthy);

    rerender(show(90, "metric"));
    const overweight = sentence();
    expect(overweight).not.toBe(healthy);

    rerender(show(90, "imperial"));
    expect(sentence()).not.toBe(overweight);
  });

  it("fades the welcome back in after a result, but not when the page opens", () => {
    const result = assessBody({ heightCm: 185, weightKg: 80 }, "metric");
    const welcome = () => screen.getByText("Welcome!").parentElement;
    const { rerender } = render(
      <ResultPanel assessment={null} unit="metric" />,
    );
    expect(welcome()).not.toHaveAttribute("data-returns");

    rerender(<ResultPanel assessment={result} unit="metric" />);
    rerender(<ResultPanel assessment={null} unit="metric" />);
    expect(welcome()).toHaveAttribute("data-returns");
  });
});
