import { createFileRoute } from "@tanstack/react-router";
import { useRef, type ReactNode } from "react";
import { ArrowDown, ArrowRight, Heart, Music2, Sparkles } from "lucide-react";

import { AudioPlayer, FloatingAudioBar } from "@/components/keepsake/AudioPlayer";
import { MemoryGallery } from "@/components/keepsake/MemoryGallery";
import { Reveal } from "@/components/keepsake/Reveal";
import { useKeepsakeAudio } from "@/hooks/use-keepsake-audio";
import {
  audioTracks,
  letterParagraphs,
  letterSalutation,
  littleThings,
  memories,
} from "@/lib/keepsake-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Happy New Year, Savitha — A Letter for You" },
      {
        name: "description",
        content: "A little New Year letter for Savitha, filled with love, friendship, memories, and all the chapters still to come.",
      },
      { property: "og:title", content: "Happy New Year, Savitha — A Letter for You" },
      {
        property: "og:description",
        content: "A little New Year letter for Savitha, filled with love, friendship, memories, and all the chapters still to come.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const navigation = [
  { label: "Letter", href: "#letter" },
  { label: "Our story", href: "#story" },
  { label: "Little things", href: "#little-things" },
  { label: "Memories", href: "#memories" },
];

function SectionIntro({
  titleId,
  number,
  eyebrow,
  title,
  children,
}: {
  titleId: string;
  number: string;
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="section-intro">
      <p className="section-kicker">
        <span>{number}</span>
        {eyebrow}
      </p>
      <h2 className="section-title" id={titleId}>{title}</h2>
      <p className="section-description">{children}</p>
    </div>
  );
}

