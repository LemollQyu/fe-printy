"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePageTransition } from "@/components/PageTransition";
import { useCurrentUser, notifyAuthChanged } from "@/hooks/useCurrentUser";

type UserHeaderProps = {
  role?: string;
  hasNotification?: boolean;
  onSignOut?: () => void;
};

export default function UserHeader({
  role = "PrintyPro",
  hasNotification = false,
  onSignOut,
}: UserHeaderProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { navigate: goToPage } = usePageTransition();
  const [loggingOut, setLoggingOut] = useState(false);
  const auth = useCurrentUser();

  const user = auth.status === "authed" ? auth.user : null;
  const name = user?.full_name ?? "Admin";
  const email = user?.email ?? "";
  const initial = name.trim().charAt(0).toUpperCase() || "A";

  // Tutup saat klik di luar atau tekan Escape
  useEffect(() => {
    if (!open) return;

    const handleClick = (e: MouseEvent) => {
      if (!wrapperRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const handleSignOut = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      notifyAuthChanged();
    } finally {
      goToPage("/auth");
    }
  };

  const doSignOut = () => {
    setOpen(false);
    (onSignOut ?? handleSignOut)();
  };

  // Skeleton saat status login belum diketahui (setelah semua hook)
  if (auth.status === "loading") {
    return (
      <div className="h-[60px] w-56 animate-pulse rounded-b-md bg-[#0F3D2E]/10" />
    );
  }

  return (
    <div ref={wrapperRef} className="relative w-fit max-w-full font-jakarta">
      {/* ===== Header ===== */}
      <div className="flex w-fit max-w-full items-center gap-3 rounded-b-md border border-t-0 border-[#D9D2C3] bg-[#FBF7EF] py-2 pl-3 pr-4 text-[#0F3D2E] sm:gap-4 sm:py-3 sm:pl-4 sm:pr-6">
        {/* Lonceng notifikasi */}
        <button
          type="button"
          aria-label="Notifications"
          className="relative shrink-0 transition-transform duration-200 hover:scale-110 active:scale-95"
        >
          <Image
            src="/icon/bell.svg"
            alt=""
            width={24}
            height={24}
            className="h-5 w-5 sm:h-6 sm:w-6"
          />
          {hasNotification && (
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-gradient-to-br from-orange-400 to-orange-500 ring-2 ring-[#FBF7EF]" />
          )}
        </button>

        {/* Garis pemisah */}
        <span className="h-6 w-px shrink-0 bg-[#D9D2C3] sm:h-8" />

        {/* Grup hover: Sign out melebar di kiri avatar */}
        <div className="group relative flex min-w-0 items-center">
          <div
            className={`flex items-center overflow-hidden transition-[max-width,opacity] duration-300 ease-out [@media(hover:none)]:hidden ${
              open
                ? "pointer-events-none max-w-0 opacity-0"
                : "pointer-events-none max-w-0 opacity-0 group-focus-within:pointer-events-auto group-focus-within:max-w-[92px] group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:max-w-[92px] group-hover:opacity-100"
            }`}
          >
            <div className="shrink-0 pr-2">
              <button
                type="button"
                tabIndex={open ? -1 : 0}
                onClick={doSignOut}
                disabled={loggingOut}
                className="block w-[84px] whitespace-nowrap rounded-full border border-[#0F3D2E] bg-[#FBF7EF] py-1.5 text-center text-[12px] font-semibold text-[#0F3D2E] transition-colors hover:bg-[#0F3D2E] hover:text-[#FBF7EF] disabled:opacity-60"
              >
                {loggingOut ? "Keluar..." : "Sign out"}
              </button>
            </div>
          </div>

          {/* Trigger dropdown: avatar + nama + panah */}
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="flex min-w-0 items-center gap-2 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#08704E] sm:gap-3"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#08704E] via-[#00563B] to-[#00452F] text-base font-semibold text-[#FBF7EF] ring-1 ring-[#D9D2C3] transition-shadow hover:ring-2 hover:ring-[#08704E] sm:h-10 sm:w-10">
              {initial}
            </span>

            <span className="hidden min-w-0 text-left leading-tight sm:block">
              <span className="block max-w-32 truncate text-sm font-semibold md:max-w-48">
                {name}
              </span>
              <span className="block max-w-32 truncate text-xs text-[#0F3D2E]/60 md:max-w-48">
                {role}
              </span>
            </span>

            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`shrink-0 text-[#0F3D2E] transition-transform duration-200 sm:ml-1 ${
                open ? "rotate-180" : ""
              }`}
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </div>
      </div>

      {/* ===== Dropdown ===== */}
      <div
        role="menu"
        aria-hidden={!open}
        className={`absolute right-0 top-full z-50 mt-3 w-[min(15rem,calc(100vw-1.5rem))] origin-top-right rounded-2xl border border-[#D9D2C3] bg-[#FBF7EF] p-2 text-[#0F3D2E] shadow-[0_12px_32px_-8px_rgba(10,63,46,0.25)] transition duration-150 ${
          open
            ? "visible scale-100 opacity-100"
            : "pointer-events-none invisible scale-95 opacity-0"
        }`}
      >
        <div className="max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain">
          {/* Profil */}
          <div className="flex items-center gap-3 px-3 py-2.5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#08704E] via-[#00563B] to-[#00452F] text-base font-semibold text-[#FBF7EF]">
              {initial}
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-semibold">
                {name}
              </span>
              {email && (
                <span className="block truncate text-xs text-[#0F3D2E]/60">
                  {email}
                </span>
              )}
            </span>
          </div>

          <div className="my-1 h-px bg-[#D9D2C3]" />

          <nav className="flex flex-col">
            <Link
              href="/akun/pengaturan"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="group/item flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-colors hover:bg-[#0F3D2E]/5"
            >
              <GearIcon />
              <span className="flex-1">Pengaturan Akun</span>
              <ChevronRight />
            </Link>

            <Link
              href="/help"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="group/item flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-colors hover:bg-[#0F3D2E]/5"
            >
              <HeadsetIcon />
              <span className="flex-1">Help Center</span>
              <ChevronRight />
            </Link>
          </nav>

          <div className="my-1 h-px bg-[#D9D2C3]" />

          <button
            type="button"
            role="menuitem"
            disabled={loggingOut}
            onClick={doSignOut}
            className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-semibold transition-colors hover:bg-[#0F3D2E]/5 disabled:opacity-60"
          >
            <LogoutIcon />
            <span>{loggingOut ? "Keluar..." : "Sign out"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ===== Icons ===== */

const iconProps = {
  width: 22,
  height: 22,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

function ChevronRight() {
  return (
    <svg
      {...iconProps}
      width={18}
      height={18}
      strokeWidth={2.4}
      className="shrink-0 text-[#0F3D2E] transition-transform duration-200 group-hover/item:translate-x-0.5"
    >
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

function GearIcon() {
  return (
    <svg {...iconProps} className="shrink-0">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

function HeadsetIcon() {
  return (
    <svg {...iconProps} className="shrink-0">
      <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
      <rect x="2.5" y="13" width="4" height="6" rx="1.5" />
      <rect x="17.5" y="13" width="4" height="6" rx="1.5" />
      <path d="M19.5 19c0 1.5-1.5 2.5-4 2.5H13" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg {...iconProps} className="shrink-0">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="M16 17l5-5-5-5" />
      <path d="M21 12H9" />
    </svg>
  );
}
