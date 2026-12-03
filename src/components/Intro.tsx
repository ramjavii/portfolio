"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const FADE_MS = 500;
const READY_TIMEOUT_MS = 8000;
const SKIP_KEYS = new Set(["Enter", "Escape"]);
const SEEN_KEY = "intro-seen";

function introAlreadySeen(): boolean {
  return document.documentElement.classList.contains(SEEN_KEY);
}

function rememberIntroSeen() {
  try {
    window.sessionStorage.setItem(SEEN_KEY, "1");
  } catch {}
}

export type IntroProps = {
  onDone: () => void;
};

export function Intro({ onDone }: IntroProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [fading, setFading] = useState(false);
  const [gone, setGone] = useState(false);
  const [muted, setMuted] = useState(false);
  const [soundBlocked, setSoundBlocked] = useState(false);
  const finishedRef = useRef(false);
  const onDoneRef = useRef(onDone);

  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    rememberIntroSeen();
    setFading(true);
    window.setTimeout(() => {
      setGone(true);
      onDoneRef.current();
    }, FADE_MS);
  }, []);

  useEffect(() => {
    if (!introAlreadySeen()) return;
    finishedRef.current = true;
    ref.current?.pause();
    const id = window.setTimeout(() => {
      setGone(true);
      onDoneRef.current();
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    const video = ref.current;
    const timer = window.setTimeout(() => {
      if (!video) return;
      if (video.readyState < 2 && video.paused && video.currentTime === 0) finish();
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
    if (gone || finishedRef.current || introAlreadySeen()) {
      video.pause();
      return;
    }
    const playing = video.play();
    if (playing && typeof playing.catch === "function") {
      playing.catch(() => {
        if (!muted) {
          setMuted(true);
          setSoundBlocked(true);
        }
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
          zIndex: 10000,
          background: "#03100a",
          opacity: fading || gone ? 0 : 1,
          transition: `opacity ${FADE_MS}ms ease-out`,
          pointerEvents: gone ? "none" : "auto",
        }}
      >
        <video
          ref={ref}
          muted={muted}
          playsInline
          preload="auto"
          poster="/intro/intro_poster.jpg"
          className="intro-video"
          onError={finish}
          onTimeUpdate={(event) => {
            const video = event.currentTarget;
            if (
              Number.isFinite(video.duration) &&
              video.duration > 0 &&
              video.currentTime > 1 &&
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
          className={`intro-sound-toggle${soundBlocked ? " intro-sound-toggle--blocked" : ""}`}
          aria-label={muted ? "Unmute intro video" : "Mute intro video"}
          onClick={() => {
            setSoundBlocked(false);
            setMuted((value) => !value);
          }}
        >
          {soundBlocked ? "click for sound" : muted ? "sound: off" : "sound: on"}
        </button>
      )}
      <noscript>
        <style>{".intro-overlay,.intro-sound-toggle{display:none!important}"}</style>
      </noscript>
    </>
  );
}
