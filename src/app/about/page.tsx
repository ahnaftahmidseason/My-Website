import React from "react";
import type { Metadata } from "next";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { siteConfig } from "@/data/site-config";

export const metadata: Metadata = {
  title: "About — Ahnaf Tahmid Season",
  description:
    "Hey, I’m Ahnaf Tahmid Season, a 17-year-old content creator from Fulbari, Dinajpur, Bangladesh running AI Spoiler (@Ai_Spoiler) and Dark Reels (@DarkReels9).",
};

export default function AboutPage() {
  const { about } = siteConfig;

  return (
    <div className="relative min-h-screen w-full bg-[#0E2B42] text-[#FFF8EB]">
      {/* Fixed Unobstructed Sunlit Cosmos Meadow (Paired with Crystal Pink Cosmos Flower Cursor) */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <picture>
          <source srcSet="/scenes/2.webp" type="image/webp" />
          <img
            src="/scenes/2.png"
            alt="Creator standing on railway tracks in a sunlit cosmos flower meadow"
            className="h-full w-full object-cover"
            style={{ objectPosition: "50% 65%" }}
          />
        </picture>
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(10, 32, 52, 0.34) 0%, transparent 22%, transparent 72%, rgba(8, 22, 36, 0.68) 100%)",
          }}
        />
      </div>

      {/* ACT I: FULL-VIEWPORT UNOBSTRUCTED SUNLIT HORIZON HERO */}
      <section className="relative z-10 flex h-screen min-h-[660px] flex-col items-center justify-between px-6 pb-10 pt-24 text-center md:pt-[13vh]">
        <div className="anim-cinema-rise max-w-4xl">
          <h1
            className="font-modernist text-[#FFF8EB]"
            style={{
              fontSize: "clamp(3rem, 7vw, 6.2rem)",
              textShadow: "0 12px 44px rgba(10, 32, 54, 0.45)",
            }}
          >
            Ahnaf Tahmid Season
          </h1>
          <p
            className="mt-3 font-sans text-sm font-medium tracking-[0.18em] uppercase text-[#FFF8EB]/90"
            style={{ textShadow: "0 2px 14px rgba(10, 32, 54, 0.55)" }}
          >
            Fulbari, Dinajpur, Bangladesh
          </p>
        </div>

        <a
          href="#story-spread"
          className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.24em] text-[#FFF8EB]/90 transition-opacity hover:opacity-100 [text-shadow:0_2px_12px_rgba(8,26,42,0.7)]"
        >
          <span>Read Story</span>
          <ArrowDown className="h-3.5 w-3.5 animate-bounce" aria-hidden="true" />
        </a>
      </section>

      {/* ACT II: CLEAN KINFOLK-STYLE EDITORIAL BIO SPREAD */}
      <section
        id="story-spread"
        className="relative z-10 border-t border-[#FFF8EB]/15 bg-[#081A2A]/82 py-20 backdrop-blur-2xl sm:py-28"
      >
        <div className="editorial-container">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
            {/* Editorial Text Column */}
            <div className="space-y-6 lg:col-span-7">
              <p className="font-display text-3xl leading-[1.2] text-[#FFF8EB] sm:text-4xl">
                Hey, I&rsquo;m Ahnaf Tahmid Season, a 17-year-old content
                creator from Fulbari, Dinajpur, Bangladesh.
              </p>

              <p className="font-sans text-base leading-relaxed text-[#FFF8EB]/80">
                I&rsquo;ve always been curious about technology, especially AI.
                I love exploring new AI tools, experimenting with different
                ideas, and figuring out how technology can turn something that
                once seemed impossible into reality.
              </p>

              <p className="font-sans text-base leading-relaxed text-[#FFF8EB]/80">
                Right now I run two YouTube channels:{" "}
                <a
                  href="https://www.youtube.com/@Ai_Spoiler"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#F4B886] underline underline-offset-4 hover:text-[#FFF8EB]"
                >
                  AI Spoiler
                </a>
                , where I test AI tools and share what is possible with
                artificial intelligence, and{" "}
                <a
                  href="https://www.youtube.com/@DarkReels9"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#FFF8EB] underline underline-offset-4 hover:text-[#F4B886]"
                >
                  Dark Reels
                </a>
                , where I craft cinematic movie explanations.
              </p>

              <p className="font-sans text-base leading-relaxed text-[#FFF8EB]/80">
                Outside of creating, I&rsquo;m a big football fan and speak
                Bangla, Hindi, and English. One of my biggest dreams is to
                travel around the world, experience different cultures, and keep
                building from curiosity.
              </p>

              <p className="pt-2 font-handwritten text-3xl text-[#F4E1B8]">
                &ldquo;{about.philosophyQuote}&rdquo;
              </p>
            </div>

            {/* Minimal Portrait & Facts Column */}
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-xl border border-[#FFF8EB]/15">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={about.portraitAsset.src}
                  alt={about.portraitAsset.alt}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>

              <dl className="mt-6 divide-y divide-[#FFF8EB]/12 border-y border-[#FFF8EB]/12 font-sans text-sm">
                {[
                  ["Hometown", "Fulbari, Dinajpur, Bangladesh"],
                  ["Languages", "Bangla, Hindi, English"],
                  ["Channels", "@Ai_Spoiler & @DarkReels9"],
                  ["Passions", "AI Cinema, Football, World Travel"],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    className="flex items-center justify-between gap-4 py-3"
                  >
                    <dt className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#FFF8EB]/55">
                      {k}
                    </dt>
                    <dd className="text-right font-medium text-[#FFF8EB]">
                      {v}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-6 flex items-center gap-6">
                {siteConfig.socials.map((s) => (
                  <a
                    key={s.id}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-sans text-sm font-medium text-[#F4B886] transition-colors hover:text-[#FFF8EB]"
                  >
                    <span>{s.handle}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* 4 Bare Typographic Pillars (No Box Clutter) */}
          <div className="mt-20 grid grid-cols-1 gap-8 border-t border-[#FFF8EB]/14 pt-12 sm:grid-cols-2 lg:grid-cols-4">
            {about.pillars.map((pillar) => (
              <div key={pillar.index}>
                <span className="font-mono text-xs text-[#F4B886]">
                  {pillar.index}
                </span>
                <h2 className="mt-2.5 font-modernist text-xl text-[#FFF8EB]">
                  {pillar.title}
                </h2>
                <p className="mt-2 font-sans text-sm leading-relaxed text-[#FFF8EB]/70">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
