import { LoginForm } from "@/app/(auth)/login/_components/login-form";

export default function DriverLoginPage() {
  return <LoginForm title="Driver login" subtitle="Access your trips, assignments, and expense actions." eyebrow="Driver operations" showSignupLink={false} />;
}
