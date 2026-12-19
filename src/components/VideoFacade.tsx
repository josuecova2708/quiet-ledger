"use client";

import Image from "next/image";
import { useState } from "react";
import { hero } from "@/content";
import { toEmbedUrl } from "@/lib/video";

const frame = "relative block aspect-[4/5] w-full border border-line-3 bg-field";

/** Click-to-play facade: the iframe (and its third-party JS) loads only after the click. */
export function VideoFacade() {
  const { video } = hero;
  const [playing, setPlaying] = useState(false);

  if (playing) {
    const src = toEmbedUrl(video.url);
    return (
      <div className={frame}>
        {src ? (
          <iframe
            src={src}
            title={video.iframeTitle}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
          />
        ) : (
          <p role="status" className="absolute inset-0 m-0 flex items-center justify-center p-8 text-center font-mono text-sm text-fg-2">
            {video.unavailable}
          </p>
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      aria-label={video.ariaLabel}
      onClick={() => setPlaying(true)}
      className={`${frame} cursor-pointer p-0 text-left`}
    >
      {video.thumbnail ? (
        <Image
          src={video.thumbnail.src}
          alt=""
          width={video.thumbnail.width}
          height={video.thumbnail.height}
          sizes="(min-width: 1024px) 420px, calc(100vw - 64px)"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <svg viewBox="0 0 400 500" width="100%" height="100%" aria-hidden="true" className="absolute inset-0">
          <g fill="#1E1E20">
            <rect x="40" y="300" width="28" height="120" />
            <rect x="88" y="260" width="28" height="160" />
            <rect x="136" y="320" width="28" height="100" />
            <rect x="184" y="220" width="28" height="200" />
            <rect x="232" y="280" width="28" height="140" />
            <rect x="280" y="180" width="28" height="240" />
            <rect x="328" y="240" width="28" height="180" />
          </g>
          <polyline points="54,300 102,260 150,320 198,220 246,280 294,180 342,240" fill="none" stroke="#3A3936" strokeWidth="2" />
        </svg>
      )}
      <svg viewBox="0 0 400 500" width="100%" height="100%" aria-hidden="true" className="absolute inset-0">
        <circle cx="200" cy="200" r="46" fill="#F2B544" />
        <polygon points="188,178 188,222 222,200" fill="#0A0A0B" />
      </svg>
      <span className="absolute bottom-[18px] left-5 font-mono text-xs tracking-[1.5px] text-fg-2">
        {video.label}
      </span>
    </button>
  );
}
