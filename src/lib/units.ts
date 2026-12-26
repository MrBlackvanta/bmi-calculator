export type Unit = "metric" | "imperial";

const CM_PER_INCH = 2.54;
const KG_PER_POUND = 0.45359237;

export const INCHES_PER_FOOT = 12;
export const POUNDS_PER_STONE = 14;

export function inchesToCm(inches: number) {
  return inches * CM_PER_INCH;
}

export function cmToInches(cm: number) {
  return cm / CM_PER_INCH;
}

export function poundsToKg(pounds: number) {
  return pounds * KG_PER_POUND;
}

export function kgToPounds(kg: number) {
  return kg / KG_PER_POUND;
}
