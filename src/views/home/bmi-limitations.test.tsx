import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import BmiLimitations from "./bmi-limitations";

describe("BmiLimitations", () => {
  it("is a region named by its heading", () => {
    render(<BmiLimitations />);

    const region = screen.getByRole("region", { name: "Limitations of BMI" });

    expect(within(region).getByRole("heading", { level: 2 })).toHaveTextContent(
      "Limitations of BMI",
    );
    expect(region).toHaveTextContent("it is not suited for every person");
  });

  it("lists the five groups in order, each with its own reason", () => {
    render(<BmiLimitations />);

    const groups = screen.getAllByRole("listitem").map((group) => ({
      title: within(group).getByRole("heading", { level: 3 }).textContent,
      reason: within(group).getByRole("paragraph").textContent,
    }));

    expect(groups).toEqual([
      { title: "Gender", reason: expect.stringMatching(/a child’s age/) },
      { title: "Age", reason: expect.stringMatching(/muscle loss/) },
      { title: "Muscle", reason: expect.stringMatching(/muscle from fat/) },
      { title: "Pregnancy", reason: expect.stringMatching(/growing baby/) },
      { title: "Race", reason: expect.stringMatching(/practice nurse/) },
    ]);
  });

  it("keeps the group icons out of the accessibility tree", () => {
    render(<BmiLimitations />);

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
});
