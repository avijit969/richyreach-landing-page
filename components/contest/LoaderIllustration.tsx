import { useId } from "react";
import styles from "./CreatorLoader.module.css";

export default function LoaderIllustration({ scene }: { scene: number }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 320 260" fill="none" aria-hidden className={styles.illustration}>
      <defs>
        <linearGradient id={`${id}-gold`} x1="100" y1="40" x2="240" y2="230" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff0b5" /><stop offset=".5" stopColor="#edc46c" /><stop offset="1" stopColor="#bf8131" />
        </linearGradient>
        <linearGradient id={`${id}-rose`} x1="70" y1="65" x2="240" y2="220" gradientUnits="userSpaceOnUse">
          <stop stopColor="#e56f7c" /><stop offset="1" stopColor="#9b3555" />
        </linearGradient>
      </defs>
      <circle cx="160" cy="127" r="106" fill="#ffdfab" fillOpacity=".06" />
      <circle cx="160" cy="127" r="85" stroke="#f9d28c" strokeOpacity=".2" strokeDasharray="3 10" />
      <ellipse cx="160" cy="224" rx="104" ry="12" fill="#260613" fillOpacity=".4" />
      <g className={styles.sparkles} fill="#f6d28d">
        <path d="m49 71 4 10 10 4-10 4-4 10-4-10-10-4 10-4Z" />
        <path d="m268 157 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" />
        <circle cx="257" cy="58" r="3" /><circle cx="66" cy="185" r="2" />
      </g>
      <g className={styles.object}>
        {scene === 0 && <g>
          <path d="m111 89 12-24h57l14 24" fill="#f7d58d" stroke="#bc843e" strokeWidth="3" />
          <rect x="60" y="86" width="202" height="122" rx="24" fill="#7a203e" />
          <rect x="56" y="79" width="202" height="122" rx="24" fill={`url(#${id}-rose)`} stroke="#f4a298" strokeWidth="2" />
          <path d="M58 121h198v52H58Z" fill="#76213d" fillOpacity=".6" />
          <rect x="76" y="94" width="34" height="14" rx="5" fill="#ffe9bb" />
          <circle cx="170" cy="141" r="48" fill={`url(#${id}-gold)`} stroke="#ffedbd" strokeWidth="3" />
          <circle cx="170" cy="141" r="36" fill="#42243e" /><circle cx="170" cy="141" r="26" fill="#765073" />
          <circle cx="170" cy="141" r="16" fill="#302139" />
          <path d="M149 123a28 28 0 0 1 29-9" stroke="#fff0cd" strokeWidth="6" strokeLinecap="round" />
          <circle cx="229" cy="99" r="6" fill="#fff1cf" />
          <g className={styles.cameraGlint} stroke="#fff4d6" strokeWidth="4" strokeLinecap="round">
            <path d="M237 49v14m-7-7h14m-5 23 12-7" />
          </g>
        </g>}
        {scene === 1 && <g>
          <rect x="70" y="101" width="184" height="109" rx="18" fill="#bd8f50" />
          <rect x="66" y="94" width="184" height="109" rx="18" fill="#fff0d3" stroke="#ffe7ab" strokeWidth="2" />
          <g className={styles.clapper}>
            <path d="m64 87 174-38 7 31-175 39Z" fill="#442239" stroke="#e9bd76" strokeWidth="2" />
            <path d="m84 83 20 27m17-35 20 27m17-35 20 27m17-35 20 27" stroke="#f7d38a" strokeWidth="15" />
          </g>
          <circle cx="158" cy="148" r="34" fill={`url(#${id}-rose)`} /><path d="m151 131 23 17-23 17Z" fill="#fff2ce" />
          <path d="M83 188h28m94 0h28" stroke="#caac85" strokeWidth="4" strokeLinecap="round" />
          <circle cx="230" cy="111" r="5" fill="#a23d55" />
        </g>}
        {scene === 2 && <g>
          <g className={styles.coin}>
            <circle cx="162" cy="77" r="34" fill={`url(#${id}-gold)`} stroke="#ffe7ad" strokeWidth="3" />
            <circle cx="162" cy="77" r="26" stroke="#b88339" strokeWidth="2" />
            <path d="M150 64h24m-24 8h24m-20-8c18 0 18 20-3 20l18 13" stroke="#8c5428" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <path d="m82 113 120-14 9 76-128 16Z" fill="#fff0d3" stroke="#d5ad6b" strokeWidth="3" />
          <rect x="65" y="122" width="184" height="91" rx="19" fill="#6b1a35" />
          <rect x="61" y="115" width="184" height="91" rx="19" fill={`url(#${id}-rose)`} stroke="#f3a18e" strokeWidth="2" />
          <path d="M80 134h142" stroke="#f3b396" strokeWidth="3" strokeLinecap="round" strokeDasharray="3 6" />
          <rect x="199" y="146" width="58" height="36" rx="12" fill="#ffe1a2" stroke="#c48b43" strokeWidth="2" /><circle cx="216" cy="164" r="5" fill="#9b5260" />
          <ellipse cx="92" cy="217" rx="32" ry="9" fill="#c08b36" /><ellipse cx="92" cy="209" rx="32" ry="9" fill="#edc369" /><ellipse cx="92" cy="201" rx="32" ry="9" fill="#ffe4a0" />
        </g>}
        {scene === 3 && <g>
          <path d="m97 172 55-56 72 66m-72-66 66-54" stroke="#ecc477" strokeWidth="4" strokeDasharray="5 7" />
          <rect x="104" y="139" width="20" height="69" rx="6" fill="#bf697a" /><rect x="137" y="116" width="20" height="92" rx="6" fill="#e09291" /><rect x="170" y="89" width="20" height="119" rx="6" fill={`url(#${id}-gold)`} />
          <path className={styles.growth} d="m92 128 49-38 36 6 47-48m-24 0h24v24" stroke="#ffe7aa" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          {[[75,176],[242,178],[157,60]].map(([x,y]) => <g key={x}>
            <circle cx={x} cy={y} r="27" fill="#fff0d3" stroke="#edc477" strokeWidth="3" />
            <circle cx={x} cy={y-6} r="8" fill="#ad4e65" /><path d={`M${x-14} ${y+15}v-3a14 12 0 0 1 28 0v3`} fill="#ad4e65" />
          </g>)}
        </g>}
      </g>
    </svg>
  );
}
