import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Tv } from "lucide-react";
import { Link } from "react-router-dom";
import { PlatformLogo } from "./components";
import { useVideoPlayback } from "./LoopVideo";
import "./creator-showcase.css";
import { BrandWaves } from "./BrandWaves";
import { useCreatorCarousel } from "./useCreatorCarousel";
const creators = [
  {
    id: "guga-foods",
    name: "Guga Foods",
    portrait: "/assets/creators/guga-still.jpg",
    to: "guga-foods",
    platform: "Facebook",
  },
  {
    id: "trevor-noah",
    name: "Trevor Noah",
    portrait: "/assets/creators/trevor-still.jpg",
    to: "guga-foods",
    platform: "Spotify",
  },
  {
    id: "ali-a",
    name: "Ali-A",
    portrait: "/assets/creators/ali-photo.jpg",
    to: "guga-foods",
    platform: "MSN",
  },
  {
    id: "xiaomanyc",
    name: "Xiaomanyc",
    portrait: "/assets/creators/xiao-photo.webp",
    to: "xiaomanyc",
    platform: "Facebook",
  },
  {
    id: "miniminter",
    name: "Miniminter",
    portrait: "/assets/creators/miniminter.avif",
    to: "guga-foods",
    platform: "Spotify",
  },
  {
    id: "hercules-candy",
    name: "Hercules Candy",
    portrait: "/assets/creators/hercules-photo.jpg",
    to: "hercules-candy",
    platform: "MSN",
  },
  {
    id: "jimmy-here",
    name: "Jimmy Here",
    portrait: "/assets/creators/jimmy-portrait.jpg",
    to: "guga-foods",
    platform: "Facebook",
  },
  {
    id: "cinna",
    name: "Cinna",
    portrait: "/assets/creators/cinna-portrait.jpg",
    to: "guga-foods",
    platform: "MSN",
  },
  {
    id: "kai-cenat",
    name: "Kai Cenat",
    portrait: "/assets/creators/kai-cenat.jpg",
    to: "guga-foods",
    platform: "Facebook",
  },
  {
    id: "ishowspeed",
    name: "IShowSpeed",
    portrait: "/assets/creators/ishowspeed.jpg",
    to: "guga-foods",
    platform: "Spotify",
  },
];
const videoCreators = new Set([
  "guga-foods",
  "trevor-noah",
  "ali-a",
  "xiaomanyc",
  "hercules-candy",
]);
function CreatorCard({
  creator,
  active,
  activate,
  deactivate,
  copy,
  canPlay,
  reveal,
}: {
  creator: (typeof creators)[number];
  active: boolean;
  activate: () => void;
  deactivate: () => void;
  copy: boolean;
  canPlay: boolean;
  reveal: () => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [loaded, setLoaded] = useState(false),
    [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (active && canPlay && videoCreators.has(creator.id)) setLoaded(true);
  }, [active, canPlay, creator.id]);
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (active && canPlay && loaded) {
      v.muted = true;
      void v.play().catch(() => setPlaying(false));
    } else v.pause();
    return () => v.pause();
  }, [active, canPlay, loaded]);
  return (
    <Link
      to={`/our-work/${creator.to}`}
      className="showcase-card"
      data-creator={creator.id}
      data-active={active}
      data-playing={active && playing && canPlay}
      aria-label={`${creator.name} — Full Case Study`}
      tabIndex={copy ? -1 : 0}
      onPointerEnter={activate}
      onPointerLeave={deactivate}
      onFocus={() => { activate(); reveal(); }}
      onBlur={deactivate}
    >
      <span className="showcase-mask">
        <span className="showcase-media">
          <img src={creator.portrait} alt="" loading="lazy" />
          {videoCreators.has(creator.id) && (
            <video
              ref={video}
              src={loaded ? `/assets/creators/${creator.id}.mp4` : undefined}
              muted
              loop
              playsInline
              preload="none"
              aria-hidden="true"
              onPlaying={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onError={() => setPlaying(false)}
            />
          )}
        </span>
      </span>
      <span className="showcase-caption">
        <span className="showcase-caption-line">
          <strong>{creator.name}</strong>
          <span className="showcase-case-arrow">
            <ArrowUpRight size={17} />
          </span>
        </span>
        <span className="showcase-caption-sub">Full Case Study</span>
      </span>
      <span className="showcase-platforms">
        {creator.id === "trevor-noah" ? (
          <>
            <Tv size={21} />
            <span>TV</span>
          </>
        ) : (
          <PlatformLogo name="YouTube" small />
        )}
        <ArrowRight size={18} />
        <PlatformLogo name={creator.platform} small />
        {creator.id !== "trevor-noah" && <span>{creator.platform}</span>}
        {creator.id === "trevor-noah" && (
          <>
            <PlatformLogo name="Facebook" small />
            <PlatformLogo name="MSN" small />
          </>
        )}
      </span>
    </Link>
  );
}
export function CreatorShowcase() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false),
    [active, setActive] = useState<string | null>(null);
  const { visible, reducedMotion } = useVideoPlayback();
  const moving = inView && visible && !reducedMotion && !active;
  const { navigate, reveal } = useCreatorCarousel(track, moving, reducedMotion);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => {
      setInView(e.isIntersecting);
      if (!e.isIntersecting) setActive(null);
    });
    if (section.current) o.observe(section.current);
    return () => o.disconnect();
  }, []);
  return (
    <section
      ref={section}
      className="creator-showcase section-space brand-surface"
      aria-labelledby="creator-showcase-title"
      data-section-label="Creators"
      data-moving={moving}
    >
      <BrandWaves variant="vertical" className="brand-waves--edge" />
      <div className="wrap showcase-heading">
        <h2 id="creator-showcase-title">
          Creators that <span>trust us</span>
        </h2>
        <div className="showcase-navigation" aria-label="Creator navigation">
          <button type="button" onClick={() => navigate.current(-1)} aria-label="Previous creators" aria-controls="creator-showcase-track"><ArrowLeft size={22} /></button>
          <button type="button" onClick={() => navigate.current(1)} aria-label="Next creators" aria-controls="creator-showcase-track"><ArrowRight size={22} /></button>
        </div>
      </div>
      <div className="showcase-window">
        <div className="showcase-track" ref={track} id="creator-showcase-track">
          {[0, 1].map((copy) => (
            <div
              className="showcase-group"
              key={copy}
              aria-hidden={copy === 1 ? true : undefined}
            >
              {creators.map((c, index) => (
                <CreatorCard
                  key={c.id}
                  creator={c}
                  copy={copy === 1}
                  active={active === `${copy}-${c.id}`}
                  activate={() => setActive(`${copy}-${c.id}`)}
                  deactivate={() => setActive(null)}
                  canPlay={inView && visible && !reducedMotion}
                  reveal={() => reveal.current(index)}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <Link to="/our-work" className="text-link creator-showcase__link">
        Explore our work <ArrowRight size={18} />
      </Link>
    </section>
  );
}
