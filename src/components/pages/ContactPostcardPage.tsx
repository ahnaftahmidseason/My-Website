"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Copy, Flame, Send } from "lucide-react";
import { siteConfig } from "@/data/site-config";

const POSTAL_STAMPS = [
  { id: "sponsor", short: "AI Sponsorship", label: "AI Tool Sponsorship" },
  { id: "narrative", short: "Cinema & Trailer", label: "Cinematic Narrative & Trailer" },
  { id: "production", short: "Gen-AI Video", label: "Generative AI Video Production" },
  { id: "direction", short: "Creative Direction", label: "Creative Direction & Collaboration" },
] as const;

export function ContactPostcardPage() {
  const [selectedStamp, setSelectedStamp] = useState<string>(
    POSTAL_STAMPS[0].label
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sentState, setSentState] = useState<"idle" | "stamping" | "sent">(
    "idle"
  );
  const [copiedEmail, setCopiedEmail] = useState(false);

  const contactEmail = siteConfig.contact.email;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // Clipboard blocked
    }
  };

  const handleSendPostcard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;

    setSentState("stamping");

    const subject = encodeURIComponent(
      `[SEASON® Postcard] ${selectedStamp} from ${name.trim()}`
    );
    const body = encodeURIComponent(
      `From: ${name.trim()} (${email.trim() || "No reply email given"})\nTopic: ${selectedStamp}\n\n${message.trim()}`
    );

    window.setTimeout(() => {
      setSentState("sent");
      window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
    }, 550);
  };

  return (
    <div className="relative min-h-screen w-screen overflow-hidden bg-[#18414F] text-[#FFF8EB] md:h-screen">
      {/* Unobstructed Hillside Golden Bay Overlook (Paired with Prismatic Glass Paper Airplane Cursor) */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <picture>
          <source srcSet="/scenes/7.webp" type="image/webp" />
          <img
            src="/scenes/7.png"
            alt="Hillside overlook with bicycle, golden bay shimmer, and distant skyline"
            className="h-full w-full object-cover"
            style={{ objectPosition: "55% 70%" }}
          />
        </picture>
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(10, 30, 42, 0.56) 0%, rgba(10, 30, 42, 0.24) 44%, transparent 72%)",
          }}
        />
      </div>

      <section
        aria-labelledby="contact-page-heading"
        className="editorial-container relative z-10 flex min-h-screen items-center py-24 md:h-screen md:py-0"
      >
        <div className="grid w-full grid-cols-1 items-center gap-8 md:grid-cols-12 lg:gap-10">
          {/* Left Column: Pure Bare Modernist Contact Info (Zero Card Boxes) */}
          <div className="anim-cinema-rise md:col-span-5">
            <h1
              id="contact-page-heading"
              className="font-modernist text-[#FFF8EB]"
              style={{
                fontSize: "clamp(3.2rem, 6.4vw, 5.4rem)",
                textShadow: "0 12px 40px rgba(8, 24, 36, 0.55)",
              }}
            >
              Let&rsquo;s talk.
            </h1>

            <p className="mt-4 max-w-sm font-sans text-sm leading-relaxed text-[#FFF8EB]/88 [text-shadow:0_2px_12px_rgba(8,24,36,0.6)] sm:text-base">
              Sponsorships, AI cinema production, trailers, and creative
              collaborations from Fulbari to anywhere.
            </p>

            <div className="mt-8 space-y-3 border-t border-[#FFF8EB]/20 pt-6">
              <button
                type="button"
                onClick={() => void handleCopyEmail()}
                className="inline-flex items-center gap-2 font-mono text-xs text-[#FFF8EB] transition-colors hover:text-[#F4B886] [text-shadow:0_2px_10px_rgba(8,24,36,0.7)]"
              >
                {copiedEmail ? (
                  <Check className="h-3.5 w-3.5 text-[#A8E6CF]" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedEmail ? "Email copied" : contactEmail}</span>
              </button>

              <div className="flex flex-wrap items-center gap-6 pt-1">
                {siteConfig.socials.map((s) => (
                  <a
                    key={s.id}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-sans text-sm font-medium text-[#FFF8EB] transition-colors hover:text-[#F4B886] [text-shadow:0_2px_10px_rgba(8,24,36,0.65)]"
                  >
                    <span>{s.handle}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ))}
              </div>

              <div className="pt-4">
                <Link
                  href="/my-story"
                  className="inline-flex items-center gap-2 border-b border-[#F4B886]/70 pb-1 font-sans text-xs font-medium uppercase tracking-[0.2em] text-[#FFF8EB] transition-colors hover:border-[#FFF8EB] hover:text-[#F4B886] [text-shadow:0_2px_10px_rgba(8,24,36,0.7)]"
                >
                  <Flame className="h-3.5 w-3.5 text-[#F4B886]" />
                  <span>Hidden Chapter</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Right Column: Tactile Cream Paper Air Mail Postcard */}
          <div className="md:col-span-7 lg:col-span-6 lg:col-start-7">
            <div className="relative overflow-hidden rounded-xl border border-[#E5D5B5] bg-[#FBF4E4] p-6 text-[#1F2833] shadow-[0_32px_80px_rgba(6,18,28,0.52)] sm:p-8">
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1.5"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(135deg, #C85A32 0 14px, #FBF4E4 14px 22px, #1B4F72 22px 36px, #FBF4E4 36px 44px)",
                }}
              />

              {sentState !== "idle" && (
                <div className="pointer-events-none absolute right-6 top-6 z-20 rotate-[-10deg] rounded-full border-2 border-dashed border-[#B94A2C] px-3 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#B94A2C]">
                  STAMPED
                </div>
              )}

              {sentState === "sent" ? (
                <div className="py-10 text-center">
                  <p className="font-handwritten text-4xl font-semibold text-[#1B4F72]">
                    Postcard Dispatched!
                  </p>
                  <p className="mx-auto mt-2 max-w-[38ch] font-sans text-sm text-[#3E4C59]">
                    Opened in your mail client for {contactEmail}.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSentState("idle");
                      setName("");
                      setEmail("");
                      setMessage("");
                    }}
                    className="mt-6 rounded-full border border-[#1F2833]/25 px-5 py-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#1F2833]"
                  >
                    Write Another
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSendPostcard} className="space-y-4 pt-1">
                  <div className="flex items-start justify-between gap-4">
                    <h2 className="font-handwritten text-4xl font-semibold leading-none text-[#1A2938]">
                      Send a Postcard
                    </h2>
                    <span className="rounded border border-dashed border-[#B46A1C]/55 bg-[#F4E6C8] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#8C5214]">
                      PAR AVION
                    </span>
                  </div>

                  {/* 4 Collaboration Stamps */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {POSTAL_STAMPS.map((stamp) => {
                      const active = selectedStamp === stamp.label;
                      return (
                        <button
                          key={stamp.id}
                          type="button"
                          onClick={() => setSelectedStamp(stamp.label)}
                          className={`rounded-lg border px-3 py-2 text-left font-sans text-xs font-medium transition-all ${
                            active
                              ? "border-[#B46A1C] bg-[#F3DFB8] text-[#1C2530]"
                              : "border-[#D9CAA9] bg-[#FAF1DE] text-[#4C5966] hover:border-[#B46A1C]/60"
                          }`}
                        >
                          {stamp.short}
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      aria-label="Your name"
                      className="postcard-input w-full border-0 border-b border-[#CBB894] pb-2 font-sans text-sm outline-none focus:border-[#1B4F72]"
                    />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Reply email"
                      aria-label="Reply email"
                      className="postcard-input w-full border-0 border-b border-[#CBB894] pb-2 font-sans text-sm outline-none focus:border-[#1B4F72]"
                    />
                  </div>

                  <textarea
                    required
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your note..."
                    aria-label="Message"
                    className="postcard-textarea w-full resize-none border-0 border-b border-[#CBB894] pb-2 font-sans text-sm leading-relaxed outline-none focus:border-[#1B4F72]"
                  />

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-full bg-[#1B4F72] px-6 py-2.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#FFF8EB] transition-colors hover:bg-[#B46A1C]"
                    >
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Stamp &amp; Send</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
