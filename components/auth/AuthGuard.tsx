"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AuthGuard() {
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;

    const check = async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (!res.ok || cancelled) return;
        const role = (await res.json())?.data?.role;
        if (!role || cancelled) return;
        router.replace(role === "admin" ? "/admin" : "/");
      } catch {
        /* biarkan form login tampil */
      }
    };

    check();

    // kalau dipulihkan dari bfcache, efek di atas tidak jalan ulang
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) check();
    };
    window.addEventListener("pageshow", onShow);

    return () => {
      cancelled = true;
      window.removeEventListener("pageshow", onShow);
    };
  }, [router]);

  return null;
}
