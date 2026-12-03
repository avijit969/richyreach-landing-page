"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useRef, useState } from "react";
import QuestRuleScene from "./QuestRuleScene";
import styles from "./QuestRules.module.css";
import buttonStyles from "./QuestButton.module.css";
import { BadgeCheck, RotateCcw } from "lucide-react";

/** Based on the supplied MagicWebs contest rules; university names are generalised as requested. */
const RULES = [
  {
    scene: 0, title: "Your ticket to enter",
    points: [
      "MagicWebs’ contest is for enrolled students at Universities, promoting MagicAgent.ai through creative videos.",
      "Enter solo: one registration and one final video per person. Organising or judging staff and direct representatives cannot enter.",
      "Keep an active, public Instagram account throughout the contest, measurement and verification periods.",
      "Under 18? Parent or legal guardian consent is required.",
    ],
  },
  {
    scene: 5, title: "Pitch. Approve. Create.",
    points: [
      "Register to receive the product brief: features, audience and promotional goals.",
      "Pitch at least 3 different, original scripts. MagicWebs selects one; get approval before filming.",
      "Create with the approved script in your own style. Send the finished draft for review and make requested corrections.",
      "Get final approval before posting. MagicWebs accepts your collaboration invite after verifying the entry.",
    ],
  },
  {
    scene: 2, title: "Make it original",
    points: [
      "Make a new MagicAgent.ai video for this contest using the brief. Aim for 30–60 seconds unless instructed otherwise.",
      "Try a demo, talking head, story, comedy, relatable, educational or other creative promotional format.",
      "Use licensed or permitted music, footage and assets. No false claims or misleading demos, including AI-generated ones.",
      "No offensive, discriminatory, abusive or inappropriate content. Follow Instagram guidelines and applicable laws.",
    ],
  },
  {
    scene: 1, title: "Post it the right way",
    points: [
      "Publish only the approved Reel, from your registered Instagram account, during the official publishing window.",
      "Invite the official MagicWebs account as collaborator. Use the supplied hashtag and caption instructions.",
      "Keep it public until final verification. Do not delete, archive or materially edit it.",
      "Organic reach only: no paid ads, boosts, bought views, likes, comments or followers, bots, engagement exchanges or artificial traffic.",
    ],
  },
  {
    scene: 6, title: "Every view counts. Fairly.",
    points: [
      "Approved entries rank primarily by verified Reel views, measured for 7 complete days from each Reel’s publication.",
      "Publish within the announced window. Supply Reel Insights when requested; MagicWebs checks these and public metrics.",
      "Artificial views are excluded. Suspicious activity may be investigated; proven manipulation can disqualify you.",
      "Ties: higher verified engagement rate wins, then judges decide on quality and originality.",
    ],
  },
  {
    scene: 4, title: "₹25,000 up for grabs",
    points: [
      "Top 3 eligible entries by verified views: 1st ₹15,000 · 2nd ₹5,000 · 3rd ₹5,000.",
      "Winners are contacted via registered details; ID and payment details may be required. Prizes are non-transferable; applicable taxes apply. Payout dates will be shared.",
      "Standouts may be considered for a MagicWebs Content Creator role based on creativity, production, editing, storytelling, communication, marketing, consistency and professionalism.",
      "Employment is not guaranteed; a separate selection process and terms apply.",
    ],
  },
  {
    scene: 3, title: "Keep your entry in play",
    points: [
      "Disqualification risks: copied, previously published or unlicensed work; false registration details; unapproved or materially changed videos.",
      "No bots, fake accounts, purchased or artificial engagement, or attempts to manipulate judging or verification.",
      "Keep your Reel live and public. Follow Instagram rules and the law; no abusive, threatening or inappropriate behaviour toward others.",
      "MagicWebs reviews suspected violations and communicates its decision to the affected participant.",
    ],
  },
  {
    scene: 7, title: "Your work stays yours",
    points: [
      "You keep ownership and must hold the rights and permissions for everything in your video.",
      "Entering grants MagicWebs a non-exclusive, royalty-free licence to repost, display and use submitted videos for 12 months from submission.",
      "Use is limited to promotional, portfolio and contest purposes on MagicWebs’ owned digital platforms and social channels.",
      "Paid ads, third-party licensing or any use outside this scope need your separate permission.",
    ],
  },
  {
    scene: 0, title: "Universities. Equal chances.",
    points: [
      "MagicWebs runs this contest for students at Universities. Participation does not imply Universities endorse or sponsor MagicWebs or MagicAgent.ai.",
      "University names, logos, branding and announcements need permission from the relevant university.",
      "Everyone is judged by the same published criteria and performance-measurement period.",
      "MagicWebs may verify your eligibility and submitted information.",
    ],
  },
  {
    scene: 8, title: "Dates & decisions",
    points: [
      "Start, registration, submission, publishing, winner and payout schedules, the official Instagram handle and contact email will be announced by MagicWebs.",
      "Reasonable schedule or operational changes may occur. Material eligibility, judging or prize changes will be communicated.",
      "MagicWebs may address technical or uncontrollable issues to preserve fairness; eligibility, approval, verification and disqualification decisions follow these rules.",
      "Send queries or disputes to the official contest contact within the announced objection period.",
    ],
  },
  {
    scene: 3, title: "Ready for your creator quest?",
    points: [
      "By registering, you confirm you have read and understood these rules and supplied accurate information.",
      "Your content must be original or properly licensed. Follow the script approval, video review and Instagram publishing process.",
      "You agree to the 12-month content licence only within the scope described above.",
      "Organiser: MagicWebs. Product: MagicAgent.ai. Participating institutions: Universities.",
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
