export type VideoExample = {
  slug: string;
  creator: string;
  title: string;
  youtubeId: string;
  facebookId: string;
  originalDuration: string;
  editDuration: string;
  start: number;
  moment: string;
  ratio: string;
  excerpts: [string, string, string];
  changes: string[];
};

// Public uploads checked in the players on December 6, 2026.
// These media records are separate from the illustrative case-study metrics.
export const videoExamples: VideoExample[] = [
  {
    slug: "guga-foods",
    creator: "Guga Foods",
    title: "The one-month steak experiment",
    youtubeId: "VN-vIaLdlsM",
    facebookId: "2199428444281015",
    originalDuration: "11:52",
    editDuration: "9:47",
    start: 0,
    moment: "Compare the opening sequence with Guga and Chef Rush.",
    ratio: "1 / 1",
    excerpts: ["0:10–0:18", "1:30–1:38", "5:00–5:08"],
    changes: [
      "The landscape footage sits inside a square Facebook presentation.",
      "Large on-screen captions help explain the action in the feed.",
      "The Facebook version runs 9:47, compared with the 11:52 YouTube upload.",
    ],
  },
  {
    slug: "xiaomanyc",
    creator: "Xiaomanyc",
    title: "The nail salon conversation",
    youtubeId: "XdSLJnnRDN4",
    facebookId: "1122219694152360",
    originalDuration: "10:28",
    editDuration: "3:04",
    start: 0,
    moment: "Look for the same nail salon conversation in both openings.",
    ratio: "9 / 16",
    excerpts: ["0:12–0:20", "1:05–1:13", "2:05–2:13"],
    changes: [
      "The Facebook edit isolates the nail salon exchange from a longer outing.",
      "A vertical crop brings the conversation closer on a phone screen.",
      "A headline and translated captions give a new viewer the context.",
    ],
  },
  {
    slug: "hercules-candy",
    creator: "Hercules Candy",
    title: "The accidental orange candy recipe",
    youtubeId: "xjxbpuUL_yQ",
    facebookId: "3888896581266184",
    originalDuration: "20:52",
    editDuration: "5:00",
    start: 150,
    moment:
      "Start at 2:30 in the original to compare the pouring and coloring sequence.",
    ratio: "3 / 4",
    excerpts: ["0:34–0:42", "1:55–2:03", "3:40–3:48"],
    changes: [
      "The Facebook version condenses the longer candy-making process into five minutes.",
      "A taller frame focuses on the candy and the hands doing the work.",
      "The original keeps more preparation, conversation and process detail.",
    ],
  },
];

export const youtubeUrl = (v: VideoExample) =>
  `https://www.youtube.com/watch?v=${v.youtubeId}${v.start ? `&t=${v.start}s` : ""}`;
export const facebookUrl = (v: VideoExample) =>
  `https://www.facebook.com/reel/${v.facebookId}/`;
