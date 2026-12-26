import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import BmiMeaning from "./bmi-meaning";

describe("BmiMeaning", () => {
  it("is a region named by its heading, with the healthy range spelled out", () => {
    render(<BmiMeaning />);

    const region = screen.getByRole("region", {
      name: "What your BMI result means",
    });

    expect(within(region).getByRole("heading", { level: 2 })).toHaveTextContent(
      "What your BMI result means",
    );
    expect(region).toHaveTextContent("A BMI range of 18.5 to 24.9");
  });

  it("lists the three habits under the same heading", () => {
    render(<BmiMeaning />);

    const region = screen.getByRole("region", {
      name: "What your BMI result means",
    });
    const tips = within(region).getAllByRole("listitem");

    expect(
      tips.map(
        (tip) => within(tip).getByRole("heading", { level: 3 }).textContent,
      ),
    ).toEqual(["Healthy eating", "Regular exercise", "Adequate sleep"]);
    expect(tips[2]).toHaveTextContent("Sleep enhances mental clarity");
  });

  it("keeps the tip icons out of the accessibility tree", () => {
    render(<BmiMeaning />);

    expect(screen.getAllByRole("img")).toEqual([
      screen.getByRole("img", { name: /sushi/ }),
    ]);
  });

  it("offers the photo at both densities and loads it without waiting", () => {
    render(<BmiMeaning />);

    const photo = screen.getByRole("img", { name: /sushi/ });

    expect(photo).toHaveAttribute(
      "srcset",
      expect.stringMatching(/man-eating\.webp 1w, .*man-eating-2x\.webp 1w/),
    );
    expect(photo).not.toHaveAttribute("loading", "lazy");
  });
});
