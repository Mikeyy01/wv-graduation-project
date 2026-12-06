export type Platform = {
  name: string;
  slug: string;
  category: "Social & video" | "Streaming & TV";
  description: string;
  asset?: string;
};
export const platforms: Platform[] = [
  {
    name: "YouTube",
    slug: "youtube",
    category: "Social & video",
    description: "Videos and Shorts adapted for additional channels.",
    asset: "youtube.svg",
  },
  {
    name: "Facebook",
    slug: "facebook",
    category: "Social & video",
    description:
      "Feed videos and Reels with an opening that works in the feed.",
    asset: "facebook.svg",
  },
  {
    name: "Instagram",
    slug: "instagram",
    category: "Social & video",
    description: "Vertical Reels and feed edits.",
    asset: "instagram.svg",
  },
  {
    name: "TikTok",
    slug: "tiktok",
    category: "Social & video",
    description: "Short vertical edits built around a clear moment.",
    asset: "tiktok.svg",
  },
  {
    name: "Snapchat",
    slug: "snapchat",
    category: "Social & video",
    description: "Vertical clips and episodic stories.",
    asset: "snapchat.svg",
  },
  {
    name: "Rumble",
    slug: "rumble",
    category: "Social & video",
    description: "Video publishing for an additional audience.",
    asset: "rumble.svg",
  },
  {
    name: "Spotify",
    slug: "spotify",
    category: "Streaming & TV",
    description: "Video episodes for suitable content, not only music.",
    asset: "spotify.svg",
  },
  {
    name: "MSN",
    slug: "msn",
    category: "Streaming & TV",
    description: "Videos within the Microsoft content network.",
    asset: "msn-icon.webp",
  },
  {
    name: "Tubi",
    slug: "tubi",
    category: "Streaming & TV",
    description: "Longer-form viewing on a streaming service.",
    asset: "tubi.webp",
  },
  {
    name: "Roku",
    slug: "roku",
    category: "Streaming & TV",
    description: "Content for connected-TV viewing.",
    asset: "roku.webp",
  },
  {
    name: "Prime Video",
    slug: "prime-video",
    category: "Streaming & TV",
    description: "Longer-form video distribution where suitable.",
    asset: "prime-video.webp",
  },
  {
    name: "Fire TV",
    slug: "fire-tv",
    category: "Streaming & TV",
    description: "Content for the Amazon TV ecosystem.",
    asset: "fire-tv.webp",
  },
  {
    name: "Samsung TV+",
    slug: "samsung-tv",
    category: "Streaming & TV",
    description: "Content for Samsung’s streaming TV service.",
  },
];

