"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import {
  motion,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";

/**
 * Posisi dalam % terhadap gambar buku:
 *   [x = titik tengah stiker, y = alas stiker dari atas, w = lebar stiker]
 * m = mobile, d = desktop/tablet
 */
type Pos = [x: number, y: number, w: number];

type Sticker = {
  name: string;
  alt: string;
  ratio?: number; // tinggi / lebar
  m: Pos;
  d: Pos;
  start: number; // progres scroll saat mulai muncul
  tilt: number;
  z: number;
};

const STICKERS: Sticker[] = [
  // baris belakang
  {
    name: "print-manual",
    alt: "Mesin cetak manual",
    m: [50, 44, 25],
    d: [50, 48, 21],
    start: 0.28,
    tilt: 0,
    z: 1,
  },
  {
    name: "books",
    alt: "Tumpukan buku",
    m: [31, 50, 21],
    d: [31, 53, 18],
    start: 0.32,
    tilt: -5,
    z: 2,
  },
  {
    name: "print-digital",
    alt: "Printer digital",
    m: [69, 50, 21],
    d: [69, 53, 18],
    start: 0.36,
    tilt: 5,
    z: 2,
  },
  // samping & depan
  {
    name: "book-sheet",
    alt: "Buku dan kertas",
    ratio: 0.75,
    m: [21, 66, 21],
    d: [17, 68, 18],
    start: 0.4,
    tilt: -8,
    z: 5,
  },
  {
    name: "cat",
    alt: "Rol cat cetak",
    m: [79, 66, 19],
    d: [83, 68, 16],
    start: 0.44,
    tilt: 8,
    z: 3,
  },
  {
    name: "tinta",
    alt: "Botol tinta CMYK",
    m: [38, 74, 21],
    d: [37, 76, 17],
    start: 0.48,
    tilt: -4,
    z: 4,
  },
  {
    name: "box",
    alt: "Kotak hasil cetak",
    m: [62, 74, 23],
    d: [60, 77, 19],
    start: 0.52,
    tilt: 3,
    z: 4,
  },
];

function PopSticker({
  item,
  index,
  progress,
}: {
  item: Sticker;
  index: number;
  progress: MotionValue<number>;
}) {
  const reduce = useReducedMotion();
  const { start, ratio = 1 } = item;
  const range = [start, start + 0.13, start + 0.18];

  // Muncul dari halaman: membesar, sedikit memantul, lalu diam.
  // Otomatis terbalik saat scroll ke atas.
  const scale = useTransform(progress, range, [0, 1.1, 1]);
  const y = useTransform(progress, range, ["35%", "-6%", "0%"]);
  const rotate = useTransform(progress, range, [
    item.tilt * 3,
    item.tilt * 0.6,
    item.tilt,
  ]);
  const opacity = useTransform(progress, [start, start + 0.03], [0, 1]);

  const vars = {
    "--x": `${item.m[0]}%`,
    "--b": `${item.m[1]}%`,
    "--w": `${item.m[2]}%`,
    "--sx": `${item.d[0]}%`,
    "--sb": `${item.d[1]}%`,
    "--sw": `${item.d[2]}%`,
    zIndex: item.z,
  } as CSSProperties;

  return (
    // alas stiker = --b dari atas gambar buku
    <div
      style={vars}
      className="absolute left-[var(--x)] top-[var(--b)] h-0 w-[var(--w)] -translate-x-1/2 sm:left-[var(--sx)] sm:top-[var(--sb)] sm:w-[var(--sw)]"
    >
      <motion.div
        className="absolute inset-x-0 bottom-0"
        style={{ scale, y, rotate, opacity, originX: 0.5, originY: 1 }}
      >
        {/* goyang halus saat diam */}
        <motion.div
          animate={reduce ? undefined : { y: ["0%", "-3%", "0%"] }}
          transition={{
            duration: 3 + (index % 3) * 0.5,
            delay: index * 0.25,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <Image
            src={`/icon/${item.name}.webp`}
            alt={item.alt}
            width={1024}
            height={Math.round(1024 * ratio)}
            sizes="(min-width: 640px) 280px, 28vw"
            loading="eager"
            className="h-auto w-full select-none drop-shadow-[0_8px_10px_rgba(0,0,0,0.18)]"
            draggable={false}
          />
        </motion.div>
      </motion.div>
    </div>
  );
}

export default function BookPopups({
  progress,
}: {
  progress: MotionValue<number>;
}) {
  return (
    <>
      {STICKERS.map((item, i) => (
        <PopSticker key={item.name} item={item} index={i} progress={progress} />
      ))}
    </>
  );
}
