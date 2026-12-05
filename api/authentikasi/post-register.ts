// api/authentikasi/post-register.ts

import { api, type ApiResponse } from "@/lib/api";

export type RegisterPayload = {
  full_name: string;
  email: string;
  phone: string;
  password: string;
  confirm_password: string;
};

// Response sukses diasumsikan tanpa `data` (status, message, meta saja)
export type RegisterResponse = ApiResponse<null>;

/**
 * POST /api/v1/register
 * Daftar akun baru
 */
export async function postRegister(
  payload: RegisterPayload
): Promise<RegisterResponse> {
  return api<RegisterResponse>("/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}