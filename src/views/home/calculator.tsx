"use client";

import {
  assessBody,
  BLANK_MEASUREMENTS,
  ENTER_MS,
  EXIT_MS,
  LIMIT_MESSAGES,
  type Measure,
  measurementsReducer,
  readBody,
} from "@/lib";
import { useReducer, useRef } from "react";
import MeasureFields from "./measure-fields";
import ResultPanel from "./result-panel";
import SettledStatus from "./settled-status";
import UnitPicker from "./unit-picker";
import { useEarlyAnswers } from "./use-early-answers";
import { useGlidingRow } from "./use-gliding-row";
import { useShownUnit } from "./use-shown-unit";

const MEASURES: readonly Measure[] = ["height", "weight"];

function fieldsTiming(isGrowing: boolean) {
  const oldFieldsAreLeaving = "replaced" in document.documentElement.dataset;

  return {
    duration: ENTER_MS,
    delay: !isGrowing && oldFieldsAreLeaving ? EXIT_MS : 0,
  };
}

export default function Calculator() {
  const [measurements, dispatch] = useReducer(
    measurementsReducer,
    BLANK_MEASUREMENTS,
  );
  const formRef = useRef<HTMLFormElement>(null);
  useEarlyAnswers(formRef, dispatch);

  const { fields, flagged } = measurements;
  const unit = useShownUnit(measurements.unit);
  const fieldsRef = useRef<HTMLDivElement>(null);
  useGlidingRow(fieldsRef, unit, fieldsTiming);

  const messages = LIMIT_MESSAGES[unit];
  const errors = MEASURES.filter((measure) => flagged[measure]).map(
    (measure) => messages[measure],
  );
  const body = readBody(measurements);
  const assessment = body && assessBody(body, unit);

  return (
    <form
      ref={formRef}
      aria-labelledby="calculator-title"
      autoComplete="off"
      className="flex flex-col gap-6 self-start v-card p-4 xs:p-6 md:gap-8 md:p-8"
    >
      <h2 id="calculator-title" className="text-title">
        Enter your details below
      </h2>
      <UnitPicker
        unit={measurements.unit}
        onChange={(nextUnit) =>
          dispatch({ type: "unitChanged", unit: nextUnit })
        }
      />
      <div ref={fieldsRef} className="peer/fields grid grid-cols-1 grid-rows-1">
        <div
          key={unit}
          data-unit={unit}
          className="grid v-fields gap-x-6 gap-y-4 self-start md:gap-y-8 md:data-[unit=metric]:grid-cols-2 xl:gap-y-6"
        >
          {MEASURES.map((measure) => (
            <MeasureFields
              key={measure}
              measure={measure}
              unit={unit}
              values={fields}
              error={flagged[measure] ? messages[measure] : undefined}
              onType={(field, value) =>
                dispatch({ type: "typed", field, value })
              }
              onLeave={() => dispatch({ type: "left", measure })}
            />
          ))}
        </div>
      </div>
      <ResultPanel assessment={assessment} unit={unit} />
      <SettledStatus
        text={
          errors.join(" ") ||
          (assessment
            ? `Your BMI is ${assessment.bmi}, ${assessment.weightClass}. Your ideal weight is between ${assessment.healthyWeight}.`
            : "")
        }
      />
    </form>
  );
}
