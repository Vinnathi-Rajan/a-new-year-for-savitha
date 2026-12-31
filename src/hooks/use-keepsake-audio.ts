import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

import type { AudioTrackId } from "@/lib/keepsake-data";

const SESSION_PREF_KEY = "keepsake-audio-enabled";
const DEFAULT_GENTLE_VOLUME = 0.45;

function readSessionAudioEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return window.sessionStorage.getItem(SESSION_PREF_KEY) !== "false";
  } catch {
    return true;
  }
}

function writeSessionAudioEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(SESSION_PREF_KEY, enabled ? "true" : "false");
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

interface UseKeepsakeAudioOptions {
  gallerySectionRef: RefObject<HTMLElement | null>;
  autoPlayOnMount?: boolean;
}

export function useKeepsakeAudio({
  gallerySectionRef,
  autoPlayOnMount = true,
}: UseKeepsakeAudioOptions) {
  const playersRef = useRef<Partial<Record<AudioTrackId, HTMLAudioElement>>>({});
  const initialEnabled = autoPlayOnMount ? readSessionAudioEnabled() : false;
  const isPlaybackEnabledRef = useRef(initialEnabled);
  const hasAttemptedAutoplayRef = useRef(false);
  const autoplayBlockedRef = useRef(false);
  const activeTrackRef = useRef<AudioTrackId>("wishes");
  const volumeRef = useRef(DEFAULT_GENTLE_VOLUME);

  const [activeTrack, setActiveTrack] = useState<AudioTrackId>("wishes");
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [volume, setVolumeState] = useState(DEFAULT_GENTLE_VOLUME);
  const [errors, setErrors] = useState<Partial<Record<AudioTrackId, boolean>>>({});

  const pauseOtherTrack = useCallback((keepId: AudioTrackId) => {
    (Object.keys(playersRef.current) as AudioTrackId[]).forEach((id) => {
      if (id !== keepId) {
        const other = playersRef.current[id];
        if (other && !other.paused) {
          other.pause();
        }
      }
    });
  }, []);

  const startTrack = useCallback(
    (id: AudioTrackId, fromAutoplay = false) => {
      const audio = playersRef.current[id];
      if (!audio) return;

      pauseOtherTrack(id);
      audio.volume = volumeRef.current;
      activeTrackRef.current = id;
      setActiveTrack(id);
      setErrors((prev) => (prev[id] ? { ...prev, [id]: false } : prev));

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        void playPromise
          .then(() => {
            autoplayBlockedRef.current = false;
            setAutoplayBlocked(false);
            setIsPlaying(true);
          })
          .catch((error: unknown) => {
            if (error instanceof DOMException && error.name === "AbortError") {
              return;
            }
            if (
              fromAutoplay ||
              (error instanceof DOMException && error.name === "NotAllowedError")
            ) {
              autoplayBlockedRef.current = true;
              setAutoplayBlocked(true);
              setIsPlaying(false);
              return;
            }
            setIsPlaying(false);
            setErrors((prev) => ({ ...prev, [id]: true }));
          });
      } else {
        autoplayBlockedRef.current = false;
        setAutoplayBlocked(false);
        setIsPlaying(true);
      }
    },
    [pauseOtherTrack],
  );

  const registerPlayer = useCallback(
    (id: AudioTrackId, element: HTMLAudioElement | null) => {
      if (element) {
        element.volume = volumeRef.current;
        playersRef.current[id] = element;

        if (
          autoPlayOnMount &&
          id === activeTrackRef.current &&
          isPlaybackEnabledRef.current &&
          !hasAttemptedAutoplayRef.current
        ) {
          hasAttemptedAutoplayRef.current = true;
          startTrack(id, true);
        }
      } else {
        delete playersRef.current[id];
      }
    },
    [autoPlayOnMount, startTrack],
  );

  const playTrack = useCallback(
    (id: AudioTrackId) => {
      isPlaybackEnabledRef.current = true;
      writeSessionAudioEnabled(true);
      autoplayBlockedRef.current = false;
      setAutoplayBlocked(false);
      startTrack(id, false);
    },
    [startTrack],
  );

  const pauseAll = useCallback(() => {
    isPlaybackEnabledRef.current = false;
    writeSessionAudioEnabled(false);
    autoplayBlockedRef.current = false;
    setAutoplayBlocked(false);
    (Object.keys(playersRef.current) as AudioTrackId[]).forEach((id) => {
      const player = playersRef.current[id];
      if (player && !player.paused) {
        player.pause();
      }
    });
    setIsPlaying(false);
  }, []);

  const toggleTrack = useCallback(
    (id: AudioTrackId) => {
      const audio = playersRef.current[id];
      if (!audio) return;

      if (!audio.paused && activeTrackRef.current === id) {
        pauseAll();
      } else {
        playTrack(id);
      }
    },
    [pauseAll, playTrack],
  );

  const toggleActive = useCallback(() => {
    if (isPlaying) {
      pauseAll();
    } else {
      playTrack(activeTrackRef.current);
    }
  }, [isPlaying, pauseAll, playTrack]);

  const setVolume = useCallback((nextVolume: number) => {
    const clamped = Math.min(1, Math.max(0, nextVolume));
    volumeRef.current = clamped;
    setVolumeState(clamped);
    (Object.keys(playersRef.current) as AudioTrackId[]).forEach((id) => {
      const player = playersRef.current[id];
      if (player) {
        player.volume = clamped;
      }
    });
  }, []);

  const reportError = useCallback((id: AudioTrackId) => {
    setErrors((prev) => ({ ...prev, [id]: true }));
    if (activeTrackRef.current === id) {
      setIsPlaying(false);
    }
  }, []);

  // When browser blocks autoplay, unlock playback on the visitor's first interaction.
  useEffect(() => {
    if (!autoplayBlocked) return;

    const unlock = () => {
      if (!isPlaybackEnabledRef.current) return;
      startTrack(activeTrackRef.current, false);
    };

    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });

    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [autoplayBlocked, startTrack]);

  // Coordinate wishes vs gallery audio when scrolling into/out of #memories.
  useEffect(() => {
    const galleryEl = gallerySectionRef.current;
    if (!galleryEl || typeof IntersectionObserver === "undefined") return;

    let debounceTimer: number | undefined;
    let lastInGallery: boolean | null = null;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const inGallery = entry.isIntersecting;

        if (inGallery === lastInGallery) return;

        if (debounceTimer !== undefined) {
          window.clearTimeout(debounceTimer);
        }

        debounceTimer = window.setTimeout(() => {
          lastInGallery = inGallery;
          const nextTrack: AudioTrackId = inGallery ? "gallery" : "wishes";

          if (activeTrackRef.current === nextTrack) return;

          activeTrackRef.current = nextTrack;
          setActiveTrack(nextTrack);

          if (isPlaybackEnabledRef.current && !autoplayBlockedRef.current) {
            startTrack(nextTrack, false);
          }
        }, 120);
      },
      {
        root: null,
        rootMargin: "-20% 0px -20% 0px",
        threshold: 0,
      },
    );

    observer.observe(galleryEl);

    return () => {
      if (debounceTimer !== undefined) {
        window.clearTimeout(debounceTimer);
      }
      observer.disconnect();
    };
  }, [gallerySectionRef, startTrack]);

  return {
    activeTrack,
    isPlaying,
    autoplayBlocked,
    volume,
    errors,
    registerPlayer,
    playTrack,
    pauseAll,
    toggleTrack,
    toggleActive,
    setVolume,
    reportError,
  };
}
