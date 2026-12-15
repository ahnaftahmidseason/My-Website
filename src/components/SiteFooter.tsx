"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { siteConfig } from "@/data/site-config";

export function SiteFooter() {
  const pathname = usePathname();

  // Pure full-bleed zero-scroll gallery routes do not render a blocky footer
  if (
    pathname === "/" ||
    pathname === "/work" ||
    pathname === "/ai-spoiler" ||
    pathname === "/dark-reels" ||
    pathname === "/my-game" ||
    pathname === "/my-story" ||
    pathname === "/contact"
  ) {
    return null;
  }

  return (
    <footer className="relative z-20 border-t border-[#FFF8EB]/10 bg-[#06121E]/85 py-7 text-[#FFF8EB] backdrop-blur-md">
      <div className="editorial-container flex flex-wrap items-center justify-between gap-4">
        <span className="font-mono text-[11px] text-[#FFF8EB]/55">
          &copy; 2026 SEASON&reg;
        </span>

        <div className="flex flex-wrap items-center gap-6">
          {siteConfig.socials.map((social) => (
            <a
              key={social.id}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-sans text-xs text-[#FFF8EB]/75 transition-colors hover:text-[#FFF8EB]"
            >
              <span>{social.handle}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ))}
          <Link
            href="/my-story"
            className="font-sans text-xs text-[#F4B886] transition-opacity hover:opacity-80"
          >
            Hidden Chapter
          </Link>
        </div>
      </div>
    </footer>
  );
}
