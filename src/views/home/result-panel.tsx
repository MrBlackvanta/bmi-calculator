import type { Assessment } from "@/lib";

type ResultPanelProps = {
  assessment: Assessment | null;
};

export default function ResultPanel({ assessment }: ResultPanelProps) {
  return (
    <div className="overflow-clip rounded-card md:not-forced-colors:rounded-r-none forced-colors:border">
      <div className="bg-brand p-8 text-white md:rounded-r-full">
        {assessment ? (
          <div className="grid items-center gap-6 md:grid-cols-2">
            <div>
              <p className="font-semibold">Your BMI is...</p>
              <p className="mt-2 text-heading xl:text-display">
                {assessment.bmi}
              </p>
            </div>
            <p key={assessment.weightClass} className="text-caption">
              Your BMI suggests you’re {assessment.weightClass}. Your ideal
              weight is between{" "}
              <strong className="font-bold">{assessment.healthyWeight}</strong>.
            </p>
          </div>
        ) : (
          <>
            <p className="text-title">Welcome!</p>
            <p className="mt-6 text-caption md:mt-4">
              Enter your height and weight and you’ll see your BMI result here
            </p>
          </>
        )}
      </div>
    </div>
  );
}
