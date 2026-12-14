import React from "react";
import type { Metadata } from "next";
import { MyGameExperience } from "@/components/MyGameExperience";

export const metadata: Metadata = {
  title: "My Game — Sundrift",
  description:
    "Play SUNDRIFT live in your browser — an original 3D open-world coastal driving game featuring a Ferrari 458 Spider, Golden Ocean Bridge, and Solaris Island.",
};

export default function MyGamePage() {
  return <MyGameExperience />;
}
