import { describe, expect, it } from "vite-plus/test";
import { calculateBmi } from "./bmi";
import {
  BLANK_MEASUREMENTS,
  type FieldName,
  type Measurements,
  measurementsReducer,
  parseAmount,
  readBody,
} from "./measurements";
import type { Unit } from "./units";

function typeInto(
  start: Measurements,
  fields: Partial<Record<FieldName, string>>,
) {
  return Object.entries(fields).reduce(
    (measurements, [field, value]) =>
      measurementsReducer(measurements, {
        type: "typed",
        field: field as FieldName,
        value,
      }),
    start,
  );
}

function changeUnit(start: Measurements, unit: Unit) {
  return measurementsReducer(start, { type: "unitChanged", unit });
}

function readBmi(measurements: Measurements) {
  const body = readBody(measurements);
  return body && calculateBmi(body.heightCm, body.weightKg);
}

const imperial = changeUnit(BLANK_MEASUREMENTS, "imperial");

describe("parseAmount", () => {
  it.each([
    ["", null],
    ["   ", null],
    ["185", 185],
    [" 185 ", 185],
    ["80.5", 80.5],
    ["80,5", 80.5],
    ["80.", 80],
    [".5", 0.5],
    ["0", 0],
    [".", NaN],
    ["-80", NaN],
    ["1e2", NaN],
    ["80kg", NaN],
    ["1.2.3", NaN],
    ["1,000.5", NaN],
    ["Infinity", NaN],
  ])("reads %j as %s", (text, amount) => {
    expect(parseAmount(text)).toEqual(amount);
  });
});

describe("readBody", () => {
  it.each([
    [{}, null],
    [{ cm: "185" }, null],
    [{ kg: "80" }, null],
    [{ cm: "185", kg: "80" }, 23.4],
    [{ cm: "185", kg: "8" }, null],
    [{ cm: "18", kg: "80" }, null],
    [{ cm: "tall", kg: "80" }, null],
    [{ cm: "100", kg: "20" }, 20],
    [{ cm: "250", kg: "400" }, 64],
    [{ cm: "99.9", kg: "80" }, null],
    [{ cm: "250.1", kg: "80" }, null],
    [{ cm: "185", kg: "19.9" }, null],
    [{ cm: "185", kg: "400.1" }, null],
  ])("turns the metric fields %j into a BMI of %s", (fields, bmi) => {
    expect(readBmi(typeInto(BLANK_MEASUREMENTS, fields))).toBe(bmi);
  });

  it.each([
    [{}, null],
    [{ ft: "5", in: "11" }, null],
    [{ ft: "5", in: "11", st: "11", lbs: "4" }, 22],
    [{ ft: "6", st: "12" }, 22.8],
    [{ in: "71", lbs: "158" }, 22],
    [{ ft: "5", in: "eleven", st: "11" }, null],
  ])("turns the imperial fields %j into a BMI of %s", (fields, bmi) => {
    expect(readBmi(typeInto(imperial, fields))).toBe(bmi);
  });
});

