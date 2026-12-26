import { kgToPounds, POUNDS_PER_STONE, type Unit } from "./units";

export type Body = { heightCm: number; weightKg: number };

type WeightClass = "underweight" | "healthy" | "overweight" | "obese";

const nonBreakingSpace = String.fromCharCode(0xa0);

const HEALTHY_BMI = { min: 18.5, max: 24.9 };

const WEIGHT_CLASS_WORDS: Record<WeightClass, string> = {
  underweight: "underweight",
  healthy: "a healthy weight",
  overweight: "overweight",
  obese: "obese",
};

export function calculateBmi(heightCm: number, weightKg: number) {
  const heightM = heightCm / 100;

  return Math.round((weightKg / heightM ** 2) * 10) / 10;
}

export function classifyBmi(bmi: number): WeightClass {
  if (bmi < 18.5) return "underweight";
  if (bmi < 25) return "healthy";
  if (bmi < 30) return "overweight";
  return "obese";
}

function formatStones(pounds: number) {
  const stones = Math.floor(pounds / POUNDS_PER_STONE);

  return `${stones}st${nonBreakingSpace}${pounds % POUNDS_PER_STONE}lbs`;
}

export function formatHealthyWeight(heightCm: number, unit: Unit) {
  const heightM = heightCm / 100;
  const minKg = HEALTHY_BMI.min * heightM ** 2;
  const maxKg = HEALTHY_BMI.max * heightM ** 2;

  if (unit === "metric") {
    return `${minKg.toFixed(1)}kgs - ${maxKg.toFixed(1)}kgs`;
  }

  const lightestHealthyPounds = Math.ceil(kgToPounds(minKg));
  const heaviestHealthyPounds = Math.floor(kgToPounds(maxKg));

  return `${formatStones(lightestHealthyPounds)} - ${formatStones(heaviestHealthyPounds)}`;
}

export function assessBody({ heightCm, weightKg }: Body, unit: Unit) {
  const bmi = calculateBmi(heightCm, weightKg);

  return {
    bmi: bmi.toFixed(1),
    bmiInTenths: Math.round(bmi * 10),
    weightClass: WEIGHT_CLASS_WORDS[classifyBmi(bmi)],
    healthyWeight: formatHealthyWeight(heightCm, unit),
  };
}

export type Assessment = ReturnType<typeof assessBody>;
