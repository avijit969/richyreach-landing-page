"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

const MIN_MS = 1600; // long enough for the flame to be seen
const MAX_MS = 3500; // never hold the page longer than this

/** Four-point sparkle centred on (x, y). */
function sparkle(x: number, y: number, r: number) {
  return `M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`;
}

/** A magic lamp (chirag): gold oil lamp with lid, handle and spout, a flickering flame at the spout, and twinkling sparkles. */
export function Diya({ size = 120 }: { size?: number }) {
  return (
    <svg width={(size * 4) / 3} height={size} viewBox="0 0 160 120" aria-hidden className="overflow-visible">
      <defs>
        <radialGradient id="lamp-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffd27a" stopOpacity="0.6" />
          <stop offset="60%" stopColor="#f3a64a" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#f3a64a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="lamp-flame" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#c8431b" />
          <stop offset="35%" stopColor="#f08a24" />
          <stop offset="75%" stopColor="#ffc94d" />
          <stop offset="100%" stopColor="#ffe9a8" />
        </linearGradient>
        <linearGradient id="lamp-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f7dc85" />
          <stop offset="45%" stopColor="#dca43c" />
          <stop offset="100%" stopColor="#94600f" />
        </linearGradient>
      </defs>

      <circle className="diya-glow" cx="141" cy="36" r="34" fill="url(#lamp-glow)" />

      {/* Sparkles around the lamp */}
      <g fill="#dca43c">
        <path className="lamp-sparkle" d={sparkle(28, 42, 6)} />
        <path className="lamp-sparkle lamp-sparkle-2" d={sparkle(98, 30, 5)} />
        <path className="lamp-sparkle lamp-sparkle-3" d={sparkle(52, 24, 4)} />
        <path className="lamp-sparkle lamp-sparkle-4" d={sparkle(118, 92, 4)} />
      </g>

      {/* Embers drifting up from the flame */}
      <circle className="diya-ember" cx="139" cy="20" r="1.3" fill="#ffc94d" />
      <circle className="diya-ember diya-ember-2" cx="144" cy="20" r="1" fill="#f08a24" />
      <circle className="diya-ember diya-ember-3" cx="141" cy="20" r="1.1" fill="#ffe9a8" />

      <g className="diya-flame">
        <path d="M141 16 C 146 28, 151 37, 149 43 C 147 50, 135 50, 133 43 C 131 37, 136 28, 141 16 Z" fill="url(#lamp-flame)" />
        <path d="M141 30 C 143 36, 145 40, 144 44 C 142 48, 140 48, 138 44 C 137 40, 139 36, 141 30 Z" fill="#fff6d8" />
      </g>

      {/* Handle */}
      <path d="M40 74 C 22 68, 16 88, 30 91 C 35 92, 39 89, 41 86" fill="none" stroke="#b07a1e" strokeWidth="5" strokeLinecap="round" />

      {/* Foot */}
      <path d="M60 92 L 55 101 L 89 101 L 84 92 Z" fill="url(#lamp-gold)" />
      <ellipse cx="72" cy="102" rx="22" ry="3.5" fill="#94600f" />

      {/* Body and spout */}
      <path
        d="M36 78 C 36 66, 58 62, 72 63 C 86 64, 96 68, 106 66 C 116 64, 127 57, 135 51 L 142 48 C 140 55, 131 64, 121 72 C 111 82, 104 93, 72 94 C 48 95, 36 88, 36 78 Z"
        fill="url(#lamp-gold)"
      />
      <path d="M44 72 C 52 67, 66 66, 78 68" fill="none" stroke="#fff3c4" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
      <path d="M41 81 C 58 88, 88 88, 105 78" fill="none" stroke="#3f030b" strokeWidth="1.5" opacity="0.55" />
      <g fill="#3f030b" opacity="0.6">
        <circle cx="56" cy="85" r="1.4" />
        <circle cx="72" cy="87" r="1.6" />
        <circle cx="88" cy="85" r="1.4" />
      </g>

      {/* Lid with finial */}
      <path d="M54 64 C 56 52, 86 52, 88 64 Z" fill="url(#lamp-gold)" />
      <ellipse cx="71" cy="64" rx="19" ry="3" fill="#b07a1e" />
      <rect x="69.5" y="47" width="3" height="7" rx="1.5" fill="#b07a1e" />
      <circle cx="71" cy="46" r="3.5" fill="#3f030b" />
    </svg>
  );
}

/** Full-screen intro loader for the Creator Quest page. Fades out once the page has loaded. */
export default function DiyaLoader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const started = performance.now();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const min = reduced ? 400 : MIN_MS;
    let timer: ReturnType<typeof setTimeout>;

    const hide = () => {
      timer = setTimeout(() => setVisible(false), Math.max(0, min - (performance.now() - started)));
    };

    if (document.readyState === "complete") hide();
    else window.addEventListener("load", hide, { once: true });

    const cap = setTimeout(() => setVisible(false), MAX_MS);
    return () => {
      clearTimeout(timer);
      clearTimeout(cap);
      window.removeEventListener("load", hide);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="diya-loader"
          role="status"
          aria-label="Loading Creator Quest 2026"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="diya-loader fixed inset-0 z-[70] flex flex-col items-center justify-center bg-paper"
          data-lenis-prevent
        >
          <Diya size={140} />
          <p className="mt-4 font-mono text-[11px] tracking-[0.14em] uppercase text-muted">Lighting up Creator Quest 2026</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
