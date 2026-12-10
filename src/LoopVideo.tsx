import { createContext, useContext, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
import { PlatformBadge, PlatformLogo } from "./components";
import type { VideoExample } from "./videoData";
import { youtubeUrl, facebookUrl } from "./videoData";

const Playback = createContext({ visible: true, reducedMotion: false });
export const useVideoPlayback = () => useContext(Playback);
export function VideoPlaybackProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [visible, setVisible] = useState(!document.hidden);
  const [reducedMotion, setReducedMotion] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const hide = () => setVisible(!document.hidden);
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => setReducedMotion(query.matches);
    document.addEventListener("visibilitychange", hide);
    query.addEventListener("change", preference);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      query.removeEventListener("change", preference);
    };
  }, []);
  return (
    <Playback.Provider value={{ visible, reducedMotion }}>
      {children}
    </Playback.Provider>
  );
}

const prefix: Record<string, string> = {
  "guga-foods": "guga",
  xiaomanyc: "xiao",
  "hercules-candy": "candy",
};
export function LoopClip({
  file,
  label,
  ratio,
  active = true,
  showControls = true,
  pausedByGroup = false,
  playRequested = false,
}: {
  file: string;
  label: string;
  ratio: string;
  active?: boolean;
  showControls?: boolean;
  pausedByGroup?: boolean;
  playRequested?: boolean;
}) {
  const { visible, reducedMotion } = useContext(Playback);
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [manualPause, setManualPause] = useState(false);
  const [requested, setRequested] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const shouldPlay =
    active &&
    inView &&
    visible &&
    !pausedByGroup &&
    !manualPause &&
    (!reducedMotion || requested || playRequested);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        const onScreen = entry.isIntersecting && entry.intersectionRatio >= 0.2;
        setInView(onScreen);
        if (onScreen) setLoaded(true);
      },
      { threshold: [0, 0.2] },
    );
    if (box.current) observer.observe(box.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const media = video.current;
    if (!media) return;
    media.muted = true;
    if (shouldPlay) void media.play().catch(() => setPlaying(false));
    else media.pause();
    return () => media.pause();
  }, [shouldPlay]);
  return (
    <div ref={box} className="loop-stage" style={{ aspectRatio: ratio }}>
      <video
        ref={video}
        src={loaded ? `/assets/video/${file}.mp4` : undefined}
        poster={`/assets/video/${file}.jpg`}
        aria-label={label}
        aria-hidden={!active || undefined}
        muted
        loop
        playsInline
        preload="none"
        autoPlay={shouldPlay}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setFailed(true)}
      />
      {failed && active ? (
        <span className="loop-status">
          Preview unavailable. Open the full video below.
        </span>
      ) : active && showControls ? (
        <button
          className="loop-toggle"
          aria-label={`${playing ? "Pause" : "Play"} ${label}`}
          onClick={() => {
            if (playing) setManualPause(true);
            else {
              setManualPause(false);
              setRequested(true);
              void video.current?.play().catch(() => setPlaying(false));
            }
          }}
        >
          {playing ? (
            <Pause size={17} fill="currentColor" />
          ) : (
            <Play size={17} fill="currentColor" />
          )}
          <span>{playing ? "Pause" : "Play"}</span>
        </button>
      ) : null}
    </div>
  );
}

export function VideoPlayer({
  example,
  platform,
  compact = false,
  active = true,
}: {
  example: VideoExample;
  platform: "YouTube" | "Facebook";
  compact?: boolean;
  active?: boolean;
}) {
  const original = platform === "YouTube";
  return (
    <div className={`video-example ${compact ? "compact-video" : ""}`}>
      <div className="video-label">
        <PlatformBadge name={platform} />
        <span>
          {compact
            ? "Original video"
            : `${original ? "Original" : "Published edit"} · ${original ? example.originalDuration : example.editDuration}`}
        </span>
      </div>
      {original ? (
        <YouTubePreview example={example} active={active} />
      ) : (
        <LoopClip
          file={`${prefix[example.slug]}-${original ? "youtube" : "facebook"}-1`}
          label={`${example.creator} ${platform} preview`}
          ratio={original ? "16 / 9" : example.ratio}
        />
      )}
      {!compact && (
        <div className="video-actions">
          <a
            href={original ? youtubeUrl(example) : facebookUrl(example)}
            target="_blank"
            rel="noreferrer"
          >
            Open on {platform} ↗<span className="sr-only"> (new tab)</span>
          </a>
        </div>
      )}
    </div>
  );
}