function Index() {
  const gallerySectionRef = useRef<HTMLElement>(null);
  const {
    activeTrack,
    isPlaying,
    autoplayBlocked,
    volume,
    errors,
    registerPlayer,
    playTrack,
    toggleTrack,
    toggleActive,
    setVolume,
    reportError,
  } = useKeepsakeAudio({ gallerySectionRef });

  const handleGalleryCta = () => {
    document.getElementById("memories")?.scrollIntoView({ behavior: "smooth", block: "start" });
    playTrack("gallery");
  };

  return (
    <div className="site-shell">
      <main>
        <section className="hero" id="top" aria-labelledby="hero-title">
          <div className="hero-wash hero-wash-one" aria-hidden="true" />
          <div className="hero-wash hero-wash-two" aria-hidden="true" />

          <header className="site-header">
            <a className="wordmark" href="#top" aria-label="Back to the beginning">
              <span className="wordmark-mark">S</span>
              <span className="wordmark-copy">
                <span>For Savitha</span>
                <span>A little keepsake</span>
              </span>
            </a>
            <nav className="site-nav" aria-label="Keepsake sections">
              {navigation.map((item, index) => (
                <a href={item.href} key={item.href}>
                  <span>0{index + 1}</span>
                  {item.label}
                </a>
              ))}
            </nav>
          </header>

          <div className="hero-inner">
            <div className="hero-copy">
              <p className="eyebrow hero-eyebrow">A little note for my favourite person</p>
              <p className="hero-dedication">For Savitha, with all my love</p>
              <h1 id="hero-title">
                <span>A new year,</span>
                <span className="hero-title-italic">with you</span>
                <span>in every chapter.</span>
              </h1>
              <p className="hero-description">
                A soft place for all the words I want to carry into this year — and all the little moments I never want to forget.
              </p>
              <div className="hero-actions">
                <a className="button-primary" href="#letter">
                  Open your letter
                  <ArrowDown size={17} strokeWidth={1.5} aria-hidden="true" />
                </a>
                <span className="hero-greeting">
                  Happy New Year, ma <span aria-hidden="true">🩶</span>
                </span>
              </div>
            </div>

            <div className="hero-art" aria-hidden="true">
              <div className="hero-orbit hero-orbit-one" />
              <div className="hero-orbit hero-orbit-two" />
              <div className="hero-postcard">
                <div className="postcard-inner">
                  <div className="postcard-topline">
                    <span>FOR MY FAVOURITE PERSON</span>
                    <span>2027</span>
                  </div>
                  <div className="postcard-center">
                    <span className="postcard-initial">S</span>
                    <span className="postcard-small-heart">♡</span>
                  </div>
                  <div className="postcard-bottomline">
                    <span>for every chapter</span>
                    <span>still to come</span>
                  </div>
                </div>
              </div>
              <Heart className="floating-heart floating-heart-one" size={25} strokeWidth={1.1} />
              <Heart className="floating-heart floating-heart-two" size={17} strokeWidth={1.2} />
              <Sparkles className="floating-sparkle" size={30} strokeWidth={1} />
              <div className="botanical" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>

          <div className="hero-bottom">
            <span>01 — 05</span>
            <span className="hero-scroll-note">
              Take your time <ArrowDown size={14} strokeWidth={1.3} aria-hidden="true" />
            </span>
            <span>Made with love</span>
          </div>
        </section>

        <section className="section letter-section" id="letter" aria-labelledby="letter-title">
          <Reveal>
            <SectionIntro titleId="letter-title" number="01" eyebrow="The letter" title="Some things are better said slowly.">
              A few words for the year ahead, and for the person who makes every chapter feel a little more like home.
            </SectionIntro>
          </Reveal>

          <div className="letter-layout">
            <Reveal className="letter-paper-wrap">
              <article className="letter-paper paper-texture" aria-label="A New Year letter for Savitha">
                <div className="letter-paper-header">
                  <span>FOR SAVITHA</span>
                  <span>WITH ALL MY LOVE</span>
                </div>
                <div className="letter-seal" aria-hidden="true">
                  <Heart size={21} strokeWidth={1.2} />
                </div>
                <p className="letter-salutation">{letterSalutation}</p>
                <div className="letter-body">
                  {letterParagraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
                <div className="letter-signature">
                  <span>Always here for you, ma.</span>
                  <span className="signature-line" aria-hidden="true" />
                </div>
              </article>
            </Reveal>

            <Reveal className="letter-aside" delay={120}>
              <div className="letter-aside-note">
                <span className="aside-note-mark" aria-hidden="true">“</span>
                <p>Whatever this year brings, you won’t have to face it alone.</p>
                <span className="aside-note-caption">A promise to carry with you</span>
              </div>
              <AudioPlayer
                id="wishes"
                title="A little music for this letter"
                fileName={audioTracks["wishes"].fileName}
                src={audioTracks["wishes"].src}
                isActive={activeTrack === "wishes"}
                isPlaying={isPlaying}
                volume={volume}
                hasError={Boolean(errors.wishes)}
                onTogglePlay={toggleTrack}
                onVolumeChange={setVolume}
                onError={reportError}
                registerPlayer={registerPlayer}
              />
              <p className="audio-note">Press play only if you’d like a little company while you read.</p>
            </Reveal>
          </div>
        </section>

        <section className="section story-section" id="story" aria-labelledby="story-title">
          <Reveal>
            <SectionIntro titleId="story-title" number="02" eyebrow="Our story" title="The best things become part of our story.">
              Some beginnings are ordinary on the outside, and quietly life-changing on the inside.
            </SectionIntro>
          </Reveal>

          <div className="story-layout">
            <Reveal className="story-lead">
              <p className="story-lead-quote">It all started during our MBA days in Kanchipuram...</p>
              <p className="story-lead-copy">
                College became a collection of countless memories — little conversations, familiar laughter, and moments that still feel close.
              </p>
              <span className="story-handnote">and somehow, you became family</span>
            </Reveal>

            <div className="timeline">
              <Reveal delay={100}>
                <article className="timeline-item">
                  <div className="timeline-marker" aria-hidden="true">01</div>
                  <div className="timeline-card">
                    <p className="timeline-date">The beginning</p>
                    <h3>Our MBA days</h3>
                    <p>
                      Kanchipuram gave us the first pages of a friendship that turned college into a collection of countless memories.
                    </p>
                  </div>
                </article>
              </Reveal>
              <Reveal delay={180}>
                <article className="timeline-item">
                  <div className="timeline-marker" aria-hidden="true">02</div>
                  <div className="timeline-card timeline-card-special">
                    <p className="timeline-date"><time dateTime="2024-01-22">January 22, 2024</time></p>
                    <h3>Your first visit to my home</h3>
                    <p>
                      Your first visit to my home. We spent the day together, sharing our hearts, secrets, and feelings we had never dared to tell anyone. No judgments, just two hearts feeling safe, understood, and loved. A day I'll cherish forever.
                    </p>
                    <span className="timeline-card-footnote"><Heart size={14} strokeWidth={1.3} aria-hidden="true" /> A day I’ll cherish forever</span>
                  </div>
                </article>
              </Reveal>
            </div>
          </div>
        </section>

        <section className="section little-things-section" id="little-things" aria-labelledby="little-things-title">
          <Reveal>
            <SectionIntro titleId="little-things-title" number="03" eyebrow="Little things" title="The things I love about you.">
              Not just the big, unforgettable moments — the quiet ways you make life warmer, too.
            </SectionIntro>
          </Reveal>

          <div className="notes-grid">
            {littleThings.map((thing, index) => (
              <Reveal key={thing} delay={index * 60}>
                <article className="love-note">
                  <div className="love-note-topline">
                    <span>0{index + 1}</span>
                    <Heart size={16} strokeWidth={1.2} aria-hidden="true" />
                  </div>
                  <h3>{thing}</h3>
                </article>
              </Reveal>
            ))}
            <Reveal className="love-note-wide-wrap" delay={320}>
              <aside className="love-note-wide">
                <Sparkles size={22} strokeWidth={1.2} aria-hidden="true" />
                <p>Even your anger comes from a place of love and concern.</p>
                <span>and I see the love in it</span>
              </aside>
            </Reveal>
          </div>
        </section>

        <section className="section memories-section" id="memories" ref={gallerySectionRef} aria-labelledby="memories-title">
          <Reveal>
            <div className="gallery-heading-row">
              <SectionIntro titleId="memories-title" number="04" eyebrow="Memories" title="A little gallery of us.">
                Twenty-seven little places for the moments that made us, us — each photograph with its own place in our story.
              </SectionIntro>
              <span className="gallery-count">{memories.length}<br /><span>memories</span></span>
              </div>
          </Reveal>

          <Reveal delay={100}>
            <AudioPlayer
              id="gallery"
              title="For all the memories still to come"
              fileName={audioTracks["gallery"].fileName}
              src={audioTracks["gallery"].src}
              isActive={activeTrack === "gallery"}
              isPlaying={isPlaying}
              volume={volume}
              hasError={Boolean(errors.gallery)}
              onTogglePlay={toggleTrack}
              onVolumeChange={setVolume}
              onError={reportError}
              registerPlayer={registerPlayer}
            />
          </Reveal>

          <Reveal delay={160}>
            <MemoryGallery />
          </Reveal>
        </section>

        <section className="closing-section" aria-labelledby="closing-title">
          <div className="closing-decoration closing-decoration-one" aria-hidden="true" />
          <div className="closing-decoration closing-decoration-two" aria-hidden="true" />
          <Reveal className="closing-inner">
            <p className="eyebrow">05 / Always us</p>
            <Heart className="closing-heart" size={28} strokeWidth={1.1} aria-hidden="true" />
            <h2 id="closing-title">Whatever this year brings, you won’t have to face it alone.</h2>
            <p className="closing-copy">Here’s to another year of little moments, big dreams, and us.</p>
            <div className="closing-actions">
              <a className="button-primary" href="#memories">
                Revisit our memories
                <ArrowRight size={17} strokeWidth={1.5} aria-hidden="true" />
              </a>
              <button type="button" className="button-quiet" onClick={handleGalleryCta}>
                <Music2 size={16} strokeWidth={1.5} aria-hidden="true" />
                Play the gallery song
              </button>
            </div>
            <p className="closing-audio-note">Scroll through the gallery to hear the gallery song.</p>
          </Reveal>
        </section>
      </main>

      <FloatingAudioBar
        activeTrack={activeTrack}
        isPlaying={isPlaying}
        autoplayBlocked={autoplayBlocked}
        volume={volume}
        onTogglePlay={toggleActive}
        onVolumeChange={setVolume}
      />

      <footer className="site-footer">
        <span>For Savitha, with all my love</span>
        <span>Happy New Year, ma 🩶</span>
      </footer>
    </div>
  );
}
