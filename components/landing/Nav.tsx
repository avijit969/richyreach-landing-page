"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { APP_STORE_URL, AppleIcon, DOWNLOAD_HREF, GetAppButton, GooglePlayIcon, Logo, PLAY_STORE_URL, WEB_APP_URL } from "./ui";
import styles from "./Nav.module.css";
import buttonStyles from "../contest/QuestButton.module.css";

const LINKS = [
  { href: "/#features", label: "Features" },
  { href: "/#arena", label: "Arena" },
  { href: "/#who", label: "Who it's for" },
  { href: "/#how", label: "How it works" },
  { href: "/#faq", label: "FAQ" },
  { href: "/creator-quest", label: "Contest" },
];

export default function Nav({ containMobileMenu = false, variant = "default" }: { containMobileMenu?: boolean; variant?: "default" | "contest" }) {
  const glass = variant === "contest";
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-scrolled={scrolled || open}
      className={`fixed inset-x-0 top-0 z-50 transition-colors ${glass ? styles.glass :
        scrolled || open ? "bg-white/90 backdrop-blur-md border-b border-line" : "bg-transparent border-b border-transparent"
      }`}
    >
      <nav className="max-w-[1272px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link href="/" aria-label="RichyReach home" className={glass ? styles.brand : undefined}>
          <Logo />
        </Link>

        <div className={`hidden lg:flex items-center text-[15px] text-ink/80 ${glass ? "gap-4 xl:gap-7" : "gap-8"}`}>
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className={glass ? styles.link : "hover:text-ink transition-colors"} aria-current={glass && l.href === "/creator-quest" ? "page" : undefined}>
              {l.label}
            </a>
          ))}
        </div>

        <div className="hidden lg:flex items-center gap-5">
          <a href="mailto:support@richyreach.com" className={glass ? styles.link : "text-[15px] text-ink/80 hover:text-ink"}>
            Contact
          </a>
          <a href={WEB_APP_URL} className={glass ? styles.link : "text-[15px] text-ink/80 hover:text-ink"}>
            Web app
          </a>
          {glass ? (
            <a
              href={DOWNLOAD_HREF}
              className={`${buttonStyles.button} gap-2 px-4 py-2.5 text-[14px] font-medium`}
            >
              Get the app
            </a>
          ) : <GetAppButton />}
        </div>

        <button onClick={() => setOpen(!open)} className={`${containMobileMenu ? "lg:hidden min-h-11 min-w-11 flex items-center justify-center -mr-2" : "lg:hidden p-2 -mr-2"} ${glass ? styles.menuButton : "text-ink"}`} aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className={`lg:hidden overflow-hidden border-t ${glass ? styles.mobileMenu : "border-line bg-white"}`}
          >
            <div className={`px-4 py-4 flex flex-col ${containMobileMenu ? "max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain pb-[max(1.5rem,env(safe-area-inset-bottom))]" : ""}`} data-lenis-prevent={containMobileMenu ? "" : undefined}>
              {LINKS.map((l) => (
                <a key={l.href} href={l.href} onClick={() => setOpen(false)} className={`py-3 border-b last:border-0 ${glass ? styles.mobileLink : "text-ink border-line"}`} aria-current={glass && l.href === "/creator-quest" ? "page" : undefined}>
                  {l.label}
                </a>
              ))}
              <a
                href={PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className={`mt-4 inline-flex items-center justify-center gap-2 rounded-full font-medium py-3 ${glass ? buttonStyles.button : "bg-ink text-white"}`}
              >
                <GooglePlayIcon size={16} />
                Get it on Google Play
              </a>
              <a
                href={APP_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className={`mt-3 inline-flex items-center justify-center gap-2 rounded-full font-medium py-3 ${glass ? buttonStyles.button : "bg-ink text-white"}`}
              >
                <AppleIcon size={16} />
                Download on the App Store
              </a>
              <a
                href={WEB_APP_URL}
                onClick={() => setOpen(false)}
                className={`mt-3 rounded-full border text-center font-medium py-3 ${glass ? styles.mobileLink : "border-line text-ink"}`}
              >
                Open the web app
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
