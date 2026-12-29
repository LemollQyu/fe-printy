"use client";

import { useId } from "react";

type CircleTextProps = {
  /** Teks yang diulang mengelilingi lingkaran */
  text?: string;
  /** Diameter total komponen (px) */
  size?: number;
  /** Durasi satu putaran penuh (detik) */
  duration?: number;
  /** Putar berlawanan arah jarum jam */
  reverse?: boolean;
  /** Ukuran font di dalam SVG (satuan viewBox 200) */
  fontSize?: number;
  className?: string;
};

export default function CircleText({
  text = "printing stories",
  size = 160,
  duration = 58,
  reverse = false,
  fontSize = 17,
  className = "",
}: CircleTextProps) {
  const id = useId().replace(/:/g, "");
  const pathId = `circle-path-${id}`;

  // Lingkaran jalur teks, dimulai dari atas, searah jarum jam
  const r = 72;
  const d = `M 100,100 m -${r},0 a ${r},${r} 0 1,1 ${r * 2},0 a ${r},${r} 0 1,1 -${r * 2},0`;

  const content = `${text} • ${text} • `;

  return (
    <div
      className={`relative inline-block ${className}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={text}
    >
      <svg
        viewBox="0 0 200 200"
        className={`circle-spin h-full w-full text-white font-feat ${
          reverse ? "circle-spin-reverse" : ""
        }`}
        style={{ ["--spin-duration" as string]: `${duration}s` }}
        aria-hidden="true"
      >
        <defs>
          <path id={pathId} d={d} />
        </defs>
        <text
          fill="currentColor"
          fontSize={fontSize}
          fontWeight={300}
          letterSpacing={1}
        >
          <textPath
            href={`#${pathId}`}
            startOffset="0"
            textLength={2 * Math.PI * r - 2}
            lengthAdjust="spacing"
          >
            {content}
          </textPath>
        </text>
      </svg>

      <style jsx>{`
        .circle-spin {
          animation: circle-text-spin var(--spin-duration, 14s) linear infinite;
        }
        .circle-spin-reverse {
          animation-direction: reverse;
        }
        @keyframes circle-text-spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .circle-spin {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
