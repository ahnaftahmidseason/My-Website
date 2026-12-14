"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Maximize2, Minimize2, Play } from "lucide-react";
import "./my-game.css";

const KEY_ART_SRC = "/images/sundrift-hero-2x1.jpg";
const GAME_IFRAME_SRC = "/games/sundrift/index.html";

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
  const [isFullscreen, setIsFullscreen] = useState(false);

  const phaseRef = useRef(phase);
  const parRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const shellRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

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

  // Spring parallax + golden sunset pollen / coastal spray particle loop (pauses during gameplay)
  useEffect(() => {
    const canvas = canvasRef.current;
    const parEl = parRef.current;
    if (!canvas || !parEl) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const goldSprite = createMoteSprite("255, 214, 134");
    const warmCoralSprite = createMoteSprite("255, 168, 120");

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
        ? H * (0.12 + Math.random() * 0.82)
        : H * (0.2 + Math.random() * 0.72),
      vx: -0.45 - Math.random() * 0.95,
      vy: -0.08 - Math.random() * 0.24,
      r: 0.9 + Math.random() * 2.0,
      phase: Math.random() * Math.PI * 2,
      wobble: 0.015 + Math.random() * 0.02,
      alpha: 0.24 + Math.random() * 0.54,
      isGold: Math.random() < 0.76,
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
      const count = Math.max(26, Math.min(44, Math.floor(W / 34)));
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
      if (phaseRef.current === "playing") {
        rafId = window.requestAnimationFrame(renderLoop);
        return;
      }

      parX += (-targetNormX * 14 - parX) * 0.055;
      parY += (-targetNormY * 9 - parY) * 0.055;
      parEl.style.transform = `translate3d(${parX.toFixed(2)}px, ${parY.toFixed(
        2
      )}px, 0)`;

      ctx.clearRect(0, 0, W, H);

      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.phase += m.wobble;
        m.x += m.vx + Math.sin(m.phase) * 0.24;
        m.y += m.vy + Math.cos(m.phase * 0.8) * 0.2;

        if (pointerActive) {
          const dx = m.x - mouseX;
          const dy = m.y - mouseY;
          const distSq = dx * dx + dy * dy;
          if (distSq < 15625 && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / 125) * 0.52;
            m.x += (dx / dist) * force;
            m.y += (dy / dist) * force;
          }
        }

        if (m.x < -30 || m.y < -30) {
          motes[i] = makeMote(false);
          continue;
        }

        const pulse = 0.55 + 0.45 * Math.sin(m.phase * 1.4);
        const radius = m.r * 3.2;
        const px = m.x + parX * 1.2 - radius;
        const py = m.y + parY * 1.0 - radius;
        const size = radius * 2;

        ctx.globalAlpha = m.alpha * pulse;
        ctx.drawImage(
          m.isGold ? goldSprite : warmCoralSprite,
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
  }, []);

  const handlePlay = useCallback(() => {
    if (phase !== "landing") return;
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
      {/* Living 2:1 Key-Art Stage */}
      <div className="mygame-stage" aria-hidden={phase === "playing"}>
        <div className="mygame-par" ref={parRef}>
          <div className="mygame-drift">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={KEY_ART_SRC}
              alt="SUNDRIFT — Open-world 3D coastal driving across the Golden Ocean Bridge toward Solaris Island"
              className="mygame-art"
              decoding="async"
              fetchPriority="high"
            />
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

      {/* Left-Aligned Luxury Editorial Hero Copy + Launch CTA */}
      <section className="mygame-copy" aria-label="Sundrift Game Overview">
        <p className="mygame-eyebrow">
          ORIGINAL 3D OPEN WORLD &middot; PLAYABLE LIVE
        </p>
        <h1 className="mygame-title">Sundrift.</h1>
        <p className="mygame-desc">
          Carve across the Golden Ocean Bridge in a Ferrari 458 Spider, explore
          Solaris Island, cliffside villas, stunt jumps, and the Himalayan
          summit sanctuary &mdash; built in real-time WebGL 3D.
        </p>

        <div className="mygame-actions">
          <button
            type="button"
            className="mygame-play-btn"
            onClick={handlePlay}
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            <span>Play Sundrift</span>
          </button>
        </div>

        <p className="mygame-controls-hint">
          WASD Drive &middot; Shift Boost &middot; E Drift &middot; Space Cruise
          &middot; Tab Map
        </p>
      </section>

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
