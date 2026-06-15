"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, CalendarCheck2, CreditCard, Eye, EyeOff, KeyRound, Loader2, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { type FormEvent, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { loginAction, requestPasswordResetOtpAction, resetPasswordWithOtpAction } from "@/features/auth/auth.actions";
import { loginSchema, type LoginInput } from "@/features/auth/auth.schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type LoginFormProps = {
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  signupHref?: string;
  showSignupLink?: boolean;
};

export function LoginForm({
  title = "Sign in to TravelCRM",
  subtitle = "Access your agency operations workspace.",
  eyebrow = "Travel operations",
  signupHref = "/register-agency",
  showSignupLink = true
}: LoginFormProps) {
  const searchParams = useSearchParams();
  const resetEmailParam = searchParams.get("resetEmail") ?? "";
  const resetTokenParam = searchParams.get("resetToken") ?? "";
  const agencySlugParam = searchParams.get("agencySlug") ?? "";
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState<"login" | "reset">(resetTokenParam ? "reset" : "login");
  const [resetLinkSent, setResetLinkSent] = useState(Boolean(resetTokenParam));
  const [resetEmail, setResetEmail] = useState(resetEmailParam);
  const [resetAgencySlug, setResetAgencySlug] = useState(agencySlugParam);
  const [resetToken, setResetToken] = useState(resetTokenParam);
  const [resetPassword, setResetPassword] = useState("");
  const [resetConfirmPassword, setResetConfirmPassword] = useState("");
  const [isPending, startTransition] = useTransition();
  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: ""
    }
  });
  const loginEmail = form.watch("email") ?? "";
  const loginPassword = form.watch("password") ?? "";

  function onSubmit(values: LoginInput) {
    startTransition(async () => {
      const result = await loginAction(values);
      if (!result.success) {
        toast.error(result.error ?? "Invalid email or password");
      }
    });
  }

  function requestOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startTransition(async () => {
      const result = await requestPasswordResetOtpAction({ email: resetEmail, agencySlug: resetAgencySlug });
      if (!result.success) {
        toast.error(result.error ?? "Unable to send reset link");
        return;
      }
      setResetLinkSent(true);
      toast.success(result.message ?? "Check your registered email for the reset link");
    });
  }

  function resetWithOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startTransition(async () => {
      const result = await resetPasswordWithOtpAction({
        email: resetEmail,
        agencySlug: resetAgencySlug,
        resetToken,
        password: resetPassword,
        confirmPassword: resetConfirmPassword
      });
      if (!result.success) {
        toast.error(result.error ?? "Unable to reset password");
        return;
      }
      toast.success(result.message ?? "Password reset successfully");
      setMode("login");
      setResetLinkSent(false);
      setResetToken("");
      setResetPassword("");
      setResetConfirmPassword("");
      form.setValue("email", resetEmail);
    });
  }

  return (
    <Card className="w-full max-w-6xl overflow-hidden rounded-[8px] border-white/80 bg-white/95 shadow-[0_24px_80px_rgba(15,23,42,0.16)]">
      <div className="grid min-h-[680px] lg:grid-cols-[1.08fr_0.92fr]">
        <div className="relative hidden overflow-hidden lg:block">
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,6,23,0.12),rgba(2,6,23,0.82)),url('https://images.unsplash.com/photo-1526772662000-3f88f10405ff?q=80&w=1500&auto=format&fit=crop')] bg-cover bg-center" />
          <div className="relative flex h-full flex-col justify-between p-8 text-white">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/12 px-3 py-1.5 text-sm backdrop-blur">
                <span className="h-2 w-2 rounded-full bg-emerald-300" />
                {eyebrow}
              </div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-white/20 bg-white/12 backdrop-blur">
                <ShieldCheck className="h-5 w-5" />
              </div>
            </div>

            <div className="max-w-xl">
              <p className="text-sm font-medium uppercase tracking-[0.14em] text-emerald-100">TravelCRM</p>
              <h2 className="mt-4 font-heading text-5xl font-semibold leading-tight">Run bookings, teams, and payments from one secure workspace.</h2>
              <div className="mt-8 grid grid-cols-3 gap-3">
                <FeatureMetric icon={CalendarCheck2} label="Bookings" value="Live desk" />
                <FeatureMetric icon={Building2} label="Agencies" value="Tenant ready" />
                <FeatureMetric icon={CreditCard} label="Payments" value="Tracked" />
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/20 pt-5 text-sm text-white/82">
              <span>Admin, staff, and super admin access</span>
              <span>Encrypted sessions</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-center bg-[linear-gradient(180deg,#FFFFFF_0%,#F8FAFC_100%)] p-6 sm:p-10 lg:p-12">
          <CardHeader className="px-0">
            <div className="mb-7 flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-[8px] bg-slate-950 text-sm font-bold text-white shadow-lg shadow-slate-950/15">TC</div>
              <div>
                <p className="font-heading text-lg font-semibold">TravelCRM</p>
                <p className="text-sm text-muted-foreground">Secure workspace login</p>
              </div>
            </div>
            <CardTitle className="text-3xl">{mode === "login" ? title : resetToken ? "Set a new password" : "Reset your password"}</CardTitle>
            <CardDescription className="max-w-md text-base leading-6">
              {mode === "login" ? subtitle : resetToken ? "Create a new password from your secure email reset link." : "Enter your registered details and we will send a secure reset link."}
            </CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            {mode === "login" ? (
              <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input id="email" type="email" autoComplete="email" placeholder="admin@demoagency.com" className="h-12 rounded-[8px] bg-white pl-9" {...form.register("email")} value={loginEmail} />
                  </div>
                  {form.formState.errors.email ? <p className="text-sm text-destructive">{form.formState.errors.email.message}</p> : null}
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Password</Label>
                    <button type="button" className="text-sm font-medium text-primary" onClick={() => setMode("reset")}>
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input id="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter password" className="h-12 rounded-[8px] bg-white pl-9 pr-10" {...form.register("password")} value={loginPassword} />
                    <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {form.formState.errors.password ? <p className="text-sm text-destructive">{form.formState.errors.password.message}</p> : null}
                </div>
                <Button className="h-12 w-full rounded-[8px] bg-slate-950 hover:bg-slate-800" disabled={isPending}>
                  {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Sign in
                </Button>
              </form>
            ) : !resetLinkSent ? (
              <form className="space-y-5" onSubmit={requestOtp}>
                <div className="space-y-2">
                  <Label htmlFor="reset-email">Registered email</Label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input id="reset-email" type="email" autoComplete="email" placeholder="admin@demoagency.com" className="h-12 rounded-[8px] bg-white pl-9" value={resetEmail} onChange={(event) => setResetEmail(event.target.value)} required />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reset-agency">Agency slug</Label>
                  <Input id="reset-agency" placeholder="demo-agency" className="h-12 rounded-[8px] bg-white" value={resetAgencySlug} onChange={(event) => setResetAgencySlug(event.target.value)} />
                </div>
                <Button className="h-12 w-full rounded-[8px] bg-slate-950 hover:bg-slate-800" disabled={isPending}>
                  {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                  Send reset link
                </Button>
                <button type="button" className="w-full text-center text-sm font-medium text-primary" onClick={() => setMode("login")}>
                  Back to login
                </button>
              </form>
            ) : !resetToken ? (
              <div className="space-y-5">
                <div className="rounded-[8px] border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                  A secure reset link has been sent to your registered email address. Open that link to set a new password.
                </div>
                <button type="button" className="w-full text-center text-sm font-medium text-primary" onClick={() => setResetLinkSent(false)}>
                  Send a new reset link
                </button>
                <button type="button" className="w-full text-center text-sm font-medium text-primary" onClick={() => setMode("login")}>
                  Back to login
                </button>
              </div>
            ) : (
              <form className="space-y-5" onSubmit={resetWithOtp}>
                <div className="space-y-2">
                  <Label htmlFor="new-password">New password</Label>
                  <Input id="new-password" type="password" autoComplete="new-password" placeholder="Minimum 8 characters" className="h-12 rounded-[8px] bg-white" value={resetPassword} onChange={(event) => setResetPassword(event.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirm password</Label>
                  <Input id="confirm-password" type="password" autoComplete="new-password" placeholder="Confirm new password" className="h-12 rounded-[8px] bg-white" value={resetConfirmPassword} onChange={(event) => setResetConfirmPassword(event.target.value)} required />
                </div>
                <Button className="h-12 w-full rounded-[8px] bg-slate-950 hover:bg-slate-800" disabled={isPending}>
                  {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Reset password
                </Button>
                <button type="button" className="w-full text-center text-sm font-medium text-primary" onClick={() => setResetLinkSent(false)}>
                  Send a new reset link
                </button>
              </form>
            )}
            <p className="mt-6 text-center text-sm text-muted-foreground">
              Need the public site?{" "}
              <Link href="/" className="font-medium text-primary">
                Go back
              </Link>
            </p>
            {showSignupLink ? (
              <p className="mt-3 text-center text-sm text-muted-foreground">
                New here?{" "}
                <Link href={signupHref} className="font-medium text-primary">
                  Sign up
                </Link>
              </p>
            ) : null}
          </CardContent>
        </div>
      </div>
    </Card>
  );
}

function FeatureMetric({ icon: Icon, label, value }: { icon: typeof CalendarCheck2; label: string; value: string }) {
  return (
    <div className="rounded-[8px] border border-white/20 bg-white/12 p-3 backdrop-blur">
      <Icon className="h-4 w-4 text-emerald-200" />
      <p className="mt-3 text-xs text-white/68">{label}</p>
      <p className="mt-1 text-sm font-semibold">{value}</p>
    </div>
  );
}
