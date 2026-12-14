"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import "./home-cinema.css";

const HERO_IMG_SRC = "/images/hero-moon.jpg";
const HERO_INTRO_VIDEO_SRC = "/media/hero-intro.mp4";
const HERO_INTRO_POSTER_SRC = "/media/hero-intro-poster.jpg";

const HOME_NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Work", href: "/work" },
  { label: "AI Spoiler", href: "/ai-spoiler" },
  { label: "Dark Reels", href: "/dark-reels" },
  { label: "My Story", href: "/my-story" },
  { label: "My Game", href: "/my-game" },
  { label: "Contact", href: "/contact" },
] as const;

const HERO_WORDS = ["Worlds", "Built", "From", "Zero."] as const;

// Persists across client-side SPA navigations so returning to Home from a subpage
// (e.g. My Story, My Game, Work) lands directly on the main moonlit Home page,
// while a fresh visit or browser reload still opens on the full-screen Hero Video.
let hasEnteredMainHomeInSession = false;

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
  isGold: boolean;
}

function createGlowSprite(rgb: string): HTMLCanvasElement {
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

export function HomeCinemaHero() {
  const [introActive, setIntroActive] = useState(
    () => !hasEnteredMainHomeInSession
  );
  const [hasRevealedHome, setHasRevealedHome] = useState(
    () => hasEnteredMainHomeInSession
  );
  const [introSoundOn, setIntroSoundOn] = useState(true);
  const [motionLive, setMotionLive] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  const introActiveRef = useRef(!hasEnteredMainHomeInSession);
  const userMutedRef = useRef(false);
  const menuOpenRef = useRef(false);
  const motionLiveRef = useRef(true);
  const transitionLockUntilRef = useRef(0);
  const introVideoRef = useRef<HTMLVideoElement | null>(null);
  const parRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const coordRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    introActiveRef.current = introActive;
  }, [introActive]);

  useEffect(() => {
    menuOpenRef.current = menuOpen;
  }, [menuOpen]);

  useEffect(() => {
    motionLiveRef.current = motionLive;
  }, [motionLive]);

  const revealHome = useCallback(() => {
    const now = performance.now();
    if (now < transitionLockUntilRef.current || !introActiveRef.current) return;
    transitionLockUntilRef.current = now + 950;
    hasEnteredMainHomeInSession = true;
    introActiveRef.current = false;
    setIntroActive(false);
    setHasRevealedHome(true);
  }, []);

  const returnToIntro = useCallback(() => {
    const now = performance.now();
    if (
      now < transitionLockUntilRef.current ||
      introActiveRef.current ||
      menuOpenRef.current
    ) {
      return;
    }
    transitionLockUntilRef.current = now + 950;
    introActiveRef.current = true;
    setIntroActive(true);
  }, []);

  // Ensure intro video autoplays on loop with music (with seamless browser-policy fallback)
  useEffect(() => {
    const videoEl = introVideoRef.current;
    if (!videoEl) return;

    videoEl.playsInline = true;
    let fadeRaf = 0;
    let removeUnlockListeners: (() => void) | null = null;

    if (introActive) {
      if (userMutedRef.current) {
        videoEl.muted = true;
        videoEl.defaultMuted = true;
        setIntroSoundOn(false);
        videoEl.play().catch(() => {});
        return undefined;
      }

      videoEl.volume = 1;
      videoEl.muted = false;
      videoEl.defaultMuted = false;

      const playPromise = videoEl.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            if (introActiveRef.current && !userMutedRef.current) {
              setIntroSoundOn(true);
            }
          })
          .catch(() => {
            // Browser blocked unmuted autoplay before first user gesture:
            // keep video playing smoothly muted, then unlock sound on first interaction
            if (!introActiveRef.current) return;
            videoEl.muted = true;
            setIntroSoundOn(false);
            videoEl.play().catch(() => {});

            const unlockAudio = (ev: Event) => {
              if (
                ev.target instanceof Element &&
                ev.target.closest(".home-intro-sound-btn")
              ) {
                cleanupUnlock();
                return;
              }
              if (
                !introActiveRef.current ||
                userMutedRef.current ||
                !introVideoRef.current
              ) {
                cleanupUnlock();
                return;
              }
              introVideoRef.current.muted = false;
              introVideoRef.current.volume = 1;
              introVideoRef.current.play().catch(() => {});
              setIntroSoundOn(true);
              cleanupUnlock();
            };

            const cleanupUnlock = () => {
              window.removeEventListener("pointerdown", unlockAudio, true);
              window.removeEventListener("click", unlockAudio, true);
              window.removeEventListener("touchstart", unlockAudio, true);
              window.removeEventListener("keydown", unlockAudio, true);
              removeUnlockListeners = null;
            };

            window.addEventListener("pointerdown", unlockAudio, true);
            window.addEventListener("click", unlockAudio, true);
            window.addEventListener("touchstart", unlockAudio, true);
            window.addEventListener("keydown", unlockAudio, true);
            removeUnlockListeners = cleanupUnlock;
          });
      }

      return () => {
        if (removeUnlockListeners) removeUnlockListeners();
      };
    }

    // Smoothly fade out intro music while gliding into the moonlit Home page, then pause
    const startVolume =
      videoEl.paused || videoEl.muted
        ? 0
        : Math.max(0, Math.min(1, videoEl.volume));
    const startTime = performance.now();
    const fadeDuration = 550;

    const fadeOut = (now: number) => {
      const progress = Math.max(0, Math.min(1, (now - startTime) / fadeDuration));
      if (introVideoRef.current && !introActiveRef.current) {
        introVideoRef.current.volume = Math.max(
          0,
          Math.min(1, startVolume * (1 - progress))
        );
      }
      if (progress < 1 && !introActiveRef.current) {
        fadeRaf = window.requestAnimationFrame(fadeOut);
      }
    };

    if (startVolume > 0) {
      fadeRaf = window.requestAnimationFrame(fadeOut);
    }

    const pauseTimer = window.setTimeout(() => {
      if (!introActiveRef.current && introVideoRef.current) {
        introVideoRef.current.pause();
        introVideoRef.current.muted = true;
      }
    }, 1050);

    return () => {
      if (fadeRaf) window.cancelAnimationFrame(fadeRaf);
      window.clearTimeout(pauseTimer);
    };
  }, [introActive]);

  const handleToggleIntroSound = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      const videoEl = introVideoRef.current;
      if (!videoEl) return;

      const nextSoundOn = videoEl.muted;
      userMutedRef.current = !nextSoundOn;
      videoEl.muted = !nextSoundOn;
      if (nextSoundOn) {
        videoEl.volume = 1;
        videoEl.play().catch(() => {});
      }
      setIntroSoundOn(nextSoundOn);
    },
    []
  );

  // Seamless scroll (wheel / touch swipe / keyboard) between pure full-screen intro video and moonlit Home
  useEffect(() => {
    let touchStartY = 0;
    let touchTracking = false;

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 6) return;
      if (e.deltaY > 0 && introActiveRef.current) {
        e.preventDefault();
        revealHome();
      } else if (
        e.deltaY < 0 &&
        !introActiveRef.current &&
        !menuOpenRef.current
      ) {
        e.preventDefault();
        returnToIntro();
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      touchStartY = e.touches[0].clientY;
      touchTracking = true;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!touchTracking || e.touches.length !== 1) return;
      const dy = touchStartY - e.touches[0].clientY;
      if (dy > 26 && introActiveRef.current) {
        touchTracking = false;
        revealHome();
      } else if (dy < -26 && !introActiveRef.current && !menuOpenRef.current) {
        touchTracking = false;
        returnToIntro();
      }
    };

    const onTouchEnd = () => {
      touchTracking = false;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        introActiveRef.current &&
        (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ")
      ) {
        e.preventDefault();
        revealHome();
      } else if (
        !introActiveRef.current &&
        !menuOpenRef.current &&
        (e.key === "ArrowUp" || e.key === "PageUp")
      ) {
        e.preventDefault();
        returnToIntro();
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [revealHome, returnToIntro]);

  // Strictly lock native vertical scroll while on the single-screen Home canvas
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

  // Spring parallax + GPU-friendly atmospheric stars & pre-baked ember sprite loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const parEl = parRef.current;
    if (!canvas || !parEl) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const goldSprite = createGlowSprite("245, 204, 128");
    const moonSprite = createGlowSprite("195, 232, 255");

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
    let lastCoordText = "";

    const makeEmber = (randomX: boolean): EmberParticle => {
      return {
        x: randomX ? Math.random() * W : -20 - Math.random() * 80,
        y: H * (0.58 + Math.random() * 0.44),
        vx: 0.35 + Math.random() * 0.85,
        vy: -0.12 - Math.random() * 0.32,
        r: 0.9 + Math.random() * 2.1,
        phase: Math.random() * Math.PI * 2,
        wobble: 0.014 + Math.random() * 0.02,
        alpha: 0.22 + Math.random() * 0.55,
        isGold: Math.random() < 0.72,
      };
    };

    const resizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      stars = [];
      for (let i = 0; i < 40; i++) {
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
      const emberCount = Math.max(28, Math.min(48, Math.floor(W / 32)));
      for (let i = 0; i < emberCount; i++) {
        embers.push(makeEmber(true));
      }
    };

    resizeCanvas();

    const onPointerMove = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      pointerActive = true;
      targetNormX = (mouseX / Math.max(1, W) - 0.5) * 2;
      targetNormY = (mouseY / Math.max(1, H) - 0.5) * 2;

      if (!introActiveRef.current) {
        const readout = coordRef.current;
        if (readout) {
          const px = String(
            Math.round((mouseX / Math.max(1, W)) * 100)
          ).padStart(2, "0");
          const py = String(
            Math.round((mouseY / Math.max(1, H)) * 100)
          ).padStart(2, "0");
          const nextText = `SCENE 01 // ${px}.${py}`;
          if (nextText !== lastCoordText) {
            lastCoordText = nextText;
            readout.textContent = nextText;
          }
        }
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
      // Skip moonlit canvas draw while the full-screen intro video covers the screen
      if (introActiveRef.current) {
        rafId = window.requestAnimationFrame(renderLoop);
        return;
      }

      frameTick++;
      const isLive = motionLiveRef.current;

      if (isLive) {
        parX += (-targetNormX * 16 - parX) * 0.055;
        parY += (-targetNormY * 10 - parY) * 0.055;
      } else {
        parX += (0 - parX) * 0.07;
        parY += (0 - parY) * 0.07;
      }
      parEl.style.transform = `translate3d(${parX.toFixed(2)}px, ${parY.toFixed(
        2
      )}px, 0)`;

      ctx.clearRect(0, 0, W, H);

      // 1. Twinkling distant stars
      ctx.fillStyle = "#daefff";
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const twinkle = isLive
          ? 0.55 + 0.45 * Math.sin(frameTick * s.speed + s.phase)
          : 0.75;
        ctx.globalAlpha = s.baseAlpha * twinkle;
        ctx.beginPath();
        ctx.arc(s.x + parX * 0.35, s.y + parY * 0.35, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Drifting golden wind pollen / embers using pre-baked sprites
      if (isLive) {
        for (let i = 0; i < embers.length; i++) {
          const p = embers[i];
          p.phase += p.wobble;
          p.x += p.vx + Math.sin(p.phase) * 0.28;
          p.y += p.vy + Math.cos(p.phase * 0.7) * 0.18;

          if (pointerActive) {
            const dx = p.x - mouseX;
            const dy = p.y - mouseY;
            const distSq = dx * dx + dy * dy;
            if (distSq < 16900 && distSq > 1) {
              const dist = Math.sqrt(distSq);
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
          const radius = p.r * 3.4;
          const px = p.x + parX * 1.4 - radius;
          const py = p.y + parY * 1.1 - radius;
          const size = radius * 2;

          ctx.globalAlpha = p.alpha * pulse;
          ctx.drawImage(p.isGold ? goldSprite : moonSprite, px, py, size, size);
        }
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

  return (
    <div
      className={`home-cinema${motionLive ? "" : " still-mode"}${
        introActive ? " is-intro" : " is-revealed"
      }${hasRevealedHome ? " has-revealed" : ""}`}
    >
      {/* SCENE 0: Full-Bleed Looping Intro Video + Bottom-Left Sound Toggle */}
      <div
        className={`home-intro-curtain${introActive ? " active" : " dismissed"}`}
        aria-hidden={!introActive}
      >
        <video
          ref={introVideoRef}
          src={HERO_INTRO_VIDEO_SRC}
          poster={HERO_INTRO_POSTER_SRC}
          autoPlay
          loop
          playsInline
          preload="auto"
          className="home-intro-video"
        />

        <button
          type="button"
          className={`home-intro-sound-btn${introSoundOn ? " is-on" : ""}`}
          aria-pressed={introSoundOn}
          aria-label={introSoundOn ? "Mute intro video" : "Unmute intro video"}
          tabIndex={introActive ? undefined : -1}
          onClick={handleToggleIntroSound}
        >
          <span className="home-intro-eq" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span>{introSoundOn ? "Sound On" : "Sound Off"}</span>
        </button>
      </div>

      {/* SCENE 1: Existing Moonlit Cinema Home Page (Revealed Seamlessly on Scroll) */}
      <div
        className="home-main-scene"
        aria-hidden={introActive}
      >
        {/* Living Cinemagraph Stage */}
        <div className="home-stage" aria-label="Season Cinema Hero">
          <div className="home-par" ref={parRef}>
            <div className="home-drift">
              <div className="home-frame">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={HERO_IMG_SRC}
                  className="home-layer"
                  alt="A lone figure with a flowing scarf standing on a boulder in a windswept golden field beneath a giant moon"
                  decoding="async"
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
            tabIndex={introActive ? -1 : undefined}
            onClick={() => setMenuOpen(false)}
          >
            SEASON<sup>&reg;</sup>
          </Link>

          <button
            type="button"
            className="home-menu-btn"
            aria-label="Toggle Menu"
            aria-expanded={menuOpen}
            tabIndex={introActive ? -1 : undefined}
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
                  tabIndex={introActive ? -1 : undefined}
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
              tabIndex={introActive ? -1 : undefined}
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
    </div>
  );
}
