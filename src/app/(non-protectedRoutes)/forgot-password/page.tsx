"use client";

import { Eye, EyeOff } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";

import { FormButton } from "@/components/ui/form-button";
import { FormInput } from "@/components/ui/form-input";
import {
  useConfirmPasswordResetMutation,
  useRequestPasswordResetMutation,
} from "@/store/api";
import { getErrorMessage } from "@/utilities/helpers";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CODE_PATTERN = /^\d{6}$/;
const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
const MAX_PASSWORD = 128;
const RESEND_COOLDOWN_SECONDS = 60;

function ForgotPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [step, setStep] = useState<"request" | "confirm">("request");
  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  const [requestReset, { isLoading: isRequesting }] =
    useRequestPasswordResetMutation();
  const [confirmReset, { isLoading: isConfirming }] =
    useConfirmPasswordResetMutation();

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const id = window.setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [cooldown]);

  const sendCode = async () => {
    setError(null);
    const trimmed = email.trim();
    if (!EMAIL_PATTERN.test(trimmed)) {
      setError("Enter a valid email address");
      return;
    }
    try {
      await requestReset({ email: trimmed }).unwrap();
      // Backend answers the same whether or not the account exists
      setNotice(
        `If an account exists for ${trimmed}, we've emailed it a 6-digit code.`
      );
      setStep("confirm");
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (err: unknown) {
      setError(
        getErrorMessage(err, {
          fallbackMessage: "Unable to send a reset code. Please try again.",
        })
      );
    }
  };

  const onRequest = (e: FormEvent) => {
    e.preventDefault();
    sendCode();
  };

  const onConfirm = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!CODE_PATTERN.test(code)) {
      setError("Enter the 6-digit code from your email");
      return;
    }
    if (!PASSWORD_RULE.test(password) || password.length > MAX_PASSWORD) {
      setError(
        "Password needs 8–128 characters with upper and lower case, a number and a symbol."
      );
      return;
    }
    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }
    try {
      await confirmReset({
        email: email.trim(),
        code,
        new_password: password,
      }).unwrap();
      router.push(`/login?reset=1&email=${encodeURIComponent(email.trim())}`);
    } catch (err: unknown) {
      setError(
        getErrorMessage(err, {
          fallbackMessage: "Invalid or expired code. Please try again.",
        })
      );
    }
  };

  const eyeToggle = (
    <button
      type="button"
      onClick={() => setShowPassword((v) => !v)}
      className="absolute right-3 top-1/2 -translate-y-1/2 text-lg text-[#6e7893]"
      aria-label={showPassword ? "Hide password" : "Show password"}
    >
      {showPassword ? (
        <EyeOff size={18} aria-hidden />
      ) : (
        <Eye size={18} aria-hidden />
      )}
    </button>
  );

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
                Get back to your decks.
              </h1>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#9aa5bc]">
                We&apos;ll email you a code to set a new password.
              </p>
            </div>

            <div className="rounded-2xl border border-[#334060] bg-[#0a1428]/80 p-5">
              <p className="text-sm text-[#bac7de]">
                Remembered it? Sign in instead.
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
              onClick={() => {
                if (step === "confirm") {
                  setStep("request");
                  setError(null);
                  return;
                }
                router.push("/login");
              }}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#1e2a46] bg-[#050d1b] text-xl text-[#c5cee0]"
              aria-label="Go back"
            >
              ←
            </button>

            <h2 className="mt-6 text-3xl font-semibold leading-tight text-white">
              {step === "request" ? "Forgot password" : "Set a new password"}
            </h2>
            <p className="mt-2 max-w-sm text-base leading-6 text-[#9da8bf]">
              {step === "request"
                ? "Enter your account email and we'll send you a reset code."
                : "Enter the 6-digit code from your email and choose a new password."}
            </p>

            <form
              className="mt-8 space-y-5"
              onSubmit={step === "request" ? onRequest : onConfirm}
              noValidate
            >
              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-[#f87171]/50 bg-[#3c1f2a]/60 px-3 py-2 text-sm text-[#fecaca]"
                >
                  {error}
                </p>
              )}
              {!error && notice && step === "confirm" && (
                <p
                  role="status"
                  className="rounded-lg border border-[#6f57f3]/40 bg-[#6f57f3]/10 px-3 py-2 text-sm text-[#d5cbff]"
                >
                  {notice}
                </p>
              )}

              {step === "request" ? (
                <>
                  <FormInput
                    id="email"
                    label="Email Address"
                    aria-label="Email address"
                    type="email"
                    autoComplete="email"
                    placeholder="alex@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <FormButton
                    type="submit"
                    disabled={isRequesting}
                    className="bg-gradient-to-r from-[#8a63ff] to-[#6f56f3] text-base hover:from-[#9b7bff] hover:to-[#7b66ff]"
                  >
                    {isRequesting ? "Sending..." : "Send reset code"}
                  </FormButton>
                </>
              ) : (
                <>
                  <FormInput
                    id="code"
                    label="Reset Code"
                    aria-label="Reset code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    placeholder="123456"
                    value={code}
                    onChange={(e) =>
                      setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                  />
                  <FormInput
                    id="new-password"
                    label="New Password"
                    aria-label="New password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    maxLength={MAX_PASSWORD}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    rightAdornment={eyeToggle}
                  />
                  <FormInput
                    id="confirm-password"
                    label="Confirm Password"
                    aria-label="Confirm new password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    maxLength={MAX_PASSWORD}
                    placeholder="••••••••"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                  />
                  <p className="text-xs text-[#8b95ad]">
                    Minimum 8 characters with upper and lower case, a number and
                    a symbol.
                  </p>
                  <FormButton
                    type="submit"
                    disabled={isConfirming}
                    className="bg-gradient-to-r from-[#8a63ff] to-[#6f56f3] text-base hover:from-[#9b7bff] hover:to-[#7b66ff]"
                  >
                    {isConfirming ? "Resetting..." : "Reset password"}
                  </FormButton>
                </>
              )}
            </form>

            {step === "confirm" ? (
              <p className="mt-7 text-center text-sm text-[#8b95ad]">
                Didn&apos;t get a code?{" "}
                <button
                  type="button"
                  onClick={sendCode}
                  disabled={isRequesting || cooldown > 0}
                  className="text-sm font-medium text-[#7d66ff] transition hover:text-[#9a86ff] disabled:cursor-not-allowed disabled:text-[#5f6983]"
                >
                  {(() => {
                    if (isRequesting) return "Sending...";
                    if (cooldown > 0) return `Resend in ${cooldown}s`;
                    return "Resend code";
                  })()}
                </button>
              </p>
            ) : null}
          </section>
        </div>
      </div>
    </main>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#030a17]" />}>
      <ForgotPasswordForm />
    </Suspense>
  );
}
