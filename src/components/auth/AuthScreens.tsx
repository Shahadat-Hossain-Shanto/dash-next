"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Sparkles } from "lucide-react";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { AuthApiError, authApi } from "@/lib/auth-api";
import { useAuth } from "@/components/auth/AuthProvider";

type ScreenProps = { mode: "login" | "register" | "forgot" };

function AuthFrame({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f8fc] px-4 py-10 sm:px-6">
      <div className="grid w-full max-w-[980px] overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xl shadow-slate-900/[0.06] lg:min-h-[640px] lg:grid-cols-[0.92fr_1.08fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#101827] p-10 text-white lg:flex">
          <div className="absolute -right-24 -top-20 size-80 rounded-full border border-white/[0.08]" />
          <div className="absolute -right-10 top-4 size-52 rounded-full border border-white/[0.08]" />
          <div className="relative flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-500">
              <Sparkles size={19} />
            </span>
            <span className="text-lg font-semibold tracking-tight">mosaic</span>
          </div>
          <div className="relative max-w-sm">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-indigo-300">
              Your workspace, in sync
            </p>
            <h2 className="text-3xl font-semibold leading-tight tracking-tight">
              A clearer view of the people and work that move you forward.
            </h2>
            <p className="mt-4 text-sm leading-6 text-slate-400">
              Sign in to manage your workspace, understand what is happening, and
              keep everything moving.
            </p>
          </div>
          <p className="relative text-xs text-slate-500">
            Mosaic Workspace
          </p>
        </aside>
        <section className="flex items-center px-6 py-10 sm:px-12 lg:px-14">
          <div className="mx-auto w-full max-w-[390px]">
            <Link
              href="/"
              className="mb-9 inline-flex items-center gap-2 text-sm font-semibold text-slate-700 lg:hidden"
            >
              <span className="flex size-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
                <Sparkles size={16} />
              </span>
              mosaic
            </Link>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">
              {eyebrow}
            </p>
            <h1 className="mt-2 text-[28px] font-semibold tracking-tight text-slate-900">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              {description}
            </p>
            <div className="mt-8">{children}</div>
          </div>
        </section>
      </div>
    </main>
  );
}

function FormError({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
    >
      {children}
    </p>
  );
}

function FormSuccess({ children }: { children: ReactNode }) {
  return (
    <p
      role="status"
      className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-700"
    >
      {children}
    </p>
  );
}

