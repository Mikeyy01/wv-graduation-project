import { useLayoutEffect, useRef } from "react";
import type { RefObject } from "react";
import { gsap } from "gsap";

/** One continuous position for both the gentle loop and the arrow controls. */
export function useCreatorCarousel(
  track: RefObject<HTMLDivElement | null>,
  moving: boolean,
  reducedMotion: boolean,
) {
  const navigate = useRef<(direction: number) => void>(() => {});
  const reveal = useRef<(index: number) => void>(() => {});
  const playback = useRef({ moving, reducedMotion });
  useLayoutEffect(() => {
    playback.current = { moving, reducedMotion };
  }, [moving, reducedMotion]);

  useLayoutEffect(() => {
    const element = track.current;
    const group = element?.querySelector<HTMLElement>(".showcase-group");
    if (!element || !group) return;
    const position = { value: 0 };
    let width = 0;
    let step = 0;
    let manual: gsap.core.Tween | null = null;
    const paint = () => {
      if (!width) return;
      const offset = ((position.value % width) + width) % width;
      element.style.transform = `translate3d(${-offset}px,0,0)`;
    };
    const measure = () => {
      const next = group.getBoundingClientRect().width;
      if (width && next) position.value *= next / width;
      width = next;
      step = width / group.children.length;
      paint();
    };
    const moveTo = (value: number) => {
      manual?.kill();
      if (playback.current.reducedMotion) {
        manual = null;
        position.value = value;
        paint();
        return;
      }
      manual = gsap.to(position, {
        value,
        duration: .65,
        ease: "power3.inOut",
        onUpdate: paint,
        onComplete: () => { manual = null; },
      });
    };
    navigate.current = direction => moveTo(position.value + direction * step);
    reveal.current = index => moveTo(index * step);
    const tick = (_time: number, delta: number) => {
      if (!playback.current.moving || manual || !width) return;
      position.value = (position.value + Math.min(delta, 64) * width / 80000) % width;
      paint();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(group);
    measure();
    gsap.ticker.add(tick);
    return () => {
      observer.disconnect();
      gsap.ticker.remove(tick);
      manual?.kill();
      navigate.current = () => {};
      reveal.current = () => {};
    };
  }, [track]);
  return { navigate, reveal };
}
