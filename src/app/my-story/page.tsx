import React from "react";
import type { Metadata } from "next";
import { MyStoryExperience } from "@/components/MyStoryExperience";

export const metadata: Metadata = {
  title: "My Story",
  description:
    "Hidden Chapter — Enter the passcode and complete the challenge to unlock Season’s secret story.",
};

export default function MyStoryPage() {
  return <MyStoryExperience />;
}
