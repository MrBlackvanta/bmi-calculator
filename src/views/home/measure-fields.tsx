import type { FieldName, Measure, Unit } from "@/lib";
import { useId } from "react";

type Field = { name: FieldName; label: string };

type MeasureFieldsProps = {
  measure: Measure;
  unit: Unit;
  values: Record<FieldName, string>;
  error?: string;
  onType: (field: FieldName, value: string) => void;
  onLeave: () => void;
};

const TITLES: Record<Measure, string> = {
  height: "Height",
  weight: "Weight",
};

const FIELDS: Record<Unit, Record<Measure, readonly Field[]>> = {
  metric: {
    height: [{ name: "cm", label: "Height in centimetres" }],
    weight: [{ name: "kg", label: "Weight in kilograms" }],
  },
  imperial: {
    height: [
      { name: "ft", label: "Height in feet" },
      { name: "in", label: "Height in inches" },
    ],
    weight: [
      { name: "st", label: "Weight in stones" },
      { name: "lbs", label: "Weight in pounds" },
    ],
  },
};

export default function MeasureFields({
  measure,
  unit,
  values,
  error,
  onType,
  onLeave,
}: MeasureFieldsProps) {
  const errorId = useId();

  function handleBlur({ target, relatedTarget }: React.FocusEvent) {
    if (!target.closest("fieldset")?.contains(relatedTarget)) onLeave();
  }

  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-caption">{TITLES[measure]}</legend>
      <div className="grid grid-cols-2 gap-4 md:gap-6">
        {FIELDS[unit][measure].map(({ name, label }) => (
          <label
            key={name}
            className="v-field only:col-span-full xl:only:h-15.25"
          >
            <span className="sr-only">{label}</span>
            <input
              type="text"
              inputMode="decimal"
              name={name}
              placeholder="0"
              value={values[name]}
              onChange={(event) => onType(name, event.target.value)}
              onBlur={handleBlur}
              aria-invalid={error ? true : undefined}
              aria-describedby={error && errorId}
              className="v-field-input"
            />
            <span aria-hidden="true" className="text-brand">
              {name}
            </span>
          </label>
        ))}
      </div>
      {error && (
        <p id={errorId} className="mt-2 text-caption text-error">
          {error}
        </p>
      )}
    </fieldset>
  );
}
