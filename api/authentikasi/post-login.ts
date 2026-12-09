// api/authentikasi/post-login.ts

import { api, type ApiResponse } from "@/lib/api";

export type LoginPayload = {
  email: string;
  password: string;
};

export type UserRole = "admin" | "customer";

export type LoginData = {
  role: UserRole;
  token: string;
};

export type LoginResponse = ApiResponse<LoginData>;

/**
 * POST /api/v1/login
 * Login dengan email dan password
 */
export async function postLogin(
  payload: LoginPayload
): Promise<LoginResponse> {
  return api<LoginResponse>("/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}