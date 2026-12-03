"use client";

import { useCallback, useEffect, useRef, type CSSProperties, type ReactNode } from "react";

type ScrollExpandProps = {
  src?: string;
  mediaType?: "image" | "video";
  poster?: string;
  alt?: string;
  title?: string;
  scrollHint?: string;
  startWidth?: number;
  startHeight?: number;
  startRadius?: number;
  endRadius?: number;
  mediaZoom?: number;
  scrollDistance?: number;
  holdDistance?: number;
  smoothing?: number;
  overlayScrim?: number;
  useWindowScroll?: boolean;
  enabled?: boolean;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const smoothstep = (start: number, end: number, value: number) => {
  const progress = clamp((value - start) / (end - start || 0.000001), 0, 1);
  return progress * progress * (3 - 2 * progress);
};

export default function ScrollExpand({
  src = "",
  mediaType = "image",
  poster = "",
  alt = "",
  title = "",
  scrollHint = "",
  startWidth = 42,
  startHeight = 58,
  startRadius = 24,
  endRadius = 0,
  mediaZoom = 1.35,
  scrollDistance = 0.9,
  holdDistance = 0.2,
  smoothing = 0.1,
  overlayScrim = 0.45,
  useWindowScroll = false,
  enabled = true,
  children,
  className = "",
  style,
}: ScrollExpandProps) {
  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLImageElement | HTMLVideoElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);

  const applyProgress = useCallback((progress: number) => {
    const frame = frameRef.current;
    const media = mediaRef.current;
    if (!frame || !media) return;

    const config = { startWidth, startHeight, startRadius, endRadius, mediaZoom, overlayScrim };
    const eased = smoothstep(0, 1, progress);
    const width = config.startWidth + (100 - config.startWidth) * eased;
    const height = config.startHeight + (100 - config.startHeight) * eased;
    const insetX = Math.max(0, (100 - width) / 2);
    const insetY = Math.max(0, (100 - height) / 2);
    const radius = config.startRadius + (config.endRadius - config.startRadius) * eased;

    frame.style.clipPath = `inset(${insetY}% ${insetX}% ${insetY}% ${insetX}% round ${radius}px)`;
    media.style.transform = `scale(${config.mediaZoom + (1 - config.mediaZoom) * eased})`;
    if (scrimRef.current) scrimRef.current.style.opacity = `${config.overlayScrim * eased}`;

    if (titleRef.current) {
      const exit = smoothstep(0.4, 0.68, progress);
      titleRef.current.style.opacity = `${1 - exit}`;
      titleRef.current.style.transform = `translate3d(0, ${-28 * exit}px, 0) scale(${1 + 0.06 * exit})`;
    }
    if (hintRef.current) {
      const exit = smoothstep(0, 0.12, progress);
      hintRef.current.style.opacity = `${1 - exit}`;
      hintRef.current.style.transform = `translate3d(0, ${8 * exit}px, 0)`;
    }
    if (overlayRef.current) {
      const enter = smoothstep(0.68, 1, progress);
      // Keep the card surface fully opaque once it enters; fading the whole
      // overlay lets the globe lettering bleed through its text and button.
      overlayRef.current.style.opacity = enter > 0.005 ? "1" : "0";
      overlayRef.current.style.transform = `translate3d(0, ${18 * (1 - enter)}px, 0)`;
    }
  }, [endRadius, mediaZoom, overlayScrim, startHeight, startRadius, startWidth]);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!root || !track || !stage) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frameId = 0;
    let current = 0;
    let target = 0;
    let stageHeight = 0;
    let running = false;

    const measure = () => {
      stageHeight = useWindowScroll ? window.innerHeight : root.clientHeight;
      if (stageHeight <= 0) return;
      stage.style.height = `${stageHeight}px`;
      track.style.height = `${stageHeight * (1 + Math.max(0, scrollDistance) + Math.max(0, holdDistance))}px`;
      const width = root.clientWidth || stageHeight;
      stage.style.setProperty("--scroll-expand-title-size", `${clamp(width * 0.038, 24, 42)}px`);
    };

    const readProgress = () => {
      if (!enabled) return 1;
      const span = stageHeight * Math.max(0.01, scrollDistance);
      if (useWindowScroll) return clamp(-track.getBoundingClientRect().top / span, 0, 1);
      return clamp(root.scrollTop / span, 0, 1);
    };

    const tick = () => {
      const follow = smoothing <= 0 || reduceMotion ? 1 : 1 - Math.exp(-1 / (60 * smoothing));
      current += (target - current) * follow;
      if (Math.abs(target - current) < 0.0004) {
        current = target;
        running = false;
      }
      applyProgress(current);
      frameId = running ? requestAnimationFrame(tick) : 0;
    };

    const kick = () => {
      if (running) return;
      running = true;
      if (!frameId) frameId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      target = readProgress();
      if (smoothing <= 0 || reduceMotion) {
        current = target;
        applyProgress(current);
      } else {
        kick();
      }
    };

    const onResize = () => {
      measure();
      target = readProgress();
      current = target;
      applyProgress(current);
    };

    measure();
    target = readProgress();
    current = target;
    applyProgress(current);
    const scroller: Window | HTMLElement = useWindowScroll ? window : root;
    scroller.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    const observer = new ResizeObserver(onResize);
    observer.observe(root);

    return () => {
      if (frameId) cancelAnimationFrame(frameId);
      scroller.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      observer.disconnect();
    };
  }, [applyProgress, enabled, holdDistance, scrollDistance, smoothing, useWindowScroll]);

  return (
    <section aria-label={title || "A story about student research"} className={`scroll-expand ${useWindowScroll ? "" : "scroll-expand--scroller"} ${className}`.trim()} ref={rootRef} style={style}>
      <div className="scroll-expand__track" ref={trackRef}>
        <div className="scroll-expand__stage" ref={stageRef}>
          <div className="scroll-expand__frame" ref={frameRef}>
            {mediaType === "video" ? (
              <video autoPlay className="scroll-expand__media" loop muted playsInline poster={poster} ref={(element) => { mediaRef.current = element; }} src={src} />
            ) : (
              <img alt={alt} className="scroll-expand__media" decoding="async" draggable={false} fetchPriority="high" ref={(element) => { mediaRef.current = element; }} src={src} />
            )}
            <div aria-hidden="true" className="scroll-expand__scrim" ref={scrimRef} />
            {children ? <div className="scroll-expand__overlay" ref={overlayRef}>{children}</div> : null}
          </div>
          {title ? <h2 className="scroll-expand__title" ref={titleRef}><span>{title}</span></h2> : null}
          {scrollHint ? <p className="scroll-expand__hint" ref={hintRef}>{scrollHint}</p> : null}
        </div>
      </div>
    </section>
  );
}
