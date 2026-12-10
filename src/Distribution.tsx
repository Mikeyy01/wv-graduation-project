import { usePlatformPopup } from "./PlatformPopup";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { DollarSign, FileVideo, Pause, Play, RotateCcw } from "lucide-react";
import gsap from "gsap";
import { PlatformLogo, asset } from "./components";
import { platforms } from "./data";
import { EditingIcon } from "./EditingIcon";
import { destinationFormats, PipelineVideo } from "./PipelineVideo";
import "./distribution.css";

const steps = [
  "Find the story & recut",
  "Add context & captions",
  "Adapt the format",
  "Publish & review",
];
const introTiming = {
  librarySettled: 1.4,
  sourceDeparture: 1.5,
  sourceTravel: 1.2,
  editing: 3.05,
  layoutMove: 0.65,
  branchLead: 0.2,
  platformEntrance: 0.7,
};
const introPublishAt =
  introTiming.sourceDeparture + introTiming.sourceTravel + introTiming.editing;
/** Reveal once per page visit, then keep the pipeline open while scrolling. */
export function Distribution() {
  const openPlatform = usePlatformPopup();
  const figureRef = useRef<HTMLElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const controlRef = useRef<HTMLButtonElement>(null);
  const syncRef = useRef<(() => void) | null>(null);
  const finishRef = useRef<(() => void) | null>(null);
  const startedRef = useRef(false);
  const enteredRef = useRef(false);
  const pausedRef = useRef(false);
  const [paused, setPaused] = useState(false);
  const [complete, setComplete] = useState(false);
  const completeRef = useRef(complete);
  const [run, setRun] = useState(0);
  const [reduced, setReduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(preference.matches);
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useLayoutEffect(() => {
    const map = mapRef.current;
    const figure = figureRef.current;
    if (!map || !figure) return;
    let active = true;
    let visible = false;
    let canStart = false;
    let scrolling = false;
    let scrollTimer: ReturnType<typeof setTimeout>;
    let frame = 0;
    let timeline: gsap.core.Timeline | null = null;
    let entrance: gsap.core.Tween | null = null;
    let lastSize = "";
    const library = map.querySelector<HTMLElement>(".pipeline-library")!;
    const team = map.querySelector<HTMLElement>(".pipeline-team")!;
    const platformGroup = map.querySelector<HTMLElement>(
      ".pipeline-platforms",
    )!;
    const paths = Array.from(
      map.querySelectorAll<SVGPathElement>(".pipeline-path"),
    );
    const flows = Array.from(
      map.querySelectorAll<SVGPathElement>(".pipeline-flow"),
    );
    const exits = Array.from(
      map.querySelectorAll<HTMLElement>(".pipeline-platform"),
    );
    const platformIcons = Array.from(
      map.querySelectorAll<HTMLElement>(".pipeline-platform-icon"),
    );
    const sourceCues = Array.from(
      map.querySelectorAll<HTMLElement>(".pipeline-source-cue"),
    );
    const videos = Array.from(
      map.querySelectorAll<SVGGElement>(".pipeline-video"),
    );
    const glows = Array.from(
      map.querySelectorAll<HTMLElement>(".pipeline-arrival"),
    );
    const dollars = Array.from(
      map.querySelectorAll<HTMLElement>(".pipeline-money"),
    );
    const badges = Array.from(
      map.querySelectorAll<HTMLElement>(".pipeline-task-badge"),
    );
    const rows = Array.from(
      map.querySelectorAll<HTMLElement>(".pipeline-steps li"),
    );
    const hubGlow = map.querySelector<HTMLElement>(".pipeline-hub-glow")!;
    let finalSource = "";
    const setPath = (index: number, d: string) => {
      paths[index].setAttribute("d", d);
      flows[index].setAttribute("d", d);
    };

    gsap.set(figure, { opacity: reduced || enteredRef.current ? 1 : 0 });
    const reveal = () => {
      if (enteredRef.current || reduced) return;
      enteredRef.current = true;
      entrance = gsap.to(figure, {
        opacity: 1,
        duration: 0.7,
        ease: "power2.out",
      });
    };

    const phaseAt = (time: number) =>
      time < introTiming.librarySettled
        ? "library"
        : time < introPublishAt
          ? "editing"
          : "distribution";
    const showFinal = () => {
      gsap.set([library, team, platformGroup], {
        x: 0,
        y: 0,
        scale: 1,
        autoAlpha: 1,
      });
      gsap.set(paths, { autoAlpha: 1, strokeDashoffset: 0 });
      gsap.set(exits, { autoAlpha: 1, x: 0, y: 0, scale: 1 });
      gsap.set(platformIcons, { scale: 1 });
      gsap.set(sourceCues, { opacity: 1, x: 0, y: 0, scale: 1, rotation: 0 });
      gsap.set(rows, { autoAlpha: 1, y: 0 });
      if (finalSource) setPath(0, finalSource);
      gsap.set(
        [...videos, ...flows, ...glows, ...dollars, ...badges, hubGlow],
        {
          opacity: 0,
        },
      );
      rows.forEach((row) => row.removeAttribute("data-active"));
      map.dataset.phase = "complete";
    };
    const finish = () => {
      timeline?.kill();
      timeline = null;
      completeRef.current = true;
      setComplete(true);
      entrance?.kill();
      enteredRef.current = true;
      gsap.set(figure, { opacity: 1 });
      showFinal();
      if (!reduced) {
        lastSize = "";
        rebuild();
      }
    };
    finishRef.current = finish;

    const sync = () => {
      if (reduced) return;
      const playing =
        visible && !document.hidden && !scrolling && !pausedRef.current;
      if (!startedRef.current && playing && canStart && timeline) {
        startedRef.current = true;
      }
      timeline?.paused(!(playing && startedRef.current));
    };
    syncRef.current = sync;

    const rebuild = () => {
      if (!active) return;
      const bounds = map.getBoundingClientRect();
      // Ignore repeat resize notifications with identical geometry.
      const size = bounds.width + ":" + bounds.height + ":" + window.innerWidth;
      if (size === lastSize) return;
      lastSize = size;
      const elapsed = timeline?.time() ?? 0;
      timeline?.kill();
      timeline = null;
      gsap.set([library, team, platformGroup], {
        x: 0,
        y: 0,
        scale: 1,
        autoAlpha: 1,
      });
      // Measure untransformed nodes so the connectors keep their exact endpoints.
      gsap.set(exits, { x: 0, y: 0, scale: 1, autoAlpha: 1 });
      gsap.set(platformIcons, { scale: 1 });
      gsap.set(
        [
          ...videos,
          ...flows,
          ...glows,
          ...dollars,
          ...badges,
          ...sourceCues,
          hubGlow,
        ],
        {
          opacity: 0,
        },
      );
      gsap.set(dollars, { y: 7, scale: 0.95 });
      const origin = map.getBoundingClientRect();
      const box = (element: Element) => {
        const rect = element.getBoundingClientRect();
        return {
          x: rect.left - origin.left,
          y: rect.top - origin.top,
          w: rect.width,
          h: rect.height,
        };
      };
      const source = box(map.querySelector(".pipeline-library-icon")!);
      const hub = box(map.querySelector(".pipeline-hub-icon")!);
      const hubY = hub.y + hub.h / 2;
      const mobile = window.matchMedia("(max-width: 1000px)").matches;
      const sourcePath = (sourceOffset = 0, hubOffset = 0) => {
        const x1 = source.x + source.w + sourceOffset;
        const x2 = hub.x + hubOffset;
        const y1 = source.y + source.h / 2;
        const bend = (x1 + x2) / 2;
        return `M ${x1} ${y1} C ${bend} ${y1}, ${bend} ${hubY}, ${x2} ${hubY}`;
      };
      finalSource = sourcePath();
      setPath(0, finalSource);
      const grid = box(platformGroup);
      const spineX = grid.x + grid.w / 2;
      const railY = grid.y - 22;
      exits.forEach((element, index) => {
        const node = box(element.querySelector(".pipeline-platform-icon")!);
        let d: string;
        if (mobile) {
          const endX = index % 2 === 0 ? node.x + node.w : node.x;
          const endY = node.y + node.h / 2;
          // Leave room for the traveling frame at the outer bend on phones.
          const outletX = Math.max(hub.x + hub.w + 12, origin.width - 24);
          d = `M ${hub.x + hub.w} ${hubY} H ${outletX - 10} Q ${outletX} ${hubY} ${outletX} ${hubY + 10} V ${railY - 10} Q ${outletX} ${railY} ${outletX - 10} ${railY} H ${spineX + 10} Q ${spineX} ${railY} ${spineX} ${railY + 10} V ${endY - 10} Q ${spineX} ${endY} ${spineX + (index % 2 === 0 ? -10 : 10)} ${endY} H ${endX}`;
        } else {
          const endX = node.x + node.w / 2;
          const endY = index < 7 ? node.y + node.h : node.y;
          const direction = index < 7 ? -1 : 1;
          d = `M ${hub.x + hub.w} ${hubY} H ${endX - 24} Q ${endX} ${hubY} ${endX} ${hubY + direction * 24} V ${endY}`;
        }
        setPath(index + 1, d);
      });

      if (reduced) {
        if (reduced && !completeRef.current) finish();
        else showFinal();
        return;
      }

      const intro = !completeRef.current;
      // Only the introduction moves the layout; subsequent cycles keep the tree open.
      const centeredLibrary = origin.width / 2 - (source.x + source.w / 2);
      const pairLibrary = mobile
        ? 0
        : origin.width / 2 - 200 - (source.x + source.w / 2);
      const pairTeam = mobile ? 0 : origin.width / 2 + 95 - (hub.x + hub.w / 2);
      if (intro) {
        gsap.set(library, { x: centeredLibrary });
        gsap.set(team, { x: pairTeam, autoAlpha: 0 });
        gsap.set(exits, { autoAlpha: 0 });
        gsap.set(paths, { autoAlpha: 0 });
        gsap.set(rows, { autoAlpha: 0, y: 8 });
        setPath(0, sourcePath(pairLibrary, pairTeam));
      } else showFinal();
      map.dataset.phase = intro ? phaseAt(elapsed) : "looping";
      const tl = gsap.timeline({
        paused: true,
        ...(intro ? { onComplete: finish } : { repeat: -1, repeatDelay: 0.15 }),
      });
      tl.timeScale(intro ? 1.45 : 1.15);
      timeline = tl;
      if (intro) {
        tl.to(
          library,
          { x: pairLibrary, duration: 0.65, ease: "power3.inOut" },
          0.75,
        );
        tl.to(team, { autoAlpha: 1, duration: 0.4, ease: "power3.out" }, 1.05);
        tl.to(paths[0], { autoAlpha: 1, duration: 0.3 }, 1.3);
        tl.call(
          () => {
            map.dataset.phase = "editing";
          },
          [],
          introTiming.librarySettled,
        );
      }

      tl.set(
        [
          ...videos,
          ...flows,
          ...glows,
          ...dollars,
          ...badges,
          ...sourceCues,
          hubGlow,
        ],
        { opacity: 0 },
        0,
      );
      tl.set(dollars, { y: 7, scale: 0.95 }, 0);

      // A quick recording → file handoff makes the creator's starting point visible.
      sourceCues.forEach((cue, index) => {
        const at = (intro ? 0.08 : 0) + index * 0.32;
        tl.fromTo(
          cue,
          { opacity: 0, y: 6, x: -5, scale: 0.86, rotation: -8 },
          {
            opacity: 1,
            y: -3,
            x: 0,
            scale: 1,
            rotation: 0,
            duration: 0.3,
            ease: "back.out(1.4)",
          },
          at,
        );
        tl.to(cue, { y: 0, duration: 0.2, ease: "sine.inOut" }, at + 0.3);
        tl.to(
          cue,
          {
            opacity: 0,
            x: index ? 9 : 0,
            y: index ? 0 : -5,
            duration: 0.22,
            ease: "power2.in",
          },
          at + 0.5,
        );
      });

      const repositionVideos: (() => void)[] = [];
      const travel = (index: number, at: number, duration: number) => {
        const path = paths[index];
        const video = videos[index];
        const body = video.querySelector(".pipeline-video-body")!;
        const flow = flows[index];
        const cursor = { progress: 0 };
        const videoScale = mobile ? 0.8 : 1;
        // Read length at the start: the source connector changes during the reveal.
        let length = 0;
        const positionVideo = (progress: number) => {
          if (!length) length = path.getTotalLength();
          const point = path.getPointAtLength(progress * length);
          // Keep the frame upright while it follows the curved route.
          video.setAttribute("transform", `translate(${point.x} ${point.y})`);
          flow.setAttribute("stroke-dashoffset", String(0.055 - progress));
        };
        repositionVideos.push(() => positionVideo(cursor.progress));
        // Reset before showing the clip, including on every repeated cycle.
        tl.call(
          () => {
            length = path.getTotalLength();
            positionVideo(0);
          },
          [],
          at,
        );
        tl.to([video, flow], { opacity: 1, duration: 0.1 }, at);
        tl.fromTo(
          body,
          { scale: 0.72 * videoScale, svgOrigin: "0 0" },
          { scale: videoScale, duration: 0.2, ease: "power2.out" },
          at,
        );
        tl.to(
          cursor,
          {
            progress: 1,
            duration,
            ease: "sine.inOut",
            onStart: () => {
              length = path.getTotalLength();
            },
            onUpdate: () => {
              positionVideo(cursor.progress);
            },
          },
          at,
        );
        tl.to(
          body,
          { scale: 0.65 * videoScale, duration: 0.18, ease: "power2.in" },
          at + duration - 0.12,
        );
        tl.to(
          [video, flow],
          { opacity: 0, duration: 0.16 },
          at + duration - 0.06,
        );
      };
      // Start the handoff only after the two nodes have reached their positions.
      const sourceAt = intro ? introTiming.sourceDeparture : 0.45;
      const sourceArrival = sourceAt + introTiming.sourceTravel;
      travel(0, sourceAt, introTiming.sourceTravel);
      tl.to(hubGlow, { opacity: 1, duration: 0.2 }, sourceArrival);
      const taskStarts = [0, 0.75, 1.5, 2.2].map(
        (offset) => sourceArrival + 0.05 + offset,
      );
      badges.forEach((badge, index) => {
        const at = taskStarts[index];
        if (intro) {
          // Reveal each label with its matching task, then leave it visible.
          tl.to(
            rows[index],
            { autoAlpha: 1, y: 0, duration: 0.4, ease: "power2.out" },
            at,
          );
        }
        tl.call(
          () =>
            rows.forEach((row, i) => {
              if (i === index) row.dataset.active = "true";
              else row.removeAttribute("data-active");
            }),
          [],
          at,
        );
        tl.fromTo(
          badge,
          { opacity: 0, scale: 0.95, y: 10, rotation: -7 },
          {
            opacity: 1,
            scale: 1,
            y: -7,
            rotation: 0,
            duration: 0.3,
            ease: "back.out(1.7)",
          },
          at,
        );
        tl.to(badge, { y: 0, duration: 0.25, ease: "bounce.out" }, at + 0.3);
        tl.to(
          badge,
          { opacity: 0, y: -8, duration: 0.18, ease: "power2.out" },
          at + 0.65,
        );
        if (index === 0) {
          tl.fromTo(
            badge.querySelector(".edit-snip-a"),
            { rotation: -10, svgOrigin: "12 12" },
            {
              rotation: 8,
              duration: 0.14,
              repeat: 1,
              yoyo: true,
              ease: "power2.inOut",
            },
            at + 0.15,
          );
          tl.fromTo(
            badge.querySelector(".edit-snip-b"),
            { rotation: 10, svgOrigin: "12 12" },
            {
              rotation: -8,
              duration: 0.14,
              repeat: 1,
              yoyo: true,
              ease: "power2.inOut",
            },
            at + 0.15,
          );
        } else if (index === 1) {
          tl.fromTo(
            badge.querySelectorAll(".edit-caption-a, .edit-caption-b"),
            { scaleX: 0.5, opacity: 0.2, transformOrigin: "left center" },
            {
              scaleX: 1,
              opacity: 1,
              stagger: 0.1,
              duration: 0.25,
              ease: "power3.out",
            },
            at + 0.12,
          );
        } else if (index === 2) {
          tl.fromTo(
            badge.querySelector(".edit-crop-a"),
            { x: -2, y: -2 },
            { x: 0, y: 0, duration: 0.35, ease: "power3.out" },
            at + 0.1,
          );
          tl.fromTo(
            badge.querySelector(".edit-crop-b"),
            { x: 2, y: 2 },
            { x: 0, y: 0, duration: 0.35, ease: "power3.out" },
            at + 0.1,
          );
        } else {
          tl.fromTo(
            badge.querySelector(".edit-publish-arrow"),
            { y: 3 },
            { y: -2, duration: 0.2, repeat: 1, yoyo: true, ease: "power2.out" },
            at + 0.12,
          );
        }
      });
      const publishAt = sourceArrival + introTiming.editing;
      tl.call(
        () => {
          rows.forEach((row) => row.removeAttribute("data-active"));
          map.dataset.phase = intro ? "distribution" : "looping";
        },
        [],
        publishAt,
      );
      if (intro) {
        tl.to(
          [library, team],
          { x: 0, duration: introTiming.layoutMove, ease: "power3.inOut" },
          publishAt,
        );
        tl.to(
          paths[0],
          {
            attr: { d: finalSource },
            duration: introTiming.layoutMove,
            ease: "power3.inOut",
          },
          publishAt,
        );
      }
      tl.to(hubGlow, { opacity: 0, duration: 0.3 }, publishAt);

      exits.forEach((platform, index) => {
        const order = mobile
          ? index
          : index < 7
            ? index * 2
            : (index - 7) * 2 + 1;
        // Branches are measured against the final hub position. Keep them hidden
        // until the hub reaches it, including after a replay or resize.
        const enterAt =
          publishAt +
          introTiming.layoutMove +
          introTiming.branchLead +
          order * 0.09;
        if (intro) {
          tl.fromTo(
            paths[index + 1],
            { autoAlpha: 0, strokeDasharray: 1, strokeDashoffset: 1 },
            {
              autoAlpha: 1,
              strokeDashoffset: 0,
              duration: 0.75,
              ease: "power2.inOut",
            },
            enterAt - introTiming.branchLead,
          );
          tl.fromTo(
            platform,
            {
              autoAlpha: 0,
              x: -10,
              y: mobile ? 10 : index < 7 ? 16 : -16,
              scale: 0.92,
            },
            {
              autoAlpha: 1,
              x: 0,
              y: 0,
              scale: 1,
              duration: introTiming.platformEntrance,
              ease: "power3.out",
            },
            enterAt,
          );
        }
        // The first outgoing frame leaves after its destination has settled.
        // Later frames retain the slower stagger so their formats stay readable.
        const departure = intro
          ? publishAt +
            introTiming.layoutMove +
            introTiming.branchLead +
            introTiming.platformEntrance +
            order * 0.28
          : publishAt + 0.15 + order * 0.28;
        const arrival = departure + 1.8;
        travel(index + 1, departure, 1.8);
        // A soft lift receives the arriving video into its destination.
        tl.to(
          platformIcons[index],
          { scale: 1.07, duration: 0.25, ease: "sine.out" },
          arrival,
        );
        tl.to(
          platformIcons[index],
          { scale: 1, duration: 0.45, ease: "sine.inOut" },
          arrival + 0.25,
        );
        tl.to(glows[index], { opacity: 1, duration: 0.16 }, arrival);
        tl.to(glows[index], { opacity: 0, duration: 0.7 }, arrival + 0.22);
        tl.to(dollars[index], { opacity: 1, duration: 0.16 }, arrival);
        tl.to(
          dollars[index],
          { y: -8, scale: 1, duration: 0.35, ease: "back.out(1.7)" },
          arrival,
        );
        tl.to(
          dollars[index],
          { y: -3, duration: 0.25, ease: "bounce.out" },
          arrival + 0.35,
        );
        tl.to(
          dollars[index],
          { opacity: 0, y: -12, duration: 0.25 },
          arrival + 0.6,
        );
      });
      // Keep time through a real breakpoint/orientation change, never restart on resize.
      if (elapsed) {
        tl.time(elapsed, true);
        // Seeking suppresses callbacks; update frame positions even while paused.
        repositionVideos.forEach((reposition) => reposition());
        const task = taskStarts.reduce(
          (last, time, index) => (time <= elapsed ? index : last),
          -1,
        );
        rows.forEach((row, index) => {
          if (elapsed < publishAt && index === task)
            row.dataset.active = "true";
          else row.removeAttribute("data-active");
        });
      }
      sync();
    };

    const queueMeasure = () => {
      if (!active) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(rebuild);
    };
    const resize = new ResizeObserver(queueMeasure);
    resize.observe(map);
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        canStart = visible && entry.intersectionRatio >= 0.18;
        if (canStart) reveal();
        sync();
      },
      { threshold: [0, 0.18] },
    );
    observer.observe(map);
    const onScroll = () => {
      scrolling = true;
      sync();
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        scrolling = false;
        sync();
      }, 180);
    };
    window.addEventListener("resize", queueMeasure);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", sync);
    document.fonts?.ready.then(queueMeasure);
    rebuild();
    return () => {
      active = false;
      timeline?.kill();
      entrance?.kill();
      resize.disconnect();
      observer.disconnect();
      clearTimeout(scrollTimer);
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", queueMeasure);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", sync);
      syncRef.current = null;
      finishRef.current = null;
      gsap.set(figure, { clearProps: "opacity" });
      gsap.set([library, team, platformGroup], {
        clearProps: "transform,opacity,visibility",
      });
      gsap.set([...exits, ...platformIcons, ...sourceCues, ...rows], {
        clearProps: "transform,opacity,visibility",
      });
    };
  }, [reduced, run]);

  const toggleMotion = () => {
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
    syncRef.current?.();
  };
  const replayIntro = () => {
    completeRef.current = false;
    startedRef.current = false;
    pausedRef.current = false;
    setComplete(false);
    setPaused(false);
    setRun((value) => value + 1);
  };
  const showAll = () => {
    finishRef.current?.();
    controlRef.current?.focus({ preventScroll: true });
  };

  return (
    <figure
      ref={figureRef}
      className="pipeline"
      aria-label="A 16:9 video from your YouTube library goes to the WildVision Team for editing, then leaves in vertical, square and widescreen formats for different publishing placements."
    >
      <div className="pipeline-map" ref={mapRef}>
        <svg
          className="pipeline-lines"
          width="100%"
          height="100%"
          aria-hidden="true"
        >
          {Array.from({ length: platforms.length + 1 }, (_, index) => (
            <path
              key={`path-${index}`}
              className="pipeline-path"
              pathLength="1"
            />
          ))}
          {Array.from({ length: platforms.length + 1 }, (_, index) => (
            <path
              key={`flow-${index}`}
              className="pipeline-flow"
              pathLength="1"
              strokeDashoffset="0.055"
            />
          ))}
          <PipelineVideo ratio="16:9" source />
          {platforms.map((platform) => (
            <PipelineVideo
              key={platform.slug}
              ratio={destinationFormats[platform.slug].ratio}
            />
          ))}
        </svg>
        <div className="pipeline-library">
          <div className="pipeline-library-icon">
            <PlatformLogo name="YouTube" />
            <span
              className="pipeline-source-cue pipeline-camera"
              aria-hidden="true"
            >
              📹
            </span>
            <span
              className="pipeline-source-cue pipeline-video-file"
              aria-hidden="true"
            >
              <FileVideo size={23} strokeWidth={1.8} />
            </span>
          </div>
          <strong>Your YouTube Library</strong>
          <p>
            Videos you’ve
            <br />
            already made.
          </p>
        </div>
        <div className="pipeline-team">
          <div className="pipeline-hub-icon">
            <span className="pipeline-hub-glow" aria-hidden="true" />
            <img src={asset("wv-mark-256.webp")} alt="" />
            {steps.map((step, index) => (
              <span
                className={`pipeline-task-badge task-position-${index}`}
                key={step}
                aria-hidden="true"
              >
                <EditingIcon step={index} />
              </span>
            ))}
          </div>
          <strong>WildVision Team</strong>
          <ol className="pipeline-steps">
            {steps.map((step, index) => (
              <li key={step}>
                <EditingIcon step={index} />
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
        <ul className="pipeline-platforms" aria-label="Publishing destinations">
          {platforms.map((platform) => (
            <li
              key={platform.slug}
              className="pipeline-platform"
              aria-label={platform.name}
              title={platform.name}
            >
              <button type="button" className="pipeline-platform-icon" onClick={() => openPlatform(platform.slug)} aria-haspopup="dialog" aria-label={`Explore ${platform.name}`}>
                <PlatformLogo name={platform.name} />
                <span className="pipeline-arrival" aria-hidden="true" />
                <span className="pipeline-money" aria-hidden="true">
                  <DollarSign size={17} strokeWidth={2.5} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <figcaption className="pipeline-caption">
        <p>One video. Edits shaped for each destination.</p>
        {reduced ? (
          <span className="pipeline-motion-note">
            Animation off · reduced motion
          </span>
        ) : (
          <div className="pipeline-controls">
            <button
              ref={controlRef}
              type="button"
              className="pipeline-motion"
              onClick={toggleMotion}
              aria-label={
                paused
                  ? "Play distribution animation"
                  : "Pause distribution animation"
              }
            >
              {paused ? <Play size={14} /> : <Pause size={14} />}
              {paused ? "Play" : "Pause"}
            </button>
            {complete ? (
              <button
                type="button"
                className="pipeline-skip"
                onClick={replayIntro}
              >
                <RotateCcw size={13} aria-hidden="true" /> Replay introduction
              </button>
            ) : (
              <button type="button" className="pipeline-skip" onClick={showAll}>
                Show full diagram
              </button>
            )}
          </div>
        )}
      </figcaption>
    </figure>
  );
}
