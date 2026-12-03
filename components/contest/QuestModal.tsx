"use client";

import buttonStyles from "./QuestButton.module.css";
import styles from "./QuestModal.module.css";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useId, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

interface QuestModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  children: React.ReactNode;
  scrollBody?: boolean;
}

const subscribe = () => () => {};

/**
 * Popup rendered into <body> (so the pinned section can't trap it): a bottom sheet on phones,
 * a centred panel on larger screens. Only the body scrolls; the header remains in view.
 * Native scrolling inside the dialog opts out of Lenis.
 */
export default function QuestModal({ open, onClose, title, eyebrow, children, scrollBody = true }: QuestModalProps) {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const titleId = useId();
  const reduceMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const viewport = window.visualViewport;
    const fitViewport = () => {
      const overlay = overlayRef.current;
      if (!overlay) return;
      const height = viewport?.height ?? window.innerHeight;
      overlay.style.height = `${height}px`;
      overlay.style.top = `${viewport?.offsetTop ?? 0}px`;
      overlay.dataset.compact = String(height < 520);
    };
    fitViewport();
    viewport?.addEventListener("resize", fitViewport);
    viewport?.addEventListener("scroll", fitViewport);
    window.addEventListener("resize", fitViewport);
    return () => {
      viewport?.removeEventListener("resize", fitViewport);
      viewport?.removeEventListener("scroll", fitViewport);
      window.removeEventListener("resize", fitViewport);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    const prevPadding = html.style.paddingRight;
    const scrollbarWidth = window.innerWidth - html.clientWidth;
    if (scrollbarWidth > 0) {
      html.style.paddingRight = `${parseFloat(getComputedStyle(html).paddingRight) + scrollbarWidth}px`;
    }
    html.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
      }
      if (e.key !== "Tab") return;
      const focusable = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex="0"]',
      ) ?? []).filter((el) => el.getClientRects().length > 0);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (!dialogRef.current?.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    const t = setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 50);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      html.style.overflow = prevOverflow;
      html.style.paddingRight = prevPadding;
      prevFocus?.focus?.({ preventScroll: true });
    };
  }, [open]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="quest-modal"
          ref={overlayRef}
          className={styles.overlay}
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <div className="absolute inset-0 bg-[#2a0612]/70 backdrop-blur-sm" aria-hidden onClick={onClose} />
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduceMotion ? 0 : 16 }}
              transition={{ duration: reduceMotion ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex max-h-full min-h-0 w-full sm:max-w-[760px] flex-col overflow-hidden rounded-t-[28px] sm:rounded-[28px] bg-white shadow-[0_40px_120px_-30px_rgba(20,0,8,0.7)]"
            >
              <header className={styles.header}>
                <div className="min-w-0">
                  {eyebrow && <p className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#8B1E35]">{eyebrow}</p>}
                  <h2 id={titleId} className={styles.title}>{title}</h2>
                </div>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  className={`${buttonStyles.button} ${buttonStyles.light} shrink-0 w-11 h-11`}
                >
                  <X size={18} />
                </button>
              </header>
              <div
                className={scrollBody
                  ? "min-h-0 overflow-y-auto overscroll-contain px-5 sm:px-8 pt-6 sm:pt-8 pb-[max(1.5rem,env(safe-area-inset-bottom))] [scroll-padding-block:1.5rem]"
                  : "flex min-h-0 flex-col overflow-hidden"}
                data-lenis-prevent
                data-quest-scroll={scrollBody ? "" : undefined}
              >
                {children}
              </div>
            </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
