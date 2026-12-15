import React from "react";
import type { Metadata } from "next";
import { WorkEmeraldExperience } from "@/components/pages/WorkEmeraldExperience";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Selected works, AI video systems, motion graphics showreels, and narrative productions by Season across AI Spoiler and Dark Reels.",
};

export default function WorkPage() {
  return <WorkEmeraldExperience />;
}
