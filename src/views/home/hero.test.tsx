import { render, screen } from "@testing-library/react";
import { expect, it } from "vite-plus/test";
import Hero from "./hero";

it("puts the page title above the calculator's", () => {
  render(<Hero />);

  expect(
    screen.getAllByRole("heading").map((heading) => heading.textContent),
  ).toEqual(["Body Mass Index Calculator", "Enter your details below"]);
  expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName(
    "Body Mass Index Calculator",
  );
});
