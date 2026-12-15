"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export type CurrentUser = {
  role: string;
  full_name: string | null;
  avatar_url: string | null;
  email: string | null;
};

export type AuthState =
  | { status: "loading" }
  | { status: "guest" }
  | { status: "authed"; user: CurrentUser };

const AUTH_EVENT = "auth:changed";

/** Panggil setelah login / logout berhasil supaya Navbar langsung mengambil status terbaru. */
export function notifyAuthChanged() {
  if (typeof window !== "undefined")
    window.dispatchEvent(new Event(AUTH_EVENT));
}

/**
 * Cek sesi lewat /api/auth/me.
 * - 200 + data.role  -> authed
 * - selain itu (401, 502, jaringan putus) -> guest, tampilkan tombol Sign in
 *
 * Status diambil ulang saat:
 *  1. komponen pertama kali muncul
 *  2. pindah halaman (pathname berubah), mis. dari /auth kembali ke /
 *  3. tab/jendela kembali aktif
 *  4. ada sinyal notifyAuthChanged() dari halaman login / logout
 * Saat mengambil ulang, tampilan lama dipertahankan (tidak kembali ke "loading"),
 * jadi tidak ada kedipan.
 */
export function useCurrentUser(): AuthState {
  const [state, setState] = useState<AuthState>({ status: "loading" });
  const pathname = usePathname();
  const ctrlRef = useRef<AbortController | null>(null);

  const load = useCallback(async () => {
    ctrlRef.current?.abort(); // batalkan permintaan sebelumnya yang masih jalan
    const ctrl = new AbortController();
    ctrlRef.current = ctrl;

    try {
      const res = await fetch("/api/auth/me", {
        cache: "no-store",
        signal: ctrl.signal,
      });
      if (!res.ok) return setState({ status: "guest" });

      const d = (await res.json())?.data;
      if (ctrl.signal.aborted) return;
      if (!d?.role) return setState({ status: "guest" });

      setState({
        status: "authed",
        user: {
          role: d.role,
          full_name: d.full_name ?? null,
          avatar_url: d.avatar_url ?? null,
          email: d.email ?? null,
        },
      });
    } catch (e) {
      if ((e as Error).name !== "AbortError") setState({ status: "guest" });
    }
  }, []);

  // 1 + 2: saat mount dan setiap pindah halaman
  useEffect(() => {
    load();
  }, [load, pathname]);

  // 3 + 4: tab kembali aktif, atau ada sinyal login/logout
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") load();
    };
    window.addEventListener("focus", load);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener(AUTH_EVENT, load);
    return () => {
      window.removeEventListener("focus", load);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener(AUTH_EVENT, load);
      ctrlRef.current?.abort();
    };
  }, [load]);

  return state;
}
