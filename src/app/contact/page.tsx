import React from "react";
import type { Metadata } from "next";
import { ContactPostcardPage } from "@/components/pages/ContactPostcardPage";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Send a postcard or direct collaboration inquiry to Ahnaf Tahmid Season (SEASON®) across AI Spoiler (@Ai_Spoiler) and Dark Reels (@DarkReels9).",
};

export default function ContactPage() {
  return <ContactPostcardPage />;
}
