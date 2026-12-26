import { BmiLimitations, BmiMeaning, Hero } from "@/views/home";

export default function Home() {
  return (
    <main className="grow">
      <Hero />
      <BmiMeaning />
      <BmiLimitations />
    </main>
  );
}
