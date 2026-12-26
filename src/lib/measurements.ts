import type { Body } from "./bmi";
import {
  cmToInches,
  INCHES_PER_FOOT,
  inchesToCm,
  kgToPounds,
  POUNDS_PER_STONE,
  poundsToKg,
  type Unit,
} from "./units";

export type Measure = "height" | "weight";

export type FieldName = "cm" | "kg" | "ft" | "in" | "st" | "lbs";

export type Measurements = {
  unit: Unit;
  typedIn: Unit;
  fields: Record<FieldName, string>;
  flagged: Record<Measure, boolean>;
};

export type MeasurementsAction =
  | { type: "typed"; field: FieldName; value: string }
  | { type: "left"; measure: Measure }
  | { type: "unitChanged"; unit: Unit };

const LIMITS = {
  height: { min: 100, max: 250 },
  weight: { min: 20, max: 400 },
};

export const LIMIT_MESSAGES: Record<Unit, Record<Measure, string>> = {
  metric: {
    height: "Height must be 100 to 250 cm.",
    weight: "Weight must be 20 to 400 kg.",
  },
  imperial: {
    height: "Height must be 3ft 4in to 8ft 2in.",
    weight: "Weight must be 3st 3lbs to 62st 13lbs.",
  },
};

export const BLANK_MEASUREMENTS: Measurements = {
  unit: "metric",
  typedIn: "metric",
  fields: { cm: "", kg: "", ft: "", in: "", st: "", lbs: "" },
  flagged: { height: false, weight: false },
};

export function parseAmount(text: string) {
  const amount = text.trim().replace(",", ".");

  if (amount === "") return null;
  return /^(\d+\.?\d*|\.\d+)$/.test(amount) ? Number(amount) : NaN;
}

function parsePair(large: string, small: string, smallPerLarge: number) {
  const largeAmount = parseAmount(large);
  const smallAmount = parseAmount(small);

  if (largeAmount === null && smallAmount === null) return null;
  return (largeAmount ?? 0) * smallPerLarge + (smallAmount ?? 0);
}

function readHeight({ typedIn, fields }: Measurements) {
  if (typedIn === "metric") return parseAmount(fields.cm);

  const inches = parsePair(fields.ft, fields.in, INCHES_PER_FOOT);
  return inches === null ? null : inchesToCm(inches);
}

function readWeight({ typedIn, fields }: Measurements) {
  if (typedIn === "metric") return parseAmount(fields.kg);

  const pounds = parsePair(fields.st, fields.lbs, POUNDS_PER_STONE);
  return pounds === null ? null : poundsToKg(pounds);
}

function isWithinLimits(measure: Measure, amount: number) {
  return amount >= LIMITS[measure].min && amount <= LIMITS[measure].max;
}

function isOutOfRange(measurements: Measurements, measure: Measure) {
  const amount =
    measure === "height" ? readHeight(measurements) : readWeight(measurements);

  return amount !== null && !isWithinLimits(measure, amount);
}

export function readBody(measurements: Measurements): Body | null {
  const heightCm = readHeight(measurements);
  const weightKg = readWeight(measurements);

  if (heightCm === null || !isWithinLimits("height", heightCm)) return null;
  if (weightKg === null || !isWithinLimits("weight", weightKg)) return null;
  return { heightCm, weightKg };
}

function isReadable(amount: number | null): amount is number {
  return amount !== null && !Number.isNaN(amount);
}

function toTenths(amount: number | null) {
  return isReadable(amount) ? String(Math.round(amount * 10) / 10) : "";
}

function toPair(amount: number, smallPerLarge: number) {
  const tenths = Math.round(amount * 10);
  const tenthsPerLarge = smallPerLarge * 10;

  return [
    String(Math.floor(tenths / tenthsPerLarge)),
    String((tenths % tenthsPerLarge) / 10),
  ];
}

function convertFields(measurements: Measurements, unit: Unit) {
  const heightCm = readHeight(measurements);
  const weightKg = readWeight(measurements);

  if (unit === "metric") {
    return { cm: toTenths(heightCm), kg: toTenths(weightKg) };
  }

  const [ft, inches] = isReadable(heightCm)
    ? toPair(cmToInches(heightCm), INCHES_PER_FOOT)
    : ["", ""];
  const [st, lbs] = isReadable(weightKg)
    ? toPair(kgToPounds(weightKg), POUNDS_PER_STONE)
    : ["", ""];

  return { ft, in: inches, st, lbs };
}

export function measurementsReducer(
  measurements: Measurements,
  action: MeasurementsAction,
): Measurements {
  const { fields, flagged, typedIn, unit } = measurements;

  switch (action.type) {
    case "typed": {
      const typed = {
        ...measurements,
        typedIn: unit,
        fields: { ...fields, [action.field]: action.value },
      };

      return {
        ...typed,
        flagged: {
          height: flagged.height && isOutOfRange(typed, "height"),
          weight: flagged.weight && isOutOfRange(typed, "weight"),
        },
      };
    }
    case "left":
      return {
        ...measurements,
        flagged: {
          ...flagged,
          [action.measure]: isOutOfRange(measurements, action.measure),
        },
      };
    case "unitChanged":
      if (action.unit === typedIn) return { ...measurements, unit: typedIn };

      return {
        ...measurements,
        unit: action.unit,
        fields: { ...fields, ...convertFields(measurements, action.unit) },
      };
  }
}
