"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePageTransition } from "@/components/PageTransition";
import {
  useCurrentUser,
  notifyAuthChanged,
  type CurrentUser,
} from "@/hooks/useCurrentUser";
import { useLenis } from "lenis/react";

const links = [
  { label: "Our expertise", href: "#expertise" },
  { label: "Our approach", href: "#approach" },
  { label: "About us", href: "/about-us" },
];

// Garis bawah hover: menyapu dari kiri ke kanan, keluar ke kanan saat hover dilepas
const LINE =
  "relative after:absolute after:-bottom-1 after:left-0 after:h-[1.5px] after:w-full after:origin-right after:scale-x-0 after:bg-current after:content-[''] after:transition-transform after:duration-300 after:ease-out hover:after:origin-left hover:after:scale-x-100";
const LINE_LG =
  "relative after:absolute after:-bottom-1 after:left-0 after:h-[2px] after:w-full after:origin-right after:scale-x-0 after:bg-current after:content-[''] after:transition-transform after:duration-500 after:ease-out hover:after:origin-left hover:after:scale-x-100";

// Tujuan link Dashboard menurut role (admin sama dengan tujuan setelah login)
const accountHref = (role: string) =>
  role === "admin" ? "/admin" : "/dashboard";

const SLIDE_MS = 700; // durasi halaman menu masuk/keluar
const WOBBLE_MS = 600; // durasi tombol miring kiri-kanan

type Phase = "idle" | "open" | "leaving";

function GlobeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-[18px] w-[18px]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9.5" />
      <ellipse cx="12" cy="12" rx="4.2" ry="9.5" />
      <path d="M2.5 12h19M4 7h16M4 17h16" />
    </svg>
  );
}

function Avatar({
  user,
  className = "",
}: {
  user: CurrentUser;
  className?: string;
}) {
  const initial = (user.full_name ?? user.email ?? "?")
    .trim()
    .charAt(0)
    .toUpperCase();
  return user.avatar_url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={user.avatar_url}
      alt=""
      referrerPolicy="no-referrer"
      className={`${className} rounded-full object-cover`}
    />
  ) : (
    <span
      aria-hidden="true"
      className={`${className} flex items-center justify-center rounded-full bg-gradient-to-br from-[#08704E] via-[#00563B] to-[#00452F] text-base font-semibold text-[#FBF7EF]`}
    >
      {initial}
    </span>
  );
}

