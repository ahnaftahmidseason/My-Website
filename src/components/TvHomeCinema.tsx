"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";

const TV_INTRO_SRC = "/media/tv-home.mp4";
const TV_LOOP_SRC = "/media/tv-home-loop.mp4";
const TV_POSTER_SRC = "/media/tv-home-poster.jpg";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Work", href: "/work" },
  { label: "AI Spoiler", href: "/ai-spoiler" },
  { label: "Dark Reels", href: "/dark-reels" },
  { label: "My Story", href: "/my-story" },
  { label: "My Game", href: "/my-game" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

// Persists across SPA route transitions so the × ◡ × TV boot intro plays once
// on initial site entry, and returning to Home keeps the showreel looping inside the TV.
let hasPlayedTvIntroInSession = false;

export function TvHomeCinema() {
  const [phase, setPhase] = useState<"intro" | "loop">(() =>
    hasPlayedTvIntroInSession ? "loop" : "intro"
  );
  const [soundOn, setSoundOn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const introRef = useRef<HTMLVideoElement | null>(null);
  const loopRef = useRef<HTMLVideoElement | null>(null);
  const phaseRef = useRef<"intro" | "loop">(phase);
  const userMutedRef = useRef(false);
  const handedOffRef = useRef(hasPlayedTvIntroInSession);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  // Lock page scroll on pure single-screen Home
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

  // Seamless zero-glitch handoff from intro video -> inside-TV loop video
  const handoffToLoop = useCallback(() => {
    if (handedOffRef.current) return;
    handedOffRef.current = true;
    hasPlayedTvIntroInSession = true;

    const introV = introRef.current;
    const loopV = loopRef.current;

    if (loopV) {
      loopV.currentTime = 0;
      loopV.muted = userMutedRef.current || (introV ? introV.muted : true);
      loopV.volume = 1;
      void loopV.play().catch(() => {
        loopV.muted = true;
        setSoundOn(false);
        void loopV.play().catch(() => {});
      });
    }

    setPhase("loop");

    if (introV) {
      window.setTimeout(() => {
        introV.pause();
      }, 180);
    }
  }, []);

  // Autoplay active video cleanly; unlock stereo audio on first user click/key if browser blocks unmuted autoplay
  useEffect(() => {
    const activeVideo = phase === "intro" ? introRef.current : loopRef.current;
    if (!activeVideo) return;

    activeVideo.playsInline = true;

    const tryPlayWithSound = () => {
      if (userMutedRef.current) {
        activeVideo.muted = true;
        setSoundOn(false);
        void activeVideo.play().catch(() => {});
        return;
      }

      activeVideo.muted = false;
      activeVideo.volume = 1;
      const p = activeVideo.play();
      if (p !== undefined) {
        p.then(() => {
          setSoundOn(true);
        }).catch(() => {
          // Browser blocked unmuted autoplay before gesture: play muted, unlock cleanly on first gesture
          activeVideo.muted = true;
          setSoundOn(false);
          void activeVideo.play().catch(() => {});

          const unlock = () => {
            if (userMutedRef.current) return;
            const cur =
              phaseRef.current === "intro" ? introRef.current : loopRef.current;
            if (!cur) return;
            cur.muted = false;
            cur.volume = 1;
            void cur
              .play()
              .then(() => setSoundOn(true))
              .catch(() => {});
          };

          window.addEventListener("pointerdown", unlock, {
            once: true,
            passive: true,
          });
          window.addEventListener("keydown", unlock, { once: true });
        });
      }
    };

    tryPlayWithSound();
  }, [phase]);

  const handleToggleSound = () => {
    const activeVideo =
      phaseRef.current === "intro" ? introRef.current : loopRef.current;
    if (!activeVideo) return;

    const nextOn = activeVideo.muted;
    userMutedRef.current = !nextOn;
    activeVideo.muted = !nextOn;
    if (nextOn) {
      activeVideo.volume = 1;
      void activeVideo.play().catch(() => {});
    }
    setSoundOn(nextOn);
  };

  const handleReplayIntro = () => {
    const introV = introRef.current;
    const loopV = loopRef.current;
    if (!introV) return;

    handedOffRef.current = false;
    hasPlayedTvIntroInSession = false;
    loopV?.pause();

    introV.currentTime = 0;
    introV.muted = userMutedRef.current || !soundOn;
    introV.volume = 1;
    setPhase("intro");
    void introV.play().catch(() => {});
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0E2B42] text-[#FFF8EB] select-none">
      {/* FULL-BLEED EDGE-TO-EDGE VIDEO STAGE */}
      <div className="absolute inset-0">
        {/* Layer 1 (Preloaded Underneath): Seamless Inside-the-TV Loop (5.95s -> 19.8s) */}
        <video
          ref={loopRef}
          src={TV_LOOP_SRC}
          poster={TV_POSTER_SRC}
          loop
          muted
          playsInline
          preload="auto"
          className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-200 ${
            phase === "loop" ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Layer 2 (Initial Boot Only): Full TV × ◡ × Wake-Up + CH 01 Glitch -> Reel Inside TV */}
        <video
          ref={introRef}
          src={TV_INTRO_SRC}
          poster={TV_POSTER_SRC}
          playsInline
          preload="auto"
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            if (v.duration && v.currentTime >= v.duration - 0.12) {
              handoffToLoop();
            }
          }}
          onEnded={handoffToLoop}
          className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-200 ${
            phase === "intro" ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        />

        {/* Ultra-Light Top & Right Sky Feather (Zero Dark Box — Lets the Sunlit TV Shine 100%) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(8, 28, 46, 0.42) 0%, transparent 18%, transparent 82%, rgba(8, 24, 38, 0.36) 100%)",
          }}
        />
      </div>

      {/* BARE FLOATING NAVIGATION (ZERO BAR, ZERO BORDERS) */}
      <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between px-6 py-6 sm:px-10 md:px-14">
        <Link
          href="/"
          aria-label="SEASON® Home"
          className="font-modernist text-lg tracking-[-0.03em] text-[#FFF8EB] [text-shadow:0_2px_14px_rgba(8,28,46,0.55)]"
        >
          SEASON<sup className="ml-0.5 text-[10px]">&reg;</sup>
        </Link>

        <button
          type="button"
          onClick={() => setMenuOpen((p) => !p)}
          aria-label="Toggle Menu"
          aria-expanded={menuOpen}
          className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#FFF8EB] [text-shadow:0_2px_12px_rgba(8,28,46,0.55)] md:hidden"
        >
          {menuOpen ? "Close" : "Menu"}
        </button>

        <nav aria-label="Primary Navigation" className="hidden md:block">
          <ul className="flex items-center gap-6 lg:gap-8">
            {NAV_LINKS.map((item) => {
              const isHome = item.href === "/";
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isHome ? "page" : undefined}
                    className={`relative pb-1 font-sans text-[13px] font-medium tracking-[0.02em] transition-opacity [text-shadow:0_2px_14px_rgba(8,28,46,0.6)] ${
                      isHome
                        ? "text-[#FFF8EB] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1.5px] after:bg-[#FFF8EB]"
                        : "text-[#FFF8EB]/85 hover:text-[#FFF8EB]"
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

      {/* Mobile Full-Screen Menu Overlay */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-6 bg-[#081A2A]/92 backdrop-blur-2xl md:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            className="absolute right-6 top-6 font-mono text-xs uppercase tracking-[0.2em] text-[#FFF8EB]/80"
          >
            Close
          </button>
          {NAV_LINKS.map((item) => (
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

      {/* MINIMAL BOTTOM BAR: SOUND TOGGLE & OPTIONAL REPLAY */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between px-6 py-6 sm:px-10 md:px-14">
        <button
          type="button"
          onClick={handleToggleSound}
          aria-pressed={soundOn}
          aria-label={soundOn ? "Mute video sound" : "Unmute video sound"}
          className="inline-flex items-center gap-2.5 rounded-full border border-[#FFF8EB]/30 bg-[#081F32]/38 px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#FFF8EB] backdrop-blur-md transition-colors hover:border-[#FFF8EB]/70 hover:bg-[#081F32]/62"
        >
          <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
            <span
              className={`w-[2px] rounded-full bg-[#FFF8EB] transition-all ${
                soundOn ? "h-3 animate-pulse" : "h-1 opacity-50"
              }`}
            />
            <span
              className={`w-[2px] rounded-full bg-[#FFF8EB] transition-all ${
                soundOn ? "h-2 animate-pulse" : "h-1.5 opacity-50"
              }`}
            />
            <span
              className={`w-[2px] rounded-full bg-[#FFF8EB] transition-all ${
                soundOn ? "h-2.5 animate-pulse" : "h-1 opacity-50"
              }`}
            />
          </span>
          <span>{soundOn ? "Sound On" : "Sound Off"}</span>
        </button>

        {phase === "loop" && (
          <button
            type="button"
            onClick={handleReplayIntro}
            className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#FFF8EB]/75 transition-colors hover:text-[#FFF8EB] [text-shadow:0_2px_10px_rgba(8,28,46,0.6)]"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Replay TV Intro</span>
          </button>
        )}
      </div>
    </div>
  );
}
