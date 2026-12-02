"use client";

import React, { useEffect, useRef, useState } from "react";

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

const PRISM_PALETTE = ["#8cf0ff", "#e7be78", "#d7eaff", "#b8c8ff"] as const;

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      'a, button, [role="button"], input, textarea, select, label, summary, .feature-box, .contact-chip'
    )
  );
}

export function PrismaticCrystalCursor() {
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

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const updateCursorClass = () => {
      const locked = Boolean(document.pointerLockElement);
      document.body.classList.toggle("has-crystal-cursor", !locked);
      if (locked) {
        cursorVisible = false;
        pointerEl.classList.remove("visible");
        haloEl.classList.remove("visible");
      }
    };

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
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

    const prismTrails: PrismTrailMote[] = [];
    const clickRipples: ClickRipple[] = [];

    updateCursorClass();

    const onPointerMove = (e: PointerEvent) => {
      if (document.pointerLockElement) return;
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
      }

      isHovering = isInteractiveTarget(e.target);
      pointerEl.classList.toggle("hovering", isHovering);
      haloEl.classList.toggle("hovering", isHovering);

      const dx = mouseX - prevMouseX;
      const dy = mouseY - prevMouseY;
      const speed = Math.hypot(dx, dy);

      if (speed > 5 && prismTrails.length < 48) {
        prismTrails.push({
          x: mouseX + 8 + (Math.random() - 0.5) * 6,
          y: mouseY + 10 + (Math.random() - 0.5) * 6,
          vx: -dx * 0.04 + (Math.random() - 0.5) * 0.4,
          vy: -dy * 0.04 - Math.random() * 0.45,
          size: 1.2 + Math.random() * 2.1,
          life: 1,
          decay: 0.025 + Math.random() * 0.02,
          color: PRISM_PALETTE[Math.floor(Math.random() * PRISM_PALETTE.length)],
        });
      }

      prevMouseX = mouseX;
      prevMouseY = mouseY;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (document.pointerLockElement) return;
      haloEl.classList.add("pressed");
      clickRipples.push({
        x: e.clientX,
        y: e.clientY,
        r: 6,
        maxR: 62,
        alpha: 0.65,
      });
    };

    const onPointerUp = () => {
      haloEl.classList.remove("pressed");
    };

    const onMouseLeave = () => {
      cursorVisible = false;
      pointerEl.classList.remove("visible");
      haloEl.classList.remove("visible");
    };

    const onBlur = () => {
      cursorVisible = false;
      pointerEl.classList.remove("visible");
      haloEl.classList.remove("visible");
      haloEl.classList.remove("pressed");
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("resize", resizeCanvas, { passive: true });
    window.addEventListener("blur", onBlur);
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("pointerlockchange", updateCursorClass);

    let rafId = 0;

    const renderLoop = () => {
      if (cursorVisible && !document.pointerLockElement) {
        const targetAngle = Math.max(-14, Math.min(14, (mouseX - haloX) * 0.38));
        cursorAngle += (targetAngle - cursorAngle) * 0.16;
        haloX += (mouseX - haloX) * 0.16;
        haloY += (mouseY - haloY) * 0.16;

        const scale = isHovering ? 1.12 : 1;
        pointerEl.style.transform = `translate3d(${(mouseX - 4).toFixed(2)}px, ${(
          mouseY - 3
        ).toFixed(2)}px, 0) rotate(${cursorAngle.toFixed(2)}deg) scale(${scale})`;
        haloEl.style.transform = `translate3d(${haloX.toFixed(2)}px, ${haloY.toFixed(
          2
        )}px, 0)`;
      }

      ctx.clearRect(0, 0, width, height);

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
        rip.r += (rip.maxR - rip.r) * 0.12;
        rip.alpha *= 0.91;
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

      rafId = window.requestAnimationFrame(renderLoop);
    };

    rafId = window.requestAnimationFrame(renderLoop);

    return () => {
      window.cancelAnimationFrame(rafId);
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
      <div ref={pointerRef} className="crystal-pointer" aria-hidden="true">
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
      </div>
    </>
  );
}
