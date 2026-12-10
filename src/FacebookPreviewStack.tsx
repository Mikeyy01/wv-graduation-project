import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Captions,
  Check,
  Crop,
  Scissors,
  Search,
  Upload,
} from "lucide-react";
import { PlatformLogo } from "./components";
import { WolfMark } from "./WolfMark";
import { LoopClip, useVideoPlayback } from "./LoopVideo";
import { facebookUrl } from "./videoData";
import type { VideoExample } from "./videoData";
import type { HeroRevealPhase } from "./useHeroReveal";
import "./preview-stack.css";

const clipPrefixes: Record<string, string> = {
  "guga-foods": "guga",
  xiaomanyc: "xiao",
  "hercules-candy": "candy",
};
const destinations = [
  { name: "Spotify", slug: "spotify", ratio: "16 / 9", clip: 2, muted: true },
  { name: "TikTok", slug: "tiktok", ratio: "9 / 16", clip: 2, muted: false },
  { name: "Facebook", slug: "facebook", ratio: "1 / 1", clip: 1, muted: false },
  { name: "MSN", slug: "msn", ratio: "16 / 9", clip: 3, muted: false },
  {
    name: "Prime Video",
    slug: "prime-video",
    ratio: "16 / 9",
    clip: 3,
    muted: true,
  },
];
const editingTools = [Scissors, Search, Captions, Crop, Upload, Check];
type FlowPath = { rest: string; left: string; right: string };

function FlowLine({
  path,
  running,
  duration = 8,
  className,
}: {
  path: FlowPath;
  running: boolean;
  duration?: number;
  className?: string;
}) {
  return (
    <path d={path.rest} className={className} pathLength={1}>
      {running && (
        <animate
          attributeName="d"
          values={`${path.rest};${path.left};${path.rest};${path.right};${path.rest}`}
          dur={`${duration}s`}
          repeatCount="indefinite"
          calcMode="spline"
          keyTimes="0;0.25;0.5;0.75;1"
          keySplines="0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1"
        />
      )}
    </path>
  );
}

