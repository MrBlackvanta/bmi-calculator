import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";
import Calculator from "./calculator";

function field(name: RegExp | string) {
  return screen.getByRole("textbox", { name: new RegExp(`^${name}`) });
}

function setUp() {
  render(<Calculator />);
  return userEvent.setup();
}

async function chooseImperial(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("radio", { name: "Imperial" }));
}

describe("Calculator", () => {
  it("is a form named by its heading, with a group per question", () => {
    setUp();

    expect(
      screen.getByRole("form", { name: "Enter your details below" }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole("group").map((group) => group.firstChild),
    ).toEqual([
      screen.getByText("Units"),
      screen.getByText("Height"),
      screen.getByText("Weight"),
    ]);
  });

  it("starts in metric with a welcome in place of a result", () => {
    setUp();

    expect(screen.getByRole("radio", { name: "Metric" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Imperial" })).not.toBeChecked();
    expect(screen.getAllByRole("textbox")).toEqual([
      field("Height in centimetres"),
      field("Weight in kilograms"),
    ]);
    expect(screen.getByText("Welcome!")).toBeInTheDocument();
    expect(screen.queryByText("Your BMI is...")).not.toBeInTheDocument();
  });

  it("shows the result as soon as both answers make sense", async () => {
    const user = setUp();

    await user.type(field("Height in centimetres"), "185");
    expect(screen.getByText("Welcome!")).toBeInTheDocument();

    await user.type(field("Weight in kilograms"), "8");
    expect(screen.getByText("Welcome!")).toBeInTheDocument();

    await user.type(field("Weight in kilograms"), "0");
    expect(screen.queryByText("Welcome!")).not.toBeInTheDocument();
    expect(screen.getByText("23.4")).toBeInTheDocument();
    expect(screen.getByText(/Your BMI suggests/)).toHaveTextContent(
      "Your BMI suggests you’re a healthy weight. Your ideal weight is between 63.3kgs - 85.2kgs.",
    );
  });

  it("goes back to the welcome when an answer is cleared", async () => {
    const user = setUp();

    await user.type(field("Height in centimetres"), "185");
    await user.type(field("Weight in kilograms"), "80");
    await user.clear(field("Height in centimetres"));

    expect(screen.getByText("Welcome!")).toBeInTheDocument();
    expect(screen.queryByText("23.4")).not.toBeInTheDocument();
  });

  it("asks for feet, inches, stones and pounds in imperial", async () => {
    const user = setUp();
    await chooseImperial(user);

    expect(screen.getAllByRole("textbox")).toEqual([
      field("Height in feet"),
      field("Height in inches"),
      field("Weight in stones"),
      field("Weight in pounds"),
    ]);

    await user.type(field("Height in feet"), "5");
    await user.type(field("Height in inches"), "11");
    await user.type(field("Weight in stones"), "11");
    await user.type(field("Weight in pounds"), "4");

    expect(screen.getByText("22.0")).toBeInTheDocument();
    expect(screen.getByText(/Your BMI suggests/)).toHaveTextContent(
      "Your ideal weight is between 9st 7lbs - 12st 10lbs.",
    );
  });

  it("converts the answers and keeps the score when the unit changes", async () => {
    const user = setUp();

    await user.type(field("Height in centimetres"), "185");
    await user.type(field("Weight in kilograms"), "80");
    await chooseImperial(user);

    expect(field("Height in feet")).toHaveValue("6");
    expect(field("Height in inches")).toHaveValue("0.8");
    expect(field("Weight in stones")).toHaveValue("12");
    expect(field("Weight in pounds")).toHaveValue("8.4");
    expect(screen.getByText("23.4")).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "Metric" }));

    expect(field("Height in centimetres")).toHaveValue("185");
    expect(field("Weight in kilograms")).toHaveValue("80");
  });

  it("changes the unit with the arrow keys and keeps focus on the choice", async () => {
    const user = setUp();

    await user.tab();
    await user.keyboard("{ArrowRight}");

    expect(screen.getByRole("radio", { name: "Imperial" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Imperial" })).toHaveFocus();
  });

  it("waits until the field is left before calling a value wrong", async () => {
    const user = setUp();
    const height = field("Height in centimetres");

    await user.type(height, "18");
    expect(screen.queryByText(/^Height must be/)).not.toBeInTheDocument();
    expect(height).not.toHaveAttribute("aria-invalid");

    await user.tab();
    expect(screen.getByText("Height must be 100 to 250 cm.")).toBeVisible();
    expect(height).toBeInvalid();
    expect(height).toHaveAccessibleDescription("Height must be 100 to 250 cm.");
    expect(field("Weight in kilograms")).not.toHaveAttribute("aria-invalid");

    await user.type(height, "5");
    expect(screen.queryByText(/^Height must be/)).not.toBeInTheDocument();
    expect(height).not.toHaveAttribute("aria-invalid");
  });

  it("judges feet and inches together, once both have been left", async () => {
    const user = setUp();
    await chooseImperial(user);

    await user.type(field("Height in feet"), "3");
    await user.tab();
    expect(field("Height in inches")).toHaveFocus();
    expect(screen.queryByText(/^Height must be/)).not.toBeInTheDocument();

    await user.tab();
    expect(field("Height in feet")).toBeInvalid();
    expect(field("Height in inches")).toBeInvalid();
    expect(field("Height in inches")).toHaveAccessibleDescription(
      "Height must be 3ft 4in to 8ft 2in.",
    );
  });

  it("leaves empty fields alone", async () => {
    const user = setUp();

    await user.click(field("Height in centimetres"));
    await user.tab();
    await user.tab();

    expect(screen.queryByText(/must be/)).not.toBeInTheDocument();
  });

  it("does not submit or clear anything on Enter", async () => {
    const submitted = vi.fn((event: Event) => event.preventDefault());
    const user = setUp();
    screen.getByRole("form").addEventListener("submit", submitted);

    await user.type(field("Height in centimetres"), "185{Enter}");

    expect(submitted).not.toHaveBeenCalled();
    expect(field("Height in centimetres")).toHaveValue("185");
  });
});

describe("answers given before the page is interactive", () => {
  function hydrateAfter(answerEarly: (container: HTMLElement) => void) {
    const container = document.createElement("div");
    document.body.append(container);
    container.innerHTML = renderToString(<Calculator />);
    answerEarly(container);
    render(<Calculator />, { container, hydrate: true });
  }

  const earlyInput = (container: HTMLElement, selector: string) =>
    container.querySelector<HTMLInputElement>(selector)!;

  it("counts what was already typed", () => {
    hydrateAfter((container) => {
      earlyInput(container, "[name=cm]").value = "185";
      earlyInput(container, "[name=kg]").value = "80";
    });

    expect(field("Height in centimetres")).toHaveValue("185");
    expect(screen.getByText("23.4")).toBeInTheDocument();
  });

  it("honours the unit that was already chosen", () => {
    hydrateAfter((container) => {
      earlyInput(container, "[name=cm]").value = "185";
      earlyInput(container, "[value=imperial]").checked = true;
    });

    expect(screen.getByRole("radio", { name: "Imperial" })).toBeChecked();
    expect(field("Height in feet")).toHaveValue("6");
    expect(field("Height in inches")).toHaveValue("0.8");
  });
});

describe("the spoken status", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const settle = (ms: number) =>
    act(() => {
      vi.advanceTimersByTime(ms);
    });
  const typeInto = (name: string, value: string) =>
    fireEvent.change(field(name), { target: { value } });

  it("is mounted empty, then speaks once the typing stops", () => {
    render(<Calculator />);
    const status = screen.getByRole("status");
    expect(status).toBeEmptyDOMElement();

    typeInto("Height in centimetres", "185");
    typeInto("Weight in kilograms", "80");
    settle(900);
    expect(status).toBeEmptyDOMElement();

    typeInto("Weight in kilograms", "81");
    settle(900);
    expect(status).toBeEmptyDOMElement();

    settle(100);
    expect(status).toHaveTextContent(
      "Your BMI is 23.7, a healthy weight. Your ideal weight is between 63.3kgs - 85.2kgs.",
    );
  });

  it("speaks every value that is out of range", () => {
    render(<Calculator />);

    typeInto("Height in centimetres", "18");
    fireEvent.blur(field("Height in centimetres"));
    typeInto("Weight in kilograms", "8");
    fireEvent.blur(field("Weight in kilograms"));
    settle(1000);

    expect(screen.getByRole("status")).toHaveTextContent(
      "Height must be 100 to 250 cm. Weight must be 20 to 400 kg.",
    );
  });
});