export function YouTubePreview({
  example,
  active = true,
}: {
  example: VideoExample;
  active?: boolean;
}) {
  return (
    <a
      className="youtube-preview"
      href={youtubeUrl(example)}
      target="_blank"
      rel="noreferrer"
      aria-label={`Watch ${example.creator}’s original video on YouTube (new tab)`}
    >
      {example.slug === "guga-foods" ? (
        <LoopClip file="guga-youtube-1" label={`${example.creator} original video preview`} ratio="16 / 9" showControls={false} active={active} />
      ) : (
        <img src={`https://i.ytimg.com/vi/${example.youtubeId}/hqdefault.jpg`} alt={`${example.creator}: ${example.title}`} loading="lazy" />
      )}
      <span className="youtube-preview-link" aria-hidden="true"><PlatformLogo name="YouTube" small /><ArrowUpRight size={14} /></span>
    </a>
  );
}

export function FacebookCarousel({
  example,
  compact = false,
  caseStudy = false,
}: {
  example: VideoExample;
  compact?: boolean;
  caseStudy?: boolean;
}) {
  const { reducedMotion } = useContext(Playback);
  const track = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const updatePosition = () => {
    const root = track.current;
    if (root)
      setProgress(
        root.scrollLeft / Math.max(1, root.scrollWidth - root.clientWidth),
      );
  };
  useEffect(() => {
    const observer = new ResizeObserver(updatePosition);
    if (track.current) observer.observe(track.current);
    return () => observer.disconnect();
  }, []);
  const go = (direction: number) => {
    const root = track.current;
    if (!root) return;
    root.scrollBy({
      left: direction * root.clientWidth * 0.85,
      behavior: reducedMotion ? "instant" : "smooth",
    });
  };
  return (
    <div
      className={`facebook-carousel ${compact ? "compact-carousel" : ""} ${caseStudy ? "case-study-carousel" : ""} ${example.ratio !== "1 / 1" ? "portrait-carousel" : ""}`}
      style={{ "--clip-ratio": example.ratio } as React.CSSProperties}
    >
      <div className="video-label">
        <PlatformBadge name="Facebook" />
        <span>3 highlights · 1 published edit</span>
      </div>
      <div
        className="edit-track"
        ref={track}
        role="region"
        aria-label={`${example.creator} Facebook highlights`}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          if (event.key === "ArrowRight") {
            event.preventDefault();
            go(1);
          }
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            go(-1);
          }
        }}
        onScroll={updatePosition}
      >
        {[1, 2, 3].map((number) => (
          <figure
            key={number}
            className="edit-slide"
            role="group"
            aria-roledescription="slide"
            aria-label={`Highlight ${number} of 3`}
          >
            <LoopClip
              file={`${prefix[example.slug]}-facebook-${number}`}
              label={`${example.creator} Facebook highlight ${number}`}
              ratio={example.ratio}
            />
            <figcaption>
              <strong>
                {caseStudy ? "Moment" : "Highlight"} {number}
              </strong>
              <span>
                {caseStudy ? example.excerpts[number - 1] : "8-second excerpt"}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="carousel-footer">
        {caseStudy && (
          <span>Three 8-second previews from the same edit · muted</span>
        )}
        <a href={facebookUrl(example)} target="_blank" rel="noreferrer">
          View Facebook post ↗<span className="sr-only"> (new tab)</span>
        </a>
        <div className="carousel-controls">
          <button
            disabled={progress < 0.01}
            onClick={() => go(-1)}
            aria-label="Previous Facebook highlight"
          >
            <ArrowLeft size={18} />
          </button>
          <button
            disabled={progress > 0.99}
            onClick={() => go(1)}
            aria-label="Next Facebook highlight"
          >
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
      {!compact && !caseStudy && (
        <p className="video-help">
          Three moments from the same published edit. Compare the framing,
          captions and pacing with the original.
        </p>
      )}
    </div>
  );
}
