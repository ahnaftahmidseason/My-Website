"use client";

import React, { useEffect, useRef } from "react";
import { ArrowUpRight, Download } from "lucide-react";

interface MotionVideoItem {
  id: string;
  index: string;
  tag: string;
  title: string;
  src: string;
  poster: string;
  downloadName: string;
}

const MOTION_VIDEOS: MotionVideoItem[] = [
  {
    id: "dxa-motion-reel",
    index: "01",
    tag: "MOTION GRAPHICS // HERO VISUAL",
    title: "D X A — Motion Graphics Reel.",
    src: "/media/dxa-hero.mp4",
    poster: "/media/season-hero-poster.jpg",
    downloadName: "SEASON-DXA-Motion.mp4",
  },
  {
    id: "channel-showreel",
    index: "02",
    tag: "MOTION GRAPHICS // SHOWREEL",
    title: "SEASON® Channel Showreel.",
    src: "/media/season-showreel.mp4",
    poster: "/media/season-showreel-poster.jpg",
    downloadName: "SEASON-Showreel.mp4",
  },
];

function AutoplayMotionCard({ item }: { item: MotionVideoItem }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    videoEl.muted = true;
    videoEl.defaultMuted = true;
    videoEl.playsInline = true;
    videoEl.play().catch(() => {});
  }, []);

  return (
    <article className="flex flex-col">
      <div className="relative aspect-video w-full overflow-hidden rounded-card border border-white/12 bg-[#02060D] shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
        <video
          ref={videoRef}
          src={item.src}
          poster={item.poster}
          autoPlay
          muted
          loop
          playsInline
          controls
          preload="auto"
          className="h-full w-full object-contain"
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ice">
            {item.index} / {item.tag}
          </p>
          <h3 className="mt-1 font-sans text-lg font-semibold tracking-[-0.02em] text-glacial">
            {item.title}
          </h3>
        </div>

        <a
          href={item.src}
          download={item.downloadName}
          className="inline-flex min-h-[36px] items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-sans text-xs font-medium text-glacial transition-colors hover:border-white/35 hover:bg-white/10"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Download</span>
        </a>
      </div>
    </article>
  );
}

export function WorkMotionShowcase() {
  return (
    <section
      id="motion-graphics"
      aria-labelledby="work-motion-heading"
      className="mb-16 border-b border-white/[0.08] pb-16"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ice">
            MOTION GRAPHICS &amp; SHOWREELS
          </p>
          <h2
            id="work-motion-heading"
            className="mt-2 font-sans text-display-md font-semibold tracking-[-0.03em] text-glacial"
          >
            Featured Motion Reels.
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href="https://www.youtube.com/@Ai_Spoiler"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-white/15 px-4 py-1.5 font-sans text-xs font-medium text-glacial transition-colors hover:border-white/40"
          >
            <span>@Ai_Spoiler</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-silver" aria-hidden="true" />
          </a>

          <a
            href="https://www.youtube.com/@DarkReels9"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-white/15 px-4 py-1.5 font-sans text-xs font-medium text-glacial transition-colors hover:border-white/40"
          >
            <span>@DarkReels9</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-silver" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {MOTION_VIDEOS.map((item) => (
          <AutoplayMotionCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}
