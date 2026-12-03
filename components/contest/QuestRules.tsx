"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useRef, useState } from "react";
import QuestRuleScene from "./QuestRuleScene";
import styles from "./QuestRules.module.css";
import buttonStyles from "./QuestButton.module.css";
import { BadgeCheck, Camera, GraduationCap, RotateCcw, ShieldAlert, Sparkles, Trophy } from "lucide-react";

/*
 * Rules & requirements for Creator Quest 2026. Everything here mirrors what the registration form
 * already asks for or declares; dates, the brief and prize details are sent by email after registration.
 * Edit this list to change what the popup shows.
 */
const RULES = [
  {
    icon: GraduationCap,
    title: "Who can enter",
    points: [
      "Currently enrolled students of Galgotias University or Sharda University.",
      "You must be 16 or older.",
      "One registration per person, using your own, accurate details.",
    ],
  },
  {
    icon: Camera,
    title: "What you need",
    points: [
      "An active Instagram account (username and profile link are required).",
      "A working email address and mobile number for contest updates.",
      "YouTube channel, portfolio and student ID are optional but help us know your work.",
    ],
  },
  {
    icon: Sparkles,
    title: "Your entry",
    points: [
      "Original content created by you: reels, cinematic edits, comedy, storytelling, educational, reviews or vlogs.",
      "Follow the contest brief we email you after registration.",
      "Only use music, footage and assets you have the right to use.",
    ],
  },
  {
    icon: ShieldAlert,
    title: "Content standards",
    points: [
      "No hateful, sexual, violent, harassing, misleading or illegal content.",
      "No bought followers, fake engagement or copied work.",
      "Breaking the rules or giving false information can lead to disqualification.",
    ],
  },
  {
    icon: Trophy,
    title: "Prizes & featuring",
    points: [
      "Top creators win prizes and get featured by MagicWebs.",
      "By entering, you allow MagicWebs to feature your submitted video on its promotional platforms, subject to the contest terms.",
      "Deadlines, judging and prize details are shared by email after you register.",
    ],
  },
];

export default function QuestRules({ onJoin }: { onJoin: () => void }) {
  const [{ index, direction }, setSlide] = useState({ index: 0, direction: 1 });
  const [replay, setReplay] = useState(0);
  const reduceMotion = useReducedMotion();
  const scrollRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const touchRef = useRef<{ x: number; y: number } | null>(null);
  const rule = RULES[index];
  const isLast = index === RULES.length - 1;

  const goTo = (next: number) => {
    const bounded = Math.max(0, Math.min(RULES.length - 1, next));
    if (bounded === index) return;
    // Keep keyboard focus in the dialog when the illustrated slide is replaced.
    if (scrollRef.current?.contains(document.activeElement)) nextRef.current?.focus({ preventScroll: true });
    setSlide({ index: bounded, direction: bounded > index ? 1 : -1 });
    scrollRef.current?.scrollTo({ top: 0 });
  };

  return (
    <div
      className={styles.root}
      role="region"
      aria-roledescription="carousel"
      aria-label="Contest rulebook"
      onKeyDown={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault();
          goTo(index + (event.key === "ArrowRight" ? 1 : -1));
        }
      }}
    >
      <div className={styles.map}>
        <div className={styles.mapHeading}>
          <strong>Your quest starts here</strong>
          <span>Checkpoint {index + 1} of {RULES.length}</span>
        </div>
        <nav className={styles.steps} aria-label="Rule checkpoints">
          {RULES.map(({ icon: Icon, title }, i) => (
            <button
              key={title}
              type="button"
              className={styles.step}
              aria-label={`Checkpoint ${i + 1}: ${title}`}
              aria-current={index === i ? "step" : undefined}
              aria-controls="quest-rule-slide"
              onClick={() => goTo(i)}
            >
              <Icon size={22} aria-hidden />
            </button>
          ))}
        </nav>
      </div>

      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        Checkpoint {index + 1} of {RULES.length}: {rule.title}
      </p>

      <div
        ref={scrollRef}
        className={styles.viewport}
        data-lenis-prevent
        onTouchStart={(event) => {
          if (event.touches.length !== 1) { touchRef.current = null; return; }
          touchRef.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
        }}
        onTouchCancel={() => { touchRef.current = null; }}
        onTouchEnd={(event) => {
          const start = touchRef.current;
          touchRef.current = null;
          if (!start || !event.changedTouches[0]) return;
          const dx = event.changedTouches[0].clientX - start.x;
          const dy = event.changedTouches[0].clientY - start.y;
          if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) goTo(index + (dx < 0 ? 1 : -1));
        }}
      >
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.section
            key={index}
            id="quest-rule-slide"
            className={styles.slide}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${RULES.length}: ${rule.title}`}
            custom={direction}
            variants={{
              enter: (d: number) => ({ opacity: 0, x: d * 24 }),
              visible: { opacity: 1, x: 0 },
              exit: (d: number) => ({ opacity: 0, x: d * -24 }),
            }}
            initial={reduceMotion ? false : "enter"}
            animate="visible"
            exit={reduceMotion ? undefined : "exit"}
            transition={{ duration: reduceMotion ? 0 : 0.18 }}
          >
            <div className={styles.scene}>
              <div key={`${index}-${replay}`} aria-hidden>
                <QuestRuleScene scene={index} />
              </div>
              <button type="button" className={styles.replay} onClick={() => setReplay((n) => n + 1)} aria-label="Replay character animation">
                <RotateCcw size={16} aria-hidden />
              </button>
            </div>
            <div className={styles.copy}>
              <h3>{rule.title}</h3>
              <ul>
                {rule.points.map((point) => (
                  <li key={point}>
                    <BadgeCheck size={17} aria-hidden />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.section>
        </AnimatePresence>
      </div>

      <div className={styles.footer}>
        <div className={styles.controls}>
          <button type="button" disabled={index === 0} onClick={() => goTo(index - 1)} className={`${buttonStyles.button} ${buttonStyles.light} px-5 py-3 text-[14px] font-medium`}>
            Back
          </button>
          <button ref={nextRef} type="button" onClick={isLast ? onJoin : () => goTo(index + 1)} className={`${buttonStyles.button} px-6 py-3 text-[14px] font-semibold`}>
            {isLast ? "Join the contest" : "Next checkpoint"}
          </button>
        </div>
        <p className={styles.terms}>
          RichyReach&apos;s <a href="/terms">terms</a> and prohibited-content policy also apply.
        </p>
      </div>
    </div>
  );
}
