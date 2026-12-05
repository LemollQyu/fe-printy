// api/authentikasi/post-check-otp.ts

import { api, type ApiResponse } from "@/lib/api";

export type CheckOtpPayload = {
  email: string;
  otp: string; // tetap string supaya angka 0 di depan tidak hilang
};

// Response sukses tidak punya `data`, hanya status, message, dan meta
export type CheckOtpResponse = ApiResponse<null>;

/**
 * POST /api/v1/check-otp
 * Verifikasi kode OTP untuk reset password
 */
export async function postCheckOtp(
  payload: CheckOtpPayload
): Promise<CheckOtpResponse> {
  return api<CheckOtpResponse>("/check-otp", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}