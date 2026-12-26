import type { Unit } from "@/lib";

type UnitPickerProps = {
  unit: Unit;
  onChange: (unit: Unit) => void;
};

const OPTIONS: readonly { value: Unit; label: string }[] = [
  { value: "metric", label: "Metric" },
  { value: "imperial", label: "Imperial" },
];

export default function UnitPicker({ unit, onChange }: UnitPickerProps) {
  return (
    <fieldset className="grid grid-cols-2 gap-6">
      <legend className="sr-only">Units</legend>
      {OPTIONS.map(({ value, label }) => (
        <label
          key={value}
          className="group/unit flex cursor-pointer items-center gap-4 font-semibold text-ink"
        >
          <input
            type="radio"
            name="unit"
            value={value}
            checked={unit === value}
            onChange={() => onChange(value)}
            className="v-radio"
          />
          {label}
        </label>
      ))}
    </fieldset>
  );
}
