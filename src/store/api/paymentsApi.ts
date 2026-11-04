import {
  ConnectOnboardingRequest,
  ConnectOnboardingResponse,
  ConnectStatus,
  CreatePayoutRequest,
  DjWallet,
  EarningsResponse,
  EarningsTrendParams,
  EarningsTrendPoint,
  GetTransactionsParams,
  Payout,
  PayoutList,
  TransactionFilters,
  TransactionPage,
} from "@/types/payments.types";
import { BASE_PATHS } from "@/utilities";
import { removeEmptyParams } from "@/utilities/helpers";

import { baseSlice } from "./apiSlice";

export const paymentsApi = baseSlice.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    /** DJ earnings summary (balance, totals, payout eligibility). */
    getEarnings: builder.query<EarningsResponse, void>({
      query: () => `${BASE_PATHS.PAYMENTS_SERVICE}/earnings`,
      providesTags: ["Earnings"],
    }),

    getEarningsTrend: builder.query<EarningsTrendPoint[], EarningsTrendParams>({
      query: (params) => ({
        url: `${BASE_PATHS.PAYMENTS_SERVICE}/earnings/trend`,
        method: "GET",
        params: removeEmptyParams(params),
      }),
      providesTags: ["Earnings"],
    }),

    getEarningsTransactions: builder.query<
      TransactionPage,
      GetTransactionsParams
    >({
      query: (params) => ({
        url: `${BASE_PATHS.PAYMENTS_SERVICE}/earnings/transactions`,
        method: "GET",
        params: removeEmptyParams(params),
      }),
      providesTags: ["Earnings"],
    }),

    /** Server-side CSV of every transaction matching the filters. */
    exportEarningsCsv: builder.mutation<string, TransactionFilters>({
      query: (params) => ({
        url: `${BASE_PATHS.PAYMENTS_SERVICE}/earnings/transactions/export`,
        method: "GET",
        params: removeEmptyParams(params),
        responseHandler: "text",
      }),
    }),

    getWallet: builder.query<DjWallet, void>({
      query: () => `${BASE_PATHS.PAYMENTS_SERVICE}/wallet`,
      providesTags: ["Earnings"],
    }),

    getPayouts: builder.query<PayoutList, void>({
      query: () => `${BASE_PATHS.PAYMENTS_SERVICE}/payouts`,
      providesTags: ["Payouts"],
    }),

    createPayout: builder.mutation<Payout, CreatePayoutRequest>({
      query: ({ idempotencyKey, ...body }) => ({
        url: `${BASE_PATHS.PAYMENTS_SERVICE}/payouts`,
        method: "POST",
        headers: { "Idempotency-Key": idempotencyKey },
        body,
      }),
      invalidatesTags: ["Payouts", "Earnings"],
    }),

    /** Stripe Connect account state — payouts need payoutEligible. */
    getConnectStatus: builder.query<ConnectStatus, void>({
      query: () => `${BASE_PATHS.PAYMENTS_SERVICE}/connect/status`,
      providesTags: ["Connect"],
    }),

    startConnectOnboarding: builder.mutation<
      ConnectOnboardingResponse,
      ConnectOnboardingRequest
    >({
      query: (body) => ({
        url: `${BASE_PATHS.PAYMENTS_SERVICE}/connect/onboarding`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Connect", "Earnings"],
    }),
  }),
});

export const {
  useGetEarningsQuery,
  useGetEarningsTrendQuery,
  useGetEarningsTransactionsQuery,
  useLazyGetEarningsTransactionsQuery,
  useExportEarningsCsvMutation,
  useGetWalletQuery,
  useGetPayoutsQuery,
  useCreatePayoutMutation,
  useGetConnectStatusQuery,
  useStartConnectOnboardingMutation,
} = paymentsApi;
