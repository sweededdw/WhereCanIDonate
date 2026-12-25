// TEMPORARY preview route for the scroll-tilt results picture. Delete once it's placed on a real page.
import type { Metadata } from "next";
import { ResultsPreview } from "@/components/ResultsPreview";

export const metadata: Metadata = { title: "Scroll preview", robots: { index: false } };

export default function Preview() {
  return <ResultsPreview />;
}
