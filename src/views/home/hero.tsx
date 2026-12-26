import Calculator from "./calculator";

export default function Hero() {
  return (
    <section className="px-4 pb-16 xs:px-6 md:px-8 md:pb-22 xl:min-h-140 xl:pb-21">
      <div className="v-hero-backdrop v-hero-gradient" />
      <div className="mx-auto grid max-w-171.5 gap-8 md:gap-10 xl:max-w-290 xl:grid-cols-2 xl:gap-8">
        <div className="text-center xl:pt-18 xl:text-left">
          <h1 className="text-heading xl:text-display">
            Body Mass <br />
            Index Calculator
          </h1>
          <p className="mt-6 xl:mt-8 xl:max-w-116.25">
            Better understand your weight in relation to your height using our
            body mass index (BMI) calculator. While BMI is not the sole
            determinant of a healthy weight, it offers a valuable starting point
            to evaluate your overall health and well-being.
          </p>
        </div>
        <Calculator />
      </div>
    </section>
  );
}
