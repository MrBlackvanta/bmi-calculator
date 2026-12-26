import type { MeasurementsAction } from "@/lib";
import { type Dispatch, type RefObject, useEffect } from "react";

const METRIC_FIELDS = ["cm", "kg"] as const;

export function useEarlyAnswers(
  formRef: RefObject<HTMLFormElement | null>,
  dispatch: Dispatch<MeasurementsAction>,
) {
  useEffect(() => {
    if (!formRef.current) return;
    const answers = new FormData(formRef.current);

    for (const field of METRIC_FIELDS) {
      const value = answers.get(field);
      if (typeof value === "string" && value !== "") {
        dispatch({ type: "typed", field, value });
      }
    }

    if (answers.get("unit") === "imperial") {
      dispatch({ type: "unitChanged", unit: "imperial" });
    }
  }, [formRef, dispatch]);
}
