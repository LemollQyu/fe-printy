// lib/otp-session.ts

const KEY = "pb:forgot-otp";

// samakan dengan otpResendCooldown di backend (60 detik)
export const RESEND_COOLDOWN_SECONDS = 60;

type OtpSession = {
  email: string;
  expiresAt: number; // timestamp (ms) kapan OTP kedaluwarsa
  resendAt: number; // timestamp (ms) kapan boleh kirim ulang
};

export function saveOtpSession(email: string, expiresIn: number) {
  try {
    const now = Date.now();
    const data: OtpSession = {
      email,
      expiresAt: now + expiresIn * 1000,
      resendAt: now + RESEND_COOLDOWN_SECONDS * 1000,
    };
    sessionStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* storage tidak tersedia, abaikan */
  }
}

export function loadOtpSession(): OtpSession | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as OtpSession) : null;
  } catch {
    return null;
  }
}

export function clearOtpSession() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* abaikan */
  }
}

export function secondsLeft(timestamp: number) {
  return Math.max(0, Math.ceil((timestamp - Date.now()) / 1000));
}