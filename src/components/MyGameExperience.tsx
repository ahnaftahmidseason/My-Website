"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Maximize2, Minimize2, Play } from "lucide-react";
import "./my-game.css";

const KEY_ART_SRC = "/scenes/5.png";
const KEY_ART_WEBP = "/scenes/5.webp";
const GAME_IFRAME_SRC = "/games/sundrift/index.html";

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

interface SunMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  wobble: number;
  alpha: number;
  isGold: boolean;
}

function createMoteSprite(rgb: string): HTMLCanvasElement {
  const size = 32;
  const off = document.createElement("canvas");
  off.width = size;
  off.height = size;
  const octx = off.getContext("2d");
  if (octx) {
    const half = size / 2;
    const grad = octx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, `rgba(${rgb}, 1)`);
    grad.addColorStop(0.45, `rgba(${rgb}, 0.42)`);
    grad.addColorStop(1, `rgba(${rgb}, 0)`);
    octx.fillStyle = grad;
    octx.fillRect(0, 0, size, size);
  }
  return off;
}

export function MyGameExperience() {
  const [phase, setPhase] = useState<"landing" | "launching" | "playing">(
    "landing"
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const parRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const shellRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  // Lock page scroll while on /my-game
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

  // Close mobile menu on Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  // Suppress custom crystal cursor overlay while actively inside the full-screen 3D game iframe
  useEffect(() => {
    const isPlaying = phase === "playing";
    document.body.classList.toggle("game-playing", isPlaying);
    return () => {
      document.body.classList.remove("game-playing");
    };
  }, [phase]);

  // Sync fullscreen indicator
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  // Spring parallax + golden sunset pollen particle loop (completely stopped during gameplay so 100% GPU goes to WebGL)
  const isPlaying = phase === "playing";
  useEffect(() => {
    if (isPlaying) return;
    const canvas = canvasRef.current;
    const parEl = parRef.current;
    if (!canvas || !parEl) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const goldSprite = createMoteSprite("255, 214, 134");
    const warmAmberSprite = createMoteSprite("255, 174, 118");

    let W = 0;
    let H = 0;
    let dpr = 1;
    let motes: SunMote[] = [];

    let mouseX = window.innerWidth * 0.5;
    let mouseY = window.innerHeight * 0.5;
    let targetNormX = 0;
    let targetNormY = 0;
    let parX = 0;
    let parY = 0;
    let pointerActive = false;

    const makeMote = (randomPos: boolean): SunMote => ({
      x: randomPos ? Math.random() * W : W + 20 + Math.random() * 60,
      y: randomPos
        ? H * (0.14 + Math.random() * 0.78)
        : H * (0.2 + Math.random() * 0.72),
      vx: -0.4 - Math.random() * 0.85,
      vy: -0.06 - Math.random() * 0.2,
      r: 0.9 + Math.random() * 1.9,
      phase: Math.random() * Math.PI * 2,
      wobble: 0.014 + Math.random() * 0.02,
      alpha: 0.22 + Math.random() * 0.52,
      isGold: Math.random() < 0.75,
    });

    const resizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      motes = [];
      const count = Math.max(24, Math.min(40, Math.floor(W / 38)));
      for (let i = 0; i < count; i++) {
        motes.push(makeMote(true));
      }
    };

    resizeCanvas();

    const onPointerMove = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      pointerActive = true;
      targetNormX = (mouseX / Math.max(1, W) - 0.5) * 2;
      targetNormY = (mouseY / Math.max(1, H) - 0.5) * 2;
    };

    const onMouseLeave = () => {
      pointerActive = false;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", resizeCanvas, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);

    let rafId = 0;

    const renderLoop = () => {
      parX += (-targetNormX * 14 - parX) * 0.055;
      parY += (-targetNormY * 9 - parY) * 0.055;
      parEl.style.transform = `translate3d(${parX.toFixed(2)}px, ${parY.toFixed(
        2
      )}px, 0)`;

      ctx.clearRect(0, 0, W, H);

      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.phase += m.wobble;
        m.x += m.vx + Math.sin(m.phase) * 0.22;
        m.y += m.vy + Math.cos(m.phase * 0.8) * 0.18;

        if (pointerActive) {
          const dx = m.x - mouseX;
          const dy = m.y - mouseY;
          const distSq = dx * dx + dy * dy;
          if (distSq < 15625 && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / 125) * 0.5;
            m.x += (dx / dist) * force;
            m.y += (dy / dist) * force;
          }
        }

        if (m.x < -30 || m.y < -30) {
          motes[i] = makeMote(false);
          continue;
        }

        const pulse = 0.55 + 0.45 * Math.sin(m.phase * 1.4);
        const radius = m.r * 3.1;
        const px = m.x + parX * 1.1 - radius;
        const py = m.y + parY * 0.9 - radius;
        const size = radius * 2;

        ctx.globalAlpha = m.alpha * pulse;
        ctx.drawImage(
          m.isGold ? goldSprite : warmAmberSprite,
          px,
          py,
          size,
          size
        );
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(renderLoop);
    };

    rafId = window.requestAnimationFrame(renderLoop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", resizeCanvas);
      document.removeEventListener("mouseleave", onMouseLeave);
    };
  }, [isPlaying]);

  const handlePlay = useCallback(() => {
    if (phase !== "landing") return;
    setMenuOpen(false);
    setPhase("launching");
    window.setTimeout(() => {
      setPhase("playing");
    }, 520);
  }, [phase]);

  const handleExitGame = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    }
    setPhase("landing");
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    const target = shellRef.current;
    if (!target) return;
    if (!document.fullscreenElement) {
      void target.requestFullscreen().catch(() => {});
    } else {
      void document.exitFullscreen().catch(() => {});
    }
  }, []);

  return (
    <div
      className={`mygame-root${phase === "launching" ? " is-launching" : ""}`}
    >
      {phase !== "playing" && (
        <>
          {/* Living 16:9 Cinema Key-Art Stage */}
          <div className="mygame-stage">
            <div className="mygame-par" ref={parRef}>
              <div className="mygame-drift">
                <picture>
                  <source srcSet={KEY_ART_WEBP} type="image/webp" />
                  <img
                    src={KEY_ART_SRC}
                    alt="SUNDRIFT — Open-world 3D coastal driving across the Golden Suspension Bridge toward Solaris Island"
                    className="mygame-art"
                    style={{ objectPosition: "42% 72%" }}
                    decoding="async"
                    fetchPriority="high"
                  />
                </picture>
                <div className="mygame-sunbloom" aria-hidden="true" />
                <div className="mygame-godrays" aria-hidden="true" />
                <div className="mygame-mist" aria-hidden="true" />
              </div>
            </div>
          </div>

          {/* Atmospheric Canvas, Readability Vignette & 35mm Grain */}
          <canvas ref={canvasRef} className="mygame-atmo" aria-hidden="true" />
          <div className="mygame-shade" aria-hidden="true" />
          <div className="mygame-grain" aria-hidden="true" />

          {/* Floating Transparent Luxury Navigation (matches Home) */}
          <header className="mygame-header">
            <Link
              href="/"
              className="mygame-logo"
              aria-label="SEASON® — Home"
              onClick={() => setMenuOpen(false)}
            >
              SEASON<sup>&reg;</sup>
            </Link>

            <button
              type="button"
              className="mygame-menu-btn"
              aria-label="Toggle Menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? "Close" : "Menu"}
            </button>

            <nav
              className={`mygame-nav${menuOpen ? " open" : ""}`}
              aria-label="Primary Navigation"
            >
              {NAV_LINKS.map((item) => {
                const isActive = item.href === "/my-game";
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`mygame-nav-link${isActive ? " active" : ""}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </header>

          {/* Bare Weightless BORN TO DRIFT Hero Composition */}
          <section className="mygame-copy" aria-label="Sundrift Game Overview">
            <p className="mygame-kicker">
              <span className="mygame-kicker-line" aria-hidden="true" />
              <span>BORN TO DRIFT</span>
            </p>

            <div className="anim-drift-lock mt-3 flex items-center gap-3.5">
              <h1
                className="font-drift uppercase text-[#FFF8EB]"
                style={{
                  fontSize: "clamp(2.2rem, 3.6vw, 3.1rem)",
                  textShadow: "0 12px 38px rgba(8, 22, 34, 0.72)",
                }}
              >
                SUNDRIFT
              </h1>

              {/* BORN TO DRIFT Sunburst Wheel Emblem */}
              <svg
                viewBox="0 0 64 64"
                className="anim-sunburst-spin h-10 w-10 shrink-0 text-[#F4B886] drop-shadow-[0_4px_16px_rgba(244,184,134,0.6)] sm:h-11 sm:w-11"
                fill="currentColor"
                aria-hidden="true"
              >
                {Array.from({ length: 18 }).map((_, i) => (
                  <rect
                    key={i}
                    x="30.5"
                    y="2"
                    width="3"
                    height="15"
                    rx="1"
                    transform={`rotate(${i * 20} 32 32)`}
                  />
                ))}
                <circle cx="32" cy="32" r="9" fill="none" stroke="currentColor" strokeWidth="2.5" />
              </svg>
            </div>

            <p className="mygame-desc">
              Ferrari 458 Spider across the Golden Suspension Bridge to Solaris
              Island. Rendered live in WebGL 3D.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1">
                {["W", "A", "S", "D"].map((k) => (
                  <kbd
                    key={k}
                    className="inline-flex h-6 w-6 items-center justify-center rounded border border-[#FFF8EB]/35 bg-[#0A1D2D]/60 font-mono text-[10px] text-[#FFF8EB] backdrop-blur-sm"
                  >
                    {k}
                  </kbd>
                ))}
                <span className="ml-1 font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#FFF8EB]/80">
                  Drive
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <kbd className="inline-flex h-6 items-center justify-center rounded border border-[#F4B886]/55 bg-[#0A1D2D]/60 px-2 font-mono text-[9.5px] text-[#F4B886] backdrop-blur-sm">
                  SHIFT
                </kbd>
                <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#FFF8EB]/80">
                  Boost
                </span>
              </div>
            </div>

            <div className="mygame-actions">
              <button
                type="button"
                className="mygame-play-btn"
                onClick={handlePlay}
              >
                <span className="mygame-play-ring" aria-hidden="true">
                  <Play className="h-3 w-3 translate-x-[0.5px] fill-current" />
                </span>
                <span>Enter 3D World</span>
              </button>
            </div>
          </section>

          {/* Ultra-Minimal Bottom Telemetry Rail */}
          <div className="mygame-bottom-bar">
            <span className="mygame-meta-tag">
              02 ISLANDS &nbsp;&nbsp; 08 VISTAS &nbsp;&nbsp; WEBGL 3D
            </span>
            <span className="mygame-meta-tag">
              WASD DRIVE &nbsp;&nbsp; SHIFT BOOST &nbsp;&nbsp; TAB MAP
            </span>
          </div>
        </>
      )}

      {/* Full-Screen Live 3D Game Player */}
      {phase === "playing" && (
        <div
          ref={shellRef}
          className="mygame-player-shell"
          role="dialog"
          aria-modal="true"
          aria-label="Sundrift 3D Game"
        >
          <div className="mygame-topbar-controls">
            <button
              type="button"
              className="mygame-ctrl-btn"
              onClick={handleExitGame}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Exit</span>
            </button>

            <span className="mygame-ctrl-divider" aria-hidden="true" />

            <button
              type="button"
              className="mygame-ctrl-btn"
              onClick={handleToggleFullscreen}
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Windowed</span>
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Fullscreen</span>
                </>
              )}
            </button>
          </div>

          <iframe
            ref={iframeRef}
            src={GAME_IFRAME_SRC}
            title="SUNDRIFT — Real-Time 3D Open-World Driving Game"
            className="mygame-iframe"
            allow="autoplay; fullscreen; pointer-lock"
            allowFullScreen
            onLoad={() => {
              iframeRef.current?.focus();
            }}
          />
        </div>
      )}
    </div>
  );
}
