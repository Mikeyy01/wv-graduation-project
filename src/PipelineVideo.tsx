export type VideoFormat = "16:9" | "9:16" | "1:1";

// Representative placements, not a platform's only accepted format.
export const destinationFormats: Record<
  string,
  { ratio: VideoFormat; placement: string }
> = {
  youtube: { ratio: "9:16", placement: "Shorts" },
  facebook: { ratio: "1:1", placement: "Feed" },
  instagram: { ratio: "9:16", placement: "Reels" },
  tiktok: { ratio: "9:16", placement: "Vertical" },
  snapchat: { ratio: "9:16", placement: "Stories" },
  rumble: { ratio: "16:9", placement: "Video" },
  spotify: { ratio: "16:9", placement: "Episodes" },
  msn: { ratio: "16:9", placement: "Video" },
  tubi: { ratio: "16:9", placement: "TV" },
  roku: { ratio: "16:9", placement: "TV" },
  "prime-video": { ratio: "16:9", placement: "TV" },
  "fire-tv": { ratio: "16:9", placement: "TV" },
  "samsung-tv": { ratio: "16:9", placement: "TV" },
};

/** A lightweight video-player symbol with true frame proportions. */
export function PipelineVideo({
  ratio,
  source = false,
}: {
  ratio: VideoFormat;
  source?: boolean;
}) {
  const [width, height] =
    ratio === "9:16" ? [24.75, 44] : ratio === "1:1" ? [36, 36] : [52, 29.25];
  return (
    <g className="pipeline-video" data-format={ratio}>
      <g className="pipeline-video-body">
        <rect
          className="pipeline-video-screen"
          x={-width / 2}
          y={-height / 2}
          width={width}
          height={height}
          rx={4}
        />
        <path className="pipeline-video-play" d="M -3 -6 L 6 -1 L -3 4 Z" />
        {source ? (
          <path
            className="pipeline-video-track"
            d={`M ${-width / 2 + 6} ${height / 2 - 5} h ${width - 12}`}
          />
        ) : (
          <g className="pipeline-video-captions">
            <path d={`M ${-width / 2 + 5} ${height / 2 - 8} h ${width - 10}`} />
            <path d={`M ${-width / 2 + 7} ${height / 2 - 5} h ${width - 14}`} />
          </g>
        )}
      </g>
    </g>
  );
}
