"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { ReactLenis, useLenis } from "lenis/react";
import "lenis/dist/lenis.css";

// Reset Lenis tiap pindah halaman, supaya tidak membawa sisa posisi/tinggi halaman lama
function ResetOnRoute() {
  const lenis = useLenis();
  const pathname = usePathname();

  useEffect(() => {
    if (!lenis) return;

    lenis.start(); // jaga-jaga kalau sempat ter-stop (misal menu navbar terbuka)
    lenis.scrollTo(0, { immediate: true, force: true });
    lenis.resize();

    // ukur ulang lagi setelah layout, font, dan gambar halaman baru settle
    const t1 = window.setTimeout(() => lenis.resize(), 150);
    const t2 = window.setTimeout(() => lenis.resize(), 600);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [pathname, lenis]);

  return null;
}

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  return (
    <ReactLenis root options={{ lerp: 0.1, duration: 1.2 }}>
      <ResetOnRoute />
      {children}
    </ReactLenis>
  );
}
