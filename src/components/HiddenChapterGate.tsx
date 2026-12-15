"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronDown, ChevronUp, Flame, Lock } from "lucide-react";
import { myStoryConfig } from "@/data/my-story";
import { ambientAudio } from "@/lib/ambientAudio";

interface HiddenChapterGateProps {
  onUnlock: () => void;
  isUnlocking: boolean;
}

export function HiddenChapterGate({
  onUnlock,
  isUnlocking,
}: HiddenChapterGateProps) {
  const [digits, setDigits] = useState<string[]>(["", "", "", ""]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const unlockedRef = useRef(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      inputRefs.current[0]?.focus();
    }, 180);
    return () => window.clearTimeout(timer);
  }, []);

  const verifyCode = (nextDigits: string[]) => {
    const code = nextDigits.join("");
    if (code.length < 4 || unlockedRef.current) return;

    if (code === myStoryConfig.passcode) {
      unlockedRef.current = true;
      setErrorMsg(null);
      ambientAudio.playUnlockChord();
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
      }, 2600);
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

    ambientAudio.playDialTick();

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

  const stepDial = (index: number, delta: 1 | -1) => {
    if (unlockedRef.current) return;
    ambientAudio.playDialTick();
    const cur = digits[index] === "" ? (delta > 0 ? 0 : 9) : Number(digits[index]);
    const nextVal = (cur + delta + 10) % 10;
    const next = [...digits];
    next[index] = String(nextVal);
    setDigits(next);
    setErrorMsg(null);
    if (next.every((d) => d !== "")) {
      verifyCode(next);
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      stepDial(index, 1);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      stepDial(index, -1);
      return;
    }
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

    ambientAudio.playDialTick();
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
    <div
      className={`relative z-20 flex min-h-screen w-full flex-col items-center justify-center px-5 py-16 transition-all duration-700 ${
        isUnlocking ? "scale-105 opacity-0 blur-md" : "scale-100 opacity-100"
      }`}
    >
      {/* Top-Left Return to Horizon */}
      <div className="fixed left-5 top-5 z-30 sm:left-8 sm:top-7">
        <Link
          href="/"
          data-cursor="HORIZON"
          className="inline-flex items-center gap-2 rounded-full border border-[#FFF8EB]/24 bg-[#0D1E32]/55 px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#FFF8EB] backdrop-blur-md transition-colors hover:border-[#F4B886] hover:text-[#F4B886]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Return to Horizon</span>
        </Link>
      </div>

      {/* Centered Translucent Frosted-Glass 4-Digit Analog Passcode Dial */}
      <div className="w-full max-w-xl rounded-3xl border border-[#FFF8EB]/24 bg-[#102237]/54 p-7 text-center shadow-[0_32px_90px_rgba(7,18,32,0.58)] backdrop-blur-2xl sm:p-10">
        <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-[#F4B886]">
          <Lock className="h-3 w-3" aria-hidden="true" />
          <span>Above the Clouds</span>
        </p>

        <h1
          className="mt-4 font-display font-normal leading-[0.98] tracking-[-0.02em] text-[#FFF8EB]"
          style={{
            fontSize: "clamp(2.8rem, 6vw, 4.8rem)",
            textShadow: "0 10px 36px rgba(8, 18, 32, 0.55)",
          }}
        >
          {myStoryConfig.gateHeadline}
        </h1>

        <p
          className="mx-auto mt-4 max-w-[44ch] text-[15px] leading-[1.82] text-[#FFF8EB]/86"
          style={{
            fontFamily:
              "var(--font-bengali), var(--font-sans), system-ui, sans-serif",
          }}
        >
          {myStoryConfig.gateMessage}
        </p>

        {/* 4-Digit Tactile Analog Brass-Glass Dial Wheels */}
        <div
          className={`mt-8 flex items-center justify-center gap-3 sm:gap-4 ${
            isShaking ? "animate-[gateShake_0.45s_ease-in-out]" : ""
          }`}
        >
          {digits.map((digit, idx) => (
            <div
              key={idx}
              className="flex flex-col items-center rounded-2xl border border-[#FFF8EB]/22 bg-[#091727]/68 px-2 py-2 shadow-[inset_0_2px_12px_rgba(0,0,0,0.45)] transition-colors focus-within:border-[#F4B886]"
            >
              <button
                type="button"
                tabIndex={-1}
                onClick={() => stepDial(idx, 1)}
                data-cursor="DIAL"
                aria-label={`Increase digit ${idx + 1}`}
                className="flex h-6 w-10 items-center justify-center text-[#FFF8EB]/50 transition-colors hover:text-[#F4B886]"
              >
                <ChevronUp className="h-4 w-4" />
              </button>

              <input
                ref={(el) => {
                  inputRefs.current[idx] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={digit}
                placeholder="•"
                onChange={(e) => handleChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                onPaste={handlePaste}
                aria-label={`Analog passcode dial ${idx + 1}`}
                autoComplete="off"
                spellCheck={false}
                style={{
                  backgroundColor: "transparent",
                  boxShadow: "none",
                  color: "#FFF8EB",
                  caretColor: "#F4B886",
                }}
                className="h-12 w-12 border-y border-[#FFF8EB]/12 bg-transparent text-center font-mono text-2xl font-medium text-[#FFF8EB] outline-none placeholder:text-[#FFF8EB]/30 focus:outline-none sm:w-14 sm:text-3xl"
              />

              <button
                type="button"
                tabIndex={-1}
                onClick={() => stepDial(idx, -1)}
                data-cursor="DIAL"
                aria-label={`Decrease digit ${idx + 1}`}
                className="flex h-6 w-10 items-center justify-center text-[#FFF8EB]/50 transition-colors hover:text-[#F4B886]"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <p className="mt-5 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-[#FFF8EB]/65">
          <Flame className="h-3 w-3 text-[#F4B886]" aria-hidden="true" />
          <span>{myStoryConfig.gateInputLabel}</span>
        </p>

        <div className="mt-3 h-6">
          {errorMsg && (
            <p
              role="alert"
              className="text-xs font-medium text-[#FCA5A5]"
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
    </div>
  );
}
