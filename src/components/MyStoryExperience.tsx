"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Flame, Gamepad2 } from "lucide-react";
import { HiddenChapterGate } from "@/components/HiddenChapterGate";
import { MinecraftMLGGame } from "@/components/MinecraftMLGGame";
import { ViceCityEscape } from "@/components/ViceCityEscape";
import { MinecraftParkour } from "@/components/MinecraftParkour";
import { StoryUnlockedVault } from "@/components/StoryUnlockedVault";
import { myStoryConfig } from "@/data/my-story";
import { ambientAudio } from "@/lib/ambientAudio";

type StoryStage =
  | "gate"
  | "unlocking"
  | "chapters"
  | "challenge-1"
  | "challenge-2"
  | "challenge-3"
  | "vault";

const STORY_CHAPTERS = [
  {
    id: "01",
    tab: "শুরুর গল্প",
    eyebrow: "Fulbari, Dinajpur",
    title: "একটি কৌতূহল থেকে যাত্রা শুরু।",
    bangla:
      "ফুলবাড়ী, দিনাজপুরের ছোট্ট ঘর থেকেই শুরু হয়েছিল প্রযুক্তি আর সিনেমার প্রতি আমার অদ্ভুত টান। যখন সবাই ভাবতো নতুন AI দিয়ে বড় কিছু করা অসম্ভব, আমি তখন প্রতিটা টুল ভেঙে-চুরে পরীক্ষা করতাম—কীভাবে কল্পনাকে সত্যিকারের ফ্রেমে আনা যায়।",
    english:
      "From Fulbari, Dinajpur, curiosity became the compass — testing emerging AI tools to turn ideas into living cinema.",
  },
  {
    id: "02",
    tab: "দুটো জগৎ",
    eyebrow: "AI Spoiler & Dark Reels",
    title: "দুটি চ্যানেল, দুটি আলাদা স্বর।",
    bangla:
      "AI Spoiler (@Ai_Spoiler)-এ আমি নতুন জেনারেটিভ ভিডিও মডেল আর AI এজেন্টদের সীমা পরীক্ষা করি; আর Dark Reels (@DarkReels9)-এ বিশ্বসিনেমা আর কে-ড্রামার গল্পগুলোকে রোমাঞ্চকর ভিজ্যুয়াল রিক্যাপে রূপ দিই। বাংলা, হিন্দি আর ইংরেজি—তিন ভাষায় মানুষের সাথে জুড়ে থাকাই আমার সবচেয়ে বড় শক্তি।",
    english:
      "AI Spoiler pushes generative video pipelines to their limit; Dark Reels distills global thrillers into narrative cinema.",
  },
  {
    id: "03",
    tab: "দিগন্তের ওপারে",
    eyebrow: "Worlds Built From Zero",
    title: "এটা তো সবেমাত্র শুরু।",
    bangla:
      "ফুটবল, শেখার নেশা, আর একদিন পুরো পৃথিবী ঘুরে দেখার স্বপ্ন—সবকিছু মিলিয়েই আজকের SEASON®। ৬ বছরের আসল সিনেম্যাটিক গল্পটা দেখতে চাইলে নিচের দরজা তোমার জন্য খোলা, অথবা চাইলে ৩টি চ্যালেঞ্জ জিতে ভল্টও আনলক করতে পারো।",
    english:
      "Football, endless experimentation, and a dream to travel the world — step into the full story archive or take the 3-challenge vault trial.",
  },
] as const;

