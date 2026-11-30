"use client";

import React, { useEffect, useRef, useState } from "react";
import { myStoryConfig } from "@/data/my-story";

function playDoorChimeSfx() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.005, now);
    master.gain.exponentialRampToValueAtTime(0.24, now + 0.45);
    master.gain.exponentialRampToValueAtTime(0.0008, now + 1.15);
    master.connect(ctx.destination);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(1900, now + 0.9);
    filter.connect(master);

    [146.83, 220.0, 293.66, 369.99].forEach((freq) => {
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + 1.18);
    });

    window.setTimeout(() => ctx.close().catch(() => {}), 1350);
  } catch {
    // Ignore if browser blocks audio
  }
}

export function StoryUnlockedVault() {
  const backdropRef = useRef<HTMLImageElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  const [entered, setEntered] = useState(false);
  const [isWalkingIn, setIsWalkingIn] = useState(false);
  const [isDoorHovered, setIsDoorHovered] = useState(false);
  const [doorCursor, setDoorCursor] = useState({ x: 0, y: 0 });
  const [showFallback, setShowFallback] = useState(false);

  // Refs for silky damped mouse parallax & magnetic button pull
  const walkingRef = useRef(false);
  const pointerTargetRef = useRef({ x: 0, y: 0, px: -9999, py: -9999 });
  const parallaxCurrentRef = useRef({ x: 0, y: 0 });
  const btnSpringRef = useRef({ x: 0, y: 0, vx: 0, vy: 0 });

  // Calm museum entrance reveal
  useEffect(() => {
    const t = window.setTimeout(() => setEntered(true), 90);
    return () => window.clearTimeout(t);
  }, []);

  // Damped mouse parallax (±10px on scale(1.03)) + subtle architectural magnetic button
  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      pointerTargetRef.current.px = e.clientX;
      pointerTargetRef.current.py = e.clientY;
      pointerTargetRef.current.x = (e.clientX / window.innerWidth - 0.5) * -20; // -10px..+10px
      pointerTargetRef.current.y = (e.clientY / window.innerHeight - 0.5) * -20;
    };

    const onMouseLeave = () => {
      pointerTargetRef.current.x = 0;
      pointerTargetRef.current.y = 0;
      pointerTargetRef.current.px = -9999;
      pointerTargetRef.current.py = -9999;
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mouseleave", onMouseLeave);

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!walkingRef.current && backdropRef.current) {
        const lerp = Math.min(1, dt * 4.5);
        parallaxCurrentRef.current.x +=
          (pointerTargetRef.current.x - parallaxCurrentRef.current.x) * lerp;
        parallaxCurrentRef.current.y +=
          (pointerTargetRef.current.y - parallaxCurrentRef.current.y) * lerp;

        backdropRef.current.style.transform = `scale(1.03) translate3d(${parallaxCurrentRef.current.x.toFixed(
          2
        )}px, ${parallaxCurrentRef.current.y.toFixed(2)}px, 0)`;
      }

      // Subtle architectural magnetic pull on the primary CTA button
      const btn = buttonRef.current;
      if (btn && !walkingRef.current) {
        const rect = btn.getBoundingClientRect();
        const cx = rect.left + rect.width / 2 - btnSpringRef.current.x;
        const cy = rect.top + rect.height / 2 - btnSpringRef.current.y;
        const dist = Math.hypot(
          pointerTargetRef.current.px - cx,
          pointerTargetRef.current.py - cy
        );

        let tx = 0;
        let ty = 0;
        if (dist < 130) {
          const strength = (1 - dist / 130) * 0.16;
          tx = (pointerTargetRef.current.px - cx) * strength;
          ty = (pointerTargetRef.current.py - cy) * strength;
        }

        const ax = (tx - btnSpringRef.current.x) * 140 - btnSpringRef.current.vx * 16;
        const ay = (ty - btnSpringRef.current.y) * 140 - btnSpringRef.current.vy * 16;
        btnSpringRef.current.vx += ax * dt;
        btnSpringRef.current.vy += ay * dt;
        btnSpringRef.current.x += btnSpringRef.current.vx * dt;
        btnSpringRef.current.y += btnSpringRef.current.vy * dt;

        btn.style.transform = `translate3d(${btnSpringRef.current.x.toFixed(
          2
        )}px, ${btnSpringRef.current.y.toFixed(2)}px, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseleave", onMouseLeave);
    };
  }, []);

  const handleWalkThroughDoor = () => {
    if (walkingRef.current) return;
    walkingRef.current = true;
    setIsDoorHovered(false);
    setIsWalkingIn(true);
    playDoorChimeSfx();

    // Zoom image straight toward the glowing doorway crack (67% 42%, scale 1.03 -> 4.6)
    if (backdropRef.current) {
      backdropRef.current.style.transition =
        "transform 1.1s cubic-bezier(0.76, 0, 0.24, 1)";
      backdropRef.current.style.transform = "scale(4.6) translate3d(0px, 0px, 0)";
    }

    window.setTimeout(() => {
      window.location.href = myStoryConfig.secretStoryUrl;
      window.setTimeout(() => setShowFallback(true), 1200);
    }, 1100);
  };

  return (
    <section
      aria-label="The Door Is Open — Enter My Story"
      className="fixed inset-x-0 top-20 bottom-0 z-30 h-[calc(100vh-5rem)] w-screen overflow-hidden bg-[#060608] select-none"
    >
      {/* 1. Full-Bleed Cinema Doorway Backdrop (/images/unlocked-door.jpg) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={backdropRef}
          src="/images/unlocked-door.jpg"
          alt="Ajar obsidian doorway pouring warm golden light across a dark slate floor"
          className="h-full w-full object-cover object-[68%_center] md:object-right"
          style={{
            transformOrigin: "67% 42%",
            transform: "scale(1.03) translate3d(0px, 0px, 0)",
            willChange: "transform",
          }}
        />

        {/* Mobile-only subtle dark scrim on the left so text stays razor-sharp on narrow viewports */}
        <div
          className="absolute inset-0 md:hidden"
          style={{
            background:
              "linear-gradient(90deg, rgba(6, 6, 8, 0.86) 0%, rgba(6, 6, 8, 0.62) 55%, rgba(6, 6, 8, 0.15) 100%)",
          }}
        />

        {/* 2.5% Subtle Cinema Film Grain */}
        <div
          className="absolute inset-0 opacity-[0.025] mix-blend-screen"
          style={{
            backgroundImage:
              'url("data:image/svg+xml,%3Csvg viewBox=%270 0 200 200%27 xmlns=%27http://www.w3.org/2000/svg%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%270.85%27 numOctaves=%273%27 stitchTiles=%27stitch%27/%3E%3C/filter%3E%3Crect width=%27100%25%27 height=%27100%25%27 filter=%27url(%23n)%27/%3E%3C/svg%3E")',
          }}
        />
      </div>

      {/* Clickable Doorway Hotspot on the Right Side (Unobstructed Volumetric Light) */}
      {!isWalkingIn && (
        <button
          type="button"
          onClick={handleWalkThroughDoor}
          onMouseEnter={() => setIsDoorHovered(true)}
          onMouseLeave={() => setIsDoorHovered(false)}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setDoorCursor({
              x: e.clientX - rect.left,
              y: e.clientY - rect.top,
            });
          }}
          aria-label="Step inside the glowing doorway to enter My Story"
          className="absolute top-[10%] left-[56%] z-20 hidden h-[68%] w-[24%] cursor-pointer bg-transparent outline-none md:block"
        >
          {isDoorHovered && (
            <span
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap bg-[#070708]/75 px-3 py-1.5 text-[10px] uppercase tracking-[0.26em] text-[#f4d58d] backdrop-blur-sm transition-opacity duration-200"
              style={{
                left: `${doorCursor.x}px`,
                top: `${doorCursor.y - 22}px`,
                fontFamily: "var(--font-space), system-ui, sans-serif",
              }}
            >
              STEP INSIDE
            </span>
          )}
        </button>
      )}

      {/* 2. Clean Left-Aligned Luxury Editorial Composition (Zero Overlap, Zero Boxes) */}
      <div
        className="pointer-events-none relative z-30 flex h-full items-center"
        style={{
          paddingLeft: "clamp(32px, 8vw, 120px)",
          paddingRight: "24px",
        }}
      >
        <div
          className="pointer-events-auto w-full max-w-[520px] text-left transition-all ease-out"
          style={{
            transitionDuration: isWalkingIn ? "350ms" : "950ms",
            opacity: isWalkingIn ? 0 : entered ? 1 : 0,
            transform: isWalkingIn
              ? "translateY(-10px)"
              : entered
              ? "translateY(0px)"
              : "translateY(18px)",
          }}
        >
          {/* Crisp Tracked Label */}
          <p
            className="text-[11px] uppercase tracking-[0.24em] text-[#b7ab94]"
            style={{ fontFamily: "var(--font-space), system-ui, sans-serif" }}
          >
            03 / 03 · ACCESS GRANTED
          </p>

          {/* Monumental Razor-Sharp Serif Headline */}
          <h1
            className="mt-[14px] font-normal tracking-[-0.015em] text-[#f6f2e9]"
            style={{
              fontFamily: "var(--font-editorial-serif), Georgia, serif",
              fontSize: "clamp(3.2rem, 6.2vw, 5.6rem)",
              lineHeight: 1.0,
            }}
          >
            The Door <em className="italic">Is Open.</em>
          </h1>

          {/* Heartfelt Bangla Message */}
          <p
            className="mt-[22px] max-w-[42ch] text-[16.5px] leading-[1.75] text-[#bfb9ae]"
            style={{
              fontFamily:
                "var(--font-bengali), var(--font-space), system-ui, sans-serif",
            }}
          >
            {myStoryConfig.vaultMessage}
          </p>

          {/* ONE Ultra-Clean Luxury Architectural Magnetic Button */}
          <div className="mt-[36px]">
            <button
              ref={buttonRef}
              type="button"
              onClick={handleWalkThroughDoor}
              className="inline-flex cursor-pointer items-center gap-3 border border-[#f4d58d]/55 bg-[#f4d58d]/[0.06] px-[34px] py-[16px] text-[15.5px] font-medium text-[#f6f2e9] transition-colors duration-[350ms] ease-out hover:border-[#f6f2e9] hover:bg-[#f6f2e9] hover:text-[#070708] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#f4d58d]"
              style={{
                fontFamily:
                  "var(--font-bengali), var(--font-space), system-ui, sans-serif",
                willChange: "transform",
              }}
            >
              <span>আমার গল্পে প্রবেশ করো</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>

          {showFallback && (
            <a
              href={myStoryConfig.secretStoryUrl}
              className="mt-5 inline-block border-b border-[#f4d58d]/60 pb-0.5 text-xs uppercase tracking-[0.2em] text-[#f4d58d]"
              style={{ fontFamily: "var(--font-space), system-ui, sans-serif" }}
            >
              Continue to seasons-story.vercel.app →
            </a>
          )}
        </div>
      </div>

      {/* 3. Soft Warm Golden-White Volumetric Light Bloom on Click-to-Walk-Through */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-40 transition-opacity duration-[1050ms] ease-in ${
          isWalkingIn ? "opacity-100" : "opacity-0"
        }`}
        style={{
          background:
            "radial-gradient(circle at 67% 42%, #fffaf0 0%, #f8e4b7 28%, #e3be78 62%, #fff8eb 100%)",
        }}
      />
    </section>
  );
}
