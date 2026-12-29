"use client";

import type { ReactNode } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";

const MINT = "#A9D9BE";
const CREAM = "#FBF7EF";

/* ---------- Bentuk-bentuk kecil ---------- */

function Sparkle({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 24 24" className="block h-auto w-full" fill={color}>
      <path d="M12 0C12.9 7.2 16.8 11.1 24 12C16.8 12.9 12.9 16.8 12 24C11.1 16.8 7.2 12.9 0 12C7.2 11.1 11.1 7.2 12 0Z" />
    </svg>
  );
}

function Reg({ color }: { color: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className="block h-auto w-full"
      fill="none"
      stroke={color}
      strokeWidth="1.5"
    >
      <circle cx="20" cy="20" r="9" />
      <path d="M20 2v36M2 20h36" />
      <circle cx="20" cy="20" r="3" fill={color} stroke="none" />
    </svg>
  );
}

function Cmyk() {
  const blend = { mixBlendMode: "multiply" } as const;
  return (
    <svg
      viewBox="0 0 60 52"
      className="block h-auto w-full"
      style={{ isolation: "isolate" }}
    >
      <circle cx="22" cy="20" r="16" fill="#00AEEF" style={blend} />
      <circle cx="38" cy="20" r="16" fill="#EC008C" style={blend} />
      <circle cx="30" cy="34" r="16" fill="#FFE600" style={blend} />
    </svg>
  );
}

function Crop({ color }: { color: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className="block h-auto w-full"
      fill="none"
      stroke={color}
      strokeWidth="1.5"
    >
      <path d="M0 12h12V0M40 12H28V0M0 28h12v12M40 28H28v12" />
    </svg>
  );
}

function Halftone({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 48 48" className="block h-auto w-full" fill={color}>
      <circle cx="6" cy="6" r="5" />
      <circle cx="24" cy="6" r="4" />
      <circle cx="42" cy="6" r="3" />
      <circle cx="6" cy="24" r="4" />
      <circle cx="24" cy="24" r="3" />
      <circle cx="42" cy="24" r="2" />
      <circle cx="6" cy="42" r="3" />
      <circle cx="24" cy="42" r="2" />
      <circle cx="42" cy="42" r="1" />
    </svg>
  );
}

function Logo() {
  return (
    <svg viewBox="36 38 330 318" className="block h-auto w-full" fill={CREAM}>
      <path
        fillRule="evenodd"
        d="M147 42 H332 Q362 42 362 73 V224 Q362 311 268 352 H74 Q40 352 40 318 V180 Q40 42 147 42 Z M177 126 Q132 149 132 200 V264 H201 Q270 264 275 194 V126 Z"
      />
    </svg>
  );
}

function Squiggle({ color }: { color: string }) {
  return (
    <svg
      viewBox="0 0 76 40"
      className="block h-auto w-full"
      fill="none"
      stroke={color}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeDasharray="1 7"
    >
      <path d="M2 20C14 2 26 38 38 20S62 2 74 20" />
    </svg>
  );
}

function Pill() {
  return (
    <span className="block whitespace-nowrap rounded-full bg-[#FBF7EF] px-3 py-1 font-jakarta text-[10px] font-bold tracking-[0.2em] text-[#08704E] sm:text-[11px]">
      CMYK
    </span>
  );
}

/* ---------- Pop-in berdasarkan scroll + melayang pelan ---------- */

function Pop({
  progress,
  at,
  rotate = 0,
  dur = 4,
  className,
  children,
}: {
  progress: MotionValue<number>;
  at: number; // progres scroll saat mulai muncul
  rotate?: number;
  dur?: number; // durasi satu siklus melayang (detik)
  className: string;
  children: ReactNode;
}) {
  const t = useTransform(progress, [at, at + 0.14], [0, 1]);
  const scale = useTransform(t, [0, 1], [0.2, 1]);
  const rot = useTransform(t, [0, 1], [rotate - 45, rotate]);
  const y = useTransform(t, [0, 1], [40, 0]);

  return (
    <motion.div
      style={{ opacity: t, scale, rotate: rot, y }}
      className={`pointer-events-none absolute ${className}`}
    >
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: dur, repeat: Infinity, ease: "easeInOut" }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/* ---------- Susunan ----------
   Posisi (left/right/top) dan lebar (w) dalam % terhadap kotak gambar buku,
   jadi proporsinya ikut membesar/mengecil bersama buku. */

export default function BookDecor({
  progress: p,
}: {
  progress: MotionValue<number>;
}) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {/* Desktop & tablet: kiri-kanan buku */}
      <div className="absolute inset-0 hidden sm:block">
        {/* kiri */}
        <Pop progress={p} at={0.42} rotate={-10} dur={4.2} className="left-0 top-[8%] w-[3%]">
          <Halftone color={MINT} />
        </Pop>
        <Pop progress={p} at={0.46} rotate={12} dur={3.6} className="-left-[1.5%] top-[26%] w-[3.8%]">
          <Sparkle color={MINT} />
        </Pop>
        <Pop progress={p} at={0.5} rotate={-14} dur={4.8} className="-left-[3.5%] top-[45%] w-[5.5%]">
          <Cmyk />
        </Pop>
        <Pop progress={p} at={0.54} rotate={8} dur={4} className="left-[2%] top-[66%] w-[3.2%]">
          <Crop color={CREAM} />
        </Pop>
        <Pop progress={p} at={0.58} rotate={-6} dur={5} className="-left-[2%] top-[80%] w-[6%]">
          <Squiggle color={MINT} />
        </Pop>

        {/* kanan */}
        <Pop progress={p} at={0.44} rotate={14} dur={4.4} className="-right-[1%] top-[18%] w-[3.6%]">
          <Logo />
        </Pop>
        <Pop progress={p} at={0.48} rotate={0} dur={3.8} className="-right-[3%] top-[38%] w-[3.8%]">
          <Reg color={CREAM} />
        </Pop>
        <Pop progress={p} at={0.52} rotate={10} dur={3.4} className="right-[3%] top-[56%] w-[2.2%]">
          <Sparkle color={CREAM} />
        </Pop>
        <Pop progress={p} at={0.56} rotate={-8} dur={4.6} className="-right-[4%] top-[68%]">
          <Pill />
        </Pop>
        <Pop progress={p} at={0.6} rotate={6} dur={4} className="right-[1%] top-[84%] w-[3%]">
          <Halftone color={CREAM} />
        </Pop>
      </div>

      {/* Mobile: tidak ada ruang di sisi buku, jadi ditaruh di dua sudut atasnya */}
      <div className="absolute inset-0 sm:hidden">
        <Pop progress={p} at={0.42} rotate={12} dur={3.6} className="left-[16%] top-[3%] w-[7%]">
          <Sparkle color={MINT} />
        </Pop>
        <Pop progress={p} at={0.46} rotate={-12} dur={4.8} className="left-[6%] top-[15%] w-[11%]">
          <Cmyk />
        </Pop>
        <Pop progress={p} at={0.5} rotate={14} dur={4.4} className="right-[16%] top-[2%] w-[8%]">
          <Logo />
        </Pop>
        <Pop progress={p} at={0.54} rotate={0} dur={3.8} className="right-[5%] top-[14%] w-[9%]">
          <Reg color={CREAM} />
        </Pop>
        <Pop progress={p} at={0.58} rotate={8} dur={3.4} className="right-[30%] top-[10%] w-[4.5%]">
          <Sparkle color={CREAM} />
        </Pop>
      </div>
    </div>
  );
}
