"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePageTransition } from "@/components/PageTransition";

type UserHeaderProps = {
  name?: string;
  role?: string;
  email?: string;
  hasNotification?: boolean;
  onSignOut?: () => void;
};

export default function UserHeader({
  name = "Admin",
  role = "PrintyPro",
  email = "admin@printypro.id",
  hasNotification = false,
  onSignOut,
}: UserHeaderProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { navigate: goToPage } = usePageTransition();
  const [loggingOut, setLoggingOut] = useState(false);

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
    } finally {
      goToPage("/auth");
    }
  };

  return (
    <div ref={wrapperRef} className="relative w-fit max-w-full font-jakarta">
      {/* ===== Header ===== */}
      <div className="flex w-fit max-w-full items-center rounded-b-md py-2 pl-3 pr-4 gap-3 sm:py-3 sm:pl-4 sm:pr-8 sm:gap-4 bg-linear-to-r from-[#fafbfa] to-[#f5f9f7] shadow-[0_1px_2px_rgba(5,20,46,0.04),0_2px_8px_rgba(17,113,80,0.04)]">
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
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-linear-to-br from-orange-400 to-orange-500 ring-2 ring-[#fafbfa]" />
          )}
        </button>

        {/* Garis pemisah */}
        <span className="h-6 w-px shrink-0 sm:h-8 bg-linear-to-b from-transparent via-slate-300 to-transparent" />

        {/* Menu user (trigger dropdown) */}
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="group flex min-w-0 items-center gap-2 sm:gap-3"
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-linear-to-br from-[#15805b] to-[#0f6748] text-base font-semibold text-white shadow-[0_2px_6px_rgba(17,113,80,0.25),inset_0_1px_0_rgba(255,255,255,0.18)] ring-2 ring-white transition-shadow duration-200 group-hover:shadow-[0_4px_10px_rgba(17,113,80,0.32),inset_0_1px_0_rgba(255,255,255,0.18)] sm:h-10 sm:w-10 sm:text-lg">
            {name[0]}
          </span>

          <span className="hidden min-w-0 text-left leading-tight sm:block">
            <span className="block max-w-32 truncate text-base text-hitam font-bold md:max-w-48">
              {name}
            </span>
            <span className="block max-w-32 truncate text-xs text-slate-500 md:max-w-48">
              {role}
            </span>
          </span>

          {/* Panah dropdown */}
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`ml-0 shrink-0 text-hitam transition-transform duration-200 sm:ml-4 ${
              open ? "rotate-180" : "group-hover:translate-y-0.5"
            }`}
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </div>

      {/* ===== Dropdown ===== */}
      <div
        role="menu"
        aria-hidden={!open}
        className={`absolute right-2 top-full z-50 mt-2 w-[min(20rem,calc(100vw-1.5rem))] origin-top-right rounded-2xl bg-white shadow-[0_10px_30px_rgba(5,20,46,0.10),0_2px_8px_rgba(17,113,80,0.08)] ring-1 ring-black/5 transition duration-200 sm:mt-3 sm:rounded-3xl ${
          open
            ? "visible translate-y-0 scale-100 opacity-100"
            : "invisible pointer-events-none -translate-y-1 scale-95 opacity-0"
        }`}
      >
        {/* Panah kecil di atas (di luar area scroll supaya tidak terpotong) */}
        <span
          aria-hidden="true"
          className="absolute -top-1.5 right-4 h-3.5 w-3.5 rotate-45 rounded-tl-sm bg-white ring-1 ring-black/5 [clip-path:polygon(0_0,100%_0,0_100%)] sm:right-8"
        />

        {/* Area scroll: aman di layar pendek / landscape */}
        <div className="max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain rounded-2xl p-1.5 sm:rounded-3xl sm:p-2">
          {/* Kartu profil */}
          <div className="flex items-center gap-3 rounded-xl bg-[#eef6f2] p-2.5 sm:rounded-2xl sm:p-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-linear-to-br from-[#15805b] to-[#0f6748] text-lg font-semibold text-white shadow-[0_2px_6px_rgba(17,113,80,0.25)] sm:h-12 sm:w-12 sm:text-xl">
              {name[0]}
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-bold text-hitam sm:text-base">
                {name}
              </span>
              <span className="block truncate text-xs text-slate-500 sm:text-sm">
                {email}
              </span>
            </span>
          </div>

          <div className="mx-2 my-1.5 h-px bg-slate-100 sm:my-2" />

          {/* Menu */}
          <nav className="flex flex-col">
            <Link
              href="/akun/pengaturan"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="group/item flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-hitam transition-colors hover:bg-[#f3f8f5] active:bg-[#eaf3ee]"
            >
              <GearIcon />
              <span className="flex-1 text-sm font-medium">
                Pengaturan Akun
              </span>
              <ChevronRight />
            </Link>

            <Link
              href="/help"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="group/item flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-hitam transition-colors hover:bg-[#f3f8f5] active:bg-[#eaf3ee]"
            >
              <HeadsetIcon />
              <span className="flex-1 text-sm font-medium">Help Center</span>
              <ChevronRight />
            </Link>
          </nav>

          <div className="mx-2 my-1.5 h-px bg-slate-100 sm:my-2" />

          {/* Sign out */}
          <button
            type="button"
            role="menuitem"
            disabled={loggingOut}
            onClick={() => {
              setOpen(false);
              (onSignOut ?? handleSignOut)();
            }}
            className="flex min-h-11 w-full items-center gap-3 rounded-xl bg-red-50 px-3 py-2.5 text-red-600 transition-colors hover:bg-red-100 active:scale-[0.99] disabled:opacity-60 sm:rounded-2xl sm:py-3"
          >
            <LogoutIcon />
            <span className="text-sm font-semibold">
              {loggingOut ? "Keluar..." : "Sign Out"}
            </span>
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
      className="shrink-0 text-hitam transition-transform duration-200 group-hover/item:translate-x-0.5"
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
