"use client";

import buttonStyles from "./QuestButton.module.css";
import styles from "./QuestHero.module.css";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import Image from "next/image";
import { Luckiest_Guy } from "next/font/google";
import { useEffect, useRef } from "react";
import { openQuest } from "./questEvents";

const questFont = Luckiest_Guy({ weight: "400", subsets: ["latin"], display: "swap" });

/** Four-point sparkle centred in a 20x20 box. */
function Twinkle({ className, size, delay }: { className: string; size: number; delay: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden className={`absolute ${className}`}>
      <path
        className="lamp-sparkle"
        style={{ animationDelay: delay }}
        d="M10 0 Q10 10 20 10 Q10 10 10 20 Q10 10 0 10 Q10 10 10 0 Z"
        fill="#ffd9a0"
      />
    </svg>
  );
}

const SPRING = { stiffness: 80, damping: 18, mass: 0.7 };
const IDLE_AFTER_MS = 2500;

export default function QuestHero() {
  const reduce = useReducedMotion();
  const artRef = useRef<HTMLDivElement>(null);

  // Cursor position relative to the illustration, -1..1 on each axis.
  const lookX = useMotionValue(0);
  const lookY = useMotionValue(0);
  const sx = useSpring(lookX, SPRING);
  const sy = useSpring(lookY, SPRING);

  // The illustration tilts toward the cursor like a card held in the light.
  const rotateY = useTransform(sx, [-1, 1], [-9, 9]);
  const rotateX = useTransform(sy, [-1, 1], [6, -6]);
  const artX = useTransform(sx, [-1, 1], ["-1.5%", "1.5%"]);
  const artY = useTransform(sy, [-1, 1], ["-1.2%", "1.2%"]);
  // Light behind her drifts with the cursor.
  const glow = useTransform([sx, sy], ([x, y]: number[]) => {
    const gx = 30 + x * 12;
    const gy = 48 + y * 10;
    return `radial-gradient(640px circle at ${gx}% ${gy}%, rgba(255,150,110,0.28), transparent 70%)`;
  });

  useEffect(() => {
    if (reduce) return;
    let lastMove = -Infinity;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const art = artRef.current;
      if (!art) return;
      const r = art.getBoundingClientRect();
      const nx = (e.clientX - (r.left + r.width / 2)) / (window.innerWidth * 0.5);
      const ny = (e.clientY - (r.top + r.height / 2)) / (window.innerHeight * 0.6);
      lookX.set(Math.max(-1, Math.min(1, nx)));
      lookY.set(Math.max(-1, Math.min(1, ny)));
      lastMove = performance.now();
    };

    // With no cursor (touch, or the mouse at rest) the illustration sways on its own.
    const wander = (t: number) => {
      if (t - lastMove > IDLE_AFTER_MS) {
        const s = t / 1000;
        lookX.set(Math.sin(s * 0.5) * 0.55);
        lookY.set(Math.sin(s * 0.37 + 1) * 0.35);
      }
      raf = requestAnimationFrame(wander);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(wander);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [reduce, lookX, lookY]);

  return (
    <section className="pt-16">
      <div className="quest-hero relative w-full overflow-hidden">
        <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: glow }} />
        <Twinkle className="left-[6%] top-[10%]" size={14} delay="0s" />
        <Twinkle className="left-[52%] top-[16%] hidden md:block" size={18} delay="0.6s" />
        <Twinkle className="right-[6%] bottom-[14%]" size={12} delay="1.1s" />
        <Twinkle className="right-[30%] top-[12%] hidden md:block" size={10} delay="1.5s" />

        <div className={styles.layout}>
          {/* Illustration (left on desktop, below the copy on phones) */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
            className={styles.art}
            style={{ perspective: 1200 }}
          >
            <motion.div
              ref={artRef}
              className="quest-float relative aspect-[1519/1035]"
              style={{ rotateX, rotateY, x: artX, y: artY, transformStyle: "preserve-3d" }}
            >
              <Image
                src="/richyreach-app-ui/creator-avatar.webp"
                alt="Illustrated creator in a red puffer jacket holding a phone, surrounded by reels, likes, coins and a trophy"
                fill
                priority
                sizes="(min-width: 1024px) 50vw, (min-width: 600px) 520px, 92vw"
                className="object-contain select-none [mask-image:linear-gradient(to_bottom,#000_88%,transparent)]"
                draggable={false}
              />
            </motion.div>
          </motion.div>

          {/* Copy */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
            className={styles.copy}
          >
            <span className={styles.badge}>
              <Sparkles size={14} className="text-[#ffd9a0]" />
              Calling all creators at Galgotias University
            </span>
            <h1 className={styles.heading}>
              <span className={styles.brand}>MagicWebs</span>{" "}
              <span className={`${questFont.className} ${styles.display}`}>
                <span className={styles.word}>Creator</span>{" "}
                <span className={styles.lastLine}>
                  <span>Quest</span>{" "}
                  <span className={styles.year}>2026</span>
                </span>
              </span>
            </h1>
            <p className="mt-5 max-w-[460px] mx-auto lg:mx-0 text-[16px] sm:text-[17px] leading-relaxed text-white/75">
              Register now for an exciting opportunity to showcase your creativity and win exciting prizes!
            </p>
            <div className={styles.actions}>
              <button
                type="button"
                onClick={() => openQuest("join")}
                className={`${buttonStyles.button} group gap-2 font-medium px-6 py-3.5`}
              >
                Register now
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
              </button>
              <span className="text-[14px] text-white/60">Free to enter · Takes 3 minutes</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
