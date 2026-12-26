import { SITE_NAME } from "@/data";
import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vite-plus/test";
import SiteHeader from "./site-header";

it("is the page's banner and names the site", () => {
  render(<SiteHeader />);

  expect(
    within(screen.getByRole("banner")).getByRole("img", { name: SITE_NAME }),
  ).toBeInTheDocument();
});
