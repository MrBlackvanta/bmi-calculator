import { type Assessment, ENTER_MS, EXIT_MS, type Unit } from "@/lib";
import { useRef, useState } from "react";
import { useGlidingRow } from "./use-gliding-row";

type ResultPanelProps = {
  assessment: Assessment | null;
  unit: Unit;
};

function panelTiming(isGrowing: boolean) {
  return { duration: isGrowing ? ENTER_MS : EXIT_MS };
}

export default function ResultPanel({ assessment, unit }: ResultPanelProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [history, setHistory] = useState({ hasResult: false, results: 0 });
  const hasResult = assessment !== null;

  if (hasResult !== history.hasResult) {
    setHistory({
      hasResult,
      results: history.results + Number(hasResult),
    });
  }

  const verdictKey = assessment
    ? `${assessment.weightClass} in ${unit}`
    : "welcome";
  useGlidingRow(rowRef, verdictKey, panelTiming);

  return (
    <div className="relative overflow-clip rounded-card peer-data-gliding/fields:pointer-events-none md:not-forced-colors:rounded-r-none forced-colors:border">
      <div
        ref={rowRef}
        className="grid grid-cols-1 grid-rows-1 bg-brand p-8 text-white md:rounded-r-full"
      >
        {assessment ? (
          <div className="grid items-center gap-6 self-start md:grid-cols-2">
            <div>
              <p className="font-semibold">Your BMI is...</p>
              <p className="mt-2 text-heading xl:text-display">
                <span
                  className="v-count-up"
                  data-counts={history.results === 1 || undefined}
                  style={
                    {
                      "--tenths": Math.round(Number(assessment.bmi) * 10),
                    } as React.CSSProperties
                  }
                >
                  <span>{assessment.bmi}</span>
                </span>
              </p>
            </div>
            <p key={verdictKey} className="v-rise-in text-caption">
              Your BMI suggests you’re {assessment.weightClass}. Your ideal
              weight is between{" "}
              <strong className="font-bold">{assessment.healthyWeight}</strong>.
            </p>
          </div>
        ) : (
          <div
            data-returns={history.results > 0 || undefined}
            className="self-start data-returns:v-fade-in"
          >
            <p className="text-title">Welcome!</p>
            <p className="mt-6 text-caption md:mt-4">
              Enter your height and weight and you’ll see your BMI result here
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
