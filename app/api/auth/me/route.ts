// app/api/auth/me/route.ts
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const API = (
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:8000/api/v1"
).replace(/\/+$/, "");

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 },
    );
  }

  let res: Response;
  try {
    res = await fetch(`${API}/me`, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Tidak dapat terhubung ke server" },
      { status: 502 },
    );
  }

  const json = await res.json().catch(() => null);

  // Gagal: teruskan apa adanya
  if (!res.ok || !json?.data) {
    const out = NextResponse.json(
      json ?? { success: false, message: "Gagal mengambil data user" },
      { status: res.ok ? 500 : res.status },
    );

    // Sesi sudah tidak valid di BE -> bersihkan cookie
    if (res.status === 401) {
      const opts = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax" as const,
        path: "/",
        maxAge: 0,
      };
      out.cookies.set("token", "", opts);
      out.cookies.set("role", "", opts);
    }
    return out;
  }

  // Sukses: kirim data profil untuk tampilan, token TIDAK ikut
  return NextResponse.json({
    status: json.status,
    success: json.success,
    message: json.message,
    data: {
      role: json.data.role,
      full_name: json.data.full_name ?? null,
      avatar_url: json.data.avatar_url ?? null,
      email: json.data.email ?? null,
    },
  });
}