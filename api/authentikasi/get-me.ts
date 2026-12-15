// api/authentikasi/get-me.ts
import type { ApiResponse } from "@/lib/api";

export type MeData = {
  role: "admin" | "customer";
};

export type MeResponse = ApiResponse<MeData>;

/**
 * GET /api/v1/me (lewat route Next.js /api/auth/me)
 * Token dibaca dari cookie httpOnly di server, bukan dari browser.
 */
export async function getMe(): Promise<MeResponse> {
  const res = await fetch("/api/auth/me", {
    method: "GET",
    cache: "no-store",
  });

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(json?.message ?? "Gagal mengambil data user");
  }
  return json as MeResponse;
}