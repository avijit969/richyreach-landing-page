"use client";

import buttonStyles from "./QuestButton.module.css";
import styles from "./QuestForm.module.css";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";
import { useId, useRef, useState } from "react";

// Registrations go to the RichyReach backend alongside the waitlist API.
const API = "https://backend-api.richyreach.com/api/contest/register";
const CONTEST_ID = "magicwebs-creator-quest-2026";

const YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year", "Postgraduate", "Other"];
const GENDERS = ["Female", "Male", "Non-binary", "Prefer not to say"];
const CONTENT_TYPES = [
  "Reels / Short Videos",
  "Cinematic Videos",
  "Comedy / Entertainment",
  "Educational Content",
  "Product Reviews",
  "Storytelling",
  "Lifestyle / Vlogs",
  "Other",
];
const CONSENTS = [
  { key: "accurate", label: "I confirm that my information is accurate and my submitted content will be original or properly licensed." },
  { key: "rules", label: "I have read and understood the contest rules and agree to follow the approval process and Instagram publishing requirements." },
  { key: "feature", label: "I retain ownership of my content and grant MagicWebs non-exclusive, royalty-free permission to repost, display and use my submitted videos for 12 months from submission, for promotional, portfolio and contest-related purposes on its owned digital platforms and social media channels. Paid advertising, third-party licensing and other uses require my separate permission." },
  { key: "updates", label: "I agree to receive contest-related updates from MagicWebs." },
] as const;


const initial = {
  fullName: "",
  email: "",
  mobile: "",
  age: "",
  gender: "",
  university: "",
  department: "",
  course: "",
  year: "",
  studentId: "",
  instagramUsername: "",
  instagramUrl: "",
  youtubeUrl: "",
  hasExperience: "",
  hasPromoExperience: "",
  portfolioUrl: "",
};

type Fields = typeof initial;

const input =
  "block h-12 w-full rounded-xl border border-line bg-[#FCFAF7] px-4 text-[16px] text-ink placeholder:text-faint outline-none transition focus:border-[#8B1E35] focus:bg-white focus:ring-4 focus:ring-[#8B1E35]/10";

function Label({ htmlFor, children, optional }: { htmlFor?: string; children: React.ReactNode; optional?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="block text-[14px] font-medium text-ink mb-2">
      {children}
      {optional ? <span className="font-normal text-faint"> (optional)</span> : <span className="text-[#8B1E35]"> *</span>}
    </label>
  );
}

function Section({ step, title, children }: { step: number; title: string; children: React.ReactNode }) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className={`${styles.section} min-w-0`}>
      <h3 id={titleId} className="flex items-start gap-3 text-[18px] sm:text-[20px] leading-7 tracking-[-0.01em] text-ink">
        <span aria-hidden className="w-7 h-7 shrink-0 rounded-full bg-[#5A1028] text-white text-[13px] font-medium flex items-center justify-center">{step}</span>
        <span>{title}</span>
      </h3>
      <div className={styles.fieldGrid}>{children}</div>
    </section>
  );
}

