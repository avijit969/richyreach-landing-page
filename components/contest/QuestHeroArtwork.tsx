"use client";

import { motion, useInView, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import styles from "./QuestHeroArtwork.module.css";
import { QUEST_READY_EVENT } from "./questEvents";

const ASSETS = [
  { name: "reel-cards", width: 443, height: 376, left: 6, top: 16, size: 25, angle: -12 },
  { name: "crown-ticket", width: 480, height: 246, left: 28, top: 7, size: 27, angle: -9 },
  { name: "laurel-trophy", width: 355, height: 265, left: 57, top: 7, size: 20, angle: 12 },
  { name: "gold-trophy", width: 480, height: 439, left: 73, top: 24, size: 22, angle: 9 },
  { name: "ring-light", width: 480, height: 720, left: 2, top: 40, size: 19, angle: -12 },
  { name: "microphone", width: 480, height: 320, left: 76, top: 50, size: 27, angle: 16 },
  { name: "growth-chart", width: 480, height: 320, left: 10, top: 74, size: 27, angle: -8 },
  { name: "payment-badge", width: 560, height: 373, left: 58, top: 76, size: 31, angle: 7 },
] as const;

type Point = { x: number; y: number };
type Size = { width: number; height: number };
const AWAY = { x: -10000, y: -10000 };
const SPRING = { stiffness: 145, damping: 19, mass: 0.7 };
// Soft, slightly bouncy reveal so each asset visibly slides out from behind the creators.
const REVEAL_SPRING = { stiffness: 70, damping: 11, mass: 1 };
const REVEAL_DELAY_MS = 120;
const REVEAL_STAGGER_MS = 85;
// Hidden spot behind the creators' torsos (fractions of the scene) the assets emerge from.
const ORIGIN = { x: 0.5, y: 0.6 };
// How far toward that spot each asset starts (1 = exactly on it); slightly under 1 so they fan out.
const PULL = 0.9;
// The loader fires its event from onExitComplete, while its node can still be in the DOM,
// so remember the event instead of re-checking the DOM when it arrives.
let loaderDone = false;
const subscribeReady = (notify: () => void) => {
  const onReady = () => { loaderDone = true; notify(); };
  window.addEventListener(QUEST_READY_EVENT, onReady);
  return () => window.removeEventListener(QUEST_READY_EVENT, onReady);
};
const loaderFinished = () => loaderDone || !document.querySelector("[data-quest-loader]");
const serverReady = () => false;

/** Use the resting position, not the moving image, to avoid feedback jitter. */
export function repelOffset(pointer: Point, center: Point, width: number): Point {
  const dx = center.x - pointer.x;
  const dy = center.y - pointer.y;
  const distance = Math.hypot(dx, dy);
  const radius = Math.min(170, width * 0.32);
  if (radius <= 0 || distance >= radius) return { x: 0, y: 0 };
  const strength = (1 - distance / radius) ** 2 * Math.min(78, width * 0.14);
  // A direct hit still has a direction to escape in.
  if (distance < 1) return { x: strength * 0.7, y: -strength * 0.7 };
  return { x: dx / distance * strength, y: dy / distance * strength };
}

function FloatingAsset({ asset, index, pointer, dimensions, play, reduced }: {
  asset: (typeof ASSETS)[number];
  index: number;
  pointer: MotionValue<Point>;
  dimensions: MotionValue<Size>;
  play: boolean;
  reduced: boolean;
}) {
  const burst = useSpring(0, REVEAL_SPRING);
  useEffect(() => {
    if (!play) return;
    const timer = setTimeout(() => burst.set(1), REVEAL_DELAY_MS + index * REVEAL_STAGGER_MS);
    return () => clearTimeout(timer);
  }, [play, index, burst]);
  const offset = useTransform(() => {
    const { width, height } = dimensions.get();
    const imageWidth = width * asset.size / 100;
    return repelOffset(pointer.get(), {
      x: width * asset.left / 100 + imageWidth / 2,
      y: height * asset.top / 100 + imageWidth * asset.height / asset.width / 2,
    }, width);
  });
  const x = useSpring(useTransform(offset, (value) => value.x), SPRING);
  const y = useSpring(useTransform(offset, (value) => value.y), SPRING);
  // Start tucked behind the creators, then slide outward to the resting positions.
  const popX = useTransform(() => {
    const { width } = dimensions.get();
    const center = width * (asset.left + asset.size / 2) / 100;
    return x.get() + (width * ORIGIN.x - center) * PULL * (1 - burst.get());
  });
  const popY = useTransform(() => {
    const { width, height } = dimensions.get();
    const center = height * asset.top / 100 + width * asset.size / 100 * asset.height / asset.width / 2;
    return y.get() + (height * ORIGIN.y - center) * PULL * (1 - burst.get());
  });
  const rotate = useTransform(() => x.get() / 7.8 + (1 - burst.get()) * (index % 2 ? 14 : -14));
  const scale = useTransform(burst, [0, 1], [0.35, 1], { clamp: false });
  // The creators occlude the start; the brief fade only avoids a first-frame flash at the edges.
  const opacity = useTransform(burst, [0, 0.06], [0, 1]);
  return (
    <motion.div
      aria-hidden
      className={styles.asset}
      style={{ left: `${asset.left}%`, top: `${asset.top}%`, width: `${asset.size}%`, x: reduced ? 0 : popX, y: reduced ? 0 : popY, rotate: reduced ? 0 : rotate, scale: reduced ? 1 : scale, opacity: reduced ? 1 : opacity }}
    >
      <div className={styles.drift} style={{ "--angle": `${asset.angle}deg`, "--delay": `${-index * 0.83}s`, "--duration": `${5 + index * 0.35}s` } as CSSProperties}>
        <Image
          src={`/contest/hero/${asset.name}.webp`}
          alt=""
          width={asset.width}
          height={asset.height}
          sizes="(min-width: 1440px) 200px, (min-width: 1024px) 16vw, (min-width: 640px) 170px, 28vw"
          className={styles.assetImage}
          loading="eager"
          draggable={false}
        />
      </div>
    </motion.div>
  );
}

export default function QuestHeroArtwork() {
  const rootRef = useRef<HTMLDivElement>(null);
  const pointer = useMotionValue<Point>(AWAY);
  const dimensions = useMotionValue<Size>({ width: 0, height: 0 });
  const reduced = useReducedMotion() ?? false;
  const inView = useInView(rootRef, { margin: "100px" });
  const entered = useInView(rootRef, { once: true, amount: 0.25 });
  const ready = useSyncExternalStore(subscribeReady, loaderFinished, serverReady);
  const creatorRef = useRef<HTMLImageElement>(null);
  const [imageReady, setImageReady] = useState(false);
  const play = ready && imageReady && entered;

  // A cached image can finish loading before hydration, so onLoad never fires.
  useEffect(() => {
    if (creatorRef.current?.complete) setImageReady(true);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const observer = new ResizeObserver(([entry]) => {
      dimensions.set({ width: entry.contentRect.width, height: entry.contentRect.height });
      pointer.set(AWAY);
    });
    observer.observe(root);
    return () => observer.disconnect();
  }, [dimensions, pointer]);

  return (
    <div
      ref={rootRef}
      className={styles.scene}
      data-active={ready && entered && inView && !reduced}
      onPointerMove={(event) => {
        if (reduced || !ready || event.pointerType === "touch") return;
        const rect = event.currentTarget.getBoundingClientRect();
        pointer.set({ x: event.clientX - rect.left, y: event.clientY - rect.top });
      }}
      onPointerLeave={() => pointer.set(AWAY)}
      onPointerCancel={() => pointer.set(AWAY)}
    >
      <div aria-hidden className={styles.halo} />
      <div className={styles.creators}>
        <Image
          src="/contest/hero/creators.webp"
          alt="Two confident creators in burgundy hoodies, with one holding a phone and raising her fist"
          width={1400}
          height={933}
          preload
          sizes="(min-width: 1440px) 610px, (min-width: 1024px) 48vw, (min-width: 640px) 530px, 92vw"
          ref={creatorRef}
          className={styles.creatorImage}
          onLoad={() => setImageReady(true)}
          draggable={false}
        />
      </div>
      {ASSETS.map((asset, index) => <FloatingAsset key={asset.name} asset={asset} index={index} pointer={pointer} dimensions={dimensions} play={play} reduced={reduced} />)}
    </div>
  );
}
