import { useCallback, useEffect, useRef, useState, type TouchEvent } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Heart, X } from "lucide-react";

import { memories } from "@/lib/keepsake-data";

export function MemoryGallery() {
  const [showAll, setShowAll] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const isOpen = selectedIndex !== null;
  const selectedMemory = selectedIndex === null ? null : memories[selectedIndex] ?? null;

  const move = useCallback((direction: number) => {
    setSelectedIndex((current) => {
      if (current === null) return 0;
      return (current + direction + memories.length) % memories.length;
    });
  }, []);

  const closeMemory = useCallback(() => setSelectedIndex(null), []);

  useEffect(() => {
    if (!isOpen) {
      lastTriggerRef.current?.focus();
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMemory();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        move(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        move(-1);
      } else if (event.key === "Tab") {
        const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
          "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])",
        );
        if (!focusable || focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!first || !last) return;

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [closeMemory, isOpen, move]);

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.changedTouches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStartX.current;
    const end = event.changedTouches[0]?.clientX;
    touchStartX.current = null;
    if (start === null || end === undefined) return;

    const distance = end - start;
    if (Math.abs(distance) > 40) move(distance < 0 ? 1 : -1);
  };

  return (
    <>
      <div className="gallery-grid" id="memory-grid">
        {memories.map((memory, index) => {
          const number = String(memory.id).padStart(2, "0");
          const isHidden = !showAll && index >= 9;

          return (
            <button
              type="button"
              key={memory.id}
              className={`memory-card ${isHidden ? "memory-card-hidden" : ""}`}
              onClick={(event) => {
                lastTriggerRef.current = event.currentTarget;
                setSelectedIndex(index);
              }}
              aria-label={`Open memory ${number}`}
              aria-hidden={isHidden}
              tabIndex={isHidden ? -1 : 0}
            >
              <div className="memory-frame" style={{ aspectRatio: memory.ratio }}>
                {memory.src ? (
                  <img
                    className="memory-image"
                    src={memory.src}
                    alt={`A cherished memory with Savitha, photo ${number}`}
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <div className="memory-placeholder">
                    <span className="memory-placeholder-number">{number}</span>
                    <Heart className="memory-placeholder-heart" size={22} strokeWidth={1.2} aria-hidden="true" />
                    <span className="memory-placeholder-label">Your photograph will live here</span>
                  </div>
                )}
                <span className="memory-open-hint" aria-hidden="true">
                  Open
                </span>
              </div>
              <span className="memory-caption">
                <span>Memory {number}</span>
                <span>{memory.fileName}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="gallery-footer">
        <p>
          {showAll
            ? `All ${memories.length} cherished memories`
            : `A first glimpse — 9 of ${memories.length} memories`}
        </p>
        <button
          type="button"
          className="button-quiet"
          onClick={() => setShowAll((current) => !current)}
          aria-expanded={showAll}
          aria-controls="memory-grid"
        >
          {showAll ? "Show fewer memories" : `Show all ${memories.length} memories`}
          <ChevronRight size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>

      {isOpen && selectedMemory && selectedIndex !== null ? createPortal(
        <div
          className="lightbox-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeMemory();
          }}
        >
          <div
            className="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={`Memory ${String(selectedMemory.id).padStart(2, "0")}`}
            tabIndex={-1}
            ref={dialogRef}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <button type="button" className="lightbox-close" onClick={closeMemory} aria-label="Close memory viewer">
              <X size={20} strokeWidth={1.5} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="lightbox-nav lightbox-prev"
              onClick={() => move(-1)}
              aria-label="Previous memory"
            >
              <ChevronLeft size={24} strokeWidth={1.4} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="lightbox-nav lightbox-next"
              onClick={() => move(1)}
              aria-label="Next memory"
            >
              <ChevronRight size={24} strokeWidth={1.4} aria-hidden="true" />
            </button>

            <div className="lightbox-media">
              {selectedMemory.src ? (
                <img
                  className="lightbox-image"
                  src={selectedMemory.src}
                  alt={`A cherished memory with Savitha, photo ${String(selectedMemory.id).padStart(2, "0")}`}
                />
              ) : (
                <div className="lightbox-placeholder">
                  <Heart size={30} strokeWidth={1.1} aria-hidden="true" />
                  <p id="memory-dialog-title">Memory {String(selectedMemory.id).padStart(2, "0")}</p>
                  <span id="memory-dialog-description">Your photograph will live here.</span>
                </div>
              )}
            </div>
            <div className="lightbox-footer">
              <p>
                {selectedIndex + 1} <span>/ {memories.length}</span>
              </p>
              <p className="lightbox-help">Use ← → to browse · Esc to close</p>
            </div>
          </div>
        </div>,
        document.body,
      ) : null}
    </>
  );
}
