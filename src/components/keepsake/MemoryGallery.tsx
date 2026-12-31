import { useCallback, useEffect, useRef, useState, type TouchEvent } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Heart, Sparkles, X } from "lucide-react";

import { memories } from "@/lib/keepsake-data";

const scrapbookNotes = [
  "A moment to keep",
  "Still makes me smile",
  "Held close in memory",
  "Warmest days",
  "Little piece of us",
  "Forever favourite",
] as const;

function getCardVariant(index: number): string {
  const pattern = index % 6;
  if (pattern === 1 || pattern === 3) return "memory-card--polaroid";
  if (pattern === 2) return "memory-card--overlap";
  if (pattern === 0 || pattern === 4) return "memory-card--feature";
  return "memory-card--compact";
}

export function MemoryGallery() {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const touchStartX = useRef<number | null>(null);

  const isOpen = selectedIndex !== null;
  const selectedMemory = selectedIndex === null ? null : memories[selectedIndex] ?? null;

  const moveLightbox = useCallback((direction: number) => {
    setSelectedIndex((current) => {
      if (current === null) return 0;
      return (current + direction + memories.length) % memories.length;
    });
  }, []);

  const openMemory = useCallback((index: number, trigger?: HTMLElement | null) => {
    if (trigger) {
      lastTriggerRef.current = trigger;
    }
    setSelectedIndex(index);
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
        moveLightbox(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        moveLightbox(-1);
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
  }, [closeMemory, isOpen, moveLightbox]);

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.changedTouches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStartX.current;
    const end = event.changedTouches[0]?.clientX;
    touchStartX.current = null;
    if (start === null || end === undefined) return;

    const distance = end - start;
    if (Math.abs(distance) > 40) moveLightbox(distance < 0 ? 1 : -1);
  };

  return (
    <div className="keepsake-album">
      {/* Decorative floating keepsake accents */}
      <span className="album-accent album-accent-one" aria-hidden="true">
        <Heart size={18} strokeWidth={1.2} />
      </span>
      <span className="album-accent album-accent-two" aria-hidden="true">
        <Sparkles size={20} strokeWidth={1.1} />
      </span>

      {/* Editorial Scrapbook Collage of all 27 Photographs */}
      <div className="scrapbook-collage" id="memory-grid" aria-label="All 27 memories">
        {memories.map((memory, index) => {
          const number = String(memory.id).padStart(2, "0");
          const variantClass = getCardVariant(index);
          const handCaption = scrapbookNotes[index % scrapbookNotes.length];

          return (
            <button
              type="button"
              key={memory.id}
              className={`memory-card ${variantClass}`}
              onClick={(event) => openMemory(index, event.currentTarget)}
              aria-label={`Open memory ${number}`}
            >
              <div className="memory-frame" style={{ aspectRatio: memory.ratio }}>
                <img
                  className="memory-image"
                  src={memory.src}
                  alt={`A cherished memory with Savitha, photo ${number}`}
                  loading="lazy"
                  decoding="async"
                />
                <span className="memory-open-hint" aria-hidden="true">
                  Open
                </span>
              </div>
              <span className="memory-caption">
                <span className="memory-caption-note">{handCaption}</span>
                <span className="memory-caption-num">
                  {memory.id} / {memories.length}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="gallery-footer">
        <p>All {memories.length} cherished memories — tap any photograph to view full screen</p>
      </div>

      {/* Full-Screen Interactive Lightbox */}
      {isOpen && selectedMemory && selectedIndex !== null
        ? createPortal(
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
                <button
                  type="button"
                  className="lightbox-close"
                  onClick={closeMemory}
                  aria-label="Close memory viewer"
                >
                  <X size={20} strokeWidth={1.5} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="lightbox-nav lightbox-prev"
                  onClick={() => moveLightbox(-1)}
                  aria-label="Previous memory"
                >
                  <ChevronLeft size={24} strokeWidth={1.4} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="lightbox-nav lightbox-next"
                  onClick={() => moveLightbox(1)}
                  aria-label="Next memory"
                >
                  <ChevronRight size={24} strokeWidth={1.4} aria-hidden="true" />
                </button>

                <div className="lightbox-media">
                  <img
                    key={selectedMemory.id}
                    className="lightbox-image"
                    src={selectedMemory.src}
                    alt={`A cherished memory with Savitha, photo ${String(selectedMemory.id).padStart(2, "0")}`}
                  />
                </div>
                <div className="lightbox-footer">
                  <p className="lightbox-counter">
                    {selectedIndex + 1} <span>/ {memories.length}</span>
                    <span className="lightbox-note">
                      · {scrapbookNotes[selectedIndex % scrapbookNotes.length]}
                    </span>
                  </p>
                  <p className="lightbox-help">Use ← → to browse · Swipe · Esc to close</p>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
