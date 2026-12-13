import { User } from "./user.types";

export interface RegisterUserRequest {
  email: string; // must be a valid email
  password: string; // must be at least 8 characters
  display_name: string;
  role?: "end_user" | "dj" | "admin"; // optional, defaults to 'end_user'
  first_name?: string | null; // max 80
  last_name?: string | null; // max 80
  terms_version?: string | null; // max 40
}

/** Registration no longer logs in — a 6-digit code is emailed instead. */
export interface RegisterUserResponse {
  status: string; // "verification_required"
  email: string;
  message: string;
}

export interface VerifyEmailRequest {
  email: string;
  code: string; // exactly 6 digits
}

/**
 * Spec leaves the body untyped; when the backend returns a token pair we log
 * the user straight in, otherwise they're sent to /login.
 */
export type VerifyEmailResponse = Partial<LoginUserResponse> &
  Record<string, unknown>;

export interface ResendVerificationRequest {
  email: string;
}

/** POST /auth/forgot-password/request — emails a 6-digit reset code */
export interface ForgotPasswordRequest {
  email: string;
}

/** POST /auth/forgot-password/confirm */
export interface ForgotPasswordConfirmRequest {
  email: string;
  code: string;
  new_password: string;
}

/** POST /auth/reset-password — logged-in change; signs out other sessions */
export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
}

export interface LoginUserRequest {
  email: string; // must be a valid email
  password: string; // must be at least 8 characters
}

export interface LoginUserResponse {
  access_token: string;
  refresh_token: string;
  token_type?: string; // Default "bearer"
  expires_in?: number; // Default 3600
  user: User;
}

export interface VerifyAccountRequest {
  token: string;
}

export interface VerifyAccountResponse {
  access_token: string;
  refresh_token: string;
  token_type?: string; // Default "bearer"
  expires_in?: number; // Default 3600
  user: User;
}

export interface LogoutRequest {
  refresh_token?: string | null;
}

export interface RefreshTokenResponse {
  access_token: string;
  refresh_token: string;
  token_type?: string; // Default "bearer"
  expires_in?: number; // Default 3600
}
