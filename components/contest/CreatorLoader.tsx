"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import LoaderIllustration from "./LoaderIllustration";
import styles from "./CreatorLoader.module.css";
import { QUEST_READY_EVENT } from "./questEvents";

const SCENE_COUNT = 4;
const SLIDE_MS = 400;
const MAX_MS = 3500;

export default function CreatorLoader() {
  const [visible, setVisible] = useState(true);
  const [scene, setScene] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!visible) return;
    const started = performance.now();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const minimum = reduced ? 400 : SCENE_COUNT * SLIDE_MS;
    let readyTimer: ReturnType<typeof setTimeout> | undefined;
    const finishWhenReady = () => {
      readyTimer = setTimeout(() => setVisible(false), Math.max(0, minimum - (performance.now() - started)));
    };
    const slides = reduced ? undefined : setInterval(() => setScene((current) => Math.min(current + 1, SCENE_COUNT - 1)), SLIDE_MS);
    const cap = setTimeout(() => setVisible(false), reduced ? 400 : MAX_MS);
    if (document.readyState === "complete") finishWhenReady();
    else window.addEventListener("load", finishWhenReady, { once: true });

    return () => {
      clearInterval(slides);
      clearTimeout(readyTimer);
      clearTimeout(cap);
      window.removeEventListener("load", finishWhenReady);
    };
  }, [visible]);

  return (
    <AnimatePresence onExitComplete={() => window.dispatchEvent(new Event(QUEST_READY_EVENT))}>
      {visible && (
        <motion.div
          className={styles.loader}
          data-quest-loader
          role="status"
          aria-label="Loading Creator Quest"
          data-lenis-prevent
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.25 }}
        >
          <div className={styles.stage} aria-hidden>
            <AnimatePresence initial={false}>
              <motion.div key={scene} className={styles.slide}
                initial={{ opacity: 0, x: reduceMotion ? 0 : 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: reduceMotion ? 0 : -24 }}
                transition={{ duration: reduceMotion ? 0 : 0.12 }}>
                <LoaderIllustration scene={scene} />
              </motion.div>
            </AnimatePresence>
          </div>
          <p className={styles.caption} aria-hidden>Loading Creator Quest 2026</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
