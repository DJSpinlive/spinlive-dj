import {
  ChangePasswordRequest,
  ForgotPasswordConfirmRequest,
  ForgotPasswordRequest,
  LoginUserRequest,
  LoginUserResponse,
  LogoutRequest,
  RefreshTokenResponse,
  RegisterUserRequest,
  RegisterUserResponse,
  ResendVerificationRequest,
  VerifyAccountRequest,
  VerifyAccountResponse,
  VerifyEmailRequest,
  VerifyEmailResponse,
} from "@/types/auth.types";
import { BASE_PATHS } from "@/utilities";

import { baseSlice } from "./apiSlice";

export const authApi = baseSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    registerUser: builder.mutation<RegisterUserResponse, RegisterUserRequest>({
      query: (body: RegisterUserRequest) => ({
        url: `${BASE_PATHS.AUTH_SERVICE}/register`,
        method: "POST",
        body,
      }),
    }),
    loginUser: builder.mutation<LoginUserResponse, LoginUserRequest>({
      query: (user: LoginUserRequest) => ({
        url: `${BASE_PATHS.AUTH_SERVICE}/login`,
        method: "POST",
        body: {
          email: user.email,
          password: user.password,
          role: "dj",
        },
      }),
    }),
    verifyAccount: builder.mutation<
      VerifyAccountResponse,
      VerifyAccountRequest
    >({
      query: ({ token }: VerifyAccountRequest) => ({
        url: `${BASE_PATHS.AUTH_SERVICE}/verify`,
        method: "GET",
        params: { token },
      }),
    }),
    verifyEmail: builder.mutation<VerifyEmailResponse, VerifyEmailRequest>({
      query: (body) => ({
        url: `${BASE_PATHS.AUTH_SERVICE}/verify-email`,
        method: "POST",
        body,
      }),
    }),
    resendVerification: builder.mutation<void, ResendVerificationRequest>({
      query: (body) => ({
        url: `${BASE_PATHS.AUTH_SERVICE}/resend-verification`,
        method: "POST",
        body,
      }),
    }),
    requestPasswordReset: builder.mutation<void, ForgotPasswordRequest>({
      query: (body) => ({
        url: `${BASE_PATHS.AUTH_SERVICE}/forgot-password/request`,
        method: "POST",
        body,
      }),
    }),
    confirmPasswordReset: builder.mutation<void, ForgotPasswordConfirmRequest>({
      query: (body) => ({
        url: `${BASE_PATHS.AUTH_SERVICE}/forgot-password/confirm`,
        method: "POST",
        body,
      }),
    }),
    changePassword: builder.mutation<void, ChangePasswordRequest>({
      query: (body) => ({
        url: `${BASE_PATHS.AUTH_SERVICE}/reset-password`,
        method: "POST",
        body,
      }),
    }),
    logoutUser: builder.mutation<void, LogoutRequest>({
      query: (body) => ({
        url: `${BASE_PATHS.AUTH_SERVICE}/logout`,
        method: "POST",
        body,
      }),
    }),
    refreshToken: builder.mutation<
      RefreshTokenResponse,
      { refresh_token: string }
    >({
      query: ({ refresh_token: refreshToken }) => ({
        url: `${BASE_PATHS.AUTH_SERVICE}/refresh`,
        method: "POST",
        body: { refresh_token: refreshToken },
      }),
    }),
  }),
});

export const {
  useRegisterUserMutation,
  useLoginUserMutation,
  useVerifyAccountMutation,
  useVerifyEmailMutation,
  useResendVerificationMutation,
  useLogoutUserMutation,
  useRequestPasswordResetMutation,
  useConfirmPasswordResetMutation,
  useChangePasswordMutation,
} = authApi;
