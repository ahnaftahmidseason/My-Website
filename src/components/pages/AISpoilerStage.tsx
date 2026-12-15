"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight, Play, X } from "lucide-react";
import { aiSpoilerData, type FeaturedVideoItem } from "@/data/ai-spoiler";

const SHORT_NAMES: Record<string, { title: string; tag: string }> = {
  "muse-ai-guide": { title: "Meta Muse AI", tag: "Video Agent" },
  "make-100-cinematic": { title: "100 Cinematic Videos Daily", tag: "Pipeline" },
  "seedance-dola-ai": { title: "Seedance 2.5 in Dola AI", tag: "30s Cinema" },
  "seedance-unlimited": { title: "Seedance 2.5 Unlimited", tag: "Free Access" },
  "dola-ai-truth": { title: "Dola AI Consistency Test", tag: "Stress Test" },
};

export function AISpoilerStage() {
  const channel = useMemo(
    () =>
      aiSpoilerData.channels.find((c) => c.id === "ai-spoiler") ??
      aiSpoilerData.channels[0],
    []
  );
  const videos = useMemo(
    () =>
      aiSpoilerData.featuredVideos.filter((v) => v.channelId === "ai-spoiler"),
    []
  );

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [screening, setScreening] = useState<FeaturedVideoItem | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!screening) return;
    document.body.classList.add("theater-open");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setScreening(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("theater-open");
      window.removeEventListener("keydown", onKey);
    };
  }, [screening]);

  const previewVideo =
    hoveredIdx !== null ? videos[hoveredIdx] ?? null : null;

  return (
    <div className="relative min-h-screen w-screen overflow-hidden bg-[#102242] text-[#FFF8EB] md:h-screen">
      {/* 100% UNOBSTRUCTED HILLTOP RADIO SHACK & BLACK CAT BACKDROP */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <picture>
          <source srcSet="/scenes/3.webp" type="image/webp" />
          <img
            src="/scenes/3.png"
            alt="Hilltop radio shack, black cat, and creator overlooking twilight mountains"
            className="h-full w-full object-cover"
            style={{ objectPosition: "30% 60%" }}
          />
        </picture>

        {/* Subtle Breathing Amber Beacon on Antenna Tip */}
        <div className="absolute left-[17.6%] top-[10.5%] hidden lg:block">
          <span className="absolute -inset-3 animate-pulse rounded-full bg-[#F4B886]/45 blur-[5px]" />
          <span className="relative block h-2.5 w-2.5 rounded-full bg-[#FFE8B3] shadow-[0_0_16px_4px_rgba(244,184,134,0.95)]" />
        </div>

        {/* Ultra-Soft Right Sky Contrast Feather (Shack & Silhouette Stay 100% Bright & Clear!) */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(270deg, rgba(10, 22, 46, 0.66) 0%, rgba(10, 22, 46, 0.34) 40%, transparent 64%)",
          }}
        />
      </div>

      {/* RIGHT-SIDE OPEN TWILIGHT SKY: SINGLE-LINE void TITLE + CLEAN HAIRLINE INDEX (SAFE BELOW TOP NAV) */}
      <div className="editorial-container relative z-10 flex min-h-screen flex-col justify-center pb-10 pt-24 md:h-screen md:items-end md:justify-between md:pb-8 md:pt-24">
        <div className="my-auto flex w-full max-w-[440px] flex-col lg:max-w-[500px]">
          {/* Single-Line Bare Iridescent void Title (Never Touches Top Nav!) */}
          <div className="anim-cinema-rise">
            <h1
              className="whitespace-nowrap font-void text-void-gradient lowercase"
              style={{ fontSize: "clamp(2.5rem, 4.3vw, 4rem)" }}
            >
              ai spoiler
            </h1>

            <div className="mt-2 flex items-center justify-between gap-4">
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.24em] text-[#FFF8EB]/85">
                We test AI. You decide.
              </p>

              <a
                href={channel.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-sans text-xs font-medium text-[#F4B886] transition-colors hover:text-[#FFF8EB]"
              >
                <span>{channel.handle}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Compact Hover Monitor Preview Area */}
          <div className="mt-4 h-[136px] overflow-hidden rounded-lg transition-all duration-300 lg:h-[172px]">
            {previewVideo ? (
              <div className="relative h-full w-full overflow-hidden rounded-lg border border-[#FFF8EB]/24 bg-[#071226] shadow-[0_24px_60px_rgba(5,12,28,0.65)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewVideo.thumbnailSrc}
                  alt={previewVideo.thumbnailAlt}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071226]/78 via-transparent to-transparent" />
                <p className="absolute bottom-2.5 left-3 right-3 line-clamp-1 font-sans text-xs font-medium text-[#FFF8EB]">
                  {previewVideo.title}
                </p>
              </div>
            ) : (
              <div className="flex h-full items-end pb-1">
                <p className="max-w-[40ch] font-sans text-xs leading-relaxed text-[#FFF8EB]/80 [text-shadow:0_2px_12px_rgba(8,18,38,0.75)] sm:text-sm">
                  Hands-on tests of generative video engines, multi-clip AI
                  agents, and zero-watermark studio pipelines. Select any
                  episode below to watch.
                </p>
              </div>
            )}
          </div>

          {/* Bare Hairline Editorial Episode List */}
          <ul
            aria-label="AI Spoiler Episodes"
            className="mt-3.5 divide-y divide-[#FFF8EB]/16 border-y border-[#FFF8EB]/16"
          >
            {videos.map((video, idx) => {
              const short = SHORT_NAMES[video.id] ?? {
                title: video.title,
                tag: video.category,
              };
              const isDimmed = hoveredIdx !== null && hoveredIdx !== idx;

              return (
                <li key={video.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    onFocus={() => setHoveredIdx(idx)}
                    onBlur={() => setHoveredIdx(null)}
                    onClick={() => setScreening(video)}
                    className={`group flex w-full items-center justify-between gap-4 py-2.5 text-left transition-all duration-300 lg:py-3 ${
                      isDimmed ? "opacity-42" : "opacity-100"
                    }`}
                  >
                    <div className="flex items-baseline gap-3.5 transition-transform duration-300 group-hover:translate-x-2">
                      <span className="font-mono text-[10.5px] text-[#F4B886]">
                        0{idx + 1}
                      </span>
                      <span className="font-sans text-[15px] font-medium text-[#FFF8EB] lg:text-base">
                        {short.title}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <span className="hidden font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#FFF8EB]/55 sm:inline">
                        {short.tag}
                      </span>
                      <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#FFF8EB]/24 text-[#FFF8EB] transition-colors group-hover:border-[#F4B886] group-hover:bg-[#F4B886] group-hover:text-[#0B1B34] lg:h-7 lg:w-7">
                        <Play className="h-2.5 w-2.5 translate-x-[0.5px] fill-current" />
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Inline YouTube Screening Modal Rendered via Portal Over Everything (Navbar Completely Hidden) */}
      {screening &&
        mounted &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={screening.title}
            onClick={() => setScreening(null)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-[#040B16]/94 p-4 backdrop-blur-2xl sm:p-10"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl"
            >
              <div className="mb-4 flex items-center justify-between gap-4">
                <h2 className="font-delight text-xl text-[#FFF8EB] sm:text-2xl">
                  {screening.title}
                </h2>
                <button
                  type="button"
                  onClick={() => setScreening(null)}
                  aria-label="Close Video"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#FFF8EB]/25 text-[#FFF8EB] hover:border-[#F4B886] hover:text-[#F4B886]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[#FFF8EB]/18 bg-black shadow-2xl">
                <iframe
                  src={`https://www.youtube.com/embed/${screening.videoId}?autoplay=1&rel=0`}
                  title={screening.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              </div>

              <div className="mt-4 flex justify-end">
                <a
                  href={screening.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#F4B886] hover:text-[#FFF8EB]"
                >
                  <span>Open on YouTube</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
