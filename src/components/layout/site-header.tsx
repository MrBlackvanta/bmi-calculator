import { Logo } from "@/components/icons";

export default function SiteHeader() {
  return (
    <header className="mx-auto w-full max-w-290 py-8 md:pb-10 xl:pt-22 xl:pb-6">
      <Logo className="mx-auto size-10 text-mark xl:mx-0 xl:size-16" />
    </header>
  );
}
