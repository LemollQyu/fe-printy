// api/authentikasi/post-forgot-password.ts

import { api, type ApiResponse } from "@/lib/api";

export type ForgotPasswordPayload = {
  email: string;
};

export type ForgotPasswordData = {
  expires_in: number;
};



// Response sukses tidak punya `data`, hanya status, message, dan meta
export type ForgotPasswordResponse = ApiResponse<ForgotPasswordData>;

/**
 * POST /api/v1/forgot-password
 * Kirim kode OTP ke email untuk reset password
 */
export async function postForgotPassword(
  payload: ForgotPasswordPayload
): Promise<ForgotPasswordResponse> {
  return api<ForgotPasswordResponse>("/forgot-password", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}