describe("changing the unit", () => {
  const metric = typeInto(BLANK_MEASUREMENTS, { cm: "185", kg: "80" });

  it("converts what was typed", () => {
    expect(changeUnit(metric, "imperial").fields).toMatchObject({
      ft: "6",
      in: "0.8",
      st: "12",
      lbs: "8.4",
    });
  });

  it("converts imperial to a tenth of a unit", () => {
    const typed = typeInto(imperial, { ft: "5", in: "11", st: "11", lbs: "4" });

    expect(changeUnit(typed, "metric").fields).toMatchObject({
      cm: "180.3",
      kg: "71.7",
    });
  });

  it.each([
    ["182.8", "6", "0"],
    ["152.4", "5", "0"],
    ["182.6", "5", "11.9"],
  ])("carries %s cm over to %sft %sin", (cm, ft, inches) => {
    const typed = typeInto(BLANK_MEASUREMENTS, { cm });

    expect(changeUnit(typed, "imperial").fields).toMatchObject({
      ft,
      in: inches,
    });
  });

  it("gives back the exact numbers when nothing was typed in between", () => {
    const typed = typeInto(BLANK_MEASUREMENTS, { cm: "185,25", kg: "80.04" });
    const returned = changeUnit(changeUnit(typed, "imperial"), "metric");

    expect(returned.fields).toMatchObject({ cm: "185,25", kg: "80.04" });
  });

  it("never moves the BMI of the same body", () => {
    for (let cm = 100; cm <= 250; cm += 7) {
      for (let kg = 20; kg <= 400; kg += 13) {
        const typed = typeInto(BLANK_MEASUREMENTS, {
          cm: String(cm),
          kg: String(kg),
        });

        expect(readBmi(changeUnit(typed, "imperial"))).toBe(readBmi(typed));
      }
    }
  });

  it("reads the new unit as soon as something is typed in it", () => {
    const edited = typeInto(changeUnit(metric, "imperial"), { st: "11" });

    expect(readBmi(edited)).toBe(21.5);
    expect(changeUnit(edited, "metric").fields).toMatchObject({
      cm: "184.9",
      kg: "73.7",
    });
  });

  it("leaves blank and unreadable fields blank", () => {
    const typed = typeInto(BLANK_MEASUREMENTS, { cm: "tall" });

    expect(changeUnit(typed, "imperial").fields).toMatchObject({
      ft: "",
      in: "",
      st: "",
      lbs: "",
    });
  });
});

describe("flagging a value outside the limits", () => {
  const leaveHeight = (measurements: Measurements) =>
    measurementsReducer(measurements, { type: "left", measure: "height" });

  it.each([
    ["", false],
    ["185", false],
    ["100", false],
    ["250", false],
    ["99", true],
    ["251", true],
    ["tall", true],
  ])("after leaving a height of %j: %s", (cm, isFlagged) => {
    const typed = typeInto(BLANK_MEASUREMENTS, { cm });

    expect(typed.flagged.height).toBe(false);
    expect(leaveHeight(typed).flagged).toEqual({
      height: isFlagged,
      weight: false,
    });
  });

  it.each([
    ["height", "cm", ["18", "19", "185", "1850"]],
    ["weight", "kg", ["8", "9", "80", "8000"]],
  ] as const)(
    "drops the %s flag once fixed and waits for the next exit to raise it",
    (measure, field, [wrong, wrongStill, right, wrongAgain]) => {
      const type = (start: Measurements, value: string) =>
        typeInto(start, { [field]: value });
      const leave = (measurements: Measurements) =>
        measurementsReducer(measurements, { type: "left", measure });

      const flagged = leave(type(BLANK_MEASUREMENTS, wrong));
      const fixed = type(flagged, right);

      expect(type(flagged, wrongStill).flagged[measure]).toBe(true);
      expect(fixed.flagged[measure]).toBe(false);
      expect(type(fixed, wrongAgain).flagged[measure]).toBe(false);
      expect(leave(type(fixed, wrongAgain)).flagged[measure]).toBe(true);
    },
  );

  it.each([
    ["height", { ft: "3", in: "4" }, false],
    ["height", { ft: "3", in: "3" }, true],
    ["height", { ft: "8", in: "2" }, false],
    ["height", { ft: "8", in: "3" }, true],
    ["weight", { st: "3", lbs: "3" }, false],
    ["weight", { st: "3", lbs: "2" }, true],
    ["weight", { st: "62", lbs: "13" }, false],
    ["weight", { st: "63" }, true],
  ] as const)(
    "keeps the imperial %s message honest at %j",
    (measure, fields, isFlagged) => {
      const typed = typeInto(imperial, fields);
      const left = measurementsReducer(typed, { type: "left", measure });

      expect(left.flagged[measure]).toBe(isFlagged);
    },
  );
});
