import { useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight, Captions, Crop, Scissors, Upload } from "lucide-react";
import { PlatformLogo } from "./components";
import { WolfMark } from "./WolfMark";
import { LoopClip, VideoPlayer } from "./LoopVideo";
import { facebookUrl, youtubeUrl } from "./videoData";
import type { VideoExample } from "./videoData";
import "./horizontal-pipeline.css";

export function HorizontalPipeline({
  example,
  large = false,
}: {
  example: VideoExample;
  large?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<{
    width: number;
    height: number;
    paths: string[];
  }>({ width: 1, height: 1, paths: [] });
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const measure = () => {
      const box = el.getBoundingClientRect();
      const source = el
        .querySelector(
          ".horizontal-source .horizontal-preview, .horizontal-source .original-preview, .horizontal-source .loop-stage",
        )!
        .getBoundingClientRect();
      const team = el
        .querySelector(".horizontal-team-mark")!
        .getBoundingClientRect();
      const point = (r: DOMRect, side: "left" | "right") => ({
        x: r[side] - box.left,
        y: r.top + r.height / 2 - box.top,
      });
      const curve = (
        a: { x: number; y: number },
        b: { x: number; y: number },
      ) => {
        const mid = (a.x + b.x) / 2;
        return `M${a.x},${a.y} C${mid},${a.y} ${mid},${b.y} ${b.x},${b.y}`;
      };
      const cards = Array.from(
        el.querySelectorAll(".horizontal-output .horizontal-preview"),
      ).map((node) => node.getBoundingClientRect());
      const origin = point(team, "right");
      const msnLabel = el
        .querySelector(".horizontal-output--msn")!
        .getBoundingClientRect();
      const gapY = (cards[1].bottom + msnLabel.top) / 2 - box.top;
      const gapStart = cards[1].left - box.left - 10;
      const bendX = (origin.x + gapStart) / 2;
      const routed = cards.map((card, index) => {
        const end = point(card, "left");
        if (index !== 0) return curve(origin, end);
        // The tall preview sits beyond the two shorter ones. Its branch flows
        // through their open middle gap rather than around a video card.
        const targetY = Math.max(
          card.top - box.top + 24,
          Math.min(gapY, card.bottom - box.top - 24),
        );
        return `M${origin.x},${origin.y} C${bendX},${origin.y} ${bendX},${gapY} ${gapStart},${gapY} C${gapStart + 70},${gapY - 5} ${end.x - 45},${targetY + 5} ${end.x},${targetY}`;
      });
      setLines({
        width: box.width,
        height: box.height,
        paths: [curve(point(source, "right"), point(team, "left")), ...routed],
      });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    Array.from(el.children).forEach((n) => ro.observe(n));
    measure();
    return () => ro.disconnect();
  }, [example.slug]);
  const prefix =
    example.slug === "guga-foods"
      ? "guga"
      : example.slug === "xiaomanyc"
        ? "xiao"
        : "candy";
  return (
    <div
      ref={root}
      className={`horizontal-pipeline ${large ? "horizontal-pipeline--large" : ""}`}
      aria-label={`${example.creator}: original video, our editing team, and platform formats`}
    >
      <svg
        className="horizontal-connections"
        viewBox={`0 0 ${lines.width} ${lines.height}`}
        aria-hidden="true"
      >
        {lines.paths.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </svg>
      <div className="horizontal-source">
        {example.slug === "guga-foods" ? (
          <>
            <div className="horizontal-platform">
              <PlatformLogo name="YouTube" small />
              <strong>Original video</strong>
            </div>
            <a
              className="horizontal-preview"
              href={youtubeUrl(example)}
              target="_blank"
              rel="noreferrer"
              aria-label={`${example.creator} original on YouTube (new tab)`}
            >
              <LoopClip
                file="guga-youtube-1"
                label={`${example.creator} original video`}
                ratio="16 / 9"
                showControls={false}
              />
              <ArrowUpRight className="horizontal-open" size={21} />
            </a>
          </>
        ) : (
          <VideoPlayer example={example} platform="YouTube" compact />
        )}
      </div>
      <div className="horizontal-team">
        <div className="horizontal-team-mark">
          <WolfMark />
        </div>
        <h3>Our team</h3>
        <ul>
          {[
            [Scissors, "Find the story & recut"],
            [Captions, "Add context & captions"],
            [Crop, "Adapt the format"],
            [Upload, "Publish & review"],
          ].map(([Icon, label]) => {
            const Tool = Icon as typeof Scissors;
            return (
              <li key={String(label)}>
                <Tool size={17} />
                <span>{String(label)}</span>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="horizontal-outputs">
        {[
          { name: "TikTok", ratio: "9 / 16", clip: 2 },
          { name: "Facebook", ratio: example.ratio, clip: 1 },
          { name: "MSN", ratio: "16 / 9", clip: 3 },
        ].map((dest) => (
          <div
            className={`horizontal-output horizontal-output--${dest.name.toLowerCase()}`}
            key={dest.name}
          >
            <div className="horizontal-platform">
              <PlatformLogo name={dest.name} small />
              <strong>{dest.name}</strong>
            </div>
            <a
              className="horizontal-preview"
              href={facebookUrl(example)}
              target="_blank"
              rel="noreferrer"
              aria-label={`View source Facebook post for ${dest.name} preview (new tab)`}
            >
              <LoopClip
                file={
                  example.slug === "guga-foods"
                    ? `guga-preview-${dest.name.toLowerCase()}`
                    : `${prefix}-facebook-${dest.clip}`
                }
                label={`${example.creator} ${dest.name} format preview`}
                ratio={dest.ratio}
                showControls={false}
              />
              <ArrowUpRight className="horizontal-open" size={19} />
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
