"use client";

import { MessagePage } from "@/components/layout";

type RootErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function RootError({ reset }: RootErrorProps) {
  return (
    <MessagePage
      title="Something went wrong"
      description="The calculator couldn’t be shown. Try again, then enter your height and weight once more."
    >
      <button type="button" onClick={reset} className="v-button">
        Try again
      </button>
    </MessagePage>
  );
}
