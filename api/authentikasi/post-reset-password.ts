// api/authentikasi/post-reset-password.ts

import { api, type ApiResponse } from "@/lib/api";

export type ResetPasswordPayload = {
  email: string;
  otp: string;
  new_password: string;
};

// Response sukses diasumsikan tanpa `data` (status, message, meta saja)
export type ResetPasswordResponse = ApiResponse<null>;

/**
 * POST /api/v1/reset-password
 * Ganti password memakai OTP yang sudah diverifikasi
 */
export async function postResetPassword(
  payload: ResetPasswordPayload
): Promise<ResetPasswordResponse> {
  return api<ResetPasswordResponse>("/reset-password", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}