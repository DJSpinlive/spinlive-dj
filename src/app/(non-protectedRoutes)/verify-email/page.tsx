"use client";

import { useRouter, useSearchParams } from "next/navigation";
import {
  ClipboardEvent,
  FormEvent,
  KeyboardEvent,
  Suspense,
  useEffect,
  useRef,
  useState,
} from "react";

import { FormButton } from "@/components/ui/form-button";
import { FormInput } from "@/components/ui/form-input";
import {
  useResendVerificationMutation,
  useVerifyEmailMutation,
} from "@/store/api";
import { useAppDispatch } from "@/store/hooks";
import { refreshTokenSuccess } from "@/store/slices/authSlice";
import { setAuthTokensToCookies } from "@/utilities/clientCookies";
import { getErrorMessage } from "@/utilities/helpers";

const CODE_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 60;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function VerifyEmailForm() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") ?? "";

  const [email, setEmail] = useState(initialEmail);
  const [digits, setDigits] = useState<string[]>(() =>
    Array.from({ length: CODE_LENGTH }, () => "")
  );
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(
    initialEmail ? `We emailed a 6-digit code to ${initialEmail}.` : null
  );
  // Registration just sent a code, so start on cooldown when we have the email
  const [cooldown, setCooldown] = useState(
    initialEmail ? RESEND_COOLDOWN_SECONDS : 0
  );
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  const [verifyEmail, { isLoading: isVerifying }] = useVerifyEmailMutation();
  const [resendVerification, { isLoading: isResending }] =
    useResendVerificationMutation();

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const id = window.setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [cooldown]);

  useEffect(() => {
    inputsRef.current[0]?.focus();
  }, []);

  const code = digits.join("");
  const emailValid = EMAIL_PATTERN.test(email.trim());

  const focusAt = (index: number) => {
    inputsRef.current[Math.max(0, Math.min(CODE_LENGTH - 1, index))]?.focus();
  };

  const fillFrom = (index: number, value: string) => {
    const chars = value.replace(/\D/g, "").slice(0, CODE_LENGTH - index);
    if (!chars) return;
    setDigits((prev) => {
      const next = [...prev];
      chars.split("").forEach((c, i) => {
        next[index + i] = c;
      });
      return next;
    });
    focusAt(index + chars.length);
  };

  const handleChange = (index: number, value: string) => {
    setError(null);
    if (!value) {
      setDigits((prev) => prev.map((d, i) => (i === index ? "" : d)));
      return;
    }
    fillFrom(index, value);
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      e.preventDefault();
      setDigits((prev) => prev.map((d, i) => (i === index - 1 ? "" : d)));
      focusAt(index - 1);
    } else if (e.key === "ArrowLeft") {
      focusAt(index - 1);
    } else if (e.key === "ArrowRight") {
      focusAt(index + 1);
    }
  };

  const handlePaste = (index: number, e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    setError(null);
    fillFrom(index, e.clipboardData.getData("text"));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!emailValid) {
      setError("Enter a valid email address");
      return;
    }
    if (code.length !== CODE_LENGTH) {
      setError("Enter the 6-digit code from your email");
      return;
    }
    try {
      const response = await verifyEmail({
        email: email.trim(),
        code,
      }).unwrap();

      // Log straight in when the backend hands back tokens, else go to login
      if (response?.access_token && response.refresh_token) {
        setAuthTokensToCookies({
          access_token: response.access_token,
          refresh_token: response.refresh_token,
        });
        dispatch(
          refreshTokenSuccess({
            token: response.access_token,
            refreshToken: response.refresh_token,
          })
        );
        router.push("/studio");
        return;
      }
      router.push(
        `/login?verified=1&email=${encodeURIComponent(email.trim())}`
      );
    } catch (err: unknown) {
      setError(
        getErrorMessage(err, {
          fallbackMessage: "Unable to verify code. Please try again.",
        })
      );
      setDigits(Array.from({ length: CODE_LENGTH }, () => ""));
      focusAt(0);
    }
  };

  const onResend = async () => {
    setError(null);
    if (!emailValid) {
      setError("Enter a valid email address");
      return;
    }
    try {
      await resendVerification({ email: email.trim() }).unwrap();
      setNotice(`A new code is on its way to ${email.trim()}.`);
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (err: unknown) {
      setError(
        getErrorMessage(err, {
          fallbackMessage: "Unable to resend code. Please try again.",
        })
      );
    }
  };

  return (
    <main className="min-h-screen bg-[#030a17] px-4 py-6 text-white sm:px-6 md:px-8 md:py-10">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-6xl items-center justify-center">
        <div className="grid w-full overflow-hidden rounded-[28px] border border-[#12213c] bg-[#050f1f] shadow-[0_30px_70px_rgba(0,0,0,0.5)] md:grid-cols-2">
          <section className="hidden h-full flex-col justify-between border-r border-[#12213c] bg-[radial-gradient(circle_at_top,#3f2f85_0%,#111d35_40%,#050f1f_75%)] p-10 md:flex">
            <div>
              <span className="inline-flex rounded-full border border-[#6f57f3]/40 bg-[#6f57f3]/20 px-3 py-1 text-xs uppercase tracking-[0.12em] text-[#d5cbff]">
                SpinLive
              </span>
              <h1 className="mt-4 text-3xl font-semibold leading-tight text-white">
                One last step before the decks.
              </h1>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#9aa5bc]">
                Confirm your email so we can keep your bookings, payouts and
                fans secure.
              </p>
            </div>

            <div className="rounded-2xl border border-[#334060] bg-[#0a1428]/80 p-5">
              <p className="text-sm text-[#bac7de]">
                Already verified? Sign in and continue your session.
              </p>
              <button
                type="button"
                onClick={() => router.push("/login")}
                className="mt-4 rounded-xl bg-[#7d5ef5] px-5 py-2.5 text-xs font-medium text-white transition hover:bg-[#8c70ff]"
              >
                Go to login
              </button>
            </div>
          </section>

          <section className="w-full p-4 sm:p-8 md:p-10">
            <button
              type="button"
              onClick={() => router.back()}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#1e2a46] bg-[#050d1b] text-xl text-[#c5cee0]"
              aria-label="Go back"
            >
              ←
            </button>

            <h2 className="mt-6 text-3xl font-semibold leading-tight text-white">
              Verify your email
            </h2>
            <p className="mt-2 max-w-sm text-base leading-6 text-[#9da8bf]">
              Enter the 6-digit code we sent to your inbox.
            </p>

            <form className="mt-8 space-y-5" onSubmit={onSubmit} noValidate>
              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-[#f87171]/50 bg-[#3c1f2a]/60 px-3 py-2 text-sm text-[#fecaca]"
                >
                  {error}
                </p>
              )}
              {!error && notice && (
                <p
                  role="status"
                  className="rounded-lg border border-[#6f57f3]/40 bg-[#6f57f3]/10 px-3 py-2 text-sm text-[#d5cbff]"
                >
                  {notice}
                </p>
              )}

              {!initialEmail && (
                <FormInput
                  id="email"
                  label="Email Address"
                  aria-label="Email address"
                  type="email"
                  placeholder="alex@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              )}

              <div>
                <p className="mb-2 block text-sm font-medium text-[#e7ebf5]">
                  Verification Code
                </p>
                <div className="flex justify-between gap-2 sm:gap-3">
                  {digits.map((digit, index) => (
                    <input
                      // eslint-disable-next-line react/no-array-index-key
                      key={index}
                      ref={(el) => {
                        inputsRef.current[index] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      autoComplete={index === 0 ? "one-time-code" : "off"}
                      maxLength={CODE_LENGTH}
                      aria-label={`Digit ${index + 1}`}
                      value={digit}
                      onChange={(e) => handleChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      onPaste={(e) => handlePaste(index, e)}
                      onFocus={(e) => e.target.select()}
                      className={`h-12 w-full min-w-0 rounded-xl border bg-[#04142a] text-center text-lg font-semibold text-white outline-none transition focus:border-[#7d66ff] sm:h-14 sm:text-xl ${
                        error ? "border-[#f87171]" : "border-[#1e2a46]"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <FormButton
                type="submit"
                disabled={isVerifying || code.length !== CODE_LENGTH}
                className="bg-gradient-to-r from-[#8a63ff] to-[#6f56f3] text-base hover:from-[#9b7bff] hover:to-[#7b66ff]"
              >
                {isVerifying ? "Verifying..." : "Verify Email"}
              </FormButton>
            </form>

            <p className="mt-7 text-center text-sm text-[#8b95ad]">
              Didn&apos;t get a code?{" "}
              <button
                type="button"
                onClick={onResend}
                disabled={isResending || cooldown > 0}
                className="text-sm font-medium text-[#7d66ff] transition hover:text-[#9a86ff] disabled:cursor-not-allowed disabled:text-[#5f6983]"
              >
                {(() => {
                  if (isResending) return "Sending...";
                  if (cooldown > 0) return `Resend in ${cooldown}s`;
                  return "Resend code";
                })()}
              </button>
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#030a17]" />}>
      <VerifyEmailForm />
    </Suspense>
  );
}
