import React from "react";
import type { Metadata } from "next";
import { DarkReelsCelestialCinema } from "@/components/pages/DarkReelsCelestialCinema";

export const metadata: Metadata = {
  title: "Dark Reels (@DarkReels9)",
  description:
    "Dark Reels (@DarkReels9) — Season's cinema breakdown and K-Drama narrative explanation channel on YouTube.",
};

export default function DarkReelsPage() {
  return <DarkReelsCelestialCinema />;
}
