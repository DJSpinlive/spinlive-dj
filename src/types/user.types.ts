import { AvailabilityWindow } from "./bookings.types";

export interface User {
  id: string;
  email: string;
  /** Public handle — present when `/me` returns it. */
  username?: string | null;
  display_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  role: "end_user" | "dj" | "admin";
  genres: string[];
  hourly_rate: number | null;
  location: string | null;
  is_live: boolean;
  /** false = DJ disabled their account (hidden from discovery/bookings). */
  is_public?: boolean;
  kyc_verified: boolean;
  rating_avg: number;
  rating_count: number;
  status: string; // e.g. 'active'
  availability: AvailabilityWindow[];
  bookings_created_count?: number;
  following_count?: number;
  tips_sent_count?: number;
  /** DJ detail: whether the current viewer follows this DJ */
  is_following?: boolean;
  followers_count?: number;
  follower_count?: number;
  bookings_count?: number;
  total_bookings?: number;
  completed_bookings?: number;
  first_name?: string | null;
  last_name?: string | null;
  /** YYYY-MM-DD */
  date_of_birth?: string | null;
  onboarding_completed?: boolean;
  terms_version?: string | null;
  /** ISO timestamp */
  terms_accepted_at?: string | null;
  /** DJ `/me` only — mirrors payments wallet balances */
  wallet_balances?: Record<string, unknown>[] | null;
}

export interface UpdateUserRequest {
  username?: string;
  first_name?: string | null; // max 80
  last_name?: string | null; // max 80
  /** YYYY-MM-DD */
  date_of_birth?: string | null;
  display_name?: string;
  bio?: string;
  genres?: string[];
  hourly_rate?: number;
  location?: string;
  avatarUrl?: string;
  /** Omit to leave unchanged; `null` clears when the API supports it. */
  avatar_url?: string | null;
}

/** Slot shape is open in the API schema; extra fields pass through. */
export interface AvailabilitySlot extends AvailabilityWindow {
  [key: string]: unknown;
}

export interface UpdateAvailabilityRequest {
  slots: AvailabilitySlot[];
}

export interface SetVisibilityRequest {
  is_public: boolean;
}

export interface UploadUserAvatarResponse {
  avatar_url: string;
  content_type: string;
  size_bytes: number;
}

export interface Genre {
  id: number;
  slug: string;
  name: string;
  description: string;
  is_active: boolean;
  sort_order: number;
}

export interface UpdateDjGenresRequest {
  genre_slugs: string[]; // max 20
}

export interface AcceptTermsRequest {
  version: string; // 1–40 chars
}

export interface SetLiveStatusRequest {
  is_live: boolean;
}
