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
