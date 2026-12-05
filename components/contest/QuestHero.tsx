"use client";

import buttonStyles from "./QuestButton.module.css";
import styles from "./QuestHero.module.css";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Luckiest_Guy } from "next/font/google";
import QuestHeroArtwork from "./QuestHeroArtwork";
import { scrollToQuest } from "./questEvents";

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

export default function QuestHero() {
  const reduce = useReducedMotion();

  return (
    <section>
      <div className="quest-hero relative w-full overflow-hidden pt-16">
        <Twinkle className="left-[6%] top-[10%]" size={14} delay="0s" />
        <Twinkle className="left-[52%] top-[16%] hidden md:block" size={18} delay="0.6s" />
        <Twinkle className="right-[6%] bottom-[14%]" size={12} delay="1.1s" />
        <Twinkle className="right-[30%] top-[12%] hidden md:block" size={10} delay="1.5s" />

        <div className={styles.layout}>
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
            className={styles.art}
          >
            <QuestHeroArtwork />
          </motion.div>

          {/* Copy */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
            className={styles.copy}
          >
            <h1>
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
              Create a promotional video for MagicAgent.ai, showcase your creativity, and compete for a ₹25,000 prize pool.
            </p>
            <div className={styles.actions}>
              <button
                type="button"
                onClick={scrollToQuest}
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
