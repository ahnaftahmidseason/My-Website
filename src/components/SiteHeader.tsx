"use client";

import React, { useState, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/data/site-config";
import { MobileNavigation } from "@/components/MobileNavigation";

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleToggle = useCallback(() => {
    setMobileMenuOpen((prev) => !prev);
  }, []);

  const handleClose = useCallback(() => {
    setMobileMenuOpen(false);
  }, []);

  // Home (/), /my-game, /dark-reels, and /my-story manage their own full-bleed unobstructed headers
  if (
    pathname === "/" ||
    pathname === "/my-game" ||
    pathname === "/my-story" ||
    pathname === "/dark-reels"
  ) {
    return null;
  }

  return (
    <header
      className="fixed inset-x-0 top-0 z-50"
      style={{
        background:
          "linear-gradient(180deg, rgba(6, 16, 26, 0.54) 0%, rgba(6, 16, 26, 0.16) 65%, transparent 100%)",
      }}
    >
      <div className="editorial-container flex h-20 items-center justify-between">
        <Link
          href="/"
          aria-label="SEASON® Home"
          className="font-modernist text-lg tracking-[-0.03em] text-[#FFF8EB] [text-shadow:0_2px_14px_rgba(6,16,26,0.55)]"
        >
          SEASON<sup className="ml-0.5 text-[10px]">&reg;</sup>
        </Link>

        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex items-center gap-6 lg:gap-8">
            {siteConfig.navigation.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative whitespace-nowrap pb-1 font-sans text-[13px] font-medium tracking-[0.02em] transition-colors [text-shadow:0_2px_12px_rgba(6,16,26,0.6)] ${
                      isActive
                        ? "text-[#FFF8EB] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1.5px] after:bg-[#F4B886]"
                        : "text-[#FFF8EB]/78 hover:text-[#FFF8EB]"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="md:hidden">
          <MobileNavigation
            isOpen={mobileMenuOpen}
            onToggle={handleToggle}
            onClose={handleClose}
            navigation={siteConfig.navigation}
            socials={siteConfig.socials}
            wordmark={siteConfig.brand.wordmark}
          />
        </div>
      </div>
    </header>
  );
}
