"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import "./home-cinema.css";

const HERO_IMG_SRC = "/images/hero-moon.jpg";

const HOME_NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Work", href: "/work" },
  { label: "AI Spoiler", href: "/ai-spoiler" },
  { label: "Dark Reels", href: "/dark-reels" },
  { label: "My Story", href: "/my-story" },
  { label: "Contact", href: "/contact" },
] as const;

const HERO_WORDS = ["Worlds", "Built", "From", "Zero."] as const;

interface StarParticle {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  baseAlpha: number;
}

interface EmberParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  wobble: number;
  alpha: number;
  color: string;
}

export function HomeCinemaHero() {
  const [motionLive, setMotionLive] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  const motionLiveRef = useRef(true);
  const parRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const coordRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    motionLiveRef.current = motionLive;
  }, [motionLive]);

  // Strictly lock vertical scroll while on the single-screen Home canvas
  useEffect(() => {
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, []);

  // Close mobile menu on Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const handleToggleMotion = useCallback(() => {
    setMotionLive((prev) => !prev);
  }, []);

  // Spring parallax + atmospheric stars & wind-pollen canvas loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const parEl = parRef.current;
    if (!canvas || !parEl) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = 0;
    let H = 0;
    let dpr = 1;
    let stars: StarParticle[] = [];
    let embers: EmberParticle[] = [];

    let mouseX = window.innerWidth * 0.5;
    let mouseY = window.innerHeight * 0.5;
    let targetNormX = 0;
    let targetNormY = 0;
    let parX = 0;
    let parY = 0;
    let pointerActive = false;

    const makeEmber = (randomX: boolean): EmberParticle => {
      const isGold = Math.random() < 0.72;
      return {
        x: randomX ? Math.random() * W : -20 - Math.random() * 80,
        y: H * (0.58 + Math.random() * 0.44),
        vx: 0.35 + Math.random() * 0.85,
        vy: -0.12 - Math.random() * 0.32,
        r: 0.9 + Math.random() * 2.1,
        phase: Math.random() * Math.PI * 2,
        wobble: 0.014 + Math.random() * 0.02,
        alpha: 0.22 + Math.random() * 0.55,
        color: isGold ? "245, 204, 128" : "195, 232, 255",
      };
    };

    const resizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      stars = [];
      for (let i = 0; i < 42; i++) {
        stars.push({
          x: Math.random() * W * 0.72,
          y: Math.random() * H * 0.52,
          r: 0.6 + Math.random() * 1.15,
          phase: Math.random() * Math.PI * 2,
          speed: 0.008 + Math.random() * 0.015,
          baseAlpha: 0.18 + Math.random() * 0.45,
        });
      }

      embers = [];
      const emberCount = Math.max(32, Math.min(58, Math.floor(W / 28)));
      for (let i = 0; i < emberCount; i++) {
        embers.push(makeEmber(true));
      }
    };

    resizeCanvas();

    const onPointerMove = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      pointerActive = true;
      targetNormX = (mouseX / Math.max(1, window.innerWidth) - 0.5) * 2;
      targetNormY = (mouseY / Math.max(1, window.innerHeight) - 0.5) * 2;

      const readout = coordRef.current;
      if (readout) {
        const px = String(
          Math.round((mouseX / Math.max(1, window.innerWidth)) * 100)
        ).padStart(2, "0");
        const py = String(
          Math.round((mouseY / Math.max(1, window.innerHeight)) * 100)
        ).padStart(2, "0");
        readout.textContent = `SCENE 01 // ${px}.${py}`;
      }
    };

    const onMouseLeave = () => {
      pointerActive = false;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", resizeCanvas, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);

    let frameTick = 0;
    let rafId = 0;

    const renderLoop = () => {
      frameTick++;
      const isLive = motionLiveRef.current;

      // Smooth spring parallax on stage
      if (isLive) {
        parX += (-targetNormX * 16 - parX) * 0.045;
        parY += (-targetNormY * 10 - parY) * 0.045;
      } else {
        parX += (0 - parX) * 0.06;
        parY += (0 - parY) * 0.06;
      }
      parEl.style.transform = `translate3d(${parX.toFixed(2)}px, ${parY.toFixed(
        2
      )}px, 0)`;

      ctx.clearRect(0, 0, W, H);

      // 1. Twinkling distant stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const twinkle = isLive
          ? 0.55 + 0.45 * Math.sin(frameTick * s.speed + s.phase)
          : 0.75;
        ctx.beginPath();
        ctx.arc(s.x + parX * 0.35, s.y + parY * 0.35, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(218, 238, 255, ${(s.baseAlpha * twinkle).toFixed(
          3
        )})`;
        ctx.fill();
      }

      // 2. Drifting golden wind pollen / embers
      if (isLive) {
        for (let i = 0; i < embers.length; i++) {
          const p = embers[i];
          p.phase += p.wobble;
          p.x += p.vx + Math.sin(p.phase) * 0.28;
          p.y += p.vy + Math.cos(p.phase * 0.7) * 0.18;

          if (pointerActive) {
            const dx = p.x - mouseX;
            const dy = p.y - mouseY;
            const dist = Math.hypot(dx, dy);
            if (dist < 130 && dist > 1) {
              const force = (1 - dist / 130) * 0.55;
              p.x += (dx / dist) * force;
              p.y += (dy / dist) * force;
            }
          }

          if (p.x > W + 30 || p.y < H * 0.22) {
            embers[i] = makeEmber(false);
            continue;
          }

          const pulse = 0.55 + 0.45 * Math.sin(p.phase * 1.4);
          const px = p.x + parX * 1.4;
          const py = p.y + parY * 1.1;

          const grad = ctx.createRadialGradient(px, py, 0, px, py, p.r * 3.4);
          grad.addColorStop(
            0,
            `rgba(${p.color}, ${(p.alpha * pulse).toFixed(3)})`
          );
          grad.addColorStop(1, `rgba(${p.color}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(px, py, p.r * 3.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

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

  return (
    <div className={`home-cinema${motionLive ? "" : " still-mode"}`}>
      {/* SVG Filters for Organic Grass Wind & Scarf Flutter */}
      <svg
        width="0"
        height="0"
        style={{ position: "absolute" }}
        aria-hidden="true"
      >
        <defs>
          <filter id="wind-grass" x="-6%" y="-6%" width="112%" height="112%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.0038 0.022"
              numOctaves={2}
              seed={7}
              result="noise"
            >
              <animate
                attributeName="baseFrequency"
                values="0.0038 0.022; 0.0068 0.029; 0.0038 0.022"
                dur="14s"
                repeatCount="indefinite"
              />
            </feTurbulence>
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={16}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>

          <filter
            id="flutter-scarf"
            x="-18%"
            y="-18%"
            width="136%"
            height="136%"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.022 0.034"
              numOctaves={2}
              seed={14}
              result="scarfNoise"
            >
              <animate
                attributeName="baseFrequency"
                values="0.022 0.034; 0.038 0.054; 0.022 0.034"
                dur="3.1s"
                repeatCount="indefinite"
              />
            </feTurbulence>
            <feDisplacementMap
              in="SourceGraphic"
              in2="scarfNoise"
              scale={11}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Living Cinemagraph Stage */}
      <div className="home-stage" aria-label="Season Cinema Hero">
        <div className="home-par" ref={parRef}>
          <div className="home-drift">
            <div className="home-frame">
              {/* Single deduplicated static asset reused across base, grass, and scarf layers */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={HERO_IMG_SRC}
                className="home-layer"
                alt="A lone figure with a flowing scarf standing on a boulder in a windswept golden field beneath a giant moon"
                decoding="async"
                fetchPriority="high"
              />
              <div className="home-clip grass" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={HERO_IMG_SRC}
                  className="home-layer"
                  alt=""
                  decoding="async"
                />
              </div>
              <div className="home-clip scarf" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={HERO_IMG_SRC}
                  className="home-layer"
                  alt=""
                  decoding="async"
                />
              </div>
              <div className="home-moonglow" aria-hidden="true" />
              <div className="home-moonbeams" aria-hidden="true" />
              <div className="home-mist a" aria-hidden="true" />
              <div className="home-mist b" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Atmospheric Canvas (Stars & Wind Pollen Embers) */}
      <canvas ref={canvasRef} className="home-atmo" aria-hidden="true" />
      <div className="home-shade" aria-hidden="true" />
      <div className="home-grain" aria-hidden="true" />

      {/* Minimal Luxury Navigation */}
      <header className="home-header">
        <Link
          href="/"
          className="home-logo"
          aria-label="SEASON® — Home"
          onClick={() => setMenuOpen(false)}
        >
          SEASON<sup>&reg;</sup>
        </Link>

        <button
          type="button"
          className="home-menu-btn"
          aria-label="Toggle Menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? "Close" : "Menu"}
        </button>

        <nav
          className={`home-nav${menuOpen ? " open" : ""}`}
          aria-label="Primary Navigation"
        >
          {HOME_NAV_LINKS.map((item) => {
            const isHome = item.href === "/";
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isHome ? "page" : undefined}
                className={`home-nav-link${isHome ? " active" : ""}`}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      {/* Pure Zero-Scroll Hero Typography */}
      <section className="home-hero-copy" aria-label="Hero Statement">
        <h1 className="home-hero-title">
          {HERO_WORDS.map((word, idx) => (
            <React.Fragment key={word}>
              <span
                className="w"
                style={{ "--word-index": idx } as React.CSSProperties}
              >
                {word}
              </span>
              {idx < HERO_WORDS.length - 1 ? " " : null}
            </React.Fragment>
          ))}
        </h1>
        <p className="home-hero-sub">AHNAF TAHMID SEASON &middot; AI CINEMA</p>
      </section>

      {/* Ultra-Minimal Bottom Controls */}
      <div className="home-ambient-bar">
        <div className="home-ambient-group">
          <button
            type="button"
            className="home-pill-btn"
            aria-pressed={motionLive}
            onClick={handleToggleMotion}
          >
            <span>{motionLive ? "Motion: Live" : "Motion: Still"}</span>
          </button>
        </div>

        <div ref={coordRef} className="home-coord-readout">
          SCENE 01 // 24FPS
        </div>
      </div>
    </div>
  );
}