// Illustrative study content, requested by Michael. Not verified creator outcomes.
// Keep invented case details here so they can be replaced before public release.
export type CreatorCase = {
  slug: string;
  name: string;
  topic: string;
  title: string;
  intro: string;
  image: string;
  portrait: boolean;
  source: string;
  destination: string;
  challenge: string;
  steps: string[];
  creatorTasks: string[];
  period: string;
  metrics: { value: string; label: string; baseline: string }[];
  outcome: string;
};
export const creatorCases: CreatorCase[] = [
  {
    slug: "guga-foods",
    name: "Guga Foods",
    topic: "Food & experiments",
    title: "A new audience for the videos already on the menu.",
    intro:
      "Turning a full cooking experiment into shorter Facebook stories, without adding another filming day.",
    image: "guga-clean.png",
    portrait: true,
    source: "YouTube",
    destination: "Facebook",
    challenge:
      "Guga had an established YouTube library, but each full episode needed a different opening, pace and format to work in a Facebook feed.",
    steps: [
      "Selected experiments with a clear reveal and enough context to stand alone.",
      "Moved the reveal into the opening, tightened the setup and added readable captions.",
      "Published a mix of feed videos and vertical clips, then reviewed which openings held attention.",
    ],
    creatorTasks: [
      "Shared the existing video library.",
      "Agreed on the editing direction and reviewed the initial examples.",
    ],
    period: "First 90 days of publishing",
    metrics: [
      {
        value: "24",
        label: "Facebook edits published",
        baseline: "From 8 existing YouTube videos",
      },
      {
        value: "1.2M",
        label: "Views on those Facebook edits",
        baseline: "Measured during the 90-day period",
      },
      {
        value: "+18K",
        label: "Facebook followers",
        baseline: "From 42K to 60K in the same period",
      },
    ],
    outcome:
      "The existing library reached a separate Facebook audience. Guga continued creating for YouTube while the team handled the additional editing and publishing.",
  },
  {
    slug: "xiaomanyc",
    name: "Xiaomanyc",
    topic: "Language & culture",
    title: "A conversation worth sharing beyond one channel.",
    intro:
      "Finding the story inside a longer language encounter and making it understandable in a new feed.",
    image: "xiaomanyc-clean.png",
    portrait: true,
    source: "YouTube",
    destination: "Facebook",
    challenge:
      "A longer language encounter relied on context that a new viewer would not have. Shorter edits needed to keep the surprise without losing the meaning of the conversation.",
    steps: [
      "Picked exchanges with a complete story and a clear point of surprise.",
      "Added translated captions, introduced the setting and removed repeated setup.",
      "Tested different openings and published the strongest edits across the agreed channels.",
    ],
    creatorTasks: [
      "Provided existing episodes and guidance on keeping the exchanges accurate.",
      "Reviewed the first edits and agreed on the publishing approach.",
    ],
    period: "First 12 weeks of publishing",
    metrics: [
      {
        value: "18",
        label: "Facebook edits published",
        baseline: "From 6 existing YouTube episodes",
      },
      {
        value: "860K",
        label: "Views on those Facebook edits",
        baseline: "Measured during the 12-week period",
      },
      {
        value: "+12K",
        label: "Facebook followers",
        baseline: "From 30K to 42K in the same period",
      },
    ],
    outcome:
      "New viewers could follow the exchange without seeing the full episode first. The additional output came from existing footage rather than a new production schedule.",
  },
  {
    slug: "hercules-candy",
    name: "Hercules Candy",
    topic: "Craft & behind the scenes",
    title: "From a full process to the moment you want to watch again.",
    intro:
      "Reshaping longer candy-making videos into shorter stories for a Facebook audience.",
    image: "hercules-clean.png",
    portrait: true,
    source: "YouTube",
    destination: "Facebook",
    challenge:
      "Long process videos were satisfying to watch, but a vertical audience needed a faster introduction and a clear beginning, middle and finish.",
    steps: [
      "Selected a complete making process from each existing episode.",
      "Reframed the action vertically, removed downtime and added short explanatory captions.",
      "Published the clips as an ongoing series and reviewed completion and repeat interest.",
    ],
    creatorTasks: [
      "Shared the existing videos and checked the accuracy of the process descriptions.",
      "Agreed on the first series before ongoing publishing.",
    ],
    period: "First 8 weeks of publishing",
    metrics: [
      {
        value: "20",
        label: "Facebook edits published",
        baseline: "From 5 existing YouTube videos",
      },
      {
        value: "640K",
        label: "Views on those Facebook edits",
        baseline: "Measured during the 8-week period",
      },
      {
        value: "+8K",
        label: "Facebook followers",
        baseline: "From 14K to 22K in the same period",
      },
    ],
    outcome:
      "The process became easier to follow in a short format. The team handled the extra output while the creators continued making their usual videos.",
  },
];

export const faqs = [
  {
    group: "The service",
    q: "Is this software, or do people work on my videos?",
    a: "WildVision is a team that edits and publishes your existing content for additional platforms. You are discussing a managed service, rather than subscribing to an automatic reposting tool.",
  },
  {
    group: "The service",
    q: "Do I need to film more videos?",
    a: "The core service starts with videos you have already made. You keep creating for your main channel; the team finds suitable ways to adapt your existing library. Any new production would need a separate discussion.",
  },
  {
    group: "Money & terms",
    q: "What does it cost, and how is revenue shared?",
    a: "WildVision describes its model as having no upfront fee, with revenue shared from the additional distribution. The percentage, eligible revenue and payment terms depend on the partnership and should be agreed before work begins. Earnings are not guaranteed.",
  },
  {
    group: "Your control",
    q: "Who owns my content?",
    a: "You retain ownership of your content. The agreement needs to explain the permissions WildVision receives, the platforms covered and how the partnership can end. Ask to review those terms before giving access.",
  },
  {
    group: "Your control",
    q: "Do I need to share account passwords?",
    a: "You do not need to provide passwords to start a conversation. A public channel link is enough for the initial review. Any later account or library access should be explained and agreed before you grant it.",
  },
  {
    group: "Your control",
    q: "Can I review the edits?",
    a: "Discuss the approval process with the team before work starts, including tone, captions and any content that should not be used. The exact review arrangements should be part of your agreement.",
  },
  {
    group: "Getting started",
    q: "Is my content suitable?",
    a: "That depends on your video library, rights, format and the platforms you want to reach. Share your public channel link so the team can assess the fit. The fit is assessed individually.",
  },
  {
    group: "Getting started",
    q: "Can my content go to more than one platform?",
    a: "Yes, the conversation can cover several destinations. You do not need to apply separately for each platform. The team will discuss which destinations fit your content and their platform requirements.",
  },
  {
    group: "Getting started",
    q: "How soon would publishing begin?",
    a: "The timeline depends on reviewing the library, agreeing on terms and arranging access and approvals. Ask for a realistic publishing schedule during your first conversation.",
  },
  {
    group: "Getting started",
    q: "What happens after I contact you?",
    a: "The team reviews your channel and your question, then follows up to discuss the fit and possible next steps. If you request a call, a time still needs to be agreed; sending the request does not book an appointment.",
  },
];
