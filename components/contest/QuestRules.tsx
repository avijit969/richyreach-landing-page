"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useRef, useState } from "react";
import QuestRuleScene from "./QuestRuleScene";
import styles from "./QuestRules.module.css";
import buttonStyles from "./QuestButton.module.css";
import { BadgeCheck, RotateCcw } from "lucide-react";

/** Condensed from the supplied MagicWebs contest rules into five plain-language steps. */
const RULES = [
  {
    scene: 0, title: "Who can enter",
    points: [
      "Open to enrolled university students. One entry per person.",
      "Keep your Instagram account public until results are verified.",
      "Under 18? You need a parent or guardian’s consent.",
      "MagicWebs staff and judges can’t take part.",
    ],
  },
  {
    scene: 5, title: "Pitch, then create",
    points: [
      "Register to get the MagicAgent.ai product brief.",
      "Pitch 3 original script ideas. We approve one before you film.",
      "Shoot a 30–60 second video in your style and send the draft for review.",
      "Use only your own or licensed music and footage. No false claims or offensive content.",
    ],
  },
  {
    scene: 1, title: "Post it right",
    points: [
      "Post only the approved Reel from your registered account, within the announced window.",
      "Add MagicWebs as a collaborator and use the given hashtag and caption.",
      "Keep it public and unedited until final verification.",
      "Organic reach only: no paid boosts, bots, or bought views and likes.",
    ],
  },
  {
    scene: 4, title: "Win ₹25,000",
    points: [
      "Top 3 by verified views, counted for 7 days after posting: ₹15,000 · ₹5,000 · ₹5,000.",
      "Ties go to the higher engagement rate, then to the judges.",
      "Fake engagement or breaking the rules means disqualification.",
      "Standout creators may be considered for a MagicWebs creator role (not guaranteed).",
    ],
  },
  {
    scene: 7, title: "Your rights & the fine print",
    points: [
      "You keep ownership of your video.",
      "MagicWebs may repost it on its own channels for 12 months. Paid ads need your separate OK.",
      "Winners may need to share ID for payout, and taxes apply. Dates and contact details will be announced.",
      "Universities don’t endorse or sponsor this contest.",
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
          <strong>Your creator rulebook</strong>
          <span>Step {index + 1} of {RULES.length}</span>
        </div>
        <nav className={styles.steps} aria-label="Rule checkpoints">
          {RULES.map(({ title }, i) => (
            <button
              key={title}
              type="button"
              className={styles.step}
              aria-label={`Checkpoint ${i + 1}: ${title}`}
              aria-current={index === i ? "step" : undefined}
              aria-controls="quest-rule-slide"
              onClick={() => goTo(i)}
            >
              <span className={styles.stepNumber} aria-hidden>{i + 1}</span>
            </button>
          ))}
        </nav>
      </div>

      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        Step {index + 1} of {RULES.length}: {rule.title}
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
                <QuestRuleScene scene={rule.scene} />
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
            {isLast ? "Join the contest" : "Next rule"}
          </button>
        </div>
        <p className={styles.terms}>
          RichyReach&apos;s <a href="/terms">terms</a> and prohibited-content policy also apply.
        </p>
      </div>
    </div>
  );
}
