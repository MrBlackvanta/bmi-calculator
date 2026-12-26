import manEating2x from "@/assets/images/man-eating-2x.webp";
import manEating from "@/assets/images/man-eating.webp";
import HealthTips from "./health-tips";

export default function BmiMeaning() {
  return (
    <section aria-labelledby="bmi-meaning-title">
      <div className="mx-auto max-w-171.5 pb-15.5 md:flex md:items-center md:gap-18 md:pb-24 lg:max-w-209.5 xl:max-w-290 xl:items-start xl:justify-between xl:bg-[url(/pattern-curved-line-left.svg)] xl:bg-position-[right_1.375rem_top] xl:bg-no-repeat xl:pt-13 xl:pb-21.5">
        <img
          src={manEating.src}
          srcSet={`${manEating.src} ${manEating.width}w, ${manEating2x.src} ${manEating2x.width}w`}
          sizes="(min-width: 80rem) 564px, (min-width: 48rem) 435px, min(100vw, 564px)"
          width={manEating.width}
          height={manEating.height}
          alt="A man smiling as he eats sushi with chopsticks"
          className="mx-auto w-full max-w-141 md:mr-0 md:-ml-39.25 md:w-108.75 lg:ml-0 xl:w-141"
        />
        <div className="mt-12 px-4 xs:px-6 md:mt-0 md:w-82.75 md:px-0 xl:mt-46 xl:w-116.25">
          <h2
            id="bmi-meaning-title"
            className="text-heading-sm xl:text-heading"
          >
            What your BMI result means
          </h2>
          <p className="mt-8">
            A BMI range of 18.5 to 24.9 is considered a ‘healthy weight.’
            Maintaining a healthy weight may lower your chances of experiencing
            health issues later on, such as obesity and type 2 diabetes. Aim for
            a nutritious diet with reduced fat and sugar content, incorporating
            ample fruits and vegetables. Additionally, strive for regular
            physical activity, ideally about 30 minutes daily for five days a
            week.
          </p>
        </div>
      </div>
      <HealthTips />
    </section>
  );
}
