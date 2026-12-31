/**
 * Central media manifest for Savitha's keepsake.
 *
 * Photos: 27 memories in `/media/memories/01.jpg` through `27.jpg`.
 * Audio: wishes track (`/media/audio/wishes-track.m4a`) and
 * gallery track (`/media/audio/gallery-song.mp3`).
 */

export type AudioTrackId = "wishes" | "gallery";

export interface AudioTrack {
  src: string;
  fileName: string;
}

export const audioTracks: Record<AudioTrackId, AudioTrack> = {
  wishes: {
    src: "/media/audio/wishes-track.m4a",
    fileName: "midiiii.mp3.mp4",
  },
  gallery: {
    src: "/media/audio/gallery-song.mp3",
    fileName: "gallery song.mpeg",
  },
};

export interface Memory {
  id: number;
  fileName: string;
  src: string;
  ratio: string;
}

const memoryRatios = ["4 / 5", "1 / 1", "4 / 3", "3 / 4", "4 / 5", "1 / 1"] as const;

export const memories: Memory[] = Array.from({ length: 27 }, (_, index) => {
  const number = String(index + 1).padStart(2, "0");

  return {
    id: index + 1,
    fileName: `${number}.jpg`,
    src: `/media/memories/${number}.jpg`,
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
