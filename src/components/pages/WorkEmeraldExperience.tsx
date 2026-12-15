"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Play } from "lucide-react";
import { FEATURED_REELS, type FeaturedReelItem } from "@/data/film-scenes";
import {
  projectCategories,
  projectsData,
  type ProjectCategory,
  type ProjectItem,
} from "@/data/projects";
import {
  CinemaVideoModal,
  type LightboxVideo,
} from "@/components/film/CinemaVideoModal";

type FilterType = "All" | ProjectCategory;

type GalleryEntry =
  | { kind: "reel"; id: string; index: string; title: string; label: string; reel: FeaturedReelItem }
  | { kind: "project"; id: string; index: string; title: string; label: string; project: ProjectItem };

const SHORT_CATEGORY_LABELS: Record<FilterType, string> = {
  All: "All",
  "AI & Generative Cinema": "AI Cinema",
  "Motion Direction": "Motion",
  "Creative Technology": "Creative Tech",
  "Experimental Systems": "Systems",
};

export function WorkEmeraldExperience() {
  const [activeCategory, setActiveCategory] = useState<FilterType>("All");
  const [activeId, setActiveId] = useState<string>("dxa-reel");
  const [lightbox, setLightbox] = useState<LightboxVideo | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);

  const entries = useMemo<GalleryEntry[]>(() => {
    const list: GalleryEntry[] = [];

    if (
      activeCategory === "All" ||
      activeCategory === "Motion Direction" ||
      activeCategory === "AI & Generative Cinema"
    ) {
      FEATURED_REELS.forEach((r) => {
        if (
          activeCategory === "All" ||
          r.category === activeCategory
        ) {
          list.push({
            kind: "reel",
            id: r.id,
            index: `R${r.index}`,
            title: r.title,
            label: "Showreel",
            reel: r,
          });
        }
      });
    }

    const projs =
      activeCategory === "All"
        ? projectsData
        : projectsData.filter((p) => p.category === activeCategory);

    projs.forEach((p) => {
      list.push({
        kind: "project",
        id: p.slug,
        index: p.index,
        title: p.title,
        label: p.category,
        project: p,
      });
    });

    return list;
  }, [activeCategory]);

  const activeEntry = useMemo(
    () => entries.find((e) => e.id === activeId) ?? entries[0] ?? null,
    [entries, activeId]
  );

  // Horizontal mouse-wheel glide over the bottom 35mm contact strip
  useEffect(() => {
    const el = stripRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        el.scrollLeft += e.deltaY * 1.1;
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const filterTabs: FilterType[] = ["All", ...projectCategories];

  return (
    <div className="relative h-screen min-h-[700px] w-screen overflow-hidden bg-[#0A2422] text-[#FFF8EB]">
      {/* 100% UNOBSTRUCTED EMERALD LAKE PANORAMA (ZERO MUDDY DARK BLANKET) */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <picture>
          <source srcSet="/scenes/4.webp" type="image/webp" />
          <img
            src="/scenes/4.png"
            alt="Emerald mountain lake with warm boathouse and lantern boat"
            className="h-full w-full object-cover object-center"
          />
        </picture>

        {/* Whisper-Light Edge Feather Only for Sky & Bottom Contact Sheet Legibility */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(6, 22, 22, 0.44) 0%, transparent 24%, transparent 62%, rgba(5, 19, 19, 0.72) 100%)",
          }}
        />
      </div>

      {/* MAIN ZERO-SCROLL LAYOUT */}
      <div className="editorial-container relative z-10 flex h-full flex-col justify-between pb-6 pt-24 sm:pb-8 sm:pt-28">
        {/* TOP ROW: Bare Okine Title (Left) + Floating Frameless Director Preview Stage (Right) */}
        <div className="flex flex-1 flex-col justify-between gap-6 lg:flex-row lg:items-start">
          {/* Left: Pure Bare Okine Solid + Outline Title */}
          <div className="anim-cinema-rise max-w-md pt-2">
            <h1
              className="font-okine uppercase leading-[0.9] text-[#FFF8EB]"
              style={{
                fontSize: "clamp(3.1rem, 6.4vw, 5.8rem)",
                textShadow: "0 12px 40px rgba(5, 22, 20, 0.55)",
              }}
            >
              SELECTED
              <span className="text-okine-outline block">WORK.</span>
            </h1>

            {/* Whisper-Clean Minimal Filter Links (No Bulky Pills) */}
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
              {filterTabs.map((cat) => {
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`relative pb-1 font-sans text-xs font-medium transition-colors [text-shadow:0_2px_10px_rgba(4,18,18,0.6)] ${
                      isActive
                        ? "text-[#FFF8EB] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1.5px] after:bg-[#F4B886]"
                        : "text-[#FFF8EB]/65 hover:text-[#FFF8EB]"
                    }`}
                  >
                    {SHORT_CATEGORY_LABELS[cat]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Frameless Floating Cinema Preview Portal (Hovering Strip Swaps Instantly!) */}
          {activeEntry && (
            <div className="w-full max-w-[460px] self-end lg:self-start lg:pt-2">
              {activeEntry.kind === "reel" ? (
                <button
                  type="button"
                  onClick={() =>
                    setLightbox({
                      title: activeEntry.reel.title,
                      subtitle: activeEntry.reel.description,
                      videoSrc: activeEntry.reel.videoSrc,
                      posterSrc: activeEntry.reel.posterSrc,
                    })
                  }
                  className="group block w-full text-left"
                >
                  <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-[#FFF8EB]/24 bg-black shadow-[0_28px_72px_rgba(3,14,14,0.62)]">
                    <video
                      key={activeEntry.reel.videoSrc}
                      src={activeEntry.reel.videoSrc}
                      poster={activeEntry.reel.posterSrc}
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/15 transition-colors group-hover:bg-black/5">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FFF8EB]/92 text-[#071D1C] shadow-2xl transition-transform duration-300 group-hover:scale-110">
                        <Play className="ml-0.5 h-4 w-4 fill-current" />
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-baseline justify-between gap-4">
                    <h2 className="font-delight text-xl text-[#FFF8EB] [text-shadow:0_2px_14px_rgba(4,18,18,0.75)] sm:text-2xl">
                      {activeEntry.reel.title}
                    </h2>
                    <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.18em] text-[#F4B886]">
                      Watch Reel
                    </span>
                  </div>
                </button>
              ) : (
                <Link
                  href={`/work/${activeEntry.project.slug}`}
                  className="group block w-full"
                >
                  <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-[#FFF8EB]/24 bg-[#061818] shadow-[0_28px_72px_rgba(3,14,14,0.62)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={activeEntry.project.thumbnailSrc}
                      alt={activeEntry.project.thumbnailAlt}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="mt-3 flex items-baseline justify-between gap-4">
                    <h2 className="line-clamp-1 font-delight text-xl text-[#FFF8EB] [text-shadow:0_2px_14px_rgba(4,18,18,0.75)] sm:text-2xl">
                      {activeEntry.project.title}
                    </h2>
                    <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#F4B886]">
                      <span>Open</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              )}
            </div>
          )}
        </div>

        {/* BOTTOM 35MM PERFORATED CONTACT STRIP GLIDING ACROSS THE EMERALD WATER */}
        <div className="mt-4">
          <div className="overflow-hidden rounded-lg border border-[#FFF8EB]/16 bg-[#061616]/62 backdrop-blur-md">
            {/* Subtle 35mm Top Sprocket Track */}
            <div
              aria-hidden="true"
              className="flex items-center justify-between border-b border-[#FFF8EB]/10 px-4 py-1.5"
            >
              <div className="flex gap-3 overflow-hidden">
                {Array.from({ length: 24 }).map((_, i) => (
                  <span
                    key={i}
                    className="h-1.5 w-3 shrink-0 rounded-[1.5px] bg-[#FFF8EB]/18"
                  />
                ))}
              </div>
              <span className="ml-4 shrink-0 font-mono text-[9px] uppercase tracking-[0.22em] text-[#FFF8EB]/55">
                35MM CONTACT SHEET
              </span>
            </div>

            {/* Horizontal Strip of Reels & Studies */}
            <div
              ref={stripRef}
              className="flex gap-3 overflow-x-auto px-4 py-3 [scrollbar-width:none]"
            >
              {entries.map((entry) => {
                const isSelected = activeEntry?.id === entry.id;
                const thumb =
                  entry.kind === "reel"
                    ? entry.reel.posterSrc
                    : entry.project.thumbnailSrc;

                return (
                  <button
                    key={entry.id}
                    type="button"
                    onMouseEnter={() => setActiveId(entry.id)}
                    onFocus={() => setActiveId(entry.id)}
                    onClick={() => {
                      setActiveId(entry.id);
                      if (entry.kind === "reel") {
                        setLightbox({
                          title: entry.reel.title,
                          subtitle: entry.reel.description,
                          videoSrc: entry.reel.videoSrc,
                          posterSrc: entry.reel.posterSrc,
                        });
                      }
                    }}
                    className={`group relative flex w-[178px] shrink-0 flex-col overflow-hidden rounded border text-left transition-all duration-300 ${
                      isSelected
                        ? "border-[#F4B886] bg-[#FFF8EB]/10 shadow-[0_0_24px_rgba(244,184,134,0.22)]"
                        : "border-[#FFF8EB]/12 bg-[#041010]/65 opacity-78 hover:border-[#FFF8EB]/40 hover:opacity-100"
                    }`}
                  >
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-black">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={thumb}
                        alt={entry.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute left-1.5 top-1 rounded bg-black/70 px-1.5 py-0.5 font-mono text-[8.5px] text-[#F4B886]">
                        {entry.index}
                      </span>
                    </div>

                    <div className="px-2.5 py-2">
                      <p className="truncate font-sans text-[11px] font-medium text-[#FFF8EB]">
                        {entry.title}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <CinemaVideoModal video={lightbox} onClose={() => setLightbox(null)} />
    </div>
  );
}
