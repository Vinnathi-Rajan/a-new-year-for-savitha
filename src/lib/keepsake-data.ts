/**
 * Central media manifest for Savitha's keepsake.
 *
 * Photos: replace `src: null` with a public URL such as
 * `/media/memories/01.jpg`, or with a Lovable CDN asset URL. The supplied
 * archive was not available in this project, so all 30 slots intentionally
 * remain neutral placeholders. Slots 01–28 are ready for the original photos;
 * slots 29–30 are ready for two more memories.
 *
 * Audio: replace each `src: null` with a compatible public audio URL. Keep
 * `fileName` as the original upload name so the mapping stays easy to find.
 * No audio is invented or bundled here.
 */

export type AudioTrackId = "wishes" | "gallery";

export interface AudioTrack {
  src: string | null;
  fileName: string;
}

export const audioTracks: Record<AudioTrackId, AudioTrack> = {
  wishes: {
    src: null,
    fileName: "midiiii.mp3.mp4",
  },
  gallery: {
    src: null,
    fileName: "gallery song.mpeg",
  },
};

export interface Memory {
  id: number;
  fileName: string;
  src: string | null;
  ratio: string;
}

const memoryRatios = ["4 / 5", "1 / 1", "4 / 3", "3 / 4", "4 / 5", "1 / 1"] as const;

export const memories: Memory[] = Array.from({ length: 30 }, (_, index) => {
  const number = String(index + 1).padStart(2, "0");

  return {
    id: index + 1,
    fileName: `${number}.jpg`,
    src: null,
    ratio: memoryRatios[index % memoryRatios.length] ?? "4 / 5",
  };
});

export const letterSalutation = "Happy new year ma🩶🫂💋";

export const letterParagraphs = [
  "Another year is beginning, and all I wish is to have you beside me through every little chapter it brings...",
  "I want us to make memories that we will smile about years later, laugh over the silliest things, take care of each other in ways words cannot explain, and love each other a little deeper than yesterday.",
  "I don't wish for a perfect year, I wish for a year that is gentle with us, gives us reasons to smile and turns all those little dreams we've been carrying into beautiful realities🫂💯 Whatever last year left unfinished, whatever tomorrow brings, I genuinely hope this year writes a happier story for us🩶",
  "And please, never let a difficult day make you question whether you have someone to lean on🫂",
  "Love you endlessly 🩶🌎🫂💋🧿",
];

export const littleThings = [
  "Your endless care for me",
  "The efforts you make just to see me smile, even when things aren't easy",
  "The way you stand by me",
  "The way you correct me when I'm losing my way",
  "The unconditional love you give me",
];
