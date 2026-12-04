import { useId } from "react";
import styles from "./QuestRules.module.css";

/** Transparent die-cut stickers: a creator and a prop for each part of the rulebook. */
export default function QuestRuleScene({ scene }: { scene: number }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 320 280" fill="none" aria-hidden className={styles.illustration}>
      <defs>
        <filter id={`${id}-sticker`} x="-30%" y="-30%" width="160%" height="170%" colorInterpolationFilters="sRGB">
          <feMorphology in="SourceAlpha" operator="dilate" radius="5" result="edge" />
          <feFlood floodColor="white" />
          <feComposite in2="edge" operator="in" result="paper" />
          <feDropShadow in="paper" dx="0" dy="3" stdDeviation="2" floodColor="#40132a" floodOpacity=".22" />
          <feMerge><feMergeNode /><feMergeNode in="paper" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <linearGradient id={`${id}-gold`} x1="180" y1="50" x2="260" y2="220" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff1b8" /><stop offset=".55" stopColor="#edc66d" /><stop offset="1" stopColor="#c78d34" />
        </linearGradient>
        <linearGradient id={`${id}-hoodie`} x1="80" y1="130" x2="160" y2="240" gradientUnits="userSpaceOnUse">
          <stop stopColor="#db5261" /><stop offset="1" stopColor="#8c203e" />
        </linearGradient>
      </defs>
      <g className={styles.sparkles} fill="#d8a239" stroke="#fff" strokeWidth="2">
        <path d="m55 61 3 9 9 3-9 3-3 9-3-9-9-3 9-3Z" />
        <path d="m270 106 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" />
        <circle cx="244" cy="43" r="3" /><circle cx="47" cy="183" r="2" />
      </g>
      <g className={styles.character} filter={`url(#${id}-sticker)`}>
        {/* Chunky sneakers, hoodie and a friendly creator with a side-swept fringe. */}
        <path d="m96 214-4 24m48-24 7 24" stroke="#362239" strokeWidth="19" strokeLinecap="round" />
        <path d="M80 241h28m29 0h29" stroke="#fff0d8" strokeWidth="13" strokeLinecap="round" />
        <path d="M73 174c2-31 22-44 47-44s48 14 50 44l-9 48H81Z" fill={`url(#${id}-hoodie)`} stroke="#6c1731" strokeWidth="3" />
        <path d="M98 142c10 14 32 14 44 0m-30 20v19m18-19v19" stroke="#f9b2a1" strokeWidth="3" strokeLinecap="round" />
        <path d="M101 196h38l-4 15h-30Z" fill="#8e2941" />
        <path d="M79 165c-15 9-20 27-13 39" stroke="#bc3c54" strokeWidth="20" strokeLinecap="round" />
        <circle cx="68" cy="205" r="10" fill="#efb18f" />
        <g className={styles.wave}>
          <path d="m159 165 20 11 10-31" stroke="#bc3c54" strokeWidth="19" strokeLinecap="round" strokeLinejoin="round" />
          <path d="m189 146 1-13m0 8 9-11" stroke="#efb18f" strokeWidth="10" strokeLinecap="round" />
        </g>
        <path d="M77 100c0-37 17-59 45-59 33 0 47 25 47 58v43H78Z" fill="#35202b" />
        <rect x="108" y="122" width="24" height="24" rx="10" fill="#dc987e" />
        <ellipse cx="121" cy="98" rx="37" ry="40" fill="#f4bd99" />
        <path d="M84 94c-4-37 19-47 36-47 22 0 39 16 40 40-19-3-30-12-35-26-8 17-22 28-41 33Z" fill="#432532" />
        <g className={styles.eyes} fill="#432532"><ellipse cx="106" cy="100" rx="3.5" ry="5" /><ellipse cx="136" cy="100" rx="3.5" ry="5" /></g>
        <ellipse cx="96" cy="111" rx="7" ry="4" fill="#e88d83" fillOpacity=".6" /><ellipse cx="146" cy="111" rx="7" ry="4" fill="#e88d83" fillOpacity=".6" />
        <path d="M112 119q9 8 18-1" stroke="#923f49" strokeWidth="3" strokeLinecap="round" />
        {scene === 0 && <g><path d="m70 53 52-23 53 23-53 23Z" fill={`url(#${id}-gold)`} /><path d="M92 65v17q30 16 60 0V65" fill="#c6913c" /><path d="M168 57v34" stroke="#f5d98b" strokeWidth="3" /><circle cx="168" cy="94" r="5" fill="#f5d98b" /></g>}
      </g>
      <g className={styles.prop} filter={`url(#${id}-sticker)`}>
        {scene === 5 && <g transform="rotate(8 236 160)">
          <rect x="191" y="94" width="89" height="137" rx="12" fill="#fff1d0" stroke="#73304b" strokeWidth="3" />
          <rect x="215" y="86" width="42" height="17" rx="6" fill="#e7ad45" stroke="#73304b" strokeWidth="3" />
          <path d="M207 122h37m-37 15h54m-54 15h45" stroke="#be877d" strokeWidth="4" strokeLinecap="round" />
          <circle cx="235" cy="192" r="24" fill="#84bba3" stroke="#35675a" strokeWidth="3" />
          <path d="m222 192 9 9 17-20" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="m267 134 11-11 10 10-11 11-27 27-14 4 4-14Z" fill="#e8b449" stroke="#73304b" strokeWidth="3" />
        </g>}
        {scene === 6 && <g transform="rotate(-7 237 170)">
          <rect x="184" y="119" width="103" height="113" rx="14" fill="#fff1d0" stroke="#73304b" strokeWidth="3" />
          <path d="M205 209v-27m29 27v-46m29 46v-65" stroke="#a74868" strokeWidth="16" strokeLinecap="round" />
          <path d="m196 151 34-25 20 3 29-36m-22 1 22-1-1 22" stroke="#498775" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M198 222h75" stroke="#73304b" strokeWidth="3" strokeLinecap="round" />
        </g>}
        {scene === 7 && <g transform="rotate(8 236 165)">
          <path d="M192 114h83v107a10 10 0 0 1-10 10h-63a10 10 0 0 1-10-10Z" fill="#fff1d0" stroke="#73304b" strokeWidth="3" />
          <path d="M208 116V96a26 26 0 0 1 52 0v20" stroke="#d7a54a" strokeWidth="11" />
          <circle cx="234" cy="165" r="26" fill="#9a3c5d" />
          <path d="M243 153a15 15 0 1 0 0 24" stroke="#ffe3a1" strokeWidth="5" strokeLinecap="round" />
          <path d="M213 209h42" stroke="#c89579" strokeWidth="4" strokeLinecap="round" />
        </g>}
        {scene === 8 && <g transform="rotate(-7 236 160)">
          <rect x="186" y="108" width="102" height="118" rx="13" fill="#fff1d0" stroke="#73304b" strokeWidth="3" />
          <path d="M188 138h98v-17q0-11-11-11h-76q-11 0-11 11Z" fill="#aa4163" />
          <path d="M210 99v22m52-22v22" stroke="#e8b449" strokeWidth="8" strokeLinecap="round" />
          <path d="M207 157h9m15 0h9m15 0h9m-57 18h9m15 0h9m15 0h9" stroke="#c99580" strokeWidth="6" strokeLinecap="round" />
          <circle cx="265" cy="213" r="26" fill="#eac064" stroke="#73304b" strokeWidth="3" />
          <path d="M265 198v16l10 5" stroke="#73304b" strokeWidth="4" strokeLinecap="round" />
        </g>}
        {scene === 0 && <g>
          <rect x="194" y="115" width="78" height="113" rx="13" fill="#fff2d7" transform="rotate(8 233 172)" />
          <path d="m206 139 30-15 27 15-27 14Z" fill="#9b3e56" /><path d="M218 153v12h35v-12" stroke="#9b3e56" strokeWidth="4" />
          <path d="M211 186h43m-40 12h29" stroke="#c8ac8e" strokeWidth="5" strokeLinecap="round" />
          <circle cx="264" cy="218" r="21" fill={`url(#${id}-gold)`} /><path d="m254 218 7 7 12-15" stroke="#684026" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </g>}
        {scene === 1 && <g>
          <circle cx="233" cy="117" r="47" stroke="#f4d894" strokeWidth="9" /><circle cx="233" cy="117" r="39" stroke="#fff4da" strokeOpacity=".4" strokeWidth="3" />
          <path d="M233 166v61m-23 13 23-20 23 20" stroke="#cda972" strokeWidth="6" strokeLinecap="round" />
          <rect x="214" y="85" width="38" height="66" rx="8" fill="#fff0d4" stroke="#b98b50" strokeWidth="3" />
          <rect x="220" y="97" width="26" height="42" rx="4" fill="#9b3e56" /><circle cx="233" cy="119" r="8" fill="#f7cf89" /><path d="M228 90h10" stroke="#b98b50" strokeWidth="2" strokeLinecap="round" />
        </g>}
        {scene === 2 && <g>
          <rect x="181" y="135" width="105" height="82" rx="9" fill="#fff0d4" stroke="#c89d5d" strokeWidth="3" />
          <g className={styles.clapper}><path d="m180 131 99-24 6 24-100 24Z" fill="#46263c" /><path d="m194 128 12 21m13-27 12 20m13-26 12 20m13-26 10 19" stroke="#f4d894" strokeWidth="10" /></g>
          <circle cx="234" cy="177" r="23" fill="#9b3e56" /><path d="m229 165 15 12-15 12Z" fill="#fff0d4" />
          <path d="M194 229h23m48 0h15" stroke="#f4d894" strokeWidth="4" strokeLinecap="round" />
        </g>}
        {scene === 3 && <g>
          <path d="m234 103 49 19v40c0 32-25 56-49 67-24-11-49-35-49-67v-40Z" fill={`url(#${id}-gold)`} stroke="#fff0ba" strokeWidth="3" />
          <path d="m234 116 37 14v32c0 24-17 44-37 54-20-10-37-30-37-54v-32Z" fill="#774058" /><path d="m213 162 15 16 29-35" stroke="#ffe7a6" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        </g>}
        {scene === 4 && <g>
          <path d="M205 117h-19v21c0 20 21 28 33 28m44-49h19v21c0 20-21 28-33 28" stroke="#dba848" strokeWidth="9" />
          <path d="M203 104h62v38c0 26-15 40-31 40s-31-14-31-40Z" fill={`url(#${id}-gold)`} stroke="#ffe7a6" strokeWidth="3" />
          <path d="M234 183v28m-24 8h48" stroke="#e8bc60" strokeWidth="10" strokeLinecap="round" /><rect x="205" y="222" width="58" height="17" rx="4" fill="#fff0d4" />
          <path d="m234 118 5 11 12 2-9 8 2 12-10-6-10 6 2-12-9-8 12-2Z" fill="#fff5d6" />
          <path d="m186 78-5-10m90 14 8-8m-38-6 2-12" stroke="#f5d98b" strokeWidth="5" strokeLinecap="round" />
        </g>}
      </g>
    </svg>
  );
}
