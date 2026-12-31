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

  it("displays all 27 scrapbook memories and shows 1 / 27 in the lightbox", () => {
    act(() => {
      root.render(<MemoryGallery />);
    });

    const cards = container.querySelectorAll("#memory-grid .memory-card");
    expect(cards).toHaveLength(27);
    expect(container.querySelector(".slideshow-stage")).toBeNull();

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
    window.sessionStorage.clear();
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
    const { activeTrack, isPlaying, autoplayBlocked, registerPlayer, toggleActive, pauseAll } =
      useKeepsakeAudio({
        gallerySectionRef: galleryRef,
      });

    return (
      <div>
        <span data-testid="state">
          {activeTrack}:{isPlaying ? "playing" : "paused"}:{autoplayBlocked ? "blocked" : "ok"}
        </span>
        <audio ref={(el) => registerPlayer("wishes", el)} />
        <audio ref={(el) => registerPlayer("gallery", el)} />
        <button type="button" data-testid="toggle-active" onClick={toggleActive}>
          Toggle Active
        </button>
        <button type="button" data-testid="pause-all" onClick={pauseAll}>
          Pause All
        </button>
        <section ref={galleryRef} />
      </div>
    );
  }

  it("autoplays on load, switches on scroll, and remembers manual OFF in session", async () => {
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

    await act(async () => {
      root.render(<AudioHarness />);
    });

    const stateEl = container.querySelector('[data-testid="state"]') as HTMLElement;
    const toggleBtn = container.querySelector('[data-testid="toggle-active"]') as HTMLButtonElement;
    const pauseAllBtn = container.querySelector('[data-testid="pause-all"]') as HTMLButtonElement;

    // Autoplays wishes track on mount
    expect(stateEl.textContent).toBe("wishes:playing:ok");
    expect(playSpy).toHaveBeenCalledTimes(1);

    // Scroll into gallery -> pauses wishes, plays gallery
    await act(async () => {
      observerCallback?.([{ isIntersecting: true } as IntersectionObserverEntry]);
      vi.advanceTimersByTime(150);
    });
    expect(stateEl.textContent).toBe("gallery:playing:ok");
    expect(playSpy).toHaveBeenCalledTimes(2);

    // Scroll out of gallery -> pauses gallery, resumes wishes
    await act(async () => {
      observerCallback?.([{ isIntersecting: false } as IntersectionObserverEntry]);
      vi.advanceTimersByTime(150);
    });
    expect(stateEl.textContent).toBe("wishes:playing:ok");
    expect(playSpy).toHaveBeenCalledTimes(3);

    // Manual pause -> stops immediately, persists OFF in sessionStorage, and scroll does NOT restart
    act(() => {
      pauseAllBtn.click();
    });
    expect(stateEl.textContent).toBe("wishes:paused:ok");
    expect(window.sessionStorage.getItem("keepsake-audio-enabled")).toBe("false");

    const playCallsBeforeScroll = playSpy.mock.calls.length;
    await act(async () => {
      observerCallback?.([{ isIntersecting: true } as IntersectionObserverEntry]);
      vi.advanceTimersByTime(150);
    });
    expect(playSpy).toHaveBeenCalledTimes(playCallsBeforeScroll);
    expect(pauseSpy).toHaveBeenCalled();

    // Clicking Play resumes and persists ON
    await act(async () => {
      toggleBtn.click();
    });
    expect(stateEl.textContent).toBe("gallery:playing:ok");
    expect(window.sessionStorage.getItem("keepsake-audio-enabled")).toBe("true");

    playSpy.mockRestore();
    pauseSpy.mockRestore();
  });

  it("shows autoplay-blocked state and starts on user interaction when browser blocks autoplay", async () => {
    let allowPlay = false;
    const playSpy = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function (
      this: HTMLMediaElement,
    ) {
      if (!allowPlay) {
        return Promise.reject(new DOMException("Autoplay blocked", "NotAllowedError"));
      }
      Object.defineProperty(this, "paused", { configurable: true, value: false });
      return Promise.resolve();
    });

    await act(async () => {
      root.render(<AudioHarness />);
    });

    const stateEl = container.querySelector('[data-testid="state"]') as HTMLElement;
    expect(stateEl.textContent).toBe("wishes:paused:blocked");

    allowPlay = true;
    await act(async () => {
      window.dispatchEvent(new Event("pointerdown"));
    });
    expect(stateEl.textContent).toBe("wishes:playing:ok");

    playSpy.mockRestore();
  });
});
