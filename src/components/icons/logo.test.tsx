import { render, screen } from "@testing-library/react";
import { expect, it } from "vite-plus/test";
import Logo from "./logo";

it("announces the mark by the product's name", () => {
  render(<Logo />);

  expect(screen.getByRole("img", { name: "Counterpoise" })).toBeInTheDocument();
});
