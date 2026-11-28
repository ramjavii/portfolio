"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const INTRO_SEEN_KEY = "ramjavii:intro-seen";
const FADE_MS = 500;
const READY_TIMEOUT_MS = 2500;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const SKIP_KEYS = new Set(["Enter", "Escape"]);

export type IntroProps = {
  onDone: () => void;
};

export function Intro({ onDone }: IntroProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [fading, setFading] = useState(false);
  const [gone, setGone] = useState(false);
  const [muted, setMuted] = useState(true);
  const finishedRef = useRef(false);
  const onDoneRef = useRef(onDone);

  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, "1");
    } catch {
      // Storage may be blocked; the intro will simply replay next visit.
    }
    setFading(true);
    window.setTimeout(() => {
      setGone(true);
      onDoneRef.current();
    }, FADE_MS);
  }, []);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(INTRO_SEEN_KEY) === "1";
    } catch {
      // Storage may be blocked.
    }
    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia(REDUCED_MOTION_QUERY).matches;

    if (seen || reduced) {
      finish();
      return;
    }

    const video = ref.current;
    const timer = window.setTimeout(() => {
      if ((video?.readyState ?? 0) < 3) finish();
    }, READY_TIMEOUT_MS);
    const onKey = (event: KeyboardEvent) => {
      if (SKIP_KEYS.has(event.key)) finish();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [finish]);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.muted = muted;
    if (gone || finishedRef.current) {
      video.pause();
      return;
    }
    const playing = video.play();
    if (playing && typeof playing.catch === "function") {
      playing.catch(() => {
        // Autoplay may be blocked; the overlay still skips on click/key or timeout.
      });
    }
  }, [muted, gone]);

  return (
    <>
      <div
        className="intro-overlay"
        onClick={finish}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 100,
          background: "#03100a",
          opacity: fading || gone ? 0 : 1,
          transition: `opacity ${FADE_MS}ms ease-out`,
          pointerEvents: gone ? "none" : "auto",
        }}
      >
        <video
          ref={ref}
          autoPlay
          muted={muted}
          playsInline
          poster="/intro/intro_poster.jpg"
          className="intro-video"
          onTimeUpdate={(event) => {
            const video = event.currentTarget;
            if (
              Number.isFinite(video.duration) &&
              video.duration > 0 &&
              video.duration - video.currentTime < 0.4
            ) {
              finish();
            }
          }}
          onEnded={finish}
          style={{
            width: "100%",
            height: "100%",
            display: "block",
            pointerEvents: "none",
          }}
        >
          <source src="/intro/intro_720p.mp4" media="(max-width: 768px)" />
          <source src="/intro/intro_web.mp4" type="video/mp4" />
        </video>
      </div>
      {!gone && (
        <button
          type="button"
          className="intro-sound-toggle"
          aria-label={muted ? "Unmute intro video" : "Mute intro video"}
          onClick={() => setMuted((value) => !value)}
        >
          {muted ? "sound: off" : "sound: on"}
        </button>
      )}
      <noscript>
        <style>{".intro-overlay,.intro-sound-toggle{display:none!important}"}</style>
      </noscript>
    </>
  );
}
