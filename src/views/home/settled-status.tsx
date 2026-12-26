import { useEffect, useState } from "react";

type SettledStatusProps = {
  text: string;
};

const SETTLE_MS = 1000;

export default function SettledStatus({ text }: SettledStatusProps) {
  const [settledText, setSettledText] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setSettledText(text), SETTLE_MS);
    return () => clearTimeout(timer);
  }, [text]);

  return <output className="sr-only">{settledText}</output>;
}
