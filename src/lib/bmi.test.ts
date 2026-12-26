import { describe, expect, it } from "vite-plus/test";
import {
  assessBody,
  calculateBmi,
  classifyBmi,
  formatHealthyWeight,
} from "./bmi";
import { inchesToCm, poundsToKg } from "./units";

const nbsp = String.fromCharCode(0xa0);
const everyInch = Array.from({ length: 58 }, (_, index) => index + 40);

function bmiInPounds(inches: number, pounds: number) {
  return calculateBmi(inchesToCm(inches), poundsToKg(pounds));
}

function readPounds(stones: string) {
  const [st, lbs] = stones.split(nbsp).map(parseFloat);
  return st * 14 + lbs;
}

describe("calculateBmi", () => {
  it.each([
    [185, 80, 23.4],
    [170, 70, 24.2],
    [160, 45, 17.6],
    [180, 100, 30.9],
    [200, 99.8, 25],
    [100, 20, 20],
    [250, 400, 64],
  ])("gives %d cm and %d kg a BMI of %d", (heightCm, weightKg, bmi) => {
    expect(calculateBmi(heightCm, weightKg)).toBe(bmi);
  });

  it("agrees with the imperial sample of 5ft 11in and 11st 4lbs", () => {
    expect(bmiInPounds(71, 158)).toBe(22);
  });
});

describe("classifyBmi", () => {
  it.each([
    [0, "underweight"],
    [18.4, "underweight"],
    [18.5, "healthy"],
    [24.9, "healthy"],
    [25, "overweight"],
    [29.9, "overweight"],
    [30, "obese"],
    [400, "obese"],
  ])("calls a BMI of %d %s", (bmi, weightClass) => {
    expect(classifyBmi(bmi)).toBe(weightClass);
  });
});

describe("formatHealthyWeight", () => {
  it.each([
    [185, "63.3kgs - 85.2kgs"],
    [200, "74.0kgs - 99.6kgs"],
    [150, "41.6kgs - 56.0kgs"],
  ])("lists kilograms for %d cm", (heightCm, range) => {
    expect(formatHealthyWeight(heightCm, "metric")).toBe(range);
  });

  it.each([
    [71, "9st 7lbs - 12st 10lbs"],
    [60, "6st 11lbs - 9st 1lbs"],
  ])("lists stones and pounds for %d inches", (inches, range) => {
    expect(
      formatHealthyWeight(inchesToCm(inches), "imperial").replaceAll(nbsp, " "),
    ).toBe(range);
  });

  it("keeps each weight whole when the line wraps", () => {
    expect(formatHealthyWeight(inchesToCm(71), "imperial")).toBe(
      `9st${nbsp}7lbs - 12st${nbsp}10lbs`,
    );
  });

  it.each(everyInch)(
    "lists only pounds that are healthy at %d inches",
    (inches) => {
      const [min, max] = formatHealthyWeight(inchesToCm(inches), "imperial")
        .split(" - ")
        .map(readPounds);

      expect(classifyBmi(bmiInPounds(inches, min))).toBe("healthy");
      expect(classifyBmi(bmiInPounds(inches, max))).toBe("healthy");
    },
  );

  it("lists only kilograms that are healthy at every height", () => {
    for (let heightCm = 100; heightCm <= 250; heightCm += 0.5) {
      const [min, max] = formatHealthyWeight(heightCm, "metric")
        .split(" - ")
        .map(parseFloat);

      expect(classifyBmi(calculateBmi(heightCm, min))).toBe("healthy");
      expect(classifyBmi(calculateBmi(heightCm, max))).toBe("healthy");
    }
  });
});

describe("assessBody", () => {
  it.each([
    [50, "14.6", 146, "underweight"],
    [80, "23.4", 234, "a healthy weight"],
    [100, "29.2", 292, "overweight"],
    [120, "35.1", 351, "obese"],
  ])(
    "describes 185 cm and %d kg",
    (weightKg, bmi, bmiInTenths, weightClass) => {
      expect(assessBody({ heightCm: 185, weightKg }, "metric")).toEqual({
        bmi,
        bmiInTenths,
        weightClass,
        healthyWeight: "63.3kgs - 85.2kgs",
      });
    },
  );

  it("keeps the decimal of a whole score", () => {
    expect(assessBody({ heightCm: 200, weightKg: 100 }, "metric").bmi).toBe(
      "25.0",
    );
  });
});
