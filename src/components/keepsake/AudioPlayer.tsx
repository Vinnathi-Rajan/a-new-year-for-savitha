import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { Music2, Pause, Play, Volume2 } from "lucide-react";

import type { AudioTrackId } from "@/lib/keepsake-data";

export interface AudioPlayerHandle {
  play: () => void;
}

interface AudioPlayerProps {
  id: AudioTrackId;
  title: string;
  fileName: string;
  src: string | null;
  onPlaybackStart: (id: AudioTrackId) => void;
  registerPlayer: (id: AudioTrackId, element: HTMLAudioElement | null) => void;
}

function formatTime(value: number) {
  if (!Number.isFinite(value) || value < 0) return "0:00";
  const minutes = Math.floor(value / 60);
  const seconds = Math.floor(value % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export const AudioPlayer = forwardRef<AudioPlayerHandle, AudioPlayerProps>(
  ({ id, title, fileName, src, onPlaybackStart, registerPlayer }, ref) => {
    const audioRef = useRef<HTMLAudioElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(0.75);
    const [hasError, setHasError] = useState(false);

    useEffect(() => {
      registerPlayer(id, audioRef.current);
      return () => registerPlayer(id, null);
    }, [id, registerPlayer, src]);

    useEffect(() => {
      if (audioRef.current) audioRef.current.volume = volume;
    }, [volume]);

    useImperativeHandle(
      ref,
      () => ({
        play: () => {
          const audio = audioRef.current;
          if (!audio || !src) return;
          setHasError(false);
          void audio.play().catch(() => setHasError(true));
        },
      }),
      [src],
    );

    const togglePlayback = () => {
      const audio = audioRef.current;
      if (!audio || !src) return;

      if (audio.paused) {
        setHasError(false);
        void audio.play().catch(() => setHasError(true));
      } else {
        audio.pause();
      }
    };

    const updateVolume = (value: number) => {
      setVolume(value);
      if (audioRef.current) audioRef.current.volume = value;
    };

    return (
      <div
        className={`audio-player ${src ? "" : "audio-player--empty"}`}
        id={`${id}-audio`}
        tabIndex={-1}
      >
        <div className="audio-player-topline">
          <span className="audio-icon" aria-hidden="true">
            <Music2 size={18} strokeWidth={1.5} />
          </span>
          <div className="audio-heading">
            <p className="audio-kicker">{id === "wishes" ? "A song for the letter" : "The gallery song"}</p>
            <h3>{title}</h3>
          </div>
          <span className="audio-file" title={fileName}>
            {fileName}
          </span>
        </div>

        {src ? (
          <>
            <audio
              ref={audioRef}
              src={src}
              preload="metadata"
              onPlay={() => {
                onPlaybackStart(id);
                setIsPlaying(true);
              }}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
              onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
              onLoadedMetadata={(event) => {
                const nextDuration = event.currentTarget.duration;
                setDuration(Number.isFinite(nextDuration) ? nextDuration : 0);
              }}
              onError={() => setHasError(true)}
            />
            <div className="audio-controls">
              <button
                type="button"
                className="audio-play"
                onClick={togglePlayback}
                aria-label={isPlaying ? `Pause ${title}` : `Play ${title}`}
              >
                {isPlaying ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}
              </button>
              <div className="audio-progress">
                <input
                  type="range"
                  min="0"
                  max={duration > 0 ? duration : 1}
                  step="0.1"
                  value={duration > 0 ? Math.min(currentTime, duration) : 0}
                  disabled={duration === 0}
                  onChange={(event) => {
                    const nextTime = Number(event.target.value);
                    if (audioRef.current && duration > 0) audioRef.current.currentTime = nextTime;
                    setCurrentTime(nextTime);
                  }}
                  aria-label={`Seek ${title}`}
                />
                <div className="audio-time">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>
              <div className="audio-volume">
                <Volume2 size={16} strokeWidth={1.5} aria-hidden="true" />
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={volume}
                  onChange={(event) => updateVolume(Number(event.target.value))}
                  aria-label={`${title} volume`}
                />
              </div>
            </div>
            {hasError ? (
              <p className="audio-error" role="alert">
                This track couldn’t be loaded. Check the audio file and try again.
              </p>
            ) : null}
          </>
        ) : (
          <div className="audio-empty" role="status">
            <span className="audio-empty-dot" aria-hidden="true" />
            <p>Audio will be added</p>
            <span>Ready for your track</span>
          </div>
        )}
      </div>
    );
  },
);

AudioPlayer.displayName = "AudioPlayer";
