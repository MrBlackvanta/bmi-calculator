import { EatingIcon, ExerciseIcon, SleepIcon } from "@/components/icons";

const TIPS = [
  {
    title: "Healthy eating",
    description:
      "Healthy eating promotes weight control, disease prevention, better digestion, immunity, mental clarity, and mood.",
    icon: <EatingIcon className="shrink-0 text-pink" />,
  },
  {
    title: "Regular exercise",
    description:
      "Exercise improves fitness, aids weight control, elevates mood, and reduces disease risk, fostering wellness and longevity.",
    icon: <ExerciseIcon className="shrink-0 text-orange" />,
  },
  {
    title: "Adequate sleep",
    description:
      "Sleep enhances mental clarity, emotional stability, and physical wellness, promoting overall restoration and rejuvenation.",
    icon: <SleepIcon className="shrink-0 text-teal" />,
  },
];

export default function HealthTips() {
  return (
    <div className="v-tips-backdrop px-4 py-14 xs:px-6 md:py-15 xl:m-2.5 xl:py-20.5">
      <ul className="mx-auto grid max-w-171.5 gap-10 xl:max-w-290 xl:grid-cols-3 xl:gap-8">
        {TIPS.map(({ title, description, icon }) => (
          <li
            key={title}
            className="flex flex-col gap-8 md:flex-row md:items-center md:gap-10 xl:flex-col xl:items-start xl:gap-12"
          >
            {icon}
            <div>
              <h3 className="text-title">{title}</h3>
              <p className="mt-6">{description}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
