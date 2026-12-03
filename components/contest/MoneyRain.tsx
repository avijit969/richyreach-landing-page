"use client";

import buttonStyles from "./QuestButton.module.css";
import styles from "./MoneyRain.module.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ScrollText, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePageScroll } from "@/components/SmoothScroll";
import CreatorQuestForm from "./CreatorQuestForm";
import { MoneySound } from "./moneySound";
import QuestModal from "./QuestModal";
import QuestRules from "./QuestRules";
import { QUEST_SCROLL_EVENT, type QuestPopup } from "./questEvents";

/*
 * Scroll-driven money rain: gold coins and ₹100 / ₹200 / ₹500 notes fall into a metallic pot
 * while the section is pinned. Every drop follows a closed-form path of scroll progress, so
 * scrubbing backwards reverses the scene exactly. All art is pre-rendered to offscreen sprites;
 * each frame is only drawImage calls on one canvas.
 */

const WORDS = ["Create.", "Earn.", "Repeat."];

type Layer = "land" | "back" | "front";
type Kind = 0 | 1 | 2 | 3; // coin, ₹100, ₹200, ₹500

interface Drop {
  layer: Layer;
  kind: Kind;
  s: number; // progress at which it appears
  d: number; // progress it takes to fall
  xs: number; // start x, fraction of viewport width
  ys: number; // start y, fraction of viewport height (negative = above)
  xe: number; // back/front layers: end x fraction
  scale: number;
  spin: number; // coin spin turns over the fall / note flutter rate
  phase: number;
  rot: number;
  // land layer: resting slot relative to the pot rim centre, in pot widths
  sx: number;
  sy: number;
  srot: number;
}

interface Sparkle {
  x: number;
  y: number;
  depth: number;
  size: number;
  speed: number;
  phase: number;
  star: boolean;
}

function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** 0 → 1 → 0 window with soft edges. */
const windowed = (p: number, a: number, b: number, fade = 0.04) => smooth(a, a + fade, p) * (1 - smooth(b - fade, b, p));

function buildDrops(mobile: boolean): Drop[] {
  const r = rng(7);
  const drops: Drop[] = [];
  const land = mobile ? 36 : 58;
  for (let i = 0; i < land; i++) {
    const f = (i + 0.5) / land;
    const coin = r() < 0.6;
    const kind = (coin ? 0 : 1 + (i % 3)) as Kind;
    const s = 0.07 + f * 0.7 + (r() - 0.5) * 0.02;
    // Pile: deep in the pot first, rising to a heap above the rim at the end.
    const top = f > 0.62 ? (f - 0.62) / 0.38 : 0;
    const spread = 0.27 * (1 - top * 0.55);
    const dx = (r() * 2 - 1) * spread;
    const depth = 0.32 + (-0.17 - 0.32) * Math.pow(f, 0.85);
    const sy = depth + 0.12 * top * (dx / 0.27) ** 2 + (r() - 0.5) * 0.03;
    drops.push({
      layer: "land",
      kind,
      s,
      d: coin ? 0.07 + r() * 0.02 : 0.1 + r() * 0.03,
      xs: 0.5 + dx * 0.4 + (r() - 0.5) * 0.55,
      ys: -0.08 - r() * 0.12,
      xe: 0,
      scale: 0.9 + r() * 0.25,
      spin: coin ? 1.5 + r() * 2.5 : 2 + r() * 2,
      phase: r() * Math.PI * 2,
      rot: (r() - 0.5) * 1.2,
      sx: dx,
      sy,
      srot: (r() - 0.5) * (coin ? 0.6 : 1.6),
    });
  }
  const back = mobile ? 14 : 26;
  for (let i = 0; i < back; i++) {
    const kind = (r() < 0.55 ? 0 : 1 + Math.floor(r() * 3)) as Kind;
    const xs = r();
    drops.push({
      layer: "back",
      kind,
      s: 0.02 + r() * 0.82,
      d: 0.2 + r() * 0.12,
      xs,
      ys: -0.1,
      xe: xs + (r() - 0.5) * 0.15,
      scale: 0.45 + r() * 0.2,
      spin: 2 + r() * 3,
      phase: r() * Math.PI * 2,
      rot: (r() - 0.5) * 2,
      sx: 0,
      sy: 0,
      srot: 0,
    });
  }
  const front = mobile ? 3 : 6;
  for (let i = 0; i < front; i++) {
    const kind = (r() < 0.5 ? 0 : 1 + Math.floor(r() * 3)) as Kind;
    const left = i % 2 === 0;
    const xs = left ? 0.04 + r() * 0.16 : 0.8 + r() * 0.16;
    drops.push({
      layer: "front",
      kind,
      s: 0.14 + (i / front) * 0.62 + r() * 0.05,
      d: 0.07 + r() * 0.03,
      xs,
      ys: -0.35,
      xe: xs + (left ? -0.04 : 0.04),
      scale: 2 + r() * 0.6,
      spin: 1 + r() * 1.5,
      phase: r() * Math.PI * 2,
      rot: (r() - 0.5) * 1.5,
      sx: 0,
      sy: 0,
      srot: 0,
    });
  }
  return drops;
}

function buildSparkles(mobile: boolean): Sparkle[] {
  const r = rng(21);
  return Array.from({ length: mobile ? 22 : 40 }, () => ({
    x: r(),
    y: r(),
    depth: 0.3 + r() * 0.7,
    size: 1 + r() * 2.2,
    speed: 0.01 + r() * 0.025,
    phase: r() * Math.PI * 2,
    star: r() < 0.25,
  }));
}

