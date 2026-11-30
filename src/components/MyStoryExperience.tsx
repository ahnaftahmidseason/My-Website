"use client";

import React, { useEffect, useState } from "react";
import { HiddenChapterGate } from "@/components/HiddenChapterGate";
import { MinecraftMLGGame } from "@/components/MinecraftMLGGame";
import { ViceCityEscape } from "@/components/ViceCityEscape";
import { MinecraftParkour } from "@/components/MinecraftParkour";
import { StoryUnlockedVault } from "@/components/StoryUnlockedVault";

type StoryStage =
  | "gate"
  | "gate-to-c1"
  | "challenge-1"
  | "challenge-2"
  | "challenge-3"
  | "unlocked";

export function MyStoryExperience() {
  const [stage, setStage] = useState<StoryStage>("gate");

  // Local development preview helper only (disabled in production builds)
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    const params = new URLSearchParams(window.location.search);
    const preview = params.get("stage");
    if (preview === "vault") setStage("unlocked");
    else if (preview === "c1") setStage("challenge-1");
    else if (preview === "c2") setStage("challenge-2");
    else if (preview === "c3") setStage("challenge-3");
  }, []);

  const handleGateUnlock = () => {
    setStage("gate-to-c1");
    window.setTimeout(() => {
      setStage("challenge-1");
    }, 900);
  };

  return (
    <div className="relative min-h-screen w-full bg-[#040406]">
      {/* Challenge 01 — Minecraft MLG Water Bucket Clutch */}
      {(stage === "gate-to-c1" || stage === "challenge-1") && (
        <MinecraftMLGGame onNextChallenge={() => setStage("challenge-2")} />
      )}

      {/* Stage 1: Secret Gate over /images/hidden-chapter-bg.jpg */}
      {(stage === "gate" || stage === "gate-to-c1") && (
        <HiddenChapterGate
          onUnlock={handleGateUnlock}
          isFadingOut={stage === "gate-to-c1"}
        />
      )}

      {/* Challenge 02 — Vice City 3D Night Highway Escape */}
      {stage === "challenge-2" && (
        <ViceCityEscape onNextChallenge={() => setStage("challenge-3")} />
      )}

      {/* Challenge 03 — Minecraft Sky Island Parkour */}
      {stage === "challenge-3" && (
        <MinecraftParkour onComplete={() => setStage("unlocked")} />
      )}

      {/* Grand Unlock Sanctuary — 3D WebGL Golden Astrolabe & Hyper-Warp Portal */}
      {stage === "unlocked" && <StoryUnlockedVault />}
    </div>
  );
}
