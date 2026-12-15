import React from "react";
import type { Metadata } from "next";
import { AISpoilerStage } from "@/components/pages/AISpoilerStage";

export const metadata: Metadata = {
  title: "AI Spoiler (@Ai_Spoiler)",
  description:
    "AI Spoiler (@Ai_Spoiler) — Season's generative AI video exploration and review channel on YouTube.",
};

export default function AISpoilerPage() {
  return <AISpoilerStage />;
}
