"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";

interface PrismTrailMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  decay: number;
  color: string;
}

interface ClickRipple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
}

interface CustomCursorSpec {
  id: string;
  src: string;
  size: number;
  offsetX: number;
  offsetY: number;
  glow: string;
  palette: readonly string[];
}

const DEFAULT_PALETTE = ["#8cf0ff", "#e7be78", "#d7eaff", "#b8c8ff"] as const;

function getRouteCursor(pathname: string): CustomCursorSpec | null {
  if (pathname.startsWith("/my-story")) {
    return {
      id: "key",
      src: "/cursors/cursor-key.png",
      size: 56,
      offsetX: 10,
      offsetY: 46,
      glow: "drop-shadow(0 4px 14px rgba(244, 184, 134, 0.72))",
      palette: ["#ffe6a7", "#f4b886", "#c6e4ff", "#fff8eb"],
    };
  }
  if (pathname.startsWith("/contact")) {
    return {
      id: "plane",
      src: "/cursors/cursor-plane.png",
      size: 48,
      offsetX: 7,
      offsetY: 10,
      glow: "drop-shadow(0 4px 12px rgba(132, 232, 240, 0.65))",
      palette: ["#8cf0ff", "#f4d08c", "#d6f6ff", "#fff8eb"],
    };
  }
  if (pathname.startsWith("/dark-reels")) {
    return {
      id: "butterfly",
      src: "/cursors/cursor-butterfly.png",
      size: 52,
      offsetX: 12,
      offsetY: 14,
      glow: "drop-shadow(0 4px 14px rgba(244, 166, 98, 0.75))",
      palette: ["#ff9e5e", "#4ea8de", "#ffd58c", "#ff6b6b"],
    };
  }
  if (pathname.startsWith("/about")) {
    return {
      id: "flower",
      src: "/cursors/cursor-flower.png",
      size: 48,
      offsetX: 24,
      offsetY: 24,
      glow: "drop-shadow(0 4px 14px rgba(248, 178, 214, 0.75))",
      palette: ["#ffb8dc", "#ffe08c", "#e8d2ff", "#fff5fa"],
    };
  }
  // Home (/), /work, /ai-spoiler, /my-game use the classic PrismaticCrystalCursor
  return null;
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      'a, button, [role="button"], input, textarea, select, label, summary, .feature-box, .contact-chip'
    )
  );
}

