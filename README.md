# A New Year for Savitha

Build a premium, cute, aesthetic, emotionally rich New Year best-friend wishing website for a client named Savitha. This is a personal one-page experience, not a generic business landing page. Make it polished, responsive, mobile-first, accessible, with elegant motion and excellent typography.

VISUAL DIRECTION:
- Editorial luxury meets warm friendship scrapbook: soft ivory/cream background, muted rose, dusty mauve, warm taupe, subtle champagne-gold accents, deep espresso text.
- Use refined serif display typography paired with clean sans-serif body. Plenty of whitespace, delicate borders, soft shadows, subtle grain/paper texture, tasteful sparkles/hearts, restrained floral details. Avoid childish overload, neon gradients, generic template look.
- Cinematic opening screen with a small eyebrow "A little note for my favourite person", large headline "A new year, with you in every chapter.", supporting copy and an elegant CTA "Open your letter". Include subtle floating particles/heart details.
- A tiny top nav or progress indicator for "Letter", "Our story", "Little things", "Memories".
- Make every section feel thoughtfully art-directed and cohesive.

CONTENT / STORY:
1) Hero / entry screen: "For Savitha, with all my love" and "Happy New Year, ma 🩶". Provide CTA to open the letter. A soft optional intro audio toggle if audio available; avoid autoplay with sound.
2) Letter/wishes section: show this exact client message as beautifully typeset letter, split into readable paragraphs while retaining all wording and emojis:
"Happy new year ma🩶🫂💋Another year is beginning, and all I wish is to have you beside me through every little chapter it brings...I want us to make memories that we will smile about years later, laugh over the silliest things, take care of each other in ways words cannot explain, and love each other a little deeper than yesterday. I don't wish for a perfect year, I wish for a year that is gentle with us, gives us reasons to smile and turns all those little dreams we've been carrying into beautiful realities🫂💯 Whatever last year left unfinished, whatever tomorrow brings, I genuinely hope this year writes a happier story for us🩶 And please, never let a difficult day make you question whether you have someone to lean on🫂Love you endlessly 🩶🌎🫂💋🧿"
Add tasteful letter styling, paper-like card, signature area "Always here for you, ma." Do not invent sender name.
3) Our story / friendship milestones. Include: "It all started during our MBA days in Kanchipuram..." and a line about college becoming a collection of countless memories. Include date memory "January 22, 2024" with the first visit to home and a day spent together sharing feelings they hesitated to tell anyone; phrase sensitively and concise: "Your first visit to my home. We spent the day together, sharing our hearts, secrets, and feelings we had never dared to tell anyone. No judgments, just two hearts feeling safe, understood, and loved. A day I'll cherish forever." Add visual timeline / memory card.
4) What I love about you: present selected loving notes as elegant cards or handwritten annotations: "Your endless care for me"; "The efforts you make just to see me smile, even when things aren't easy"; "The way you stand by me"; "The way you correct me when I'm losing my way"; "The unconditional love you give me". Include the thought "Even your anger comes from a place of love and concern." Do not overstate beyond this supplied wording.
5) Memories gallery: build a beautiful masonry/editorial photo gallery suitable for 30 photos, with lightbox, next/previous, keyboard navigation, touch swipe, graceful loading, lazy loading, and responsive layout. Include 30 image slots/data-driven array, use real images when provided later; do NOT generate fake photos or stock photos. If only some files are available, placeholders should be elegant neutral placeholders and easy to replace. Gallery section has its own dedicated audio player for the gallery song. Do not use the wishes audio here.
6) Closing section: "Whatever this year brings, you won't have to face it alone." and "Here's to another year of little moments, big dreams, and us." CTA to revisit memories / play gallery track.

AUDIO REQUIREMENTS:
- Two separate audio tracks, assigned as follows:
  - Wishes/letter page audio: file named "midiiii.mp3.mp4" (or whatever actual compatible version is attached). Add compact elegant player near letter section and keep it independent.
  - Gallery section audio: file named "gallery song.mpeg". Add dedicated player in gallery section.
- Both players must be independent, with play/pause, seek/progress, duration, volume if feasible, and graceful error handling. Do not autoplay. Do not allow both to play simultaneously: starting one should pause the other.
- If the uploaded files aren't available in this project yet, implement audio paths as easy-to-replace constants and show a subtle "audio will be added" state rather than a broken player. Do not invent audio content.

IMPORTANT MEDIA UPLOAD STATUS:
The user supplied a ZIP with 28 photos and two audio files. Upload of the ZIP to Lovable asset storage failed in this runtime, so no media file is currently attached. Build the site architecture and leave media slots ready. Make it straightforward to add the actual 28 photos (and expand to 30) and two audio tracks later. Keep file names / media mapping documented in code comments or an assets manifest.

TECHNICAL:
- Use React + TypeScript + Tailwind/shadcn from default Lovable stack. Build reusable sections/components and robust responsive layout.
- Implement audio synchronization via shared playback state or refs. Keep browser limitations in mind.
- Gallery uses a data-driven array of 30 items. Use filenames/placeholders in one centralized manifest. Support adding/removing images without touching layout.
- Use lucide icons sparingly; semantic HTML, accessible labels, focus rings, reduced-motion support.
- Optimize images, no unnecessary huge animation libraries. Use CSS motion.
- SEO title "Happy New Year, Savitha — A Letter for You", appropriate description and OG metadata.
- Deliver a complete working preview.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/2de3f13a-1903-4310-8fa3-7b8a7e720793).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
