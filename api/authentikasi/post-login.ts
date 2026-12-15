// api/authentikasi/post-login.ts

import { ApiError, type ApiResponse } from "@/lib/api";

export type LoginPayload = {
  email: string;
  password: string;
};

export type UserRole = "admin" | "customer";

// Token tidak lagi sampai ke browser, hanya role
export type LoginData = {
  role: UserRole;
};

export type LoginResponse = ApiResponse<LoginData>;

/**
 * POST /api/auth/login (route handler Next, bukan BE langsung)
 * Route handler yang memanggil BE /login dan menyimpan token ke cookie httpOnly
 */
export async function postLogin(
  payload: LoginPayload,
): Promise<LoginResponse> {
  let res: Response;
  try {
   res = await fetch("/api/auth/login", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(payload),
});
  } catch {
    throw new ApiError("Tidak dapat terhubung ke server", 0);
  }

  const json = await res.json().catch(() => null);

  if (!res.ok) {
    throw new ApiError(
      json?.message ?? `Request gagal (${res.status})`,
      res.status,
      json,
    );
  }

  return json as LoginResponse;
}