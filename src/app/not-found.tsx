import { MessagePage } from "@/components/layout";
import { SITE_NAME } from "@/data";
import type { Metadata } from "next";
import Link from "next/link";

const description =
  "There’s nothing at this address. Your BMI, in metric or imperial units, is one step away.";

export const metadata: Metadata = {
  title: `${SITE_NAME} | Page not found`,
  description,
  alternates: { canonical: null },
};

export default function NotFound() {
  return (
    <MessagePage title="Page not found" description={description}>
      <Link href="/" className="v-button">
        Back to the calculator
      </Link>
    </MessagePage>
  );
}
