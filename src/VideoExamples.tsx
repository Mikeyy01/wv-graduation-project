import { useId, useRef, useState } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { videoExamples, youtubeUrl } from "./videoData";
import { LoopClip } from "./LoopVideo";
import { PlatformBadge } from "./components";
import { FacebookPreviewStack } from "./FacebookPreviewStack";
import { HorizontalPipeline } from "./HorizontalPipeline";
import { useHeroReveal } from "./useHeroReveal";
export { VideoPlaybackProvider } from "./LoopVideo";

export function VideoHero() {
  const v = videoExamples[0];
  const root = useRef<HTMLDivElement>(null);
  const phase = useHeroReveal(root);
  return (
    <div
      className="video-hero distribution-hero"
      ref={root}
      data-reveal={phase}
      aria-label="One Guga video and highlights from its Facebook edit"
    >
      <div className="hero-source-reveal" inert={phase === "pending"}>
        <div className="video-example compact-video">
          <div className="video-label">
            <PlatformBadge name="YouTube" />
            <span>Original video</span>
          </div>
          <div className="original-preview local-original-preview">
            <LoopClip
              file="guga-youtube-1"
              label="Guga Foods original video preview"
              ratio="16 / 9"
              showControls={false}
              active={phase !== "pending"}
            />
            <a
              className="preview-stack-post-link"
              href={youtubeUrl(v)}
              target="_blank"
              rel="noreferrer"
              aria-label="Open the original video on YouTube (new tab)"
              title="View original on YouTube"
            >
              <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
      <FacebookPreviewStack example={v} revealPhase={phase} />
      <div className="hero-platform-caption">
        <p className="hero-platform-count">
          <span className="hero-platform-copy">
            <span>On Over</span>{" "}
            <strong>
              <span className="hero-platform-number">30</span>
            </strong>{" "}
            <span>Platforms</span>
          </span>
        </p>
      </div>
    </div>
  );
}

export function RealVideoComparison({ slug }: { slug?: string }) {
  const [selected, setSelected] = useState(0);
  const id = useId();
  const v =
    videoExamples.find((x) => x.slug === slug) ?? videoExamples[selected];
  return (
    <div className="real-comparison">
      {!slug && (
        <div
          className="comparison-tabs"
          role="tablist"
          aria-label="Choose a creator video"
        >
          {videoExamples.map((item, i) => (
            <button
              key={item.slug}
              id={`${id}-tab-${i}`}
              role="tab"
              type="button"
              aria-selected={i === selected}
              aria-controls={`${id}-panel`}
              tabIndex={i === selected ? 0 : -1}
              onClick={() => {
                setSelected(i);
              }}
              onKeyDown={(e) => {
                let next = i;
                if (e.key === "ArrowRight")
                  next = (i + 1) % videoExamples.length;
                else if (e.key === "ArrowLeft")
                  next = (i + videoExamples.length - 1) % videoExamples.length;
                else if (e.key === "Home") next = 0;
                else if (e.key === "End") next = videoExamples.length - 1;
                else return;
                e.preventDefault();
                setSelected(next);
                document.getElementById(`${id}-tab-${next}`)?.focus();
              }}
            >
              {item.creator}
            </button>
          ))}
        </div>
      )}
      <div
        id={`${id}-panel`}
        role={slug ? undefined : "tabpanel"}
        tabIndex={slug ? undefined : 0}
        aria-labelledby={slug ? undefined : `${id}-tab-${selected}`}
        className="real-comparison-panel"
      >
        <div className="video-comparison-heading">
          <h3>{v.title}</h3>
          <p>{v.moment}</p>
        </div>
        <HorizontalPipeline key={v.slug} example={v} />
        <div className="observed-edits">
          <h3>What changes?</h3>
          <ul>
            {v.changes.map((change) => (
              <li key={change}>
                <Check size={18} aria-hidden="true" />
                {change}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