/** A row of pill buttons acting as a single-choice radio group. */
function Pills({ name, options, value, onChange }: { name: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div role="radiogroup" aria-label={name} className="flex flex-wrap gap-x-2 gap-y-3 pb-1">
      {options.map((o) => {
        const active = value === o;
        return (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o)}
            className={`${buttonStyles.button} ${buttonStyles.choice} px-4 py-2 text-[14px] ${
              active ? buttonStyles.burgundy : buttonStyles.light
            }`}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
}

export default function CreatorQuestForm() {
  // Unique field ids, so the form can appear inline and in the popup on the same page.
  const uid = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [f, setF] = useState<Fields>(initial);
  const [contentTypes, setContentTypes] = useState<string[]>([]);
  // One tick accepts every declaration listed under "Read more".
  const [agreed, setAgreed] = useState(false);
  const [consentsOpen, setConsentsOpen] = useState(false);
  const [guardianConsent, setGuardianConsent] = useState(false);
  const isMinor = f.age !== "" && Number(f.age) > 0 && Number(f.age) < 18;
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((p) => ({ ...p, [k]: e.target.value }));
  const pick = (k: keyof Fields) => (v: string) => setF((p) => ({ ...p, [k]: v }));

  const toggleType = (t: string) => setContentTypes((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Native validation covers text inputs; the pill groups and checkboxes need checking here.
    if (!f.university.trim()) return setError("Please enter your university name.");
    if (!f.year) return setError("Please choose your current year of study.");
    if (!f.hasExperience) return setError("Please tell us whether you have content creation experience.");
    if (!f.hasPromoExperience) return setError("Please tell us whether you've made promotional videos before.");
    if (contentTypes.length === 0) return setError("Please pick at least one type of content you create.");
    if (!agreed) return setError("Please accept the declarations to register.");
    if (isMinor && !guardianConsent) return setError("Participants under 18 must have consent from a parent or legal guardian.");

    setLoading(true);
    try {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contest: CONTEST_ID,
          ...Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v.trim()])),
          email: f.email.trim().toLowerCase(),
          instagramUsername: f.instagramUsername.trim().replace(/^@/, ""),
          age: Number(f.age),
          hasExperience: f.hasExperience === "Yes",
          hasPromoExperience: f.hasPromoExperience === "Yes",
          contentTypes,
          consents: { ...Object.fromEntries(CONSENTS.map((c) => [c.key, agreed])), ...(isMinor ? { guardian: guardianConsent } : {}) },
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.success === false) throw new Error(json.error || "Registration failed. Please try again.");
      setDone(true);
      // Bring the confirmation into view (works in the page and inside the popup).
      requestAnimationFrame(() => rootRef.current?.querySelector("[data-quest-scroll]")?.scrollTo({ top: 0 }));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div ref={rootRef} className={styles.root}>
    <AnimatePresence mode="wait">
      {done ? (
        <motion.div
          key="done"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="overflow-y-auto px-5 sm:px-8 py-10 text-center"
        >
          <span className="mx-auto w-14 h-14 rounded-full bg-green/10 text-green flex items-center justify-center">
            <Check size={26} />
          </span>
          <h3 className="mt-6 text-[28px] md:text-[32px] leading-[1.15] tracking-[-0.02em]">You&apos;re Officially In!</h3>
          <p className="mt-3 text-[17px] text-muted">Welcome to MagicWebs Creator Quest 2026.</p>
          <p className="mt-6 text-[15px] text-muted">
            We&apos;ve saved your registration for <span className="text-ink">{f.email.trim()}</span>. Watch your inbox for the brief and next steps.
          </p>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          exit={{ opacity: 0, y: -12 }}
          onSubmit={handleSubmit}
          className={styles.form}
        >
          <div className={styles.fields} data-lenis-prevent data-quest-scroll>
          <Section step={1} title="Personal information">
            <div className="sm:col-span-2">
              <Label htmlFor={`${uid}-fullName`}>Full name</Label>
              <input id={`${uid}-fullName`} className={input} value={f.fullName} onChange={set("fullName")} required autoComplete="name" placeholder="Your full name" />
            </div>
            <div>
              <Label htmlFor={`${uid}-email`}>Email address</Label>
              <input id={`${uid}-email`} type="email" className={input} value={f.email} onChange={set("email")} required autoComplete="email" placeholder="you@example.com" />
            </div>
            <div>
              <Label htmlFor={`${uid}-mobile`}>Mobile number</Label>
              <input
                id={`${uid}-mobile`}
                type="tel"
                inputMode="numeric"
                pattern="(\+?91[\s-]?)?[6-9]\d{9}"
                title="A 10-digit Indian mobile number"
                className={input}
                value={f.mobile}
                onChange={set("mobile")}
                required
                autoComplete="tel"
                placeholder="98765 43210"
              />
            </div>
            <div>
              <Label htmlFor={`${uid}-age`}>Age</Label>
              <input id={`${uid}-age`} type="number" min={1} step={1} className={input} value={f.age} onChange={set("age")} required placeholder="20" />
            </div>
            <div>
              <Label htmlFor={`${uid}-gender`} optional>
                Gender
              </Label>
              <select id={`${uid}-gender`} className={input} value={f.gender} onChange={set("gender")}>
                <option value="">Select</option>
                {GENDERS.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </div>
          </Section>

          <Section step={2} title="University information">
            <div className="sm:col-span-2">
              <Label htmlFor={`${uid}-university`}>University name</Label>
              <input id={`${uid}-university`} className={input} value={f.university} onChange={set("university")} required placeholder="Enter your university name" />
            </div>
            <div>
              <Label htmlFor={`${uid}-department`}>College / Department</Label>
              <input id={`${uid}-department`} className={input} value={f.department} onChange={set("department")} required placeholder="School of Media & Communication" />
            </div>
            <div>
              <Label htmlFor={`${uid}-course`}>Course / Program</Label>
              <input id={`${uid}-course`} className={input} value={f.course} onChange={set("course")} required placeholder="B.A. Journalism" />
            </div>
            <div className="sm:col-span-2">
              <Label>Current year of study</Label>
              <Pills name="Current year of study" options={YEARS} value={f.year} onChange={pick("year")} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor={`${uid}-studentId`} optional>
                Student ID / Enrollment number
              </Label>
              <input id={`${uid}-studentId`} className={input} value={f.studentId} onChange={set("studentId")} placeholder="e.g. 22SCSE1010000" />
            </div>
          </Section>

          <Section step={3} title="Social media & content creation">
            <div>
              <Label htmlFor={`${uid}-instagramUsername`}>Instagram username</Label>
              <input id={`${uid}-instagramUsername`} className={input} value={f.instagramUsername} onChange={set("instagramUsername")} required placeholder="@yourhandle" autoCapitalize="off" />
            </div>
            <div>
              <Label htmlFor={`${uid}-instagramUrl`} optional>
                Instagram profile URL
              </Label>
              <input
                id={`${uid}-instagramUrl`}
                type="url"
                pattern="https?://(www\.)?instagram\.com/.+"
                title="A link like https://instagram.com/yourhandle"
                className={input}
                value={f.instagramUrl}
                onChange={set("instagramUrl")}
                placeholder="https://instagram.com/yourhandle"
              />
            </div>
            <div>
              <Label htmlFor={`${uid}-youtubeUrl`} optional>
                YouTube channel URL
              </Label>
              <input id={`${uid}-youtubeUrl`} type="url" className={input} value={f.youtubeUrl} onChange={set("youtubeUrl")} placeholder="https://youtube.com/@yourchannel" />
            </div>
            <div>
              <Label htmlFor={`${uid}-portfolioUrl`} optional>
                Portfolio / previous work link
              </Label>
              <input id={`${uid}-portfolioUrl`} type="url" className={input} value={f.portfolioUrl} onChange={set("portfolioUrl")} placeholder="https://" />
            </div>
            <div>
              <Label>Do you have previous content creation experience?</Label>
              <Pills name="Previous content creation experience" options={["Yes", "No"]} value={f.hasExperience} onChange={pick("hasExperience")} />
            </div>
            <div>
              <Label>Have you created promotional or marketing videos before?</Label>
              <Pills name="Promotional video experience" options={["Yes", "No"]} value={f.hasPromoExperience} onChange={pick("hasPromoExperience")} />
            </div>
            <div className="sm:col-span-2">
              <Label>What type of content do you create?</Label>
              <p className="-mt-1 mb-3 text-[13px] text-muted">Pick all that apply.</p>
              <div className="flex flex-wrap gap-x-2 gap-y-3 pb-1">
                {CONTENT_TYPES.map((t) => {
                  const active = contentTypes.includes(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleType(t)}
                      className={`${buttonStyles.button} ${buttonStyles.choice} gap-1.5 px-4 py-2 text-[14px] ${
                        active ? buttonStyles.burgundy : buttonStyles.light
                      }`}
                    >
                      {active && <Check size={14} />}
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>
          </Section>

          <Section step={4} title="Declaration & consent">
            <div className={`${styles.consents} sm:col-span-2`}>
              <div className="rounded-2xl bg-[#F7F3ED] p-4">
                <label className="grid grid-cols-[20px_minmax(0,1fr)] items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    required
                    className="mt-0.5 w-5 h-5 accent-[#8B1E35] cursor-pointer"
                  />
                  <span className="text-[15px] leading-relaxed text-ink">
                    I confirm my information is accurate, agree to the contest rules and content usage terms, and agree to receive contest updates from MagicWebs.
                    <span className="text-[#8B1E35]"> *</span>
                  </span>
                </label>
                <button
                  type="button"
                  aria-expanded={consentsOpen}
                  aria-controls={`${uid}-consents`}
                  onClick={() => setConsentsOpen((open) => !open)}
                  className="mt-2 ml-8 inline-flex items-center gap-1 text-[14px] font-medium text-[#8B1E35] underline-offset-4 hover:underline cursor-pointer"
                >
                  {consentsOpen ? "Read less" : "Read more"}
                  <ChevronDown size={16} aria-hidden className={`transition-transform ${consentsOpen ? "rotate-180" : ""}`} />
                </button>
                <AnimatePresence initial={false}>
                  {consentsOpen && (
                    <motion.div
                      id={`${uid}-consents`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <ul className="mt-3 ml-8 flex list-disc flex-col gap-2.5 border-l-2 border-[#8B1E35]/15 pl-8 marker:text-[#8B1E35]">
                        {CONSENTS.map((c) => (
                          <li key={c.key} className="text-[14px] leading-relaxed text-ink/85">{c.label}</li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              {isMinor && (
                <label className="grid grid-cols-[20px_minmax(0,1fr)] items-start gap-3 rounded-2xl bg-[#F7F3ED] p-4 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={guardianConsent}
                    onChange={(e) => setGuardianConsent(e.target.checked)}
                    required
                    className="mt-0.5 w-5 h-5 accent-[#8B1E35] cursor-pointer"
                  />
                  <span className="text-[15px] leading-relaxed text-ink">
                    I am under 18 and have consent from my parent or legal guardian to participate.
                    <span className="text-[#8B1E35]"> *</span>
                  </span>
                </label>
              )}
            </div>
          </Section>
          </div>

          {/* A separate flex row reserves space; it never overlays the consent fields. */}
          <div className={styles.footer}>
            {error && (
              <p role="alert" className="mb-3 text-[14px] text-[#b42318]">
                {error}
              </p>
            )}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <p className="text-center sm:text-left text-[13px] text-muted">
                <span className="text-[#8B1E35]">*</span> Required field
              </p>
              <button
                type="submit"
                disabled={loading}
                className={`${buttonStyles.button} ${buttonStyles.burgundy} w-full sm:w-auto font-medium px-6 py-3.5 text-[15px] leading-6`}
              >
                {loading ? "Registering…" : "Complete My Registration"}
              </button>
            </div>
          </div>
        </motion.form>
      )}
    </AnimatePresence>
    </div>
  );
}
