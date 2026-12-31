import { useEffect, useRef, useState } from "react";
import { Music2, Pause, Play, Volume2, VolumeX } from "lucide-react";

import type { AudioTrackId } from "@/lib/keepsake-data";

interface AudioPlayerProps {
  id: AudioTrackId;
  title: string;
  fileName: string;
  src: string | null;
  isActive: boolean;
  isPlaying: boolean;
  volume: number;
  hasError: boolean;
  onTogglePlay: (id: AudioTrackId) => void;
  onVolumeChange: (volume: number) => void;
  onError: (id: AudioTrackId) => void;
  registerPlayer: (id: AudioTrackId, element: HTMLAudioElement | null) => void;
}

function formatTime(value: number) {
  if (!Number.isFinite(value) || value < 0) return "0:00";
  const minutes = Math.floor(value / 60);
  const seconds = Math.floor(value % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export function AudioPlayer({
  id,
  title,
  fileName,
  src,
  isActive,
  isPlaying,
  volume,
  hasError,
  onTogglePlay,
  onVolumeChange,
  onError,
  registerPlayer,
}: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const isTrackPlaying = isActive && isPlaying;

  useEffect(() => {
    registerPlayer(id, audioRef.current);
    return () => registerPlayer(id, null);
  }, [id, registerPlayer, src]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  return (
    <div
      className={`audio-player ${src ? "" : "audio-player--empty"} ${isTrackPlaying ? "audio-player--playing" : ""}`}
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
            loop
            preload="metadata"
            onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
            onLoadedMetadata={(event) => {
              const nextDuration = event.currentTarget.duration;
              setDuration(Number.isFinite(nextDuration) ? nextDuration : 0);
            }}
            onError={() => onError(id)}
          />
          <div className="audio-controls">
            <button
              type="button"
              className="audio-play"
              onClick={() => onTogglePlay(id)}
              aria-label={isTrackPlaying ? `Pause ${title}` : `Play ${title}`}
            >
              {isTrackPlaying ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}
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
              <button
                type="button"
                className="audio-mute-btn"
                onClick={() => onVolumeChange(volume > 0 ? 0 : 0.75)}
                aria-label={volume === 0 ? `Unmute ${title}` : `Mute ${title}`}
              >
                {volume === 0 ? <VolumeX size={16} strokeWidth={1.5} aria-hidden="true" /> : <Volume2 size={16} strokeWidth={1.5} aria-hidden="true" />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={(event) => onVolumeChange(Number(event.target.value))}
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
}

interface FloatingAudioBarProps {
  activeTrack: AudioTrackId;
  isPlaying: boolean;
  autoplayBlocked: boolean;
  volume: number;
  onTogglePlay: () => void;
  onVolumeChange: (volume: number) => void;
}

export function FloatingAudioBar({
  activeTrack,
  isPlaying,
  autoplayBlocked,
  volume,
  onTogglePlay,
  onVolumeChange,
}: FloatingAudioBarProps) {
  const trackLabel = activeTrack === "gallery" ? "Gallery song" : "A little music for this";

  return (
    <div className="floating-audio-wrap">
      {autoplayBlocked && !isPlaying ? (
        <button
          type="button"
          className="floating-audio-prompt"
          onClick={onTogglePlay}
        >
          Tap to enjoy a little music 🎵
        </button>
      ) : null}
      <aside className="floating-audio-bar" aria-label="Background music controls">
        <button
          type="button"
          className="floating-audio-play"
          onClick={onTogglePlay}
          aria-label={isPlaying ? `Pause ${trackLabel}` : `Play ${trackLabel}`}
        >
          {isPlaying ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
        </button>
        <div className="floating-audio-meta">
          <span className="floating-audio-kicker">
            {isPlaying ? "Now playing" : autoplayBlocked ? "Ready" : "Paused"}
          </span>
          <span className="floating-audio-title">{trackLabel}</span>
        </div>
        <div className="floating-audio-volume">
          <button
            type="button"
            className="audio-mute-btn"
            onClick={() => onVolumeChange(volume > 0 ? 0 : 0.45)}
            aria-label={volume === 0 ? "Unmute music" : "Mute music"}
          >
            {volume === 0 ? <VolumeX size={14} strokeWidth={1.5} aria-hidden="true" /> : <Volume2 size={14} strokeWidth={1.5} aria-hidden="true" />}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={volume}
            onChange={(event) => onVolumeChange(Number(event.target.value))}
            aria-label="Music volume"
          />
        </div>
      </aside>
    </div>
  );
}
