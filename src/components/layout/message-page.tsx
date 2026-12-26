import { Logo } from "@/components/icons";

type MessagePageProps = {
  title: string;
  description: string;
  children: React.ReactNode;
};

export default function MessagePage({
  title,
  description,
  children,
}: MessagePageProps) {
  return (
    <main className="grid grow content-center px-4 pb-24 text-center xs:px-6 xl:text-left">
      <div className="absolute inset-0 -z-10 v-hero-gradient" />
      <div className="mx-auto w-full max-w-171.5 xl:grid xl:max-w-290 xl:grid-cols-2 xl:items-center xl:gap-8">
        <div>
          <h1 className="text-heading text-balance xl:text-display">{title}</h1>
          <p className="mt-6 text-balance xl:mt-8 xl:max-w-116.25">
            {description}
          </p>
          <div className="mt-10">{children}</div>
        </div>
        <Logo
          aria-hidden="true"
          className="hidden size-105 justify-self-end text-mark/40 xl:block"
        />
      </div>
    </main>
  );
}
