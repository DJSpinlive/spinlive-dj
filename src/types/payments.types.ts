export type TransactionType = "tip" | "booking" | "refund";

export type TransactionStatus =
  | "requires_payment_method"
  | "processing"
  | "succeeded"
  | "failed"
  | "canceled";

export type TrendGroupBy = "day" | "week" | "month";

export interface WalletBalance {
  currency: string;
  availableBalanceMinor: number;
}

/** GET /payments/earnings — all amounts are in minor units (cents). */
export interface EarningsResponse {
  djId: string;
  totalEarnedMinor: number;
  availableBalanceMinor: number;
  totalPaidOutMinor: number;
  tipsSucceededCount: number;
  payoutEligible: boolean;
  chargesEnabled: boolean;
  payoutsEnabled: boolean;
  detailsSubmitted: boolean;
  stripeConnectAccountId: string | null;
  country: string | null;
  defaultCurrency: string | null;
  walletBalances: WalletBalance[];
}

export interface EarningsTrendPoint {
  /** YYYY-MM-DD */
  bucketStart: string;
  grossMinor: number;
  netMinor: number;
  count: number;
}

export interface EarningsTrendParams {
  groupBy: TrendGroupBy;
  type?: TransactionType;
  /** ISO date-time */
  from?: string;
  /** ISO date-time */
  to?: string;
  /** IANA zone, e.g. "Africa/Lagos" */
  timezone?: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  status: TransactionStatus;
  fanId: string | null;
  djId: string;
  streamId: string | null;
  amountMinor: number;
  platformFeeMinor: number;
  netToDjMinor: number;
  currency: string;
  fromUserName: string | null;
  completedAt: string | null;
  createdAt: string;
}

export interface TransactionFilters {
  type?: TransactionType;
  status?: TransactionStatus;
  /** ISO date-time */
  from?: string;
  /** ISO date-time */
  to?: string;
}

export interface GetTransactionsParams extends TransactionFilters {
  page?: number;
  size?: number;
}

export interface TransactionPage {
  items: Transaction[];
  page: number;
  size: number;
  total: number;
}

/** GET /payments/wallet */
export interface DjWallet {
  djId: string;
  balances: WalletBalance[];
}

export type PayoutStatus = "pending" | "completed" | "failed";

export interface Payout {
  id: string;
  status: PayoutStatus;
  amountMinor: number;
  currency: string;
  failureCode?: string | null;
  failureMessage?: string | null;
  createdAt: string;
  completedAt?: string | null;
}

/** GET /payments/payouts */
export interface PayoutList {
  minPayoutMinor: number;
  payouts: Payout[];
}

export interface CreatePayoutRequest {
  /** Omit to withdraw the whole balance of that currency */
  amountMinor?: number;
  /** ISO 4217, e.g. "USD" — defaults to the DJ's Connect currency */
  currency?: string;
  /** Sent as the Idempotency-Key header so retries don't double-pay */
  idempotencyKey: string;
}

/** GET /payments/connect/status */
export interface ConnectStatus {
  djId: string;
  stripeConnectAccountId: string | null;
  payoutEligible: boolean;
  detailsSubmitted: boolean;
  chargesEnabled: boolean;
  payoutsEnabled: boolean;
  country: string | null;
  defaultCurrency: string | null;
}

export interface ConnectOnboardingRequest {
  /** ISO 3166-1 alpha-2 */
  country: string;
  /** ISO 4217 */
  defaultCurrency?: string;
}

export interface ConnectOnboardingResponse {
  stripeConnectAccountId: string;
  /** Stripe-hosted onboarding link — redirect the DJ here */
  onboardingUrl: string;
  payoutEligible: boolean;
  detailsSubmitted: boolean;
  chargesEnabled: boolean;
  payoutsEnabled: boolean;
}
