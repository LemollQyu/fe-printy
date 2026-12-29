"use client";

import { useCallback, useEffect, useRef } from "react";
import { useLenis } from "lenis/react";

const FADE_DISTANCE = 200; // px scroll sampai navbar hilang total

export default function NavbarFade({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  const update = useCallback((scroll: number) => {
    const el = ref.current;
    if (!el) return;
    const opacity = Math.max(0, 1 - scroll / FADE_DISTANCE);
    el.style.opacity = String(opacity);
    el.style.pointerEvents = opacity < 0.1 ? "none" : "auto";
  }, []);

  // Dipanggil setiap scroll
  useLenis(({ scroll }) => update(scroll));

  // Sinkronkan saat pertama load (misal halaman di-refresh di tengah scroll)
  useEffect(() => {
    update(window.scrollY);
  }, [update]);

  return (
   <div ref={ref} className="navbar-fade fixed inset-x-0 top-0 z-50">
      {children}
    </div>
  );
}
