"use client";

import { useEffect, useRef } from "react";

export function RocketBackground() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    const play = () => {
      void video.play().catch(() => {
        /* autoplay blocked until user interaction */
      });
    };

    play();
    video.addEventListener("loadeddata", play);
    return () => video.removeEventListener("loadeddata", play);
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div className="absolute inset-0 bg-background/25" />

      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover object-[65%_center] opacity-[0.42] mix-blend-screen sm:opacity-[0.38] md:opacity-[0.36]"
        src="/rocket-bg.mp4"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
      />

      <div className="absolute inset-0 bg-gradient-to-b from-background/55 via-background/10 to-background/70" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_75%_30%,transparent_25%,hsl(var(--background)/0.58)_70%)]" />
    </div>
  );
}
