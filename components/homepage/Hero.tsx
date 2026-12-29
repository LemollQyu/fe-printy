"use client";

import Link from "next/link";
import { motion, useTransform, type MotionValue } from "motion/react";
import CircleText from "./CircleText";

const headingSize = "text-[length:var(--h)]";

export default function Hero({ progress }: { progress: MotionValue<number> }) {
  // Paragraf + tombol memudar duluan
  const fade = useTransform(progress, [0, 0.12], [1, 0]);
  const fadeY = useTransform(progress, [0, 0.12], [0, -24]);
  const clicks = useTransform(progress, (v): "none" | "auto" =>
    v > 0.04 ? "none" : "auto",
  );

  // Teks melingkar ikut hilang cepat
  const circleOpacity = useTransform(progress, [0, 0.1], [1, 0]);

  // Heading: tiap kata bergerak sendiri-sendiri
  const range = [0.08, 0.8];
  const hOpacity = useTransform(progress, [0.1, 0.55], [1, 0.12]);
  const wordScale = useTransform(progress, range, [1, 2.4]);

  const leftX = useTransform(progress, range, ["0vw", "-30vw"]); // Printing → kiri
  const rightX = useTransform(progress, range, ["0vw", "30vw"]); // Stories → kanan
  const upY = useTransform(progress, range, ["0vh", "-12vh"]); // Printing naik sedikit
  const downY = useTransform(progress, range, ["0vh", "12vh"]); // Stories turun sedikit

  // Coretan: memanjang & terangkat sedikit saat scroll
  const swooshScale = useTransform(progress, [0, 0.5], [1, 1.25]);
  const swooshRotate = useTransform(progress, [0, 0.5], [0, -4]);
  const swooshX = useTransform(progress, [0, 0.5], ["0em", "0.12em"]);

  return (
    <section className="relative flex h-full items-center justify-center px-6 pb-16 pt-36 text-white">
      <div className="w-full max-w-[96rem]">
        <motion.h1
          style={{ opacity: hOpacity }}
          className="mx-auto w-fit font-jakarta text-center font-extrabold uppercase leading-[0.88] tracking-tight [--h:min(17vw,22vh)] sm:text-left sm:[--h:min(13vw,13rem,24vh)]"
        >
          <motion.span
            style={{ x: leftX, y: upY, scale: wordScale }}
            className={`block text-[#13cd82] ${headingSize}`}
          >
            Printing
          </motion.span>

          <motion.span
            style={{ x: rightX, y: downY, scale: wordScale }}
            className={`relative font-jakarta block sm:ml-[calc(var(--h)*1.05_-_1.25rem)] ${headingSize}`}
          >
            {/* Teks melingkar: nempel di kiri kata "Stories" */}
            <motion.span
              aria-hidden="true"
              style={{ opacity: circleOpacity }}
              className="pointer-events-none absolute right-[calc(100%-1.18rem)] top-1/2 hidden aspect-square w-[calc(var(--h)*1.05)] -translate-y-[50%] sm:block"
            >
              <CircleText className="!h-full !w-full" />
            </motion.span>
            <span className="relative inline-block">
              Stori<span className="text-[#13cd82]">es</span>
              {/* Coretan di bawah kanan */}
              <motion.span
                aria-hidden="true"
                style={{
                  x: swooshX,
                  scaleX: swooshScale,
                  rotate: swooshRotate,
                  originX: 0,
                }}
                className="pointer-events-none absolute left-[48%] top-[80%] block h-[0.28em] w-[65%]"
              >
                <motion.span
                  initial={{ clipPath: "inset(0 100% 0 0)" }}
                  animate={{ clipPath: "inset(0 0% 0 0)" }}
                  transition={{
                    duration: 0.9,
                    delay: 0.4,
                    ease: [0.65, 0, 0.35, 1],
                  }}
                  className="block h-full w-full"
                >
                  <svg
                    viewBox="0 0 300 70"
                    preserveAspectRatio="none"
                    className="h-full w-full fill-[#13cd82]"
                  >
                    <path d="M0 50 C80 50 180 34 300 0 C200 48 90 64 0 50 Z" />
                    <path d="M45 66 C130 68 220 48 285 18 C230 58 130 76 45 66 Z" />
                  </svg>
                </motion.span>
              </motion.span>
            </span>
          </motion.span>
        </motion.h1>

        <motion.div style={{ opacity: fade, y: fadeY, pointerEvents: clicks }}>
          <p className="mx-auto font-jakarta mt-5 max-w-3xl text-center text-lg font-medium text-white/90 md:text-xl">
            At Printy, we believe that beautiful prints have the power to tell
            beautiful stories.
          </p>

          <div className="mt-9 flex lg:mb-4 flex-wrap items-center justify-center gap-x-8 gap-y-4">
            <Link
              href="#expertise"
              className="group relative isolate inline-flex h-[3.5rem] items-center overflow-hidden rounded-full border border-white/70 bg-white/[0.03] pl-7 pr-1.5 font-jakarta text-sm font-semibold backdrop-blur-sm outline-none transition-all duration-500 hover:border-white/90 hover:bg-white/[0.08] focus-visible:ring-2 focus-visible:ring-white"
            >
              {/* Glass shine */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-[150%] -skew-x-[25deg] bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-1000 ease-in-out group-hover:translate-x-[150%]"
              />

              <span className="relative z-10">Our expertise</span>

              <span className="relative z-10 ml-6 grid size-[2.75rem] shrink-0 place-items-center rounded-full border border-white/70 transition-all duration-500 group-hover:border-white group-hover:bg-white/15 group-hover:text-white">
                <svg
                  viewBox="0 0 24 24"
                  className="size-4 transition-transform duration-500 group-hover:translate-x-0.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
            </Link>

            <Link
              href="#approach"
              className="font-jakarta text-sm font-semibold text-white underline underline-offset-4 decoration-white transition-colors duration-300 hover:text-[#13cd82] hover:decoration-[#13cd82] focus-visible:ring-2 focus-visible:ring-white"
            >
              Our approach
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
