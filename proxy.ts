// proxy.ts (sejajar dengan app/)
import { NextResponse, type NextRequest } from "next/server";

const API = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1"
).replace(/\/+$/, "");

type Role = "admin" | "customer";

const LOGIN_PATH = "/auth";
const PUBLIC_PATHS = ["/"]; // halaman yang boleh dibuka admin juga
const HOME: Record<Role, string> = { admin: "/admin", customer: "/" };
const CUSTOMER_PROTECTED = ["/profile", "/pesanan", "/keranjang"];

const matches = (pathname: string, base: string) =>
  pathname === base || pathname.startsWith(base + "/");

// Tanya BE: token ini milik siapa?
async function fetchRole(
  token: string,
): Promise<{ role: Role | null; expired: boolean }> {
  try {
    const res = await fetch(`${API}/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (res.status === 401) return { role: null, expired: true };
    if (!res.ok) return { role: null, expired: false };

    const json = await res.json();
    const role = json?.data?.role;
    return {
      role: role === "admin" || role === "customer" ? role : null,
      expired: false,
    };
  } catch {
    // BE tidak terjangkau: anggap belum login, tapi jangan hapus cookie
    return { role: null, expired: false };
  }
}

export default async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get("token")?.value;

  const { role, expired } = token
    ? await fetchRole(token)
    : { role: null, expired: false };

  // Token sudah tidak valid di BE -> bersihkan cookie di response
  const finish = (res: NextResponse) => {
    if (expired) {
      res.cookies.delete("token");
      res.cookies.delete("role");
    }
    return res;
  };
  const go = (path: string) =>
    finish(NextResponse.redirect(new URL(path, req.url)));
  const next = () => finish(NextResponse.next());

  // Sudah login -> tidak boleh ke /auth/*
  if (matches(pathname, "/auth")) {
    return role ? go(HOME[role]) : next();
  }

  // Area admin: hanya admin
  if (matches(pathname, "/admin")) {
    if (!role) return go(LOGIN_PATH);
    if (role !== "admin") return go(HOME.customer);
    return next();
  }

  // Admin tidak boleh ke area customer
  // Admin tidak boleh ke area customer (kecuali halaman publik)
  if (role === "admin" && !PUBLIC_PATHS.includes(pathname)) {
    return go(HOME.admin);
  }

  // Halaman customer yang butuh login
  if (!role && CUSTOMER_PROTECTED.some((p) => matches(pathname, p))) {
    return go(LOGIN_PATH);
  }

  return next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|.*\\..*).*)"],
};
