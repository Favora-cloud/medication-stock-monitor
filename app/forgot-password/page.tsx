"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleResetPassword() {
    if (!email.trim()) {
      toast.error("Email address is required");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: "http://localhost:3000/reset-password",
    });

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Password reset link sent. Please check your email.");
    router.push("/login");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl border bg-white p-7 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-950">Forgot Password</h1>

        <p className="mt-1 text-sm text-slate-600">
          Enter your email address and we’ll send you a password reset link.
        </p>

        <div className="mt-6 space-y-4">
          <Input
            className="h-12 !text-base"
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Button
            onClick={handleResetPassword}
            disabled={loading}
            className="h-12 w-full text-base font-medium"
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </Button>

          <button
            type="button"
            onClick={() => router.push("/login")}
            className="w-full text-sm font-medium text-blue-600 hover:underline"
          >
            Back to Login
          </button>
        </div>
      </div>
    </main>
  );
}