"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ResetPasswordPage() {
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkSession();
  }, []);

  async function checkSession() {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      toast.error("Invalid or expired reset session");
      router.push("/login");
    }
  }

  async function handleUpdatePassword() {
    if (!password || !confirmPassword) {
      toast.error("Please complete all fields");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.updateUser({
      password,
    });

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Password updated successfully");

    router.push("/login");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl border bg-white p-7 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-950">
          Reset Password
        </h1>

        <p className="mt-1 text-sm text-slate-600">
          Enter your new password below.
        </p>

        <div className="mt-6 space-y-4">
          <Input
            className="h-12 !text-base"
            type="password"
            placeholder="New password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <Input
            className="h-12 !text-base"
            type="password"
            placeholder="Confirm password"
            value={confirmPassword}
            onChange={(e) =>
              setConfirmPassword(e.target.value)
            }
          />

          <Button
            onClick={handleUpdatePassword}
            disabled={loading}
            className="h-12 w-full text-base font-medium"
          >
            {loading
              ? "Updating..."
              : "Update Password"}
          </Button>
        </div>
      </div>
    </main>
  );
}