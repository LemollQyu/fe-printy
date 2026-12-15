// app/api/auth/login/route.ts
import { NextResponse } from "next/server";

const API = (
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:8000/api/v1"
).replace(/\/+$/, "");

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);

  let res: Response;
  try {
    res = await fetch(`${API}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Tidak dapat terhubung ke server" },
      { status: 502 },
    );
  }

  const json = await res.json().catch(() => null);

  // Gagal (mis. 400 "Email or password is wrong"): teruskan apa adanya
  if (!res.ok || !json?.data?.token) {
    return NextResponse.json(
      json ?? { success: false, message: "Login gagal" },
      { status: res.ok ? 500 : res.status },
    );
  }

  // Sukses: hitung dulu role dan masa berlaku (samakan dengan TTL session di BE)
  const role = json.data.role as "admin" | "customer";
  const maxAge = role === "admin" ? 60 * 30 : 60 * 60; // detik: admin 30 menit, customer 1 jam

  // Token hanya masuk cookie, tidak dikirim ke browser sebagai data
  const out = NextResponse.json({
    ...json,
    data: { role },
  });

  out.cookies.set("token", json.data.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });

  return out;
}