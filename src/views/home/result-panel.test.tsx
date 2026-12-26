import { assessBody } from "@/lib";
import { render } from "@testing-library/react";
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
      <ResultPanel assessment={healthy} />,
    );
    translatePage(container);

    rerender(<ResultPanel assessment={obese} />);

    expect(container).toHaveTextContent("35.1");
    expect(container).toHaveTextContent("Your BMI suggests you’re obese.");
    expect(container).not.toHaveTextContent("a healthy weight");
  });
});
