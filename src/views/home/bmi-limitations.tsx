import {
  AgeIcon,
  GenderIcon,
  MuscleIcon,
  PregnancyIcon,
  RaceIcon,
} from "@/components/icons";

const LIMITATIONS = [
  {
    title: "Gender",
    description:
      "The development and body fat composition of girls and boys vary with age. Consequently, a child’s age and gender are considered when evaluating their BMI.",
    icon: <GenderIcon className="shrink-0 text-vermilion" />,
    placement:
      "xl:col-span-3 xl:col-start-4 xl:mb-2 xl:w-91.25 xl:justify-self-center",
  },
  {
    title: "Age",
    description:
      "In aging individuals, increased body fat and muscle loss may cause BMI to underestimate body fat content.",
    icon: <AgeIcon className="shrink-0 text-teal" />,
    placement: "xl:col-span-2 xl:col-start-3",
  },
  {
    title: "Muscle",
    description:
      "BMI may misclassify muscular individuals as overweight or obese, as it doesn’t differentiate muscle from fat.",
    icon: <MuscleIcon className="shrink-0 text-violet" />,
    placement: "xl:col-span-2 xl:col-start-5",
  },
  {
    title: "Pregnancy",
    description:
      "Expectant mothers experience weight gain due to their growing baby. Maintaining a healthy pre-pregnancy BMI is advisable to minimise health risks for both mother and child.",
    icon: <PregnancyIcon className="shrink-0 text-yellow" />,
    placement: "xl:col-span-2 xl:col-start-2",
  },
  {
    title: "Race",
    description:
      "Certain health concerns may affect individuals of some Black and Asian origins at lower BMIs than others. To learn more, it is advised to discuss this with your GP or practice nurse.",
    icon: <RaceIcon className="shrink-0 text-pink" />,
    placement:
      "md:col-span-full md:w-91.25 md:justify-self-center xl:col-span-2 xl:col-start-4 xl:w-auto xl:justify-self-auto",
  },
];

export default function BmiLimitations() {
  return (
    <section
      aria-labelledby="bmi-limitations-title"
      className="px-4 pt-20.5 pb-24 xs:px-6 md:pt-24 xl:py-28.75"
    >
      <div className="mx-auto max-w-171.5 xl:grid xl:max-w-290 xl:grid-cols-6 xl:gap-x-8 xl:gap-y-6 xl:bg-[url(/pattern-curved-line-right.svg)] xl:bg-position-[10.3125rem_15.6875rem] xl:bg-no-repeat">
        <div className="text-center xl:relative xl:col-span-3 xl:col-start-1 xl:row-start-1 xl:text-left">
          <h2
            id="bmi-limitations-title"
            className="text-heading-sm xl:text-heading"
          >
            Limitations of BMI
          </h2>
          <p className="mt-8">
            Although BMI is often a practical indicator of healthy weight, it is
            not suited for every person. Specific groups should carefully
            consider their BMI outcomes, and in certain cases, the measurement
            may not be beneficial to use.
          </p>
        </div>
        <ul className="mt-14 grid gap-4 md:grid-cols-2 md:gap-y-6 xl:col-span-full xl:row-span-3 xl:row-start-1 xl:mt-0 xl:grid-cols-subgrid xl:grid-rows-subgrid xl:gap-x-8">
          {LIMITATIONS.map(({ title, description, icon, placement }) => (
            <li key={title} className={`v-card p-6 md:p-8 ${placement}`}>
              <div className="flex items-center gap-4">
                {icon}
                <h3 className="text-title-sm">{title}</h3>
              </div>
              <p className="mt-4">{description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