function UserMenu({
  user,
  onGoAccount,
  onSignOut,
  busy,
}: {
  user: CurrentUser;
  onGoAccount: (e: React.MouseEvent) => void;
  onSignOut: () => void;
  busy: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [pos, setPos] = useState({ top: 0, right: 0 });
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  const toggle = () => {
    if (!open && btnRef.current) {
      const r = btnRef.current.getBoundingClientRect();
      const vw = document.documentElement.clientWidth;
      const isMobile = vw < 640; // sama dengan breakpoint `sm` Tailwind

      setPos({
        top: r.bottom + 12,
        // mobile: mepet kanan (12px dari tepi), desktop: sejajar avatar
        right: isMobile ? 12 : Math.max(8, vw - r.right),
      });
    }
    setOpen((v) => !v);
  };

  // Tutup saat klik di luar, tekan Escape, scroll, atau resize
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!wrapRef.current?.contains(t) && !menuRef.current?.contains(t))
        setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClose = () => setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onClose, { passive: true });
    window.addEventListener("resize", onClose);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onClose);
      window.removeEventListener("resize", onClose);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="group relative flex items-center">
      {/* Hover: tombol Sign out melebar di kiri avatar dan mendorong "En" ke kiri (tidak muncul di layar sentuh) */}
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
            onClick={onSignOut}
            disabled={busy}
            className="block w-[84px] whitespace-nowrap rounded-full border border-[#0F3D2E] bg-[#FBF7EF] py-1.5 text-center text-[12px] font-semibold text-[#0F3D2E] transition-colors hover:bg-[#0F3D2E] hover:text-[#FBF7EF] disabled:opacity-60"
          >
            Sign out
          </button>
        </div>
      </div>

      {/* Klik avatar: buka dropdown */}
      <button
        ref={btnRef}
        type="button"
        onClick={toggle}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Menu akun ${user.full_name ?? ""}`.trim()}
        className="block rounded-full ring-1 ring-[#D9D2C3] transition-shadow hover:ring-2 hover:ring-[#08704E] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#08704E]"
      >
        <Avatar user={user} className="h-10 w-10" />
      </button>

      {mounted &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-hidden={!open}
            style={{ top: pos.top, right: pos.right }}
            className={`fixed z-[80] w-60 max-w-[calc(100vw-24px)] origin-top-right rounded-2xl border border-[#D9D2C3] bg-[#FBF7EF] p-2 font-[family-name:var(--font-jakarta-src)] text-[#0F3D2E] shadow-[0_12px_32px_-8px_rgba(10,63,46,0.25)] transition duration-150 ${
              open
                ? "visible scale-100 opacity-100"
                : "pointer-events-none invisible scale-95 opacity-0"
            }`}
          >
            <div className="px-3 py-2.5">
              <p className="truncate text-sm font-semibold">
                {user.full_name ?? "Akun saya"}
              </p>
              {user.email && (
                <p className="truncate text-xs text-[#0F3D2E]/60">
                  {user.email}
                </p>
              )}
            </div>
            <div className="my-1 h-px bg-[#D9D2C3]" />
            <a
              role="menuitem"
              href={accountHref(user.role)}
              onClick={(e) => {
                setOpen(false);
                onGoAccount(e);
              }}
              className="flex rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors hover:bg-[#0F3D2E]/5"
            >
              Dashboard
            </a>
            <button
              role="menuitem"
              type="button"
              disabled={busy}
              onClick={() => {
                setOpen(false);
                onSignOut();
              }}
              className="flex w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-colors hover:bg-[#0F3D2E]/5 disabled:opacity-60"
            >
              Sign out
            </button>
          </div>,
          document.body,
        )}
    </div>
  );
}

export default function Navbar() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [label, setLabel] = useState<"menu" | "close">("menu");
  const btnRef = useRef<HTMLButtonElement>(null);
  const { navigate } = usePageTransition();
  const auth = useCurrentUser();
  const lenis = useLenis();
  const [signingOut, setSigningOut] = useState(false);

  const signOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    const res = await fetch("/api/auth/logout", { method: "POST" }).catch(
      () => null,
    );
    if (res?.ok) {
      notifyAuthChanged(); // ambil ulang status -> kembali ke tombol Sign in
      navigate("/"); // tidak melakukan apa-apa kalau sudah di beranda
    }
    setSigningOut(false);
  };

  // Link ke login memakai transisi tirai
  const goSignin = (e: React.MouseEvent) => {
    e.preventDefault();
    navigate("/auth");
  };

  const goAccount = (e: React.MouseEvent) => {
    e.preventDefault();
    if (auth.status === "authed") navigate(accountHref(auth.user.role));
  };

  const isOpen = phase === "open";

  // Tombol miring kiri-kanan, teks diganti di tengah animasi
  const wobbleAndSwap = (next: "menu" | "close") => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!reduce) {
      btnRef.current?.animate(
        [
          { transform: "rotate(0deg)" },
          { transform: "rotate(-22deg)" },
          { transform: "rotate(22deg)" },
          { transform: "rotate(-14deg)" },
          { transform: "rotate(14deg)" },
          { transform: "rotate(-6deg)" },
          { transform: "rotate(0deg)" },
        ],
        { duration: WOBBLE_MS, easing: "ease-in-out" },
      );
    }
    window.setTimeout(() => setLabel(next), reduce ? 0 : WOBBLE_MS / 2);
  };

  const toggle = () => {
    if (phase === "leaving") return;
    if (phase === "idle") {
      setPhase("open");
      wobbleAndSwap("close");
    } else {
      setPhase("leaving");
      wobbleAndSwap("menu");
    }
  };

  const close = () => {
    if (phase === "open") toggle();
  };

  // Setelah animasi keluar selesai, reset panel ke posisi awal (kiri)
  useEffect(() => {
    if (phase !== "leaving") return;
    const t = window.setTimeout(() => setPhase("idle"), SLIDE_MS);
    return () => window.clearTimeout(t);
  }, [phase]);

  // Saat menu terbuka: hentikan Lenis dan tandai html agar navbar tidak memudar
  useEffect(() => {
    const root = document.documentElement;

    if (phase !== "idle") {
      root.dataset.menuOpen = "true";
      lenis?.stop();
    } else {
      delete root.dataset.menuOpen;
      lenis?.start();
    }

    return () => {
      delete root.dataset.menuOpen;
      lenis?.start();
    };
  }, [phase, lenis]);

  // Tutup dengan tombol Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Panel di-wipe dari kiri ke kanan (masuk dan keluar)
  const panelStyle: React.CSSProperties =
    phase === "idle"
      ? {
          clipPath: "inset(0 100% 0 0)",
          visibility: "hidden",
          transition: "none",
        }
      : {
          clipPath: phase === "open" ? "inset(0 0 0 0)" : "inset(0 0 0 100%)",
          visibility: "visible",
          transition: `clip-path ${SLIDE_MS}ms cubic-bezier(0.77, 0, 0.18, 1)`,
        };

  return (
    <header className="w-full bg-[#FBF7EF]/90 text-[#0F3D2E] font-[family-name:var(--font-jakarta-src)]">
      <div className="mx-auto max-w-[1352px] px-4 sm:px-8 lg:px-[68px]">
        <div className="flex h-[72px] sm:h-[88px] lg:h-[104px] items-center justify-between border-b border-[#D9D2C3]">
          {/* Kiri: logo + link */}
          <div className="flex items-center gap-6 lg:gap-12">
            <Link
              href="/"
              className="flex items-center gap-2.5"
              aria-label="Printy - beranda"
            >
              <Image
                src="/logo.svg"
                alt=""
                width={40}
                height={40}
                priority
                className="h-8 w-8 sm:h-10 sm:w-10"
              />
              <span className="font-[family-name:var(--font-fraunces-src)] text-[22px] font-normal leading-none sm:text-[28px]">
                Printy
              </span>
            </Link>

            <nav
              className="hidden items-center gap-5 lg:flex xl:gap-6"
              aria-label="Navigasi utama"
            >
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`${LINE} text-[13px] font-semibold transition-colors hover:text-[#2F7D5B]`}
                >
                  {l.label}
                </Link>
              ))}
              <Link
                href="#quote"
                className={`${LINE} text-[13px] font-semibold text-[#08704E] transition-colors hover:text-[#2F7D5B]`}
              >
                Ask for a quote
              </Link>
            </nav>
          </div>

          {/* Kanan: bahasa, sign in, menu */}
          <div className="flex items-center gap-3 sm:gap-5">
            <button
              type="button"
              className="hidden items-center gap-1.5 text-[13px] font-semibold sm:flex"
              aria-label="Ganti bahasa"
            >
              <GlobeIcon />
              En
            </button>

            {auth.status === "loading" ? (
              <span
                aria-hidden="true"
                className="h-10 w-[84px] animate-pulse rounded-full bg-[#0F3D2E]/10"
              />
            ) : auth.status === "authed" ? (
              <UserMenu
                user={auth.user}
                onGoAccount={goAccount}
                onSignOut={signOut}
                busy={signingOut}
              />
            ) : (
              <a
                href="/auth"
                onClick={goSignin}
                className="rounded-full bg-gradient-to-br from-[#08704E] via-[#00563B] to-[#00452F] px-4 py-2 sm:px-5 text-[13px] font-semibold text-[#FBF7EF] shadow-sm transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#08704E]"
              >
                Sign in
              </a>
            )}

            {/* z-[70] supaya tetap terlihat di atas halaman menu */}
            <button
              ref={btnRef}
              type="button"
              onClick={toggle}
              aria-expanded={isOpen}
              aria-controls="menu-panel"
              aria-label={label === "menu" ? "Buka menu" : "Tutup menu"}
              className={`relative z-[70] flex h-10 w-10 items-center justify-center rounded-full border-[1.5px] text-[10px] font-bold leading-[1.05] tracking-wide transition-colors duration-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
                phase === "idle"
                  ? "border-[#0F3D2E] text-[#0F3D2E] hover:bg-[#0F3D2E] hover:text-[#FBF7EF] focus-visible:outline-[#08704E]"
                  : "border-[#FBF7EF] text-[#FBF7EF] hover:bg-[#FBF7EF] hover:text-[#0A3F2E] focus-visible:outline-[#FBF7EF]"
              }`}
            >
              <span className="text-center">
                {label === "menu" ? (
                  <>
                    ME
                    <br />
                    NU
                  </>
                ) : (
                  <>
                    CLO
                    <br />
                    SE
                  </>
                )}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Halaman menu fullscreen, menutupi navbar */}
      <div
        id="menu-panel"
        data-lenis-prevent
        aria-hidden={phase === "idle"}
        style={panelStyle}
        className="no-scrollbar fixed inset-0 z-[60] overflow-y-auto bg-[#0A3F2E] text-[#FBF7EF]"
      >
        <div className="mx-auto flex min-h-full max-w-[1352px] flex-col px-4 sm:px-8 lg:px-[68px]">
          {/* Baris atas: logo (versi krem) sejajar dengan navbar */}
          <div className="flex h-[72px] sm:h-[88px] lg:h-[104px] shrink-0 items-center">
            <Link
              href="/"
              onClick={close}
              className="flex items-center gap-2.5"
              aria-label="Printy - beranda"
            >
              <Image
                src="/logo.svg"
                alt=""
                width={40}
                height={40}
                className="h-8 w-8 brightness-0 invert sm:h-10 sm:w-10"
              />
              <span className="font-[family-name:var(--font-fraunces-src)] text-[22px] font-normal leading-none sm:text-[28px]">
                Printy
              </span>
            </Link>
          </div>

          <nav
            className="flex flex-1 flex-col justify-center gap-5 py-10"
            aria-label="Menu"
          >
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={close}
                className={`${LINE_LG} w-fit font-[family-name:var(--font-fraunces-src)] text-4xl leading-tight sm:text-5xl lg:text-6xl transition-colors hover:text-[#8FD0AE]`}
              >
                {l.label}
              </Link>
            ))}
            <Link
              href="#quote"
              onClick={close}
              className={`${LINE_LG} w-fit font-[family-name:var(--font-fraunces-src)] text-4xl leading-tight sm:text-5xl lg:text-6xl text-[#8FD0AE] transition-colors hover:text-[#FBF7EF]`}
            >
              Ask for a quote
            </Link>
          </nav>

          <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#FBF7EF]/20 py-8">
            {auth.status === "loading" ? (
              <span />
            ) : auth.status === "authed" ? (
              <a
                href={accountHref(auth.user.role)}
                onClick={goAccount}
                className="flex min-w-0 flex-1 items-center gap-3 rounded-full bg-[#FBF7EF] py-1.5 pl-1.5 pr-4 text-sm font-semibold text-[#0A3F2E] transition-opacity hover:opacity-90 sm:max-w-[70%] sm:flex-none sm:pr-5"
              >
                <Avatar user={auth.user} className="h-9 w-9 shrink-0" />
                <span className="min-w-0 truncate">
                  {auth.user.full_name ?? "Akun saya"}
                </span>
              </a>
            ) : (
              <a
                href="/auth"
                onClick={goSignin}
                className="rounded-full bg-[#FBF7EF] px-6 py-2.5 text-sm font-semibold text-[#0A3F2E] transition-opacity hover:opacity-90"
              >
                Sign in
              </a>
            )}

            <div className="flex shrink-0 items-center gap-3 sm:gap-5">
              {auth.status === "authed" && (
                <button
                  type="button"
                  disabled={signingOut}
                  onClick={() => {
                    close();
                    signOut();
                  }}
                  className="rounded-full border border-[#FBF7EF]/60 px-3 py-2 text-sm font-semibold transition-colors hover:bg-[#FBF7EF] hover:text-[#0A3F2E] disabled:opacity-60 sm:px-4"
                >
                  Sign out
                </button>
              )}
              <span className="flex items-center gap-1.5 text-sm font-semibold">
                <GlobeIcon />
                En
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
