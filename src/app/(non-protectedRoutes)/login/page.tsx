"use client";

import { yupResolver } from "@hookform/resolvers/yup";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import * as yup from "yup";

import { FormButton } from "@/components/ui/form-button";
import { FormInput } from "@/components/ui/form-input";
import { useLoginUserMutation } from "@/store/api";
import { useAppDispatch } from "@/store/hooks";
import { refreshTokenSuccess } from "@/store/slices/authSlice";
import { setAuthTokensToCookies } from "@/utilities/clientCookies";
import { getErrorCode, getErrorMessage } from "@/utilities/helpers";

const loginSchema = yup
  .object({
    email: yup
      .string()
      .trim()
      .max(254, "Enter a valid email address")
      .email("Enter a valid email address")
      .matches(/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/, "Enter a valid email address")
      .required("Email address is required"),
    password: yup
      .string()
      .min(8, "Password must be at least 8 characters")
      .required("Password is required"),
  })
  .required();

type LoginFormValues = yup.InferType<typeof loginSchema>;

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [verifiedNotice, setVerifiedNotice] = useState(false);
  const [resetNotice, setResetNotice] = useState(false);
  const [loginUser] = useLoginUserMutation();
  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: yupResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
    mode: "onBlur",
  });

  // Coming back from /verify-email: prefill the address and confirm success
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const email = params.get("email");
    if (email) setValue("email", email);
    setVerifiedNotice(params.get("verified") === "1");
    setResetNotice(params.get("reset") === "1");
  }, [setValue]);

  const onSubmit: SubmitHandler<LoginFormValues> = async (values) => {
    setSubmitError(null);
    try {
      const response = await loginUser(values).unwrap();
      setAuthTokensToCookies(response);
      dispatch(
        refreshTokenSuccess({
          token: response.access_token,
          refreshToken: response.refresh_token,
        })
      );
      router.push("/studio");
    } catch (error: unknown) {
      const message = getErrorMessage(error, {
        fallbackMessage: "Unable to log in. Please try again.",
      });
      // Unverified accounts get bounced to the OTP screen
      const code = getErrorCode(error) ?? "";
      if (/verif/i.test(code) || /not verified|verify your/i.test(message)) {
        router.push(`/verify-email?email=${encodeURIComponent(values.email)}`);
        return;
      }
      setSubmitError(message);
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
                Welcome back to your interactive DJ world.
              </h1>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#9aa5bc]">
                Sign in to manage your bookings, go live and track your
                earnings.
              </p>
            </div>

            <div className="rounded-2xl border border-[#334060] bg-[#0a1428]/80 p-5">
              <p className="text-sm text-[#bac7de]">
                New here? Join SpinLive and start building your community.
              </p>
              <button
                type="button"
                onClick={() => router.push("/signup")}
                className="mt-4 rounded-xl bg-[#7d5ef5] px-5 py-2.5 text-xs font-medium text-white transition hover:bg-[#8c70ff]"
              >
                Create account
              </button>
            </div>
          </section>

          <section className="w-full p-4 sm:p-8 md:p-10">
            <h2 className="text-3xl font-semibold leading-tight text-white">
              Welcome Back
            </h2>
            <p className="mt-2 max-w-sm text-base leading-6 text-[#9da8bf]">
              Log in to your SpinLive DJ Studio.
            </p>

            <form className="mt-8 space-y-5" onSubmit={handleSubmit(onSubmit)}>
              {submitError && (
                <p
                  role="alert"
                  className="rounded-lg border border-[#f87171]/50 bg-[#3c1f2a]/60 px-3 py-2 text-sm text-[#fecaca]"
                >
                  {submitError}
                </p>
              )}
              {!submitError && verifiedNotice && (
                <p
                  role="status"
                  className="rounded-lg border border-[#6f57f3]/40 bg-[#6f57f3]/10 px-3 py-2 text-sm text-[#d5cbff]"
                >
                  Email verified — log in to continue.
                </p>
              )}
              {!submitError && resetNotice && (
                <p
                  role="status"
                  className="rounded-lg border border-[#6f57f3]/40 bg-[#6f57f3]/10 px-3 py-2 text-sm text-[#d5cbff]"
                >
                  Password reset — log in with your new password.
                </p>
              )}

              <FormInput
                id="email"
                label="Email Address"
                aria-label="Email address"
                type="email"
                placeholder="alex@example.com"
                error={errors.email?.message}
                {...register("email")}
              />

              <FormInput
                id="password"
                label="Password"
                aria-label="Password"
                type={isPasswordVisible ? "text" : "password"}
                placeholder="••••••••"
                error={errors.password?.message}
                rightAdornment={
                  <button
                    type="button"
                    onClick={() => setIsPasswordVisible((current) => !current)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-lg text-[#6e7893]"
                    aria-label={
                      isPasswordVisible ? "Hide password" : "Show password"
                    }
                  >
                    {isPasswordVisible ? (
                      <EyeOff size={18} aria-hidden />
                    ) : (
                      <Eye size={18} aria-hidden />
                    )}
                  </button>
                }
                {...register("password")}
              />

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    const email = getValues("email").trim();
                    router.push(
                      email
                        ? `/forgot-password?email=${encodeURIComponent(email)}`
                        : "/forgot-password"
                    );
                  }}
                  className="text-sm font-medium text-[#7b63f8] transition hover:text-[#9d8dff]"
                >
                  Forgot Password?
                </button>
              </div>

              <FormButton
                type="submit"
                disabled={isSubmitting}
                className="bg-gradient-to-r from-[#8a63ff] to-[#6f56f3] text-base hover:from-[#9b7bff] hover:to-[#7b66ff]"
              >
                {isSubmitting ? "Logging in..." : "Log In"}
              </FormButton>
            </form>

            <div className="my-5 text-center text-base text-[#8b95ad]">
              Or continue with
            </div>

            <div className="space-y-3">
              {["Google", "Apple"].map((provider) => (
                <button
                  key={provider}
                  type="button"
                  disabled
                  aria-disabled
                  className="flex h-12 w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-[#142544] bg-[#051122] text-base text-[#dce4f5] opacity-60"
                >
                  Continue with {provider}
                  <span className="rounded-full border border-[#334060] px-2 py-0.5 text-[11px] font-medium text-[#9aa5bc]">
                    Coming soon
                  </span>
                </button>
              ))}
            </div>

            <p className="mt-7 text-center text-sm text-[#8b95ad]">
              Don&apos;t have an account?{" "}
              <button
                type="button"
                onClick={() => router.push("/signup")}
                className="text-sm font-medium text-[#7d66ff] transition hover:text-[#9a86ff]"
              >
                Sign up
              </button>
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
