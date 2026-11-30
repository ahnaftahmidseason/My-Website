"use client";

import React, { useEffect, useRef, useState } from "react";
import { myStoryConfig } from "@/data/my-story";

interface HiddenChapterGateProps {
  onUnlock: () => void;
  isFadingOut: boolean;
}

export function HiddenChapterGate({
  onUnlock,
  isFadingOut,
}: HiddenChapterGateProps) {
  const [digits, setDigits] = useState<string[]>(["", "", "", ""]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const unlockedRef = useRef(false);

  // Focus first digit slot on mount
  useEffect(() => {
    const timer = window.setTimeout(() => {
      inputRefs.current[0]?.focus();
    }, 150);
    return () => window.clearTimeout(timer);
  }, []);

  // Ultra-subtle mouse parallax (±10px)
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * -20; // -10 to +10
      const ny = (e.clientY / window.innerHeight - 0.5) * -20;
      setParallax({ x: nx, y: ny });
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const verifyCode = (nextDigits: string[]) => {
    const code = nextDigits.join("");
    if (code.length < 4 || unlockedRef.current) return;

    if (code === myStoryConfig.passcode) {
      unlockedRef.current = true;
      setErrorMsg(null);
      onUnlock();
    } else {
      setErrorMsg(myStoryConfig.gateErrorMessage);
      setIsShaking(true);
      window.setTimeout(() => {
        setIsShaking(false);
        setDigits(["", "", "", ""]);
        inputRefs.current[0]?.focus();
      }, 520);
      window.setTimeout(() => {
        setErrorMsg(null);
      }, 2400);
    }
  };

  const handleChange = (index: number, rawValue: string) => {
    if (unlockedRef.current) return;
    const cleaned = rawValue.replace(/\D/g, "");
    if (!cleaned) {
      const next = [...digits];
      next[index] = "";
      setDigits(next);
      return;
    }

    // Handle multi-digit paste or fast input
    if (cleaned.length > 1) {
      const next = [...digits];
      for (let i = 0; i < cleaned.length && index + i < 4; i++) {
        next[index + i] = cleaned[i];
      }
      setDigits(next);
      const focusIdx = Math.min(3, index + cleaned.length);
      inputRefs.current[focusIdx]?.focus();
      verifyCode(next);
      return;
    }

    const next = [...digits];
    next[index] = cleaned;
    setDigits(next);
    setErrorMsg(null);

    if (index < 3) {
      inputRefs.current[index + 1]?.focus();
    } else {
      verifyCode(next);
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace") {
      if (digits[index]) {
        const next = [...digits];
        next[index] = "";
        setDigits(next);
      } else if (index > 0) {
        const next = [...digits];
        next[index - 1] = "";
        setDigits(next);
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (unlockedRef.current) return;
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 4);
    if (!pasted) return;

    const next = ["", "", "", ""];
    for (let i = 0; i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    setDigits(next);
    const focusIdx = Math.min(3, pasted.length);
    inputRefs.current[focusIdx]?.focus();
    verifyCode(next);
  };

  return (
    <section
      aria-label="Hidden Chapter Secret Gate"
      className={`fixed inset-0 z-30 flex h-screen w-screen items-center justify-center overflow-hidden bg-[#050506] transition-opacity duration-[900ms] ease-out ${
        isFadingOut ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      {/* Full-bleed silhouette background with ultra-subtle mouse parallax */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={myStoryConfig.backgroundImage}
          alt=""
          className="h-full w-full object-cover object-center transition-transform duration-300 ease-out"
          style={{
            transform: `scale(1.03) translate3d(${parallax.x.toFixed(
              2
            )}px, ${parallax.y.toFixed(2)}px, 0)`,
            willChange: "transform",
          }}
        />

        {/* Soft #050506 radial edge vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 48%, rgba(5, 5, 6, 0.22) 0%, rgba(5, 5, 6, 0.56) 58%, rgba(5, 5, 6, 0.94) 100%)",
          }}
        />
      </div>

      {/* Live crisp HTML/CSS typography & passcode centered directly over the silhouette */}
      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center px-6 pt-12 text-center">
        <h1
          className="font-normal tracking-[-0.015em] text-[#f4efe6]"
          style={{
            fontFamily: "var(--font-editorial-serif), Georgia, serif",
            fontSize: "clamp(3.2rem, 7.5vw, 6.4rem)",
            lineHeight: 1.02,
            textShadow: "0 10px 40px rgba(5, 5, 6, 0.78)",
          }}
        >
          {myStoryConfig.gateHeadline}
        </h1>

        <p
          className="mt-6 max-w-[48ch] text-center text-[16px] leading-[1.8] text-[#d6d0c6]"
          style={{
            fontFamily:
              "var(--font-bengali), var(--font-space), system-ui, sans-serif",
            textShadow: "0 4px 24px rgba(5, 5, 6, 0.85)",
          }}
        >
          {myStoryConfig.gateMessage}
        </p>

        {/* 4 Razor-Thin Bottom-Underline Passcode Slots */}
        <div
          className={`mt-11 flex items-center justify-center gap-4 sm:gap-5 ${
            isShaking ? "animate-[gateShake_0.45s_ease-in-out]" : ""
          }`}
        >
          {digits.map((digit, idx) => (
            <input
              key={idx}
              ref={(el) => {
                inputRefs.current[idx] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={digit}
              onChange={(e) => handleChange(idx, e.target.value)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              onPaste={handlePaste}
              aria-label={`Passcode digit ${idx + 1}`}
              autoComplete="off"
              spellCheck={false}
              style={{
                backgroundColor: "transparent",
                boxShadow: "none",
                color: "#f4efe6",
                caretColor: "#f4d58d",
                fontFamily: "var(--font-space), system-ui, sans-serif",
              }}
              className="w-12 rounded-none border-0 border-b border-[#f4efe6]/55 bg-transparent pb-2 text-center text-3xl font-light text-[#f4efe6] outline-none transition-colors duration-200 focus:border-[#f4d58d] focus:outline-none focus-visible:outline-none"
            />
          ))}
        </div>

        {/* Tiny tracked label */}
        <p
          className="mt-5 text-[11px] uppercase tracking-[0.2em] text-[#a8a298]"
          style={{
            fontFamily:
              "var(--font-space), var(--font-bengali), system-ui, sans-serif",
          }}
        >
          {myStoryConfig.gateInputLabel}
        </p>

        {/* Muted crimson error on wrong code */}
        <div className="mt-4 h-6">
          {errorMsg && (
            <p
              role="alert"
              className="text-xs font-medium text-[#d16c6c] transition-opacity duration-200"
              style={{
                fontFamily: "var(--font-bengali), system-ui, sans-serif",
              }}
            >
              {errorMsg}
            </p>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes gateShake {
          0%,
          100% {
            transform: translateX(0);
          }
          20% {
            transform: translateX(-9px);
          }
          40% {
            transform: translateX(9px);
          }
          60% {
            transform: translateX(-6px);
          }
          80% {
            transform: translateX(6px);
          }
        }
      `}</style>
    </section>
  );
}
