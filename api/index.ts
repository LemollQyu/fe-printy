// api/authentikasi/index.ts

// export function
export { getTest } from "./authentikasi/get-test";
export { postForgotPassword } from "./authentikasi/post-forgot-password";
export { postResendOtp } from "./authentikasi/post-resend-otp"
export { postCheckOtp } from "./authentikasi/post-check-otp";
export { postResetPassword } from "./authentikasi/post-reset-password";
export { postRegister } from "./authentikasi/post-register";
export { postLogin } from "./authentikasi/post-login";
export { getMe } from "./authentikasi/get-me";



// export types
export type { RegisterPayload, RegisterResponse } from "./authentikasi/post-register";
export type {
  ResetPasswordPayload,
  ResetPasswordResponse,
} from "./authentikasi/post-reset-password";
export type {
  LoginPayload,
  LoginData,
  LoginResponse,
  UserRole,
} from "./authentikasi/post-login";
export type { CheckOtpPayload, CheckOtpResponse } from "./authentikasi/post-check-otp";
export type { TestResponse, TestData } from "./authentikasi/get-test";
export type {
  ForgotPasswordPayload,
  ForgotPasswordResponse,
} from "./authentikasi/post-forgot-password";
export type {
  ResendOtpPayload,
  ResendOtpData,
  ResendOtpResponse,
} from "./authentikasi/post-resend-otp";
export type { MeData, MeResponse } from "./authentikasi/get-me";