/* ---------- sprites ---------- */

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function coinSprite(px: number, edge: boolean) {
  const c = canvas(px, px);
  const ctx = c.getContext("2d")!;
  const R = px / 2;
  ctx.translate(R, R);
  if (edge) {
    const g = ctx.createLinearGradient(-R, 0, R, 0);
    g.addColorStop(0, "#5e3b06");
    g.addColorStop(0.5, "#b88526");
    g.addColorStop(1, "#5e3b06");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.98, 0, Math.PI * 2);
    ctx.fill();
    return c;
  }
  const face = ctx.createRadialGradient(-R * 0.35, -R * 0.4, R * 0.05, 0, 0, R);
  face.addColorStop(0, "#fff4c4");
  face.addColorStop(0.35, "#f2c654");
  face.addColorStop(0.75, "#c98b1d");
  face.addColorStop(1, "#7f520a");
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.arc(0, 0, R * 0.98, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = R * 0.07;
  ctx.strokeStyle = "rgba(110,68,6,0.55)";
  ctx.beginPath();
  ctx.arc(0, 0, R * 0.8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,240,190,0.55)";
  ctx.lineWidth = R * 0.03;
  ctx.beginPath();
  ctx.arc(0, R * 0.03, R * 0.74, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = `700 ${R * 1.15}px ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(255,236,170,0.9)";
  ctx.fillText("₹", R * 0.04, R * 0.1);
  ctx.fillStyle = "#93600f";
  ctx.fillText("₹", 0, R * 0.06);
  return c;
}

const NOTE_COLORS: Record<1 | 2 | 3, [string, string, string, string]> = {
  1: ["#c9b8e6", "#9d88c7", "#5b4785", "100"], // lavender
  2: ["#f7c766", "#e49a32", "#7a4510", "200"], // bright yellow-orange
  3: ["#cfcbbd", "#a19d8e", "#4b4a42", "500"], // stone grey
};

const NOTE_SRC: Record<1 | 2 | 3, string> = {
  1: "/money/note-100.webp",
  2: "/money/note-200.webp",
  3: "/money/note-500.webp",
};

/** Real RBI specimen note photo with rounded corners, a paper sheen and a hint of edge shading. */
function photoNoteSprite(pxW: number, img: HTMLImageElement) {
  const W = pxW;
  const H = (pxW * img.naturalHeight) / img.naturalWidth;
  const c = canvas(W, H);
  const ctx = c.getContext("2d")!;
  roundRect(ctx, 0, 0, W, H, H * 0.035);
  ctx.clip();
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, W, H);
  const sh = ctx.createLinearGradient(0, 0, W, H * 0.4);
  sh.addColorStop(0.25, "rgba(255,255,255,0)");
  sh.addColorStop(0.45, "rgba(255,255,255,0.16)");
  sh.addColorStop(0.62, "rgba(255,255,255,0)");
  ctx.fillStyle = sh;
  ctx.fillRect(0, 0, W, H);
  const edge = ctx.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, W * 0.6);
  edge.addColorStop(0, "rgba(0,0,0,0)");
  edge.addColorStop(1, "rgba(30,20,10,0.18)");
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, W, H);
  return c;
}

/** Drawn fallback, used until the note photos have loaded. */
function noteSprite(pxW: number, kind: 1 | 2 | 3) {
  const W = pxW;
  const H = pxW * 0.46;
  const c = canvas(W, H);
  const ctx = c.getContext("2d")!;
  const [light, mid, ink, value] = NOTE_COLORS[kind];
  const r = H * 0.05;
  roundRect(ctx, 0, 0, W, H, r);
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, light);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, light);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  ctx.clip();
  // fine guilloche-like lines
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.lineWidth = Math.max(0.5, H * 0.008);
  for (let i = 0; i < 16; i++) {
    ctx.beginPath();
    ctx.ellipse(W * 0.3, H * 0.5, W * 0.04 + i * H * 0.07, H * 0.06 + i * H * 0.035, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // watermark window
  const wm = ctx.createRadialGradient(W * 0.78, H * 0.48, 0, W * 0.78, H * 0.48, H * 0.32);
  wm.addColorStop(0, "rgba(255,255,255,0.45)");
  wm.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = wm;
  ctx.fillRect(0, 0, W, H);
  // security thread
  ctx.fillStyle = "rgba(60,70,80,0.35)";
  ctx.fillRect(W * 0.56, 0, Math.max(1, W * 0.012), H);
  // sheen
  const sh = ctx.createLinearGradient(0, 0, W, H * 0.3);
  sh.addColorStop(0.2, "rgba(255,255,255,0)");
  sh.addColorStop(0.45, "rgba(255,255,255,0.22)");
  sh.addColorStop(0.6, "rgba(255,255,255,0)");
  ctx.fillStyle = sh;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
  // border
  roundRect(ctx, H * 0.06, H * 0.06, W - H * 0.12, H - H * 0.12, r * 0.6);
  ctx.strokeStyle = "rgba(0,0,0,0.14)";
  ctx.lineWidth = Math.max(0.6, H * 0.015);
  ctx.stroke();
  // numerals
  ctx.fillStyle = ink;
  ctx.textBaseline = "middle";
  ctx.font = `700 ${H * 0.3}px ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.fillText(`₹${value}`, W * 0.1, H * 0.4);
  ctx.globalAlpha = 0.65;
  ctx.font = `600 ${H * 0.14}px ui-sans-serif, system-ui, -apple-system, sans-serif`;
  ctx.textAlign = "right";
  ctx.fillText(value, W * 0.92, H * 0.82);
  ctx.globalAlpha = 0.35;
  ctx.fillRect(W * 0.1, H * 0.66, W * 0.32, Math.max(1, H * 0.025));
  ctx.fillRect(W * 0.1, H * 0.74, W * 0.22, Math.max(1, H * 0.025));
  return c;
}

/** Pre-blurred copy (padding is symmetric, so the sprite stays centred). */
function blurred(src: HTMLCanvasElement, px: number) {
  const pad = Math.ceil(px * 3);
  const c = canvas(src.width + pad * 2, src.height + pad * 2);
  const ctx = c.getContext("2d")!;
  if ("filter" in ctx) ctx.filter = `blur(${px}px)`;
  ctx.drawImage(src, pad, pad);
  return c;
}

interface SpriteSet {
  img: HTMLCanvasElement[]; // by kind
  edge: HTMLCanvasElement; // coin edge
  base: number; // sprite px per CSS px of drawn size
}

/** Pot silhouette half-width at height y (pot-width units, origin at the rim centre). */
function potRx(y: number) {
  if (y < 0.13) return 0.315 - 0.022 * Math.sin((Math.PI * (y - 0.035)) / 0.095); // neck
  const t = (y - 0.13) / 0.67;
  if (t <= 0.45) return 0.3 + 0.245 * (1 - (1 - t / 0.45) ** 2); // shoulder
  const u = (t - 0.45) / 0.55;
  return 0.545 - 0.295 * Math.pow(u, 1.7); // belly down to the foot
}

/** Pot drawn in pot-width units, origin at the rim centre. */
function potSprites(w: number, dpr: number) {
  const W = 1.3 * w;
  const H = 1.25 * w;
  const ox = 0.65;
  const oy = 0.22;
  const make = () => {
    const c = canvas(W * dpr, H * dpr);
    const ctx = c.getContext("2d")!;
    ctx.setTransform(w * dpr, 0, 0, w * dpr, ox * w * dpr, oy * w * dpr);
    return { c, ctx };
  };
  const RIM_RX = 0.38;
  const RIM_RY = 0.088;
  const MOUTH_RX = 0.3;
  const MOUTH_RY = 0.064;
  const LIP = 0.045;
  const BOTTOM = 0.8;

  const metal = (ctx: CanvasRenderingContext2D, x0: number, x1: number, stops: [number, string][]) => {
    const g = ctx.createLinearGradient(x0, 0, x1, 0);
    for (const [o, c] of stops) g.addColorStop(o, c);
    return g;
  };
  const GOLD: [number, string][] = [
    [0, "#2e1a03"],
    [0.06, "#5e3c08"],
    [0.16, "#a8741a"],
    [0.25, "#e8bd5c"],
    [0.31, "#fff1c4"],
    [0.35, "#fffbe9"],
    [0.4, "#f3cc6c"],
    [0.5, "#c08a26"],
    [0.62, "#8a5c12"],
    [0.74, "#6a440b"],
    [0.82, "#b07d22"],
    [0.89, "#e7bf62"],
    [0.95, "#8f6114"],
    [1, "#2e1a03"],
  ];
  /** Soft elliptical light, drawn by scaling a unit radial gradient. */
  const softLight = (ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, color: string, alpha: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, color.replace("A", String(alpha)));
    g.addColorStop(0.5, color.replace("A", String(alpha * 0.45)));
    g.addColorStop(1, color.replace("A", "0"));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  // ---------- back: shadows, interior, full rim ring ----------
  const back = make();
  {
    const ctx = back.ctx;
    softLight(ctx, 0, BOTTOM + 0.05, 0.62, 0.09, "rgba(20,0,6,A)", 0.55); // wide soft shadow
    softLight(ctx, 0, BOTTOM + 0.04, 0.3, 0.035, "rgba(10,0,3,A)", 0.85); // contact shadow

    // interior: lit back wall fading into darkness
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, MOUTH_RX, MOUTH_RY, 0, 0, Math.PI * 2);
    ctx.clip();
    const inner = ctx.createLinearGradient(0, -MOUTH_RY, 0, MOUTH_RY);
    inner.addColorStop(0, "#a06d22");
    inner.addColorStop(0.3, "#5c3a0d");
    inner.addColorStop(0.65, "#1e0c03");
    inner.addColorStop(1, "#0c0401");
    ctx.fillStyle = inner;
    ctx.fillRect(-0.4, -0.1, 0.8, 0.2);
    softLight(ctx, -0.08, -0.05, 0.16, 0.03, "rgba(255,210,120,A)", 0.35);
    ctx.restore();

    // rolled rim top face
    ctx.beginPath();
    ctx.ellipse(0, 0, RIM_RX, RIM_RY, 0, 0, Math.PI * 2);
    ctx.ellipse(0, 0, MOUTH_RX, MOUTH_RY, 0, 0, Math.PI * 2);
    ctx.fillStyle = metal(ctx, -RIM_RX, RIM_RX, GOLD);
    ctx.fill("evenodd");
    // crest of the roll
    ctx.lineWidth = 0.007;
    ctx.strokeStyle = "rgba(255,246,214,0.55)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 0.343, 0.077, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 0.006;
    ctx.strokeStyle = "rgba(50,28,2,0.6)";
    ctx.beginPath();
    ctx.ellipse(0, 0, MOUTH_RX + 0.004, MOUTH_RY + 0.002, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
  }

  // ---------- front: body, ornaments, foot, front of the rim ----------
  const front = make();
  {
    const ctx = front.ctx;
    const bodyPath = () => {
      ctx.beginPath();
      const steps = 70;
      for (let i = 0; i <= steps; i++) {
        const y = 0.035 + ((BOTTOM - 0.035) * i) / steps;
        const x = -potRx(y);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      const rb = potRx(BOTTOM);
      ctx.ellipse(0, BOTTOM, rb, 0.05, 0, Math.PI, 0, true);
      for (let i = steps; i >= 0; i--) {
        const y = 0.035 + ((BOTTOM - 0.035) * i) / steps;
        ctx.lineTo(potRx(y), y);
      }
      ctx.ellipse(0, 0.035, potRx(0.035), 0.072, 0, 0, Math.PI, false);
      ctx.closePath();
    };

    // foot ring
    {
      const rb = potRx(BOTTOM);
      ctx.beginPath();
      ctx.ellipse(0, BOTTOM, rb, 0.05, 0, Math.PI, 0, true);
      ctx.lineTo(rb + 0.02, BOTTOM + 0.04);
      ctx.ellipse(0, BOTTOM + 0.04, rb + 0.02, 0.055, 0, 0, Math.PI, false);
      ctx.closePath();
      ctx.fillStyle = metal(ctx, -rb - 0.02, rb + 0.02, GOLD);
      ctx.fill();
      ctx.save();
      ctx.clip();
      const fs = ctx.createLinearGradient(0, BOTTOM - 0.02, 0, BOTTOM + 0.1);
      fs.addColorStop(0, "rgba(30,10,0,0.55)");
      fs.addColorStop(0.5, "rgba(30,10,0,0.1)");
      fs.addColorStop(1, "rgba(30,10,0,0.5)");
      ctx.fillStyle = fs;
      ctx.fillRect(-0.4, BOTTOM - 0.06, 0.8, 0.2);
      ctx.restore();
    }

    bodyPath();
    ctx.fillStyle = metal(ctx, -0.56, 0.56, GOLD);
    ctx.fill();

    ctx.save();
    bodyPath();
    ctx.clip();

    // studio reflections: bright "sky" above a soft horizon line, warm burgundy floor below
    const sky = ctx.createLinearGradient(0, 0.05, 0, 0.8);
    sky.addColorStop(0, "rgba(255,244,214,0.18)");
    sky.addColorStop(0.42, "rgba(255,236,190,0.06)");
    sky.addColorStop(0.47, "rgba(40,16,0,0.32)");
    sky.addColorStop(0.55, "rgba(40,16,0,0.05)");
    sky.addColorStop(0.75, "rgba(139,30,53,0.22)");
    sky.addColorStop(1, "rgba(30,6,4,0.55)");
    ctx.fillStyle = sky;
    ctx.fillRect(-0.7, 0, 1.4, 0.9);
    // horizon follows the curve of the belly
    ctx.lineWidth = 0.035;
    ctx.strokeStyle = "rgba(45,18,0,0.28)";
    ctx.beginPath();
    ctx.ellipse(0, 0.39, 0.6, 0.07, 0, 0, Math.PI);
    ctx.stroke();

    // edge darkening (fresnel) so the silhouette reads round
    ctx.save();
    ctx.translate(0, 0.42);
    ctx.scale(0.56, 0.42);
    const fr = ctx.createRadialGradient(0, 0, 0.55, 0, 0, 1.05);
    fr.addColorStop(0, "rgba(25,10,0,0)");
    fr.addColorStop(1, "rgba(25,10,0,0.55)");
    ctx.fillStyle = fr;
    ctx.fillRect(-2, -2, 4, 4);
    ctx.restore();

    // softbox strip (key light), a smaller fill strip, and a burgundy kick light on the right edge
    softLight(ctx, -0.21, 0.42, 0.075, 0.36, "rgba(255,252,236,A)", 0.75);
    softLight(ctx, -0.21, 0.36, 0.025, 0.24, "rgba(255,255,255,A)", 0.7);
    softLight(ctx, 0.3, 0.44, 0.04, 0.27, "rgba(255,236,190,A)", 0.35);
    softLight(ctx, 0.53, 0.5, 0.06, 0.3, "rgba(214,80,96,A)", 0.35);

    // ambient occlusion under the rim
    const ao = ctx.createLinearGradient(0, 0.03, 0, 0.14);
    ao.addColorStop(0, "rgba(30,12,0,0.7)");
    ao.addColorStop(1, "rgba(30,12,0,0)");
    ctx.fillStyle = ao;
    ctx.fillRect(-0.6, 0, 1.2, 0.16);

    // engraved line pair along an ellipse at height y
    const engrave = (y: number, ry: number) => {
      const rx = potRx(y) + 0.01;
      ctx.lineWidth = 0.006;
      ctx.strokeStyle = "rgba(60,34,2,0.6)";
      ctx.beginPath();
      ctx.ellipse(0, y, rx, ry, 0, 0, Math.PI);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,238,190,0.5)";
      ctx.beginPath();
      ctx.ellipse(0, y + 0.007, rx, ry, 0, 0, Math.PI);
      ctx.stroke();
    };

    // beaded shoulder band
    const bandY = 0.2;
    engrave(bandY - 0.03, 0.06);
    engrave(bandY + 0.035, 0.065);
    {
      const rx = potRx(bandY);
      const beads = 26;
      for (let i = 0; i < beads; i++) {
        const th = ((i + 0.5) / beads) * Math.PI;
        const s = Math.sin(th);
        const x = rx * Math.cos(th);
        const y = bandY + 0.062 * s;
        const r = 0.0125 * (0.35 + 0.65 * s);
        const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
        g.addColorStop(0, "rgba(255,250,225,0.95)");
        g.addColorStop(0.45, "rgba(226,170,64,0.9)");
        g.addColorStop(1, "rgba(70,40,4,0.85)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(x, y, r * (0.4 + 0.6 * s), r, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // embossed lotus petals around the lower belly
    {
      const baseY = 0.66;
      const tipY = 0.53;
      const petals = 11;
      for (let i = 0; i < petals; i++) {
        const th = ((i + 0.5) / petals) * Math.PI;
        const half = (Math.PI / petals) * 0.48;
        const pt = (a: number, y: number, ry: number) => [potRx(y) * Math.cos(a), y + ry * Math.sin(a)] as const;
        const [lx, ly] = pt(th - half, baseY, 0.06);
        const [rx2, ry2] = pt(th + half, baseY, 0.06);
        const [tx, ty] = pt(th, tipY, 0.07);
        const [cx1, cy1] = pt(th - half * 1.1, (baseY + tipY) / 2, 0.065);
        const [cx2, cy2] = pt(th + half * 1.1, (baseY + tipY) / 2, 0.065);
        const draw = (dy: number, color: string) => {
          ctx.strokeStyle = color;
          ctx.beginPath();
          ctx.moveTo(lx, ly + dy);
          ctx.quadraticCurveTo(cx1, cy1 + dy, tx, ty + dy);
          ctx.quadraticCurveTo(cx2, cy2 + dy, rx2, ry2 + dy);
          ctx.stroke();
        };
        ctx.lineWidth = 0.006;
        draw(0.005, "rgba(255,236,186,0.45)");
        draw(0, "rgba(60,32,2,0.55)");
      }
      engrave(baseY + 0.012, 0.06);
    }
    engrave(0.74, 0.055);
    ctx.restore();

    // rim: front half of the top face, then the rolled lip
    ctx.beginPath();
    ctx.ellipse(0, 0, RIM_RX, RIM_RY, 0, 0, Math.PI, false);
    ctx.ellipse(0, 0, MOUTH_RX, MOUTH_RY, 0, Math.PI, 0, true);
    ctx.closePath();
    ctx.fillStyle = metal(ctx, -RIM_RX, RIM_RX, GOLD);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(0, LIP, RIM_RX, RIM_RY, 0, 0, Math.PI, false);
    ctx.ellipse(0, 0, RIM_RX, RIM_RY, 0, Math.PI, 0, true);
    ctx.closePath();
    ctx.fillStyle = metal(ctx, -RIM_RX, RIM_RX, GOLD);
    ctx.fill();
    ctx.save();
    ctx.clip();
    const lipShade = ctx.createLinearGradient(0, RIM_RY * 0.2, 0, RIM_RY + LIP);
    lipShade.addColorStop(0, "rgba(255,248,220,0.35)");
    lipShade.addColorStop(0.45, "rgba(255,248,220,0)");
    lipShade.addColorStop(1, "rgba(35,14,0,0.55)");
    ctx.fillStyle = lipShade;
    ctx.fillRect(-0.5, 0, 1, 0.2);
    ctx.restore();
    // crisp specular line along the roll
    ctx.lineWidth = 0.006;
    ctx.strokeStyle = "rgba(255,252,236,0.85)";
    ctx.beginPath();
    ctx.ellipse(0, LIP * 0.35, RIM_RX - 0.004, RIM_RY, 0, Math.PI * 0.52, Math.PI * 0.86);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,240,200,0.4)";
    ctx.beginPath();
    ctx.ellipse(0, LIP * 0.35, RIM_RX - 0.004, RIM_RY, 0, Math.PI * 0.12, Math.PI * 0.32);
    ctx.stroke();
  }

  return { back: back.c, front: front.c, ox, oy, W, H };
}

function glowSprite(px: number) {
  const c = canvas(px, px);
  const ctx = c.getContext("2d")!;
  const R = px / 2;
  const g = ctx.createRadialGradient(R, R, 0, R, R, R);
  g.addColorStop(0, "rgba(255,240,190,1)");
  g.addColorStop(0.25, "rgba(255,210,120,0.55)");
  g.addColorStop(1, "rgba(255,190,90,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, px, px);
  return c;
}

function starSprite(px: number) {
  const c = canvas(px, px);
  const ctx = c.getContext("2d")!;
  const R = px / 2;
  ctx.translate(R, R);
  ctx.fillStyle = "#fff0c8";
  ctx.beginPath();
  ctx.moveTo(0, -R);
  ctx.quadraticCurveTo(0, 0, R, 0);
  ctx.quadraticCurveTo(0, 0, 0, R);
  ctx.quadraticCurveTo(0, 0, -R, 0);
  ctx.quadraticCurveTo(0, 0, 0, -R);
  ctx.fill();
  return c;
}

/* ---------- component ---------- */

export default function MoneyRain() {
  const scrollTo = usePageScroll();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const trioRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const joinButtonRef = useRef<HTMLButtonElement>(null);
  const soundButtonRef = useRef<HTMLButtonElement>(null);
  const [modal, setModal] = useState<null | QuestPopup>(null);

  const soundRef = useRef<MoneySound | null>(null);
  // "waiting": on by default, starts at the visitor's first click/tap/key press anywhere.
  const [sound, setSound] = useState<"waiting" | "on" | "off">("waiting");

  useEffect(() => {
    const snd = new MoneySound();
    soundRef.current = snd;
    snd.autoStart(() => setSound("on"));
    return () => {
      snd.dispose();
      soundRef.current = null;
    };
  }, []);

  const toggleSound = () => {
    const snd = soundRef.current;
    if (!snd) return;
    if (sound === "on") {
      snd.mute();
      setSound("off");
    } else {
      snd.setEnabled(true);
      setSound("on");
    }
  };

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const section = sectionRef.current!;
    const stage = stageRef.current!;
    const cvs = canvasRef.current!;
    const ctx = cvs.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 0;
    let H = 0;
    let dpr = 1;
    let mobile = false;
    let potW = 0;
    let potX = 0;
    let rimY = 0;
    let rimYEnd = 0; // rim position once the pot is full and has made room for the buttons
    let endScale = 1;
    let drops: Drop[] = [];
    let sparkles: Sparkle[] = [];
    let pot: ReturnType<typeof potSprites>;
    let glow: HTMLCanvasElement;
    let star: HTMLCanvasElement;
    const sprites = {} as Record<Layer, SpriteSet>;
    const noteImgs = ([1, 2, 3] as const).map((n) => {
      const img = new Image();
      img.decoding = "async";
      img.src = NOTE_SRC[n];
      return img;
    });
    let coinPx = 0; // drawn coin diameter at scale 1, CSS px
    let notePx = 0; // drawn note width at scale 1, CSS px

    const layout = () => {
      const rect = stage.getBoundingClientRect();
      W = rect.width;
      H = rect.height;
      const nextMobile = W < 768;
      if (nextMobile !== mobile || drops.length === 0) {
        mobile = nextMobile;
        drops = buildDrops(mobile);
        sparkles = buildSparkles(mobile);
      }
      dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
      cvs.width = Math.round(W * dpr);
      cvs.height = Math.round(H * dpr);
      rimY = H * (mobile ? 0.6 : 0.56);
      potW = Math.min(W * (mobile ? 0.72 : 0.42), 500, (H * 0.95 - rimY) / 0.93);
      potX = W / 2;
      endScale = mobile ? 0.82 : 0.8;
      // Measure the actual wrapped controls, including safe-area spacing on phones.
      const ctaH = ctaRef.current?.offsetHeight ?? (mobile ? 136 : 60);
      const soundButton = soundButtonRef.current;
      const bottomPad = soundButton
        ? soundButton.offsetHeight + parseFloat(getComputedStyle(soundButton).bottom) + 16
        : 84;
      const topClearance = Math.min(120, H * 0.3);
      const availablePotHeight = Math.max(32, H - bottomPad - ctaH - 24 - topClearance);
      endScale = Math.min(endScale, availablePotHeight / (0.885 * potW));
      rimYEnd = Math.min(rimY, H - bottomPad - ctaH - 24 - 0.885 * potW * endScale);
      coinPx = potW * 0.12;
      notePx = potW * 0.34;
      pot = potSprites(potW, dpr);
      glow = glowSprite(64);
      star = starSprite(32);

      const make = (layer: Layer, scale: number, blur: number): SpriteSet => {
        const k = dpr * scale;
        const coinBase = coinSprite(coinPx * k, false);
        const edgeBase = coinSprite(coinPx * k, true);
        const notes = ([1, 2, 3] as const).map((n) => {
          const img = noteImgs[n - 1];
          return img.complete && img.naturalWidth ? photoNoteSprite(notePx * k, img) : noteSprite(notePx * k, n);
        });
        const all = [coinBase, ...notes];
        if (!blur) return { img: all, edge: edgeBase, base: k };
        return { img: all.map((c) => blurred(c, blur * dpr)), edge: blurred(edgeBase, blur * dpr), base: k };
      };
      sprites.land = make("land", 1.15, 0);
      sprites.back = make("back", 0.65, 1.6);
      sprites.front = make("front", 2.5, 5);
    };

    /** Draw a sprite centred at (x, y) with rotation and independent x/y scale (for 3D flip). */
    const blit = (img: HTMLCanvasElement, base: number, x: number, y: number, rot: number, sx: number, sy: number, size: number) => {
      const cos = Math.cos(rot);
      const sin = Math.sin(rot);
      const k = (size / base) * dpr; // sprite px -> device px
      ctx.setTransform(cos * sx * k, sin * sx * k, -sin * sy * k, cos * sy * k, x * dpr, y * dpr);
      ctx.drawImage(img, -img.width / 2, -img.height / 2);
    };

    const drawDrop = (dr: Drop, set: SpriteSet, x: number, y: number, rot: number, flip: number, flat: number, time: number) => {
      if (dr.kind === 0) {
        const fx = Math.max(0.12, Math.abs(flip));
        const sy = flat;
        // edge first, nudged sideways to suggest thickness
        const th = (1 - fx) * coinPx * 0.06 * dr.scale * Math.sign(flip || 1);
        blit(set.edge, set.base, x + th, y, rot, fx, sy, dr.scale);
        blit(set.img[0], set.base, x, y, rot, fx, sy, dr.scale);
      } else {
        const flutter = flat < 1 ? flat : 0.55 + 0.45 * Math.cos(dr.phase + flip * Math.PI * 2 + time * 0.8);
        blit(set.img[dr.kind], set.base, x, y, rot, 1, Math.max(0.12, Math.abs(flutter)), dr.scale);
      }
    };

    let shown = reduce ? 1 : 0;
    let target = shown;
    let visible = false;
    let last = performance.now();
    let prevP = shown;
    let lastAmb = -1;

    const render = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      shown += (target - shown) * (1 - Math.exp(-dt * 9));
      if (Math.abs(target - shown) < 1e-4) shown = target;
      const p = shown;
      const time = reduce ? 0 : now / 1000;
      const snd = soundRef.current;
      if (snd?.enabled && p > prevP) {
        for (const dr of drops) {
          if (dr.layer === "land") {
            const at = dr.s + dr.d;
            if (prevP < at && p >= at) {
              const pan = ((potX + dr.sx * potW) / W) * 2 - 1;
              if (dr.kind === 0) snd.coin(pan * 0.7, clamp01((at - 0.1) / 0.75));
              else snd.note(pan * 0.7);
            }
          } else if (dr.layer === "front") {
            const at = dr.s + dr.d * 0.25;
            if (prevP < at && p >= at) snd.whoosh(dr.xs * 2 - 1);
          }
        }
        if (prevP < 0.86 && p >= 0.86) snd.chime();
      }
      const amb = visible && p > 0.01 && p < 0.97 ? 1 : 0;
      if (snd && amb !== lastAmb) {
        snd.setAmbience(amb);
        lastAmb = amb;
      }
      prevP = p;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cvs.width, cvs.height);

      // back sparkles (parallax by depth)
      ctx.globalCompositeOperation = "lighter";
      for (const s of sparkles) {
        if (s.depth > 0.65) continue;
        const y = (((s.y - time * s.speed - p * 0.5 * s.depth) % 1) + 1) % 1;
        const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * 2 + s.phase));
        ctx.globalAlpha = tw * 0.55 * s.depth;
        const sz = s.size * 6 * s.depth;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.drawImage(glow, s.x * W - sz / 2, y * H - sz / 2, sz, sz);
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;

      // background drops
      for (const dr of drops) {
        if (dr.layer !== "back") continue;
        const t = (p - dr.s) / dr.d;
        if (t <= 0 || t >= 1) continue;
        const x = (dr.xs + (dr.xe - dr.xs) * t) * W + Math.sin(dr.phase + t * 6) * 10;
        const y = (dr.ys + 1.25 * t * (0.4 + 0.6 * t)) * H;
        ctx.globalAlpha = 0.55;
        drawDrop(dr, sprites.back, x, y, dr.rot + t * dr.spin, Math.cos(dr.phase + t * dr.spin * Math.PI * 2), 1, time);
      }
      ctx.globalAlpha = 1;

      // pot entrance
      const enter = smooth(0, 0.1, p);
      const settle = smooth(0.86, 0.94, p); // full: lift and shrink a little to make room for the buttons
      const potY = rimY + (1 - enter) * H * 0.45 + (rimYEnd - rimY) * settle;
      const fill = smooth(0.1, 0.86, p);
      const potScale = (0.92 + 0.08 * enter) * (1 + (endScale - 1) * settle);

      // warm glow behind the pot, grows as it fills
      const pulse = windowed(p, 0.84, 1, 0.06);
      const ga = (0.18 + 0.45 * fill + 0.3 * pulse) * enter;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = ga * 0.6;
      const gs = potW * (1.9 + 0.4 * pulse);
      ctx.drawImage(glow, potX - gs / 2, potY + potW * 0.25 - gs / 2, gs, gs);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = enter;

      const potDraw = (img: HTMLCanvasElement) => {
        const k = potScale;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.drawImage(
          img,
          potX - pot.ox * potW * k,
          potY - pot.oy * potW * k,
          pot.W * k,
          pot.H * k,
        );
      };
      potDraw(pot.back);
      ctx.globalAlpha = 1;

      // where a landing drop is at progress p
      const state = (dr: Drop) => {
        const t = (p - dr.s) / dr.d;
        if (t <= 0) return null;
        const xt = potX + dr.sx * potW * potScale;
        const yt = potY + dr.sy * potW * potScale;
        const x0 = dr.xs * W;
        const y0 = dr.ys * H;
        if (t < 1) {
          const coin = dr.kind === 0;
          const fall = coin ? t * t : 0.3 * t + 0.7 * t * t;
          let x = x0 + (xt - x0) * (coin ? t : 1 - Math.pow(1 - t, 1.6));
          if (!coin) x += Math.sin(dr.phase + t * 7) * potW * 0.08 * (1 - t * t);
          x += Math.sin(time * 1.4 + dr.phase) * 1.5 * (1 - t);
          const y = y0 + (yt - y0) * fall;
          const rot = coin ? dr.rot + t * dr.spin * 1.2 : dr.rot + Math.sin(dr.phase + t * dr.spin * 3) * 0.6;
          const flip = coin ? Math.cos(dr.phase + t * dr.spin * Math.PI * 2) : t * dr.spin;
          return { x, y, rot, flip, flat: 1, landed: false };
        }
        // settle: a couple of small damped bounces, then lie flat
        const u = clamp01((p - dr.s - dr.d) / 0.035);
        const amp = potW * (dr.kind === 0 ? 0.05 : 0.02);
        const y = yt - amp * Math.abs(Math.sin(u * Math.PI * 2.2)) * (1 - u) * (1 - u);
        const restFlat = dr.kind === 0 ? 0.5 : 0.6;
        const e = smooth(0, 1, u);
        const fallRot = dr.kind === 0 ? dr.rot + dr.spin * 1.2 : dr.rot + Math.sin(dr.phase + dr.spin * 3) * 0.6;
        return {
          x: xt,
          y,
          rot: fallRot + (dr.srot - fallRot) * e,
          flip: dr.kind === 0 ? 1 : dr.spin,
          flat: 1 + (restFlat - 1) * e,
          landed: true,
        };
      };

      // inside the pot: clipped to the mouth below the rim line
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.beginPath();
      ctx.rect(0, 0, W, potY);
      ctx.ellipse(potX, potY, 0.3 * potW * potScale, 0.064 * potW * potScale, 0, 0, Math.PI * 2);
      ctx.clip();
      const falling: [Drop, NonNullable<ReturnType<typeof state>>][] = [];
      for (const dr of drops) {
        if (dr.layer !== "land") continue;
        const st = state(dr);
        if (!st) continue;
        if (st.landed || st.y >= potY - potW * 0.01) drawDrop(dr, sprites.land, st.x, st.y, st.rot, st.flip, st.flat, time);
        else falling.push([dr, st]);
      }
      // gold light rising from the treasure
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.1 * fill + 0.18 * pulse;
      const ms = potW * 0.9;
      ctx.drawImage(glow, potX - ms / 2, potY - potW * 0.05 - ms / 2, ms, ms);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.restore();

      ctx.globalAlpha = enter;
      potDraw(pot.front);
      // a glint that breathes on the rim and the belly highlight
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "lighter";
      for (const [gx, gy, ph, base] of [
        [-0.13, 0.07, 0, 0.055],
        [-0.21, 0.3, 2.1, 0.04],
      ] as const) {
        const a = Math.pow(0.5 + 0.5 * Math.sin(time * 1.3 + ph), 3);
        ctx.globalAlpha = enter * (0.25 + 0.75 * a);
        const sz = potW * base * (0.7 + 0.5 * a);
        ctx.drawImage(star, potX + gx * potW * potScale - sz / 2, potY + gy * potW * potScale - sz / 2, sz, sz);
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;

      for (const [dr, st] of falling) drawDrop(dr, sprites.land, st.x, st.y, st.rot, st.flip, st.flat, time);

      // close, out-of-focus drops whooshing past the lens
      for (const dr of drops) {
        if (dr.layer !== "front") continue;
        const t = (p - dr.s) / dr.d;
        if (t <= 0 || t >= 1) continue;
        const x = (dr.xs + (dr.xe - dr.xs) * t) * W;
        const y = (dr.ys + 1.8 * t) * H;
        ctx.globalAlpha = 0.85;
        drawDrop(dr, sprites.front, x, y, dr.rot + t * dr.spin, Math.cos(dr.phase + t * dr.spin * Math.PI * 2), 1, time);
      }
      ctx.globalAlpha = 1;

      // front sparkles + the burst when the pot is full
      ctx.globalCompositeOperation = "lighter";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (const s of sparkles) {
        if (s.depth <= 0.65) continue;
        const y = (((s.y - time * s.speed * 1.4 - p * 0.9 * s.depth) % 1) + 1) % 1;
        const tw = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(time * 2.4 + s.phase));
        ctx.globalAlpha = tw * 0.7;
        const sz = s.size * (s.star ? 5 : 7);
        ctx.drawImage(s.star ? star : glow, s.x * W - sz / 2, y * H - sz / 2, sz, sz);
      }
      const burst = clamp01((p - 0.82) / 0.14);
      if (burst > 0 && burst < 1) {
        for (let i = 0; i < 14; i++) {
          const a = -Math.PI / 2 + (i / 13 - 0.5) * 2.2;
          const dist = potW * (0.15 + 0.55 * burst) * (0.7 + ((i * 37) % 10) / 25);
          const x = potX + Math.cos(a) * dist;
          const y = potY - potW * 0.1 + Math.sin(a) * dist * 0.8 + burst * burst * potW * 0.25;
          ctx.globalAlpha = Math.sin(burst * Math.PI) * 0.9;
          const sz = (i % 3 === 0 ? 12 : 7) * (1 - burst * 0.4);
          ctx.drawImage(i % 3 === 0 ? star : glow, x - sz / 2, y - sz / 2, sz, sz);
        }
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;

      // words, and the buttons under the pot once it is full
      WORDS.forEach((_, i) => {
        const el = wordRefs.current[i];
        if (!el) return;
        const a = reduce ? 0 : windowed(p, 0.08 + i * 0.25, 0.31 + i * 0.25, 0.05);
        el.style.opacity = String(a);
        el.style.transform = `translate3d(0, ${(1 - a) * 28}px, 0) scale(${0.96 + 0.04 * a})`;
      });
      if (trioRef.current) {
        const a = reduce ? 1 : smooth(0.84, 0.9, p);
        trioRef.current.style.opacity = String(a);
        trioRef.current.style.transform = `translate3d(0, ${(1 - a) * 16}px, 0)`;
      }
      if (ctaRef.current) {
        const a = reduce ? 1 : smooth(0.88, 0.95, p);
        const top = potY + 0.885 * potW * potScale + 24;
        ctaRef.current.style.top = `${top}px`;
        ctaRef.current.style.opacity = String(a);
        ctaRef.current.style.transform = `translate3d(0, ${(1 - a) * 16}px, 0)`;
        ctaRef.current.style.pointerEvents = a > 0.5 ? "auto" : "none";
        ctaRef.current.style.visibility = a > 0.01 ? "visible" : "hidden";
      }
    };

    const tick = () => {
      if (visible) render();
    };

    layout();
    render();
    // Swap the drawn fallback notes for the real photos once they're decoded.
    let disposed = false;
    Promise.all(noteImgs.map((img) => img.decode()))
      .then(() => {
        if (disposed) return;
        layout();
        render();
      })
      .catch(() => {});

    let st: ScrollTrigger | undefined;
    if (!reduce) {
      st = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => `+=${window.innerHeight * (window.innerWidth < 768 ? 2.2 : 3)}`,
        pin: stage,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          target = self.progress;
        },
      });
      gsap.ticker.add(tick);
    }

    const onScrollToJoin = () => {
      // A plain anchor would stop at the start of the pinned scene, before the CTA appears.
      ScrollTrigger.refresh();
      const destination = st
        ? st.start + (st.end - st.start) * 0.98
        : window.scrollY + section.getBoundingClientRect().top;
      scrollTo(destination, () => {
        if (disposed) return;
        target = shown = st?.progress ?? 1;
        render();
        joinButtonRef.current?.focus({ preventScroll: true });
      });
    };
    window.addEventListener(QUEST_SCROLL_EVENT, onScrollToJoin);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        last = performance.now();
        if (!visible) {
          soundRef.current?.setAmbience(0);
          lastAmb = 0;
        }
      },
      { rootMargin: "100px 0px" },
    );
    io.observe(section);

    let resizeRaf = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        layout();
        render();
      });
    });
    ro.observe(stage);
    if (ctaRef.current) ro.observe(ctaRef.current);
    if (soundButtonRef.current) ro.observe(soundButtonRef.current);

    // Content above (loader, hero image, fonts) can shift the start point.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh);

    return () => {
      disposed = true;
      gsap.ticker.remove(tick);
      st?.kill();
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(resizeRaf);
      window.removeEventListener("load", refresh);
      window.removeEventListener(QUEST_SCROLL_EVENT, onScrollToJoin);
    };
  }, [scrollTo]);

  return (
    <section ref={sectionRef} aria-label="Create. Earn. Repeat." className="relative">
      <div ref={stageRef} className="money-stage relative h-[100svh] w-full overflow-hidden">
        <div aria-hidden className="absolute inset-x-0 top-[14%] md:top-[12%] flex justify-center pointer-events-none">
          {WORDS.map((w, i) => (
            <span
              key={w}
              ref={(el) => {
                wordRefs.current[i] = el;
              }}
              className={`${styles.glassWord} absolute text-[clamp(64px,15vw,220px)] leading-none font-medium tracking-[-0.045em] opacity-0 will-change-transform`}
            >
              {w}
            </span>
          ))}
        </div>
        <canvas ref={canvasRef} aria-hidden className="absolute inset-0 h-full w-full pointer-events-none" />
        <div
          ref={trioRef}
          aria-hidden
          className="absolute inset-x-0 top-[16%] md:top-[14%] text-center opacity-0 pointer-events-none font-mono text-[12px] md:text-[13px] tracking-[0.4em] uppercase text-[#e9c46a]"
        >
          Create · Earn · Repeat
        </div>
        <p className="sr-only">Create. Earn. Repeat. Coins and currency notes fill a golden pot.</p>
        <button
          ref={soundButtonRef}
          type="button"
          data-sound-toggle
          onClick={toggleSound}
          aria-pressed={sound === "on"}
          className={`${buttonStyles.button} ${buttonStyles.burgundy} absolute bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-4 md:bottom-8 md:right-8 z-10 gap-2 px-4 py-2.5 text-[13px]`}
        >
          {sound === "off" ? <VolumeX size={16} /> : <Volume2 size={16} />}
          {sound === "on" ? "Sound on" : sound === "off" ? "Sound off" : "Tap for sound"}
          {sound === "waiting" && <span className="h-1.5 w-1.5 rounded-full bg-[#e9c46a] animate-pulse" aria-hidden />}
        </button>
        <div
          ref={ctaRef}
          className="absolute inset-x-0 z-10 flex flex-col sm:flex-row items-center justify-center gap-3 px-4 sm:px-6"
          style={{ opacity: 0, visibility: "hidden", pointerEvents: "none" }}
        >
          <button
            ref={joinButtonRef}
            type="button"
            onClick={() => setModal("join")}
            className={`${buttonStyles.button} group w-full max-w-[360px] sm:w-auto gap-2 px-5 sm:px-7 py-3.5 sm:py-4 text-[15px] sm:text-[16px] font-medium`}
          >
            Join the contest
            <ArrowRight size={17} className="transition-transform group-hover:translate-x-0.5" />
          </button>
          <button
            type="button"
            onClick={() => setModal("rules")}
            className={`${buttonStyles.button} ${buttonStyles.burgundy} w-full max-w-[360px] sm:w-auto gap-2 px-5 sm:px-7 py-3.5 sm:py-4 text-[15px] sm:text-[16px] font-medium`}
          >
            <ScrollText size={17} />
            Rules &amp; Requirements
          </button>
        </div>
      </div>
      <QuestModal open={modal === "join"} onClose={() => setModal(null)} eyebrow="Creator Quest 2026" title="Join the contest" scrollBody={false}>
        <CreatorQuestForm />
      </QuestModal>
      <QuestModal open={modal === "rules"} onClose={() => setModal(null)} eyebrow="Creator Quest 2026" title="Rules & Requirements" scrollBody={false}>
        <QuestRules onJoin={() => setModal("join")} />
      </QuestModal>
    </section>
  );
}
