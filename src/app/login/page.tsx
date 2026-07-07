"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Building2, Lock, Mail, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useAuthStore } from "@/store/authStore";
import { validateEmail, validateRequired } from "@/utils/validators";

const DEMO_ACCOUNTS = [
  { role: "Customer", email: "imran.customer@srems.com", password: "Cust@123" },
  { role: "Agent", email: "tariq.agent@srems.com", password: "Agent@123" },
  { role: "Admin", email: "admin@srems.com", password: "Admin@123" },
];

export default function LoginPage() {
  const router = useRouter();
  const { login, isLoading } = useAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const emailCheck = validateEmail(email);
    const passCheck = validateRequired(password, "Password");
    const newErrors: Record<string, string> = {};
    if (!emailCheck.valid) newErrors.email = emailCheck.message!;
    if (!passCheck.valid) newErrors.password = passCheck.message!;
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    try {
      const session = await login(email, password);
      toast.success(`Welcome back, ${session.fname}!`);
      router.push(`/dashboard/${session.role}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Login failed.");
    }
  };

  const fillDemo = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setErrors({});
  };

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden px-4 py-16">
      <div className="pointer-events-none absolute inset-0 brand-gradient opacity-[0.06]" />
      <div className="pointer-events-none absolute -left-20 top-10 h-72 w-72 rounded-full bg-brand-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-10 h-72 w-72 rounded-full bg-sky-400/20 blur-3xl" />

      <div className="relative grid w-full max-w-4xl gap-8 lg:grid-cols-2">
        <Card variant="glass" className="order-2 p-8 animate-fade-up lg:order-1">
          <div className="mb-6 flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl brand-gradient text-white">
              <Building2 size={20} />
            </span>
            <span className="font-display text-xl font-bold text-navy-900 dark:text-white">SRMS</span>
          </div>

          <h1 className="font-display text-2xl font-bold text-navy-900 dark:text-white">
            Welcome back
          </h1>
          <p className="mt-1 text-sm text-navy-400">
            Sign in to manage your properties, bookings, and profile.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Input
              label="Email address"
              type="email"
              placeholder="you@example.com"
              leftIcon={<Mail size={15} />}
              value={email}
              error={errors.email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              leftIcon={<Lock size={15} />}
              value={password}
              error={errors.password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Button type="submit" fullWidth size="lg" isLoading={isLoading}>
              Sign in <ArrowRight size={16} />
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-navy-400">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="font-semibold text-brand-500 hover:underline">
              Create one
            </Link>
          </p>
        </Card>

        <div className="order-1 flex flex-col justify-center gap-4 lg:order-2">
          <h2 className="font-display text-xl font-bold text-navy-900 dark:text-white">
            Try a demo account
          </h2>
          <p className="text-sm text-navy-400">
            This is a mock database for the IDP-2 project — pick a role below
            to instantly explore its dashboard.
          </p>
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              onClick={() => fillDemo(acc.email, acc.password)}
              className="glass flex items-center justify-between rounded-2xl p-4 text-left transition-transform hover:-translate-y-0.5"
            >
              <div>
                <p className="text-sm font-semibold text-navy-800 dark:text-white">{acc.role}</p>
                <p className="text-xs text-navy-400">{acc.email}</p>
              </div>
              <ArrowRight size={16} className="text-brand-500" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
