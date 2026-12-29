"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useTransform,
  type MotionValue,
} from "motion/react";
import Hero from "./Hero";
import BookPopups from "./BookPopups";

const GREEN = "#08704E";
const WHITE = "#FFFFFF"; // warna area bawah lengkungan, samakan dengan Section 2
const PATTERN = "/images/home/printy-pattern.svg";

// Tiap kolom memudar lembut ke arah atasnya (potongan tetap terlihat)
const FADE_UP = "linear-gradient(to top, #000 55%, rgba(0,0,0,0.25))";

/**
 * Klaster pattern berbentuk tangga.
 * rows = jumlah baris logo tiap kolom, urut dari tepi layar → ke dalam.
 * Tinggi kolom = 0.232 + 0.25 × (baris - 1) kali lebar tile SVG (--t),
 * angka ini membuat potongan jatuh tepat di celah antar baris logo.
 */
function PatCluster({
  side,
  rows,
  x,
  className,
}: {
  side: "left" | "right";
  rows: number[];
  x: MotionValue<string>;
  className: string;
}) {
  return (
    <motion.div
      aria-hidden="true"
      style={{ x }}
      className={`pointer-events-none absolute items-end ${
        side === "left" ? "left-0 flex" : "right-0 flex flex-row-reverse"
      } ${className}`}
    >
      {rows.map((r, i) => (
        <div
          key={i}
          style={{
            width: "calc(var(--t) * 0.25)",
            height: `calc(var(--t) * ${0.232 + 0.25 * (r - 1)})`,
            backgroundImage: `url(${PATTERN})`,
            backgroundSize: "var(--t) auto",
            backgroundRepeat: "repeat-y",
            backgroundPosition:
              side === "left" ? "left bottom" : "right bottom",
            maskImage: FADE_UP,
            WebkitMaskImage: FADE_UP,
          }}
        />
      ))}
    </motion.div>
  );
}

export default function HeroScroll() {
  const ref = useRef<HTMLDivElement>(null);

  // Progres 0 → 1 dihitung sendiri dari posisi wrapper yang sebenarnya,
  // jadi selalu benar walau halaman dibuka lewat transisi (bukan refresh)
  const p = useMotionValue(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      p.set(total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0);
    };

    update();
    // ukur ulang sesudah layout, font, dan gambar settle
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      update();
      raf2 = requestAnimationFrame(update);
    });
    const timer = window.setTimeout(update, 400);

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const ro = new ResizeObserver(update);
    ro.observe(el);

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      window.clearTimeout(timer);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      ro.disconnect();
    };
  }, [p]);

  // Background perlahan jadi hijau penuh
  const greenOpacity = useTransform(p, [0.08, 0.55], [0, 1]);

  // Pattern: melebar sedikit ke luar saat scroll
  const patLeftX = useTransform(p, [0, 1], ["0vw", "-6vw"]);
  const patRightX = useTransform(p, [0, 1], ["0vw", "6vw"]);

  // Lengkungan bawah: naik dari bawah layar di akhir scroll
  const rise = useTransform(p, [0.65, 0.95], [0, 1]);
  const curveY = useTransform(rise, [0, 1], ["100%", "0%"]);
  // Pattern ikut terangkat supaya duduk di atas lengkungan
  const patY = useMotionTemplate`calc((var(--edge) - 100vh) * ${rise})`;

  // Buku: awalnya mengintip, lalu naik ke tengah layar
  const lift = useTransform(p, [0, 0.2, 0.6, 0.9], [0, 0.12, 0.7, 1]);
  const yPct = useTransform(lift, [0, 1], [17.5, 48.4]); // offset margin transparan gambar (%)
  const bookY = useMotionTemplate`calc((var(--y0) + (var(--y1) - var(--y0)) * ${lift}) * 1vh - ${yPct}%)`;
  const bookScale = useTransform(p, [0.2, 0.9], [1, 1.1]);

  return (
    <div ref={ref} className="relative h-[450vh]">
      {/* Layer hijau: fixed, di atas background studio */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10"
        style={{ opacity: greenOpacity, backgroundColor: GREEN }}
      />

      {/*
        Stage: menempel di layar selama animasi.
        --d    = kedalaman lengkungan
        --edge = posisi ujung kiri/kanan lengkungan, mengikuti posisi buku
      */}
      <div className="sticky top-0 h-screen overflow-hidden [--d:clamp(40px,6vw,90px)] [--edge:min(calc(60vh_+_15vw),calc(100vh_-_var(--d)))] sm:[--edge:min(calc(54vh_+_min(11.5vw,170px)),calc(100vh_-_var(--d)))]">
        <motion.div className="absolute inset-0" style={{ y: patY }}>
          {/* Pattern desktop & tablet: ukuran 1 logo ≈ 4.5vw */}
          <PatCluster
            side="left"
            rows={[2, 4, 3, 6, 5, 2]}
            x={patLeftX}
            className="bottom-0 hidden [--t:18vw] sm:flex"
          />
          <PatCluster
            side="right"
            rows={[3, 2, 5, 6, 3, 1]}
            x={patRightX}
            className="bottom-0 hidden [--t:18vw] sm:flex"
          />

          {/* Pattern mobile: logo ≈ 11vw */}
          <PatCluster
            side="left"
            rows={[2, 4, 3]}
            x={patLeftX}
            className="bottom-[6vh] flex [--t:44vw] sm:hidden"
          />
          <PatCluster
            side="right"
            rows={[3, 5, 2]}
            x={patRightX}
            className="bottom-[6vh] flex [--t:44vw] sm:hidden"
          />
        </motion.div>

        <Hero progress={p} />

        {/* Lengkungan: di atas pattern, di belakang buku (buku z-10) */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 top-[var(--edge)] z-[5] flex flex-col"
          style={{ y: curveY }}
        >
          <svg
            className="block h-[var(--d)] w-full shrink-0"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <path d="M0 0 Q50 200 100 0 V100 H0 Z" fill={WHITE} />
          </svg>
          <div className="-mt-px flex-1" style={{ backgroundColor: WHITE }} />
        </motion.div>

        {/* Wrapper flex: menengahkan buku walau lebarnya melebihi layar */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center [--y0:93] [--y1:60] sm:[--y0:88] sm:[--y1:54]">
          <motion.div
            className="relative w-[112vw] shrink-0 will-change-transform sm:w-[min(88vw,1300px)]"
            style={{ y: bookY, scale: bookScale, originY: "48.4%" }}
          >
            <Image
              src="/images/home/book-home.webp"
              alt="Buku terbuka"
              width={2830}
              height={1770}
              priority
              sizes="(min-width: 640px) 1300px, 112vw"
              className="h-auto w-full select-none"
              draggable={false}
            />
            <BookPopups progress={p} />
          </motion.div>
        </div>
      </div>
    </div>
  );
}
