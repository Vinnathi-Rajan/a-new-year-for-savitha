import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

import type { AudioTrackId } from "@/lib/keepsake-data";

interface UseKeepsakeAudioOptions {
  gallerySectionRef: RefObject<HTMLElement | null>;
}

export function useKeepsakeAudio({ gallerySectionRef }: UseKeepsakeAudioOptions) {
  const playersRef = useRef<Partial<Record<AudioTrackId, HTMLAudioElement>>>({});
  const isPlaybackEnabledRef = useRef(false);
  const activeTrackRef = useRef<AudioTrackId>("wishes");
  const volumeRef = useRef(0.75);

  const [activeTrack, setActiveTrack] = useState<AudioTrackId>("wishes");
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [volume, setVolumeState] = useState(0.75);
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
    (id: AudioTrackId) => {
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
            setIsPlaying(true);
          })
          .catch((error: unknown) => {
            // AbortError happens when pause() interrupts play() during quick scrolling.
            if (error instanceof DOMException && error.name === "AbortError") {
              return;
            }
            setIsPlaying(false);
            setErrors((prev) => ({ ...prev, [id]: true }));
          });
      } else {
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
      } else {
        delete playersRef.current[id];
      }
    },
    [],
  );

  const playTrack = useCallback(
    (id: AudioTrackId) => {
      isPlaybackEnabledRef.current = true;
      setHasStarted(true);
      startTrack(id);
    },
    [startTrack],
  );

  const pauseAll = useCallback(() => {
    isPlaybackEnabledRef.current = false;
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

          if (isPlaybackEnabledRef.current) {
            startTrack(nextTrack);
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
    hasStarted,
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
