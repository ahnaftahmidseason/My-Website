"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Play,
  X,
} from "lucide-react";
import { aiSpoilerData, type FeaturedVideoItem } from "@/data/ai-spoiler";
import { siteConfig } from "@/data/site-config";

const SHORT_TITLES: Record<string, { title: string; tag: string; tc: string }> =
  {
    "cashero-kdrama": {
      title: "Cashero",
      tag: "K-Drama",
      tc: "00:14:22:08",
    },
    "michael-biopic-2026": {
      title: "Michael",
      tag: "Biopic 2026",
      tc: "00:19:04:17",
    },
    "weak-hero-class-2": {
      title: "Weak Hero Class 2",
      tag: "Series",
      tc: "00:28:41:03",
    },
    "spider-man-brand-new-day": {
      title: "Spider-Man: Brand New Day",
      tag: "Theory",
      tc: "00:11:09:21",
    },
    "can-this-love-be-translated": {
      title: "Can This Love Be Translated",
      tag: "K-Drama",
      tc: "00:22:15:12",
    },
  };

interface Firefly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  hue: "gold" | "crimson";
  alpha: number;
}

export function DarkReelsCelestialCinema() {
  const darkChannel = useMemo(
    () =>
      aiSpoilerData.channels.find((c) => c.id === "dark-reels") ??
      aiSpoilerData.channels[1],
    []
  );
  const films = useMemo(
    () =>
      aiSpoilerData.featuredVideos.filter((v) => v.channelId === "dark-reels"),
    []
  );

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [activeFilmIdx, setActiveFilmIdx] = useState<number | null>(null);
  const [cleanView, setCleanView] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);

  const hoveredFilm: FeaturedVideoItem | null =
    hoveredIdx !== null ? films[hoveredIdx] ?? null : null;
  const activeFilm: FeaturedVideoItem | null =
    activeFilmIdx !== null ? films[activeFilmIdx] ?? null : null;

  // Lock page scroll so 6.png is a pure 100vw x 100vh living gallery wall
  useEffect(() => {
    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, []);

  // Keyboard shortcuts: Escape closes theater, Space toggles Pure Canvas gallery view
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveFilmIdx(null);
        setCleanView(false);
        setMenuOpen(false);
      } else if (e.code === "Space" && activeFilmIdx === null) {
        e.preventDefault();
        setCleanView((prev) => !prev);
      } else if (activeFilmIdx !== null && e.key === "ArrowRight") {
        setActiveFilmIdx((prev) =>
          prev === null ? null : (prev + 1) % films.length
        );
      } else if (activeFilmIdx !== null && e.key === "ArrowLeft") {
        setActiveFilmIdx((prev) =>
          prev === null ? null : (prev - 1 + films.length) % films.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeFilmIdx, films.length]);

  // Silky 60fps parallax + meadow firefly canvas + magnetic floating 35mm preview inertia
  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: true }) ?? null;

    let W = window.innerWidth;
    let H = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.25);

    let fireflies: Firefly[] = [];
    const spawnFirefly = (randomY: boolean): Firefly => ({
      x: Math.random() * W,
      y: randomY ? Math.random() * H : H * (0.58 + Math.random() * 0.44),
      vx: (Math.random() - 0.5) * 0.32,
      vy: -0.22 - Math.random() * 0.45,
      r: 1.1 + Math.random() * 2.2,
      phase: Math.random() * Math.PI * 2,
      hue: Math.random() < 0.78 ? "gold" : "crimson",
      alpha: 0.28 + Math.random() * 0.52,
    });

    const resize = () => {
      if (!canvas || !ctx) return;
      dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      fireflies = Array.from(
        { length: Math.max(22, Math.min(40, Math.floor(W / 36))) },
        () => spawnFirefly(true)
      );
    };
    resize();

    let mouseX = W * 0.5;
    let mouseY = H * 0.5;
    let parX = 0;
    let parY = 0;
    let prevX = W * 0.44;
    let prevY = H * 0.48;
    let prevTilt = 0;
    let pointerActive = false;

    const onMove = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      pointerActive = true;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", resize, { passive: true });

    let rafId = 0;
    const tick = () => {
      const normX = (mouseX / Math.max(1, W) - 0.5) * 2;
      const normY = (mouseY / Math.max(1, H) - 0.5) * 2;

      if (!reduced) {
        // Ultra-subtle ±8px depth breath on 6.png
        parX += (-normX * 8 - parX) * 0.045;
        parY += (-normY * 6 - parY) * 0.045;
        if (stageRef.current) {
          stageRef.current.style.transform = `scale(1.028) translate3d(${parX.toFixed(
            2
          )}px, ${parY.toFixed(2)}px, 0)`;
        }

        // Smooth spring inertia for the floating 35mm cinema preview lens
        const targetPreviewX = Math.min(
          W * 0.54,
          Math.max(W * 0.34, mouseX + 70)
        );
        const targetPreviewY = Math.min(
          H * 0.64,
          Math.max(H * 0.24, mouseY - 40)
        );
        const vx = targetPreviewX - prevX;
        prevX += vx * 0.1;
        prevY += (targetPreviewY - prevY) * 0.1;
        prevTilt += (Math.max(-6, Math.min(6, vx * 0.08)) - prevTilt) * 0.12;

        if (previewRef.current) {
          previewRef.current.style.transform = `translate3d(${prevX.toFixed(
            1
          )}px, ${prevY.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${prevTilt.toFixed(
            2
          )}deg)`;
        }

        // Render rising golden-crimson wildflower fireflies curving subtly toward butterfly cursor
        if (ctx) {
          ctx.clearRect(0, 0, W, H);
          for (let i = 0; i < fireflies.length; i++) {
            const f = fireflies[i];
            f.phase += 0.02;
            f.x += f.vx + Math.sin(f.phase) * 0.22;
            f.y += f.vy;

            if (pointerActive) {
              const dx = mouseX - f.x;
              const dy = mouseY - f.y;
              const distSq = dx * dx + dy * dy;
              if (distSq < 28000 && distSq > 400) {
                const dist = Math.sqrt(distSq);
                f.x += (dx / dist) * 0.35;
                f.y += (dy / dist) * 0.28;
              }
            }

            if (f.y < -14 || f.x < -14 || f.x > W + 14) {
              fireflies[i] = spawnFirefly(false);
              continue;
            }

            const pulse = 0.5 + 0.5 * Math.sin(f.phase * 1.6);
            const alpha = f.alpha * pulse;
            const grad = ctx.createRadialGradient(
              f.x,
              f.y,
              0,
              f.x,
              f.y,
              f.r * 3.4
            );
            if (f.hue === "gold") {
              grad.addColorStop(0, `rgba(255, 238, 184, ${alpha.toFixed(3)})`);
              grad.addColorStop(
                0.5,
                `rgba(244, 174, 102, ${(alpha * 0.4).toFixed(3)})`
              );
              grad.addColorStop(1, "rgba(244, 174, 102, 0)");
            } else {
              grad.addColorStop(0, `rgba(255, 138, 114, ${alpha.toFixed(3)})`);
              grad.addColorStop(
                0.5,
                `rgba(232, 72, 62, ${(alpha * 0.35).toFixed(3)})`
              );
              grad.addColorStop(1, "rgba(232, 72, 62, 0)");
            }
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r * 3.4, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#091822] text-[#FFF8EB]">
      {/* 100% UNOBSTRUCTED FULL-BLEED 6.png STAGE */}
      <div
        ref={stageRef}
        className="pointer-events-none absolute inset-0 will-change-transform"
        style={{ transform: "scale(1.028)" }}
      >
        <picture>
          <source srcSet="/scenes/6.webp" type="image/webp" />
          <img
            src="/scenes/6.png"
            alt="Backlit silhouette standing in a glowing red and gold wildflower meadow beneath a curving light arc"
            className="h-full w-full object-cover"
            style={{ objectPosition: "62% 50%" }}
          />
        </picture>

        {/* House-Lights Dimming Veil Only When Hovering a Film Title */}
        <div
          className={`absolute inset-0 bg-[#051018] transition-opacity duration-500 ${
            hoveredFilm && !cleanView ? "opacity-35" : "opacity-0"
          }`}
        />

        {/* Whisper-Soft Left Sky Contrast Feather (Zero Dark Box, Zero Covering the Silhouette) */}
        <div
          className={`absolute inset-0 transition-opacity duration-500 ${
            cleanView ? "opacity-0" : "opacity-100"
          }`}
          style={{
            background:
              "linear-gradient(90deg, rgba(6, 18, 26, 0.58) 0%, rgba(6, 18, 26, 0.24) 38%, transparent 62%), linear-gradient(180deg, rgba(6, 18, 26, 0.42) 0%, transparent 18%, transparent 82%, rgba(6, 14, 22, 0.45) 100%)",
          }}
        />
      </div>

      {/* Interactive Wildflower Firefly Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10"
      />

      {/* BARE FLOATING NAVIGATION (DISSOLVES IN PURE GALLERY MODE) */}
      <header
        className={`fixed inset-x-0 top-0 z-30 flex items-center justify-between px-6 py-6 transition-opacity duration-500 sm:px-10 md:px-14 ${
          cleanView ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        <Link
          href="/"
          aria-label="SEASON® Home"
          className="font-modernist text-lg tracking-[-0.03em] text-[#FFF8EB] [text-shadow:0_2px_14px_rgba(6,16,24,0.65)]"
        >
          SEASON<sup className="ml-0.5 text-[10px]">&reg;</sup>
        </Link>

        <button
          type="button"
          onClick={() => setMenuOpen((p) => !p)}
          className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#FFF8EB] md:hidden"
        >
          {menuOpen ? "Close" : "Menu"}
        </button>

        <nav aria-label="Primary Navigation" className="hidden md:block">
          <ul className="flex items-center gap-6 lg:gap-8">
            {siteConfig.navigation.map((item) => {
              const isActive = item.href === "/dark-reels";
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative pb-1 font-sans text-[13px] font-medium tracking-[0.02em] transition-colors [text-shadow:0_2px_12px_rgba(6,16,24,0.65)] ${
                      isActive
                        ? "text-[#FFF8EB] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1.5px] after:bg-[#FF4A3D]"
                        : "text-[#FFF8EB]/78 hover:text-[#FFF8EB]"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </header>

      {/* Mobile Nav Overlay */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-[#07131D]/94 backdrop-blur-2xl md:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            className="absolute right-6 top-6 font-mono text-xs uppercase tracking-[0.2em] text-[#FFF8EB]/80"
          >
            Close
          </button>
          {siteConfig.navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="font-display text-3xl text-[#FFF8EB]"
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}

      {/* LEFT-COLUMN UNBOXED AKIRA TITLE + SWISS DIRECTOR'S FILM INDEX */}
      <div
        className={`relative z-20 flex h-full w-full flex-col justify-between px-6 pb-8 pt-24 transition-all duration-500 sm:px-10 md:px-14 md:pt-28 ${
          cleanView
            ? "pointer-events-none -translate-x-4 opacity-0"
            : "translate-x-0 opacity-100"
        }`}
      >
        {/* Bare Monumental AKIRA Header */}
        <div className="max-w-lg">
          <h1
            className="anim-akira-lock font-akira text-[#FFF8EB]"
            style={{
              fontSize: "clamp(3.6rem, 6.8vw, 6.2rem)",
              textShadow: "0 14px 44px rgba(4, 12, 18, 0.72)",
            }}
          >
            DARK <span className="text-[#FF4A3D]">REELS</span>
          </h1>

          <div className="mt-2.5 flex items-center gap-6">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.46em] text-[#FFF8EB]/85">
              CINEMA DECODED
            </p>
            <a
              href={darkChannel.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-sans text-xs font-medium text-[#FF8A7E] transition-colors hover:text-[#FFF8EB]"
            >
              <span>{darkChannel.handle}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Bare Typographic Director's Film Index (Zero Card Boxes — Hover Summons 35mm Lens Preview!) */}
        <div className="my-auto w-full max-w-[440px]">
          <ul
            aria-label="Dark Reels Film Index"
            className="divide-y divide-[#FFF8EB]/16 border-y border-[#FFF8EB]/16"
          >
            {films.map((film, idx) => {
              const meta = SHORT_TITLES[film.id] ?? {
                title: film.title,
                tag: film.category,
                tc: "00:15:00:00",
              };
              const isHovered = hoveredIdx === idx;
              const isDimmed = hoveredIdx !== null && !isHovered;

              return (
                <li key={film.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    onFocus={() => setHoveredIdx(idx)}
                    onBlur={() => setHoveredIdx(null)}
                    onClick={() => setActiveFilmIdx(idx)}
                    className={`group flex w-full items-baseline justify-between gap-4 py-3.5 text-left transition-all duration-300 sm:py-4 ${
                      isDimmed ? "opacity-38" : "opacity-100"
                    }`}
                  >
                    <div className="flex items-baseline gap-4 transition-transform duration-300 group-hover:translate-x-2.5">
                      <span className="font-mono text-[11px] text-[#FF6B5B]">
                        0{idx + 1}
                      </span>
                      <span
                        className="font-display text-2xl font-normal tracking-[-0.01em] text-[#FFF8EB] transition-colors group-hover:text-[#FFF2D4] sm:text-[1.85rem]"
                        style={{
                          textShadow: "0 4px 18px rgba(4, 12, 18, 0.72)",
                        }}
                      >
                        {meta.title}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-2.5">
                      <span className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-[#FFF8EB]/60 sm:inline">
                        {meta.tag}
                      </span>
                      <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#FFF8EB]/25 text-[#FFF8EB] transition-all duration-300 group-hover:border-[#FF4A3D] group-hover:bg-[#FF4A3D]">
                        <Play className="h-2.5 w-2.5 translate-x-[0.5px] fill-current" />
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Whisper-Minimal Bottom Instruction */}
        <div className="flex items-center justify-between text-[11px] text-[#FFF8EB]/60">
          <span className="font-mono uppercase tracking-[0.2em]">
            Hover to preview film &nbsp;&nbsp; Click to screen
          </span>
        </div>
      </div>

      {/* FLOATING MAGNETIC 35MM SPROCKET FILM FRAME PREVIEW (SUMMONED ON HOVER) */}
      <div
        ref={previewRef}
        aria-hidden="true"
        className={`pointer-events-none fixed left-0 top-0 z-20 hidden w-[300px] transition-opacity duration-300 md:block lg:w-[330px] ${
          hoveredFilm && !cleanView && activeFilmIdx === null
            ? "opacity-100"
            : "opacity-0"
        }`}
      >
        {hoveredFilm && (
          <div className="overflow-hidden rounded-[6px] border border-[#FFF8EB]/25 bg-[#070B10]/92 shadow-[0_32px_80px_rgba(0,0,0,0.75)]">
            {/* Top 35mm Film Sprocket Holes */}
            <div className="flex items-center justify-between border-b border-[#FFF8EB]/10 bg-[#05080C] px-3 py-1.5">
              <div className="flex gap-2">
                {Array.from({ length: 8 }).map((_, i) => (
                  <span
                    key={i}
                    className="h-2 w-3 rounded-[2px] border border-[#FFF8EB]/20 bg-[#141D26]"
                  />
                ))}
              </div>
              <span className="font-mono text-[9px] tracking-[0.16em] text-[#FF5E52]">
                REC {(SHORT_TITLES[hoveredFilm.id]?.tc ?? "00:14:22:08")}
              </span>
            </div>

            {/* Crisp Film Frame with Subtle Anamorphic Flare */}
            <div className="relative aspect-video w-full overflow-hidden bg-black">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={hoveredFilm.thumbnailSrc}
                alt=""
                className="h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(125deg, rgba(255, 196, 128, 0.16) 0%, transparent 45%, rgba(255, 74, 61, 0.14) 100%)",
                }}
              />
            </div>

            {/* Bottom 35mm Sprocket Edge */}
            <div className="flex items-center justify-between border-t border-[#FFF8EB]/10 bg-[#05080C] px-3 py-1.5">
              <span className="truncate font-mono text-[9px] uppercase tracking-[0.16em] text-[#FFF8EB]/70">
                35MM ANAMORPHIC
              </span>
              <div className="flex gap-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span
                    key={i}
                    className="h-2 w-3 rounded-[2px] border border-[#FFF8EB]/20 bg-[#141D26]"
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* PURE GALLERY "CLEAN VIEW" TOGGLE (BOTTOM-RIGHT) */}
      <button
        type="button"
        onClick={() => setCleanView((p) => !p)}
        aria-label={cleanView ? "Show interface" : "Hide UI to admire artwork"}
        className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 rounded-full border border-[#FFF8EB]/28 bg-[#081620]/48 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#FFF8EB] backdrop-blur-md transition-colors hover:border-[#F4B886] hover:text-[#F4B886] sm:right-10 md:right-14"
      >
        {cleanView ? (
          <>
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Show UI</span>
          </>
        ) : (
          <>
            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Pure View</span>
          </>
        )}
      </button>

      {/* 2.39:1 ANAMORPHIC WIDESCREEN YOUTUBE SCREENING ROOM MODAL */}
      {activeFilm && activeFilmIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeFilm.title}
          onClick={() => setActiveFilmIdx(null)}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#04090E]/92 p-4 backdrop-blur-2xl sm:p-10"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl"
          >
            {/* Top Screening Bar */}
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#FF6B5B]">
                  REEL 0{activeFilmIdx + 1} OF 0{films.length}
                </p>
                <h2 className="mt-0.5 font-display text-2xl text-[#FFF8EB] sm:text-3xl">
                  {activeFilm.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setActiveFilmIdx(null)}
                aria-label="Close Screening Room"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#FFF8EB]/25 bg-[#FFF8EB]/5 text-[#FFF8EB] transition-colors hover:border-[#FF4A3D] hover:bg-[#FF4A3D]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Embedded Live YouTube Screening Frame */}
            <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[#FFF8EB]/18 bg-black shadow-[0_32px_90px_rgba(0,0,0,0.85)]">
              <iframe
                src={`https://www.youtube.com/embed/${activeFilm.videoId}?autoplay=1&rel=0`}
                title={activeFilm.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>

            {/* Bottom Controls: Prev / Next Reel + Open on YouTube */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setActiveFilmIdx(
                      (activeFilmIdx - 1 + films.length) % films.length
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#FFF8EB]/22 px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#FFF8EB]/85 hover:border-[#FFF8EB]"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveFilmIdx((activeFilmIdx + 1) % films.length)
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#FFF8EB]/22 px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#FFF8EB]/85 hover:border-[#FFF8EB]"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <a
                href={activeFilm.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#FF8A7E] transition-colors hover:text-[#FFF8EB]"
              >
                <span>Open on YouTube</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
