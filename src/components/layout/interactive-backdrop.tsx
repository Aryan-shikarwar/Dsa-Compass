"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Interactive ambient aurora mesh backdrop with cursor-tracking spotlight,
 * micro-grid overlay, scroll-linked reading progress hairline, and lightweight
 * scroll-reveal observer for sections. Respects prefers-reduced-motion.
 */
export function InteractiveBackdrop() {
  const pathname = usePathname();
  const glowRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const isFinePointer = window.matchMedia?.("(pointer: fine)").matches;

    const glow = glowRef.current;
    const progress = progressRef.current;

    let rafPointer = 0;
    let rafScroll = 0;
    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.25;

    const paintPointer = () => {
      if (glow) {
        glow.style.transform = `translate3d(${targetX - 320}px, ${targetY - 320}px, 0)`;
      }
      rafPointer = 0;
    };

    const paintScroll = () => {
      if (progress) {
        const top = window.scrollY || document.documentElement.scrollTop;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = max > 0 ? Math.min(1, Math.max(0, top / max)) : 0;
        progress.style.transform = `scaleX(${ratio})`;
      }
      rafScroll = 0;
    };

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!rafPointer) rafPointer = window.requestAnimationFrame(paintPointer);
    };

    const onScroll = () => {
      if (!rafScroll) rafScroll = window.requestAnimationFrame(paintScroll);
    };

    if (!prefersReduced && isFinePointer && glow) {
      paintPointer();
      window.addEventListener("pointermove", onMove, { passive: true });
    }

    if (!prefersReduced && progress) {
      paintScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
    }

    // Subtle scroll-reveal for opted-in elements on current route
    let observer: IntersectionObserver | null = null;
    if (!prefersReduced && typeof IntersectionObserver !== "undefined") {
      const targets = document.querySelectorAll<HTMLElement>(".scroll-reveal:not(.is-visible)");
      if (targets.length > 0) {
        observer = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer?.unobserve(entry.target);
              }
            }
          },
          { threshold: 0.06, rootMargin: "0px 0px -20px 0px" }
        );
        targets.forEach((el) => observer?.observe(el));
      }
    }

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafPointer) window.cancelAnimationFrame(rafPointer);
      if (rafScroll) window.cancelAnimationFrame(rafScroll);
      observer?.disconnect();
    };
  }, [pathname]);

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[var(--bg-page)]"
      >
        <div className="bg-aurora-backdrop absolute inset-0" />

        <div
          className="animate-aurora-1 absolute -top-40 -left-24 h-[520px] w-[520px] rounded-full blur-[110px]"
          style={{ background: "var(--orb-1)" }}
        />
        <div
          className="animate-aurora-2 absolute top-[18%] -right-32 h-[480px] w-[480px] rounded-full blur-[120px]"
          style={{ background: "var(--orb-2)" }}
        />
        <div
          className="animate-aurora-3 absolute -bottom-44 left-[28%] h-[500px] w-[500px] rounded-full blur-[120px]"
          style={{ background: "var(--orb-3)" }}
        />

        <div
          ref={glowRef}
          className="cursor-spotlight absolute top-0 left-0 h-[640px] w-[640px] rounded-full opacity-75 will-change-transform"
        />

        <div className="bg-editorial-grid absolute inset-0" />
      </div>

      {/* Scroll-linked top gradient reading progress line */}
      <div
        aria-hidden="true"
        ref={progressRef}
        className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-[2.5px] origin-left will-change-transform"
        style={{
          transform: "scaleX(0)",
          background: "linear-gradient(90deg, #165a4a 0%, #3b9178 52%, #e0ad5f 100%)",
        }}
      />
    </>
  );
}
