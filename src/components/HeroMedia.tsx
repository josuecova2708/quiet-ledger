"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { hero } from "@/content";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/**
 * Silent decorative loop in the 4:5 box.
 * - The poster is a real <img> (preloaded, high priority): it is the LCP element.
 * - The <video> is only mounted after window load, and only when motion is allowed and
 *   Save-Data is off, so it never takes part in LCP and never competes with critical requests.
 * - It plays only while on screen, pauses when it leaves, and stays transparent until playing.
 */
export function HeroMedia() {
  const { media } = hero;
  const ref = useRef<HTMLVideoElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [playing, setPlaying] = useState(false);

  // 1) Decide whether the clip may exist at all, once the page has loaded.
  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData || !("IntersectionObserver" in window)) return;
    const reduce = window.matchMedia(REDUCED_MOTION);
    const enable = () => setEnabled(!reduce.matches);
    if (document.readyState === "complete") enable();
    else window.addEventListener("load", enable, { once: true });
    reduce.addEventListener("change", enable);
    return () => {
      window.removeEventListener("load", enable);
      reduce.removeEventListener("change", enable);
    };
  }, []);

  // 2) Play while on screen, pause when off screen.
  useEffect(() => {
    const video = ref.current;
    if (!enabled || !video) return;
    video.muted = true; // React does not reflect `muted` as an attribute; set it before play().
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.25 },
    );
    observer.observe(video);
    return () => {
      observer.disconnect();
      video.pause();
      setPlaying(false);
    };
  }, [enabled]);

  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden border border-line-3 bg-field">
      <Image
        src={media.poster.src}
        width={media.poster.width}
        height={media.poster.height}
        alt=""
        // Same URL as the video's poster attribute, so the browser fetches it once.
        unoptimized
        preload
        fetchPriority="high"
        sizes="(min-width: 1024px) 420px, calc(100vw - 64px)"
        className="absolute inset-0 h-full w-full object-cover"
      />
      {enabled && (
        <video
          ref={ref}
          muted
          loop
          playsInline
          preload="none"
          poster={media.poster.src}
          aria-hidden="true"
          tabIndex={-1}
          onPlaying={() => setPlaying(true)}
          // Inset 1px so the video is never larger than the poster <img>: Chrome counts video
          // frames for LCP, and an equal-or-larger box would replace the poster as LCP.
          className={`absolute inset-px h-[calc(100%-2px)] w-[calc(100%-2px)] object-cover transition-opacity duration-500 ${
            playing ? "opacity-100" : "opacity-0"
          }`}
        >
          <source src={media.video} type="video/mp4" />
        </video>
      )}
      <span className="absolute bottom-[18px] left-5 bg-ink px-2 py-1 font-mono text-xs tracking-[1.5px] text-fg-2">
        {media.label}
      </span>
    </div>
  );
}
