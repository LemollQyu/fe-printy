// api/authentikasi/post-resend-otp.ts

import { api, type ApiResponse } from "@/lib/api";

export type ResendOtpPayload = {
  email: string;
};

export type ResendOtpData = {
  expires_in: number;
};

export type ResendOtpResponse = ApiResponse<ResendOtpData>;

/**
 * POST /api/v1/resend-otp
 * Kirim ulang kode OTP ke email untuk reset password
 */
export async function postResendOtp(
  payload: ResendOtpPayload
): Promise<ResendOtpResponse> {
  return api<ResendOtpResponse>("/resend-otp", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}