function Field({
  label,
  type = "text",
  name,
  required = true,
  autoComplete,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  type?: string;
  name: string;
  required?: boolean;
  autoComplete?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  const inputType = isPassword && visible ? "text" : type;

  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-medium text-slate-700">
        {label}
      </span>
      <span className="relative block">
        <input
          name={name}
          type={inputType}
          required={required}
          autoComplete={autoComplete}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10"
        />
        {isPassword && (
          <button
            type="button"
            aria-label={visible ? "Hide password" : "Show password"}
            onClick={() => setVisible((current) => !current)}
            className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600"
          >
            {visible ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        )}
      </span>
    </label>
  );
}

function SubmitButton({
  children,
  busy,
}: {
  children: ReactNode;
  busy: boolean;
}) {
  return (
    <button
      type="submit"
      disabled={busy}
      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {busy ? "Please wait..." : children}
      {!busy && <ArrowRight size={16} />}
    </button>
  );
}

function errorText(error: unknown) {
  if (error instanceof AuthApiError && error.errors) {
    const firstError = Object.values(error.errors).flat()[0];
    if (firstError) return firstError;
  }
  return error instanceof Error ? error.message : "Something went wrong.";
}

function LoginScreen() {
  const router = useRouter();
  const { user, isLoading: checkingSession, login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) router.replace("/");
  }, [user, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(email, password);
      router.replace("/");
    } catch (submitError) {
      setError(errorText(submitError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthFrame
      eyebrow="Welcome back"
      title="Sign in to Mosaic"
      description="Enter your details below to access your workspace."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && <FormError>{error}</FormError>}
        <Field
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
          placeholder="you@company.com"
        />
        <div className="space-y-1.5">
          <Field
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={setPassword}
            placeholder="Enter your password"
          />
          <div className="flex justify-end">
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Forgot password?
            </Link>
          </div>
        </div>
        <SubmitButton busy={busy || (checkingSession && !user)}>
          Sign in
        </SubmitButton>
        <p className="text-center text-sm text-slate-500">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Create an account
          </Link>
        </p>
      </form>
    </AuthFrame>
  );
}

function RegisterScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [values, setValues] = useState({
    name: "",
    email: "",
    mobile: "",
    department: "",
    password: "",
    password_confirmation: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (user) router.replace("/");
  }, [user, router]);

  function update(name: keyof typeof values, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      await authApi.register(values);
      setSuccess("Your account is ready. Sign in with your new credentials.");
      window.setTimeout(() => router.push("/login"), 1100);
    } catch (submitError) {
      setError(errorText(submitError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthFrame
      eyebrow="Get started"
      title="Create your account"
      description="Set up your workspace access in just a few moments."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <FormError>{error}</FormError>}
        {success && <FormSuccess>{success}</FormSuccess>}
        <Field label="Full name" name="name" autoComplete="name" value={values.name} onChange={(value) => update("name", value)} placeholder="Your name" />
        <Field label="Email address" name="email" type="email" autoComplete="email" value={values.email} onChange={(value) => update("email", value)} placeholder="you@company.com" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Mobile (optional)" name="mobile" type="tel" required={false} autoComplete="tel" value={values.mobile} onChange={(value) => update("mobile", value)} placeholder="+1 555 000 0000" />
          <Field label="Department (optional)" name="department" required={false} value={values.department} onChange={(value) => update("department", value)} placeholder="Product" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Password" name="password" type="password" autoComplete="new-password" value={values.password} onChange={(value) => update("password", value)} placeholder="At least 6 characters" />
          <Field label="Confirm password" name="password_confirmation" type="password" autoComplete="new-password" value={values.password_confirmation} onChange={(value) => update("password_confirmation", value)} placeholder="Repeat password" />
        </div>
        <SubmitButton busy={busy}>Create account</SubmitButton>
        <p className="text-center text-sm text-slate-500">
          Already registered?{" "}
          <Link href="/login" className="font-semibold text-indigo-600 hover:text-indigo-700">
            Sign in
          </Link>
        </p>
      </form>
    </AuthFrame>
  );
}

function ForgotPasswordScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [step, setStep] = useState<"email" | "otp" | "reset">("email");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (user) router.replace("/");
  }, [user, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      if (step === "email") {
        await authApi.sendPasswordOtp(email);
        setStep("otp");
        setSuccess("We sent a 4-digit code to your email address.");
      } else if (step === "otp") {
        await authApi.verifyPasswordOtp(email, otp);
        setStep("reset");
        setSuccess("Code verified. Choose a new password.");
      } else {
        await authApi.resetPassword(email, otp, password, passwordConfirmation);
        setSuccess("Password reset successfully. You can now sign in.");
        window.setTimeout(() => router.push("/login"), 1300);
      }
    } catch (submitError) {
      setError(errorText(submitError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthFrame
      eyebrow="Account recovery"
      title={step === "reset" ? "Choose a new password" : "Reset your password"}
      description={
        step === "email"
          ? "We’ll email you a one-time code to verify your account."
          : step === "otp"
            ? "Enter the 4-digit code sent to your email."
            : "Create a new password for your account."
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && <FormError>{error}</FormError>}
        {success && <FormSuccess>{success}</FormSuccess>}
        <Field
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
          placeholder="you@company.com"
        />
        {step !== "email" && (
          <Field
            label="4-digit verification code"
            name="otp"
            value={otp}
            onChange={setOtp}
            placeholder="0000"
          />
        )}
        {step === "reset" && (
          <>
            <Field label="New password" name="new_password" type="password" autoComplete="new-password" value={password} onChange={setPassword} placeholder="At least 6 characters" />
            <Field label="Confirm new password" name="new_password_confirmation" type="password" autoComplete="new-password" value={passwordConfirmation} onChange={setPasswordConfirmation} placeholder="Repeat password" />
          </>
        )}
        <SubmitButton busy={busy}>
          {step === "email" ? "Send verification code" : step === "otp" ? "Verify code" : "Reset password"}
        </SubmitButton>
        <div className="flex justify-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800"
          >
            <ArrowLeft size={15} /> Back to sign in
          </Link>
        </div>
      </form>
    </AuthFrame>
  );
}

export default function AuthScreens({ mode }: ScreenProps) {
  if (mode === "register") return <RegisterScreen />;
  if (mode === "forgot") return <ForgotPasswordScreen />;
  return <LoginScreen />;
}