export function PrismaticCrystalCursor() {
  const pathname = usePathname() || "/";
  const routeCursor = useMemo(() => getRouteCursor(pathname), [pathname]);
  const routeCursorRef = useRef<CustomCursorSpec | null>(routeCursor);

  useEffect(() => {
    routeCursorRef.current = routeCursor;
  }, [routeCursor]);

  const [enabled, setEnabled] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const haloRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    const syncPointerMode = () => setEnabled(mq.matches);
    syncPointerMode();

    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", syncPointerMode);
      return () => mq.removeEventListener("change", syncPointerMode);
    }
    return undefined;
  }, []);

  useEffect(() => {
    if (!enabled) {
      document.body.classList.remove("has-crystal-cursor");
      return;
    }

    const canvas = canvasRef.current;
    const haloEl = haloRef.current;
    const pointerEl = pointerRef.current;
    if (!canvas || !haloEl || !pointerEl) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = 1;

    const resizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();

    let mouseX = width * 0.5;
    let mouseY = height * 0.5;
    let haloX = mouseX;
    let haloY = mouseY;
    let prevMouseX = mouseX;
    let prevMouseY = mouseY;
    let cursorAngle = 0;
    let cursorVisible = false;
    let isHovering = false;
    let lastTarget: EventTarget | null = null;
    let canvasHasContent = false;
    let rafId = 0;

    const prismTrails: PrismTrailMote[] = [];
    const clickRipples: ClickRipple[] = [];

    const applyPointerTransform = () => {
      const custom = routeCursorRef.current;
      const ox = custom ? custom.offsetX : 4;
      const oy = custom ? custom.offsetY : 3;
      const scale = isHovering ? 1.12 : 1;
      pointerEl.style.transform = `translate3d(${(mouseX - ox).toFixed(1)}px, ${(
        mouseY - oy
      ).toFixed(1)}px, 0) rotate(${cursorAngle.toFixed(1)}deg) scale(${scale})`;
    };

    const ensureLoop = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(renderLoop);
      }
    };

    const updateCursorClass = () => {
      const locked = Boolean(document.pointerLockElement);
      document.body.classList.toggle("has-crystal-cursor", !locked);
      if (locked) {
        cursorVisible = false;
        pointerEl.classList.remove("visible");
        haloEl.classList.remove("visible");
      }
    };

    updateCursorClass();

    const onPointerMove = (e: PointerEvent) => {
      if (
        document.pointerLockElement ||
        document.body.classList.contains("game-playing")
      ) {
        return;
      }
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") {
        return;
      }

      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!cursorVisible) {
        cursorVisible = true;
        pointerEl.classList.add("visible");
        haloEl.classList.add("visible");
        haloX = mouseX;
        haloY = mouseY;
        haloEl.style.transform = `translate3d(${haloX.toFixed(1)}px, ${haloY.toFixed(
          1
        )}px, 0)`;
      }

      if (e.target !== lastTarget) {
        lastTarget = e.target;
        const nextHover = isInteractiveTarget(e.target);
        if (nextHover !== isHovering) {
          isHovering = nextHover;
          pointerEl.classList.toggle("hovering", isHovering);
          haloEl.classList.toggle("hovering", isHovering);
        }
      }

      applyPointerTransform();

      const dx = mouseX - prevMouseX;
      const dy = mouseY - prevMouseY;
      const speedSq = dx * dx + dy * dy;

      if (speedSq > 36 && prismTrails.length < 34) {
        const pal = routeCursorRef.current?.palette ?? DEFAULT_PALETTE;
        prismTrails.push({
          x: mouseX + 8 + (Math.random() - 0.5) * 6,
          y: mouseY + 10 + (Math.random() - 0.5) * 6,
          vx: -dx * 0.04 + (Math.random() - 0.5) * 0.35,
          vy: -dy * 0.04 - Math.random() * 0.4,
          size: 1.2 + Math.random() * 2.0,
          life: 1,
          decay: 0.03 + Math.random() * 0.02,
          color: pal[Math.floor(Math.random() * pal.length)],
        });
      }

      prevMouseX = mouseX;
      prevMouseY = mouseY;
      ensureLoop();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (
        document.pointerLockElement ||
        document.body.classList.contains("game-playing")
      ) {
        return;
      }
      haloEl.classList.add("pressed");
      clickRipples.push({
        x: e.clientX,
        y: e.clientY,
        r: 6,
        maxR: 60,
        alpha: 0.62,
      });
      ensureLoop();
    };

    const onPointerUp = () => {
      haloEl.classList.remove("pressed");
    };

    const onMouseLeave = () => {
      cursorVisible = false;
      lastTarget = null;
      pointerEl.classList.remove("visible");
      haloEl.classList.remove("visible");
    };

    const onBlur = () => {
      cursorVisible = false;
      lastTarget = null;
      pointerEl.classList.remove("visible");
      haloEl.classList.remove("visible");
      haloEl.classList.remove("pressed");
    };

    const renderLoop = () => {
      rafId = 0;

      let needsNextFrame = false;

      if (cursorVisible && !document.pointerLockElement) {
        const dx = mouseX - haloX;
        const dy = mouseY - haloY;
        const targetAngle = Math.max(-13, Math.min(13, dx * 0.34));
        const dAngle = targetAngle - cursorAngle;

        if (Math.abs(dx) > 0.15 || Math.abs(dy) > 0.15 || Math.abs(dAngle) > 0.1) {
          haloX += dx * 0.22;
          haloY += dy * 0.22;
          cursorAngle += dAngle * 0.22;
          haloEl.style.transform = `translate3d(${haloX.toFixed(1)}px, ${haloY.toFixed(
            1
          )}px, 0)`;
          applyPointerTransform();
          needsNextFrame = true;
        } else if (cursorAngle !== 0) {
          haloX = mouseX;
          haloY = mouseY;
          cursorAngle = 0;
          haloEl.style.transform = `translate3d(${haloX.toFixed(1)}px, ${haloY.toFixed(
            1
          )}px, 0)`;
          applyPointerTransform();
        }
      }

      if (prismTrails.length > 0 || clickRipples.length > 0) {
        ctx.clearRect(0, 0, width, height);
        canvasHasContent = true;

        for (let i = prismTrails.length - 1; i >= 0; i--) {
          const t = prismTrails[i];
          t.x += t.vx;
          t.y += t.vy;
          t.life -= t.decay;
          if (t.life <= 0) {
            prismTrails.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.globalAlpha = t.life * 0.72;
          ctx.fillStyle = t.color;
          ctx.translate(t.x, t.y);
          ctx.rotate(Math.PI / 4);
          const s = t.size * t.life;
          ctx.fillRect(-s, -s, s * 2, s * 2);
          ctx.restore();
        }

        for (let i = clickRipples.length - 1; i >= 0; i--) {
          const rip = clickRipples[i];
          rip.r += (rip.maxR - rip.r) * 0.14;
          rip.alpha *= 0.9;
          if (rip.alpha < 0.02) {
            clickRipples.splice(i, 1);
            continue;
          }
          ctx.beginPath();
          ctx.arc(rip.x, rip.y, rip.r, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(182, 234, 255, ${rip.alpha.toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(rip.x, rip.y, rip.r * 0.84, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(231, 190, 120, ${(rip.alpha * 0.55).toFixed(3)})`;
          ctx.lineWidth = 0.75;
          ctx.stroke();
        }

        if (prismTrails.length > 0 || clickRipples.length > 0) {
          needsNextFrame = true;
        }
      } else if (canvasHasContent) {
        ctx.clearRect(0, 0, width, height);
        canvasHasContent = false;
      }

      if (needsNextFrame) {
        rafId = window.requestAnimationFrame(renderLoop);
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("resize", resizeCanvas, { passive: true });
    window.addEventListener("blur", onBlur);
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("pointerlockchange", updateCursorClass);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      document.body.classList.remove("has-crystal-cursor");
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("pointerlockchange", updateCursorClass);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <canvas
        ref={canvasRef}
        className="crystal-fx-canvas"
        aria-hidden="true"
      />
      <div ref={haloRef} className="crystal-halo" aria-hidden="true" />
      <div
        ref={pointerRef}
        className="crystal-pointer"
        aria-hidden="true"
        style={
          routeCursor
            ? {
                width: `${routeCursor.size}px`,
                height: `${routeCursor.size}px`,
                transformOrigin: `${routeCursor.offsetX}px ${routeCursor.offsetY}px`,
                filter: routeCursor.glow,
              }
            : undefined
        }
      >
        {routeCursor ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={routeCursor.src}
            alt=""
            width={routeCursor.size}
            height={routeCursor.size}
            draggable={false}
            className="h-full w-full select-none object-contain"
          />
        ) : (
          <svg
            viewBox="0 0 40 44"
            width="34"
            height="37"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient
                id="prismEdge"
                x1="4"
                y1="2"
                x2="34"
                y2="40"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="22%" stopColor="#8bf0ff" />
                <stop offset="48%" stopColor="#b8d0ff" />
                <stop offset="72%" stopColor="#ffd58c" />
                <stop offset="100%" stopColor="#7ce6ff" />
              </linearGradient>
              <linearGradient
                id="crystalCore"
                x1="8"
                y1="6"
                x2="26"
                y2="34"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#d8f7ff" stopOpacity="0.92" />
                <stop offset="38%" stopColor="#2ea8ff" stopOpacity="0.88" />
                <stop offset="78%" stopColor="#0d4e96" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#082447" stopOpacity="0.95" />
              </linearGradient>
              <linearGradient
                id="leftFacet"
                x1="6"
                y1="4"
                x2="15"
                y2="36"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                <stop offset="30%" stopColor="#7cf3ff" stopOpacity="0.72" />
                <stop offset="62%" stopColor="#ffcf7d" stopOpacity="0.58" />
                <stop offset="100%" stopColor="#6cc4ff" stopOpacity="0.75" />
              </linearGradient>
              <linearGradient
                id="rightFacet"
                x1="8"
                y1="4"
                x2="34"
                y2="27"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
                <stop offset="45%" stopColor="#9ce8ff" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#2376c7" stopOpacity="0.85" />
              </linearGradient>
              <radialGradient id="innerSpark" cx="44%" cy="46%" r="48%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
                <stop offset="45%" stopColor="#74e5ff" stopOpacity="0.72" />
                <stop offset="100%" stopColor="#0e58a8" stopOpacity="0" />
              </radialGradient>
            </defs>

            <path
              d="M5 3 L33 23.2 L21.4 25.2 L27.6 38.6 L21.8 41.2 L15.5 27.6 L8.6 34.4 Z"
              fill="url(#crystalCore)"
              stroke="url(#prismEdge)"
              strokeWidth="1.35"
              strokeLinejoin="round"
            />
            <path
              d="M5 3 L17.6 21.6 L8.6 34.4 Z"
              fill="url(#leftFacet)"
              opacity="0.78"
            />
            <path
              d="M5 3 L33 23.2 L17.6 21.6 Z"
              fill="url(#rightFacet)"
              opacity="0.74"
            />
            <path
              d="M17.6 21.6 L21.4 25.2 L27.6 38.6 L21.8 41.2 L15.5 27.6 Z"
              fill="#0d4f94"
              opacity="0.62"
            />
            <path
              d="M7.8 7.5 L27.2 21.8 L18.6 23.2 L24.2 35.8"
              stroke="rgba(255,255,255,0.72)"
              strokeWidth="0.75"
              strokeLinejoin="round"
              fill="none"
            />
            <path
              d="M5 3 L17.6 21.6 L33 23.2"
              stroke="rgba(235,250,255,0.85)"
              strokeWidth="0.7"
              fill="none"
            />
            <path
              d="M17.6 21.6 L15.5 27.6"
              stroke="rgba(255,220,160,0.75)"
              strokeWidth="0.7"
              fill="none"
            />
            <circle cx="17.2" cy="20.8" r="6.8" fill="url(#innerSpark)" />
          </svg>
        )}
      </div>
    </>
  );
}
