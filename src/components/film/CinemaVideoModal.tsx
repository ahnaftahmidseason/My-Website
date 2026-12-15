"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

export interface LightboxVideo {
  title: string;
  subtitle?: string;
  videoSrc: string;
  posterSrc?: string;
}

interface CinemaVideoModalProps {
  video: LightboxVideo | null;
  onClose: () => void;
}

export function CinemaVideoModal({ video, onClose }: CinemaVideoModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!video) return;
    document.body.classList.add("theater-open");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("theater-open");
      window.removeEventListener("keydown", onKey);
    };
  }, [video, onClose]);

  if (!video || !mounted) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
      data-lenis-prevent
      onClick={onClose}
      className="fixed inset-0 z-[90] flex items-center justify-center bg-[#040B12]/94 p-4 backdrop-blur-2xl sm:p-8"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-5xl overflow-hidden rounded-2xl border border-[#FFF8EB]/18 bg-[#07111C] shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
      >
        <div className="flex items-center justify-between border-b border-[#FFF8EB]/10 px-5 py-3.5">
          <h3 className="font-delight text-lg text-[#FFF8EB] sm:text-xl">
            {video.title}
          </h3>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Theater"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#FFF8EB]/22 bg-[#FFF8EB]/5 text-[#FFF8EB] transition-colors hover:border-[#F4B886] hover:bg-[#F4B886]/18"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative aspect-video w-full bg-black">
          <video
            src={video.videoSrc}
            poster={video.posterSrc}
            controls
            autoPlay
            playsInline
            loop
            className="h-full w-full object-contain"
          />
        </div>

        {video.subtitle && (
          <div className="border-t border-[#FFF8EB]/10 px-5 py-3">
            <p className="font-sans text-xs text-[#FFF8EB]/72 sm:text-sm">
              {video.subtitle}
            </p>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
