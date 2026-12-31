import { act, useRef } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { MemoryGallery } from "@/components/keepsake/MemoryGallery";
import { useKeepsakeAudio } from "@/hooks/use-keepsake-audio";
import { audioTracks, memories } from "@/lib/keepsake-data";

describe("Keepsake media manifest", () => {
  it("contains exactly 27 real photographs", () => {
    expect(memories).toHaveLength(27);
    expect(memories[0]?.src).toBe("/media/memories/01.jpg");
    expect(memories[26]?.src).toBe("/media/memories/27.jpg");
    expect(memories.every((m) => m.src.startsWith("/media/memories/"))).toBe(true);
  });

  it("configures both wishes and gallery audio tracks", () => {
    expect(audioTracks.wishes).toEqual({
      src: "/media/audio/wishes-track.m4a",
      fileName: "midiiii.mp3.mp4",
    });
    expect(audioTracks.gallery).toEqual({
      src: "/media/audio/gallery-song.mp3",
      fileName: "gallery song.mpeg",
    });
  });
});

describe("MemoryGallery", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it("displays 27 memories and shows 1 / 27 in the lightbox", () => {
    act(() => {
      root.render(<MemoryGallery />);
    });

    expect(container.textContent).toContain("A first glimpse — 9 of 27 memories");
    expect(container.textContent).toContain("Show all 27 memories");

    const firstCard = container.querySelector('button[aria-label="Open memory 01"]') as HTMLButtonElement;
    expect(firstCard).toBeTruthy();

    act(() => {
      firstCard.click();
    });

    expect(document.body.querySelector('[role="dialog"][aria-label="Memory 01"]')).toBeTruthy();
    expect(document.body.textContent).toContain("1 / 27");

    const nextBtn = document.body.querySelector('button[aria-label="Next memory"]') as HTMLButtonElement;
    act(() => {
      nextBtn.click();
    });
    expect(document.body.textContent).toContain("2 / 27");

    const prevBtn = document.body.querySelector('button[aria-label="Previous memory"]') as HTMLButtonElement;
    act(() => {
      prevBtn.click();
    });
    expect(document.body.textContent).toContain("1 / 27");
  });
});

describe("useKeepsakeAudio", () => {
  let observerCallback: ((entries: IntersectionObserverEntry[]) => void) | null = null;
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    vi.useFakeTimers();
    observerCallback = null;
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);

    class MockIntersectionObserver {
      constructor(cb: IntersectionObserverCallback) {
        observerCallback = (entries) => cb(entries, this as unknown as IntersectionObserver);
      }
      observe() {}
      disconnect() {}
      unobserve() {}
    }

    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  function AudioHarness() {
    const galleryRef = useRef<HTMLElement>(null);
    const { activeTrack, isPlaying, registerPlayer, toggleTrack, pauseAll } = useKeepsakeAudio({
      gallerySectionRef: galleryRef,
    });

    return (
      <div>
        <span data-testid="state">
          {activeTrack}:{isPlaying ? "playing" : "paused"}
        </span>
        <audio ref={(el) => registerPlayer("wishes", el)} />
        <audio ref={(el) => registerPlayer("gallery", el)} />
        <button type="button" data-testid="toggle-wishes" onClick={() => toggleTrack("wishes")}>
          Toggle Wishes
        </button>
        <button type="button" data-testid="pause-all" onClick={pauseAll}>
          Pause All
        </button>
        <section ref={galleryRef} />
      </div>
    );
  }

  it("coordinates wishes and gallery audio on scroll and respects manual pause", async () => {
    const playSpy = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function (
      this: HTMLMediaElement,
    ) {
      Object.defineProperty(this, "paused", { configurable: true, value: false });
      return Promise.resolve();
    });
    const pauseSpy = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(function (
      this: HTMLMediaElement,
    ) {
      Object.defineProperty(this, "paused", { configurable: true, value: true });
    });

    act(() => {
      root.render(<AudioHarness />);
    });

    const stateEl = container.querySelector('[data-testid="state"]') as HTMLElement;
    const toggleWishesBtn = container.querySelector('[data-testid="toggle-wishes"]') as HTMLButtonElement;
    const pauseAllBtn = container.querySelector('[data-testid="pause-all"]') as HTMLButtonElement;

    expect(stateEl.textContent).toBe("wishes:paused");

    // Scrolling into gallery before user presses play does NOT start audio
    act(() => {
      observerCallback?.([{ isIntersecting: true } as IntersectionObserverEntry]);
      vi.advanceTimersByTime(150);
    });
    expect(playSpy).not.toHaveBeenCalled();

    // Scroll back out, then user presses Play on wishes
    act(() => {
      observerCallback?.([{ isIntersecting: false } as IntersectionObserverEntry]);
      vi.advanceTimersByTime(150);
    });

    await act(async () => {
      toggleWishesBtn.click();
    });
    expect(playSpy).toHaveBeenCalledTimes(1);

    // Scroll into gallery -> pauses wishes, plays gallery
    await act(async () => {
      observerCallback?.([{ isIntersecting: true } as IntersectionObserverEntry]);
      vi.advanceTimersByTime(150);
    });
    expect(stateEl.textContent).toBe("gallery:playing");
    expect(playSpy).toHaveBeenCalledTimes(2);

    // Scroll out of gallery -> pauses gallery, resumes wishes
    await act(async () => {
      observerCallback?.([{ isIntersecting: false } as IntersectionObserverEntry]);
      vi.advanceTimersByTime(150);
    });
    expect(stateEl.textContent).toBe("wishes:playing");
    expect(playSpy).toHaveBeenCalledTimes(3);

    // Manual pause -> scrolling into gallery must NOT restart audio
    act(() => {
      pauseAllBtn.click();
    });
    expect(stateEl.textContent).toBe("wishes:paused");

    const playCallsBeforeScroll = playSpy.mock.calls.length;
    await act(async () => {
      observerCallback?.([{ isIntersecting: true } as IntersectionObserverEntry]);
      vi.advanceTimersByTime(150);
    });
    expect(playSpy).toHaveBeenCalledTimes(playCallsBeforeScroll);
    expect(pauseSpy).toHaveBeenCalled();

    playSpy.mockRestore();
    pauseSpy.mockRestore();
  });
});