export function FacebookPreviewStack({
  example,
  revealPhase = "complete",
}: {
  example: VideoExample;
  revealPhase?: HeroRevealPhase;
}) {
  const { visible, reducedMotion } = useVideoPlayback();
  const root = useRef<HTMLDivElement>(null);
  const team = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [scrolling, setScrolling] = useState(false);
  const [focusedPlatform, setFocusedPlatform] = useState<string | null>(null);
  const remeasure = useRef<() => void>(() => {});
  const [network, setNetwork] = useState({
    width: 600,
    height: 410,
    stem: { rest: "", left: "", right: "" } as FlowPath,
    paths: [] as FlowPath[],
  });
  const prefix = clipPrefixes[example.slug];
  const motionRunning = inView && visible && !reducedMotion && !scrolling;
  const teamReady = ["team", "platforms", "complete"].includes(revealPhase);
  const cardsReady = ["platforms", "complete"].includes(revealPhase);
  const flowRunning = motionRunning && revealPhase === "complete";

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
    });
    if (team.current) observer.observe(team.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || !visible || reducedMotion) return;
    let timeout: ReturnType<typeof setTimeout>;
    const onScroll = () => {
      setScrolling(true);
      clearTimeout(timeout);
      timeout = setTimeout(() => setScrolling(false), 180);
    };
    setScrolling(false);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      clearTimeout(timeout);
    };
  }, [inView, visible, reducedMotion]);

  useLayoutEffect(() => {
    const region = root.current;
    const hub = team.current;
    if (!region || !hub) return;
    const measure = () => {
      const bounds = region.getBoundingClientRect();
      const center = hub.getBoundingClientRect();
      if (!bounds.width) return;
      const x = center.x + center.width / 2 - bounds.x;
      const y = center.bottom - bounds.top;
      const paths = [
        ...region.querySelectorAll<HTMLElement>(".preview-platform-mark"),
      ].map((badge) => {
        const target = badge.getBoundingClientRect();
        const tx = target.x + target.width / 2 - bounds.x;
        const ty = target.y + target.height / 2 - bounds.y;
        const bend = y + Math.max(15, (ty - y) * 0.45);
        // Only the curve handles drift; both ends stay connected to their logos.
        return {
          rest: `M${x} ${y} C${x} ${bend} ${tx} ${bend} ${tx} ${ty}`,
          left: `M${x} ${y} C${x - 3} ${bend + 1} ${tx + 3} ${bend - 1} ${tx} ${ty}`,
          right: `M${x} ${y} C${x + 3} ${bend - 1} ${tx - 3} ${bend + 1} ${tx} ${ty}`,
        };
      });
      const end = center.top - bounds.y + 6;
      const a = -8 + (end + 8) / 3;
      const b = -8 + ((end + 8) * 2) / 3;
      setNetwork({
        width: bounds.width,
        height: bounds.height,
        stem: {
          rest: `M${x} -8C${x} ${a} ${x} ${b} ${x} ${end}`,
          left: `M${x} -8C${x - 1.5} ${a} ${x + 1.5} ${b} ${x} ${end}`,
          right: `M${x} -8C${x + 1.5} ${a} ${x - 1.5} ${b} ${x} ${end}`,
        },
        paths,
      });
    };
    remeasure.current = measure;
    const observer = new ResizeObserver(measure);
    observer.observe(region);
    region
      .querySelectorAll(".platform-preview,.preview-platform-mark")
      .forEach((el) => observer.observe(el));
    measure();
    return () => {
      observer.disconnect();
      remeasure.current = () => {};
    };
  }, []);

  // Follow the moving logos only during the short hover transition.
  useLayoutEffect(() => {
    let frame = 0;
    const until = performance.now() + (reducedMotion ? 0 : 320);
    const update = () => {
      remeasure.current();
      if (performance.now() < until) frame = requestAnimationFrame(update);
    };
    update();
    return () => cancelAnimationFrame(frame);
  }, [focusedPlatform, reducedMotion]);

  return (
    <div className="facebook-preview-stack">
      <div className="preview-network" ref={root}>
        <svg
          className="preview-funnel-lines"
          viewBox={`0 0 ${network.width} ${network.height}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <FlowLine
            path={network.stem}
            running={flowRunning && !!network.stem.rest}
          />
          {network.paths.map((path, index) => (
            <FlowLine
              key={index}
              path={path}
              running={flowRunning}
              duration={7 + index * 0.7}
              className={
                destinations[index].muted ? "preview-funnel-distant" : undefined
              }
            />
          ))}
        </svg>
        <div className="preview-funnel-team" ref={team}>
          <div
            className="preview-team-tools"
            aria-hidden="true"
            data-running={motionRunning && teamReady}
          >
            {editingTools.map((Icon, index) => (
              <span
                className={`preview-team-tool preview-team-tool--${index + 1}`}
                key={index}
              >
                <Icon size={16} strokeWidth={1.8} />
              </span>
            ))}
          </div>
          <div className="preview-team-label">
            <WolfMark ready={teamReady} />
            <span>Our team</span>
          </div>
        </div>
        <div
          className="platform-preview-fan"
          data-focused={revealPhase === "complete" ? focusedPlatform : undefined}
          onPointerLeave={() => setFocusedPlatform(null)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setFocusedPlatform(null);
          }}
          inert={!cardsReady}
          aria-label="One video adapted for different platforms"
        >
          {destinations.map((platform) => (
            <div
              key={platform.slug}
              onPointerEnter={(event) => {
                if (!platform.muted && event.pointerType !== "touch") setFocusedPlatform(platform.slug);
              }}
              onFocus={() => { if (!platform.muted) setFocusedPlatform(platform.slug); }}
              className={`platform-preview platform-preview--${platform.slug} ${platform.muted ? "platform-preview--distant" : ""}`}
              style={
                { "--preview-ratio": platform.ratio } as React.CSSProperties
              }
            >
              {/* Format demonstrations use the verified Facebook edit. */}
              <div className="platform-preview-front">
                <LoopClip
                  file={
                    prefix === "guga"
                      ? `guga-preview-${platform.slug}`
                      : `${prefix}-facebook-${platform.clip}`
                  }
                  label={`${example.creator} ${platform.name} format preview`}
                  ratio={platform.ratio}
                  showControls={false}
                  active={cardsReady}
                />
                {!platform.muted && (
                  <a
                    className="preview-stack-post-link"
                    href={facebookUrl(example)}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open source Facebook post for the ${platform.name} preview (new tab)`}
                    title="View source post on Facebook"
                  >
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </a>
                )}
              </div>
              <span className="preview-platform-mark" title={platform.name}>
                <PlatformLogo name={platform.name} />
                <span className="sr-only">{platform.name}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