export function MyStoryExperience() {
  const [stage, setStage] = useState<StoryStage>("gate");
  const [activeChapter, setActiveChapter] = useState(0);

  useEffect(() => {
    ambientAudio.setScene(8);
  }, []);

  // Local development preview helper only
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    const params = new URLSearchParams(window.location.search);
    const preview = params.get("stage");
    if (preview === "chapters") setStage("chapters");
    else if (preview === "vault") setStage("vault");
    else if (preview === "c1") setStage("challenge-1");
    else if (preview === "c2") setStage("challenge-2");
    else if (preview === "c3") setStage("challenge-3");
  }, []);

  const handleGateUnlock = () => {
    setStage("unlocking");
    window.setTimeout(() => {
      setStage("chapters");
    }, 850);
  };

  // Preserved 3-Challenge Trial + Final Architectural Vault Sanctuary
  if (stage === "challenge-1") {
    return <MinecraftMLGGame onNextChallenge={() => setStage("challenge-2")} />;
  }
  if (stage === "challenge-2") {
    return <ViceCityEscape onNextChallenge={() => setStage("challenge-3")} />;
  }
  if (stage === "challenge-3") {
    return <MinecraftParkour onComplete={() => setStage("vault")} />;
  }
  if (stage === "vault") {
    return <StoryUnlockedVault />;
  }

  const isLocked = stage === "gate";
  const chapter = STORY_CHAPTERS[activeChapter] ?? STORY_CHAPTERS[0];

  return (
    <section
      aria-label="Scene 08 — Hidden Chapter Above the Clouds"
      className="relative min-h-screen w-full overflow-hidden bg-[#1D3B5C]"
    >
      {/* Full-Viewport Scene 8 Artwork (object-position: 78% 60%) */}
      <div className="fixed inset-0 z-0 overflow-hidden">
        <picture>
          <source srcSet="/scenes/8.webp" type="image/webp" />
            <img
              src="/scenes/8.png"
              alt="Creator sitting on stone parapet above the clouds reading beside a warm brass lantern"
              className="h-full w-full object-cover transition-all duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                objectPosition: "78% 60%",
                filter: isLocked
                  ? "blur(14px) brightness(0.76)"
                  : "blur(0px) brightness(1)",
                transform: isLocked ? "scale(1.07)" : "scale(1.0)",
              }}
            />
        </picture>

        {/* Warm Golden Lantern Unlock Bloom */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 transition-opacity duration-1000 ${
            stage === "unlocking" ? "opacity-90" : "opacity-0"
          }`}
          style={{
            background:
              "radial-gradient(circle at 58% 68%, rgba(255, 240, 198, 0.92) 0%, rgba(244, 184, 134, 0.45) 45%, transparent 78%)",
          }}
        />

        {/* Living Detail: Gently Pulsing Brass Lantern Halo (Unlocked State) */}
        {stage === "chapters" && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[57.6%] top-[69.5%] hidden -translate-x-1/2 -translate-y-1/2 lg:block"
          >
            <div className="h-36 w-36 animate-[lanternGlow_3.8s_ease-in-out_infinite] rounded-full bg-[#F4B886]/45 blur-2xl" />
          </div>
        )}

        {/* Ultra-Soft Left-Sky Readability Scrim (Zero Heavy Boxes) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 60% 80% at 24% 48%, rgba(16, 36, 62, 0.54) 0%, rgba(16, 36, 62, 0.2) 56%, transparent 86%)",
          }}
        />
      </div>

      {/* LOCKED STATE: Frosted-Glass 4-Digit Analog Passcode Dial */}
      {(stage === "gate" || stage === "unlocking") && (
        <HiddenChapterGate
          onUnlock={handleGateUnlock}
          isUnlocking={stage === "unlocking"}
        />
      )}

      {/* UNLOCKED STATE: Entire Left Half Open Slate-Blue Sky Story Sanctuary */}
      {stage === "chapters" && (
        <div className="relative z-20 mx-auto flex min-h-screen w-full max-w-[1440px] flex-col justify-between px-6 py-8 sm:px-10 lg:px-16">
          {/* Top-Left Return to Horizon */}
          <div className="flex items-center justify-between">
            <Link
              href="/"
              data-cursor="HORIZON"
              className="inline-flex items-center gap-2 rounded-full border border-[#FFF8EB]/26 bg-[#0F243B]/48 px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#FFF8EB] backdrop-blur-md transition-colors hover:border-[#F4B886] hover:text-[#F4B886]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Return to Horizon</span>
            </Link>

            <span className="hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#F4B886] sm:inline-flex">
              <Flame className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
              <span>Unlocked</span>
            </span>
          </div>

          {/* Left-Half Editorial Story Chapters (Strictly Left Open Sky — Zero Overlap Over Creator & Lantern) */}
          <div className="my-auto max-w-[440px] py-8 xl:max-w-[495px]">
            <p className="inline-block rounded-full bg-[#0C1E33]/55 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-[#FAD19E] backdrop-blur-sm">
              {chapter.eyebrow}
            </p>

            <h1
              className="mt-3 font-display font-normal leading-[1.0] tracking-[-0.015em] text-[#FFF8EB]"
              style={{
                fontSize: "clamp(2.5rem, 4.6vw, 4.3rem)",
                textShadow: "0 12px 40px rgba(10, 24, 42, 0.72)",
              }}
            >
              Hidden <span className="italic text-[#F4E1B8]">Chapter.</span>
            </h1>

            {/* Chapter Switcher Tabs */}
            <div className="mt-5 flex flex-wrap gap-2">
              {STORY_CHAPTERS.map((item, idx) => {
                const active = idx === activeChapter;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveChapter(idx);
                      ambientAudio.playDialTick();
                    }}
                    data-cursor={`CH ${item.id}`}
                    style={{
                      fontFamily:
                        "var(--font-bengali), var(--font-mono), sans-serif",
                    }}
                    className={`rounded-full border px-3.5 py-1.5 text-xs backdrop-blur-md transition-all ${
                      active
                        ? "border-[#F4B886] bg-[#F4B886]/28 text-[#FFF8EB]"
                        : "border-[#FFF8EB]/24 bg-[#0C1F34]/62 text-[#FFF8EB]/80 hover:border-[#FFF8EB]/55 hover:text-[#FFF8EB]"
                    }`}
                  >
                    {item.tab}
                  </button>
                );
              })}
            </div>

            {/* Poetic Bangla + English Editorial Copy Directly on Open Left Sky */}
            <div className="mt-5 rounded-2xl border border-[#FFF8EB]/24 bg-[#0B1D33]/72 p-5 shadow-[0_24px_64px_rgba(8,18,34,0.48)] backdrop-blur-xl sm:p-6">
              <h2
                className="text-xl font-medium leading-snug text-[#FFF2D4] sm:text-2xl"
                style={{
                  fontFamily:
                    "var(--font-bengali), var(--font-editorial-serif), sans-serif",
                }}
              >
                {chapter.title}
              </h2>

              <p
                className="mt-3.5 text-[15.5px] leading-[1.85] text-[#FFF8EB]/92"
                style={{
                  fontFamily:
                    "var(--font-bengali), var(--font-sans), sans-serif",
                }}
              >
                {chapter.bangla}
              </p>

              <p className="mt-4 border-t border-[#FFF8EB]/14 pt-3.5 font-sans text-xs italic leading-relaxed text-[#FFF8EB]/72 sm:text-sm">
                {chapter.english}
              </p>
            </div>

            {/* Action CTAs: Direct Story Website OR Preserved 3-Challenge Vault Trial */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href={myStoryConfig.secretStoryUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="STORY"
                className="inline-flex items-center gap-2.5 rounded-full bg-[#FFF8EB] px-6 py-3.5 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#10263D] shadow-[0_14px_38px_rgba(8,20,36,0.42)] transition-all hover:bg-[#F4B886]"
              >
                <span>Open Full Story Site</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={() => setStage("challenge-1")}
                data-cursor="TRIAL"
                className="inline-flex items-center gap-2 rounded-full border border-[#F4B886]/55 bg-[#0F243B]/55 px-5 py-3.5 font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#FFF8EB] backdrop-blur-md transition-all hover:border-[#F4B886] hover:bg-[#F4B886]/18"
              >
                <Gamepad2 className="h-4 w-4 text-[#F4B886]" aria-hidden="true" />
                <span>Play 3-Challenge Vault Trial</span>
              </button>
            </div>
          </div>

          {/* Minimal Bottom Horizon Signature */}
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-[#FFF8EB]/55">
            <span>SEASON&reg;</span>
            <span>Above the Clouds</span>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes lanternGlow {
          0%,
          100% {
            opacity: 0.55;
            transform: scale(0.95);
          }
          50% {
            opacity: 0.98;
            transform: scale(1.16);
          }
        }
      `}</style>
    </section>
  );
}
