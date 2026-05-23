"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email.trim() || !password.trim()) {
      toast.error("Email and password are required");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Logged in successfully");
    router.push("/");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl border bg-white p-7 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-950">
          Medication Stock Monitor
        </h1>

        <p className="mt-1 text-sm text-slate-600">
          Sign in to manage medication stock and delivery workflows.
        </p>

        <div className="mt-6 space-y-4">
          <Input
            className="h-12 !text-base"
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Input
            className="h-12 !text-base"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <Button
            onClick={handleLogin}
            disabled={loading}
            className="h-12 w-full text-base font-medium"
          >
            {loading ? "Signing in..." : "Sign In"}
          </Button>
        </div>
        <div className="mt-6 flex items-center justify-center gap-3 text-sm">
  <button
    type="button"
    onClick={() => router.push("/register")}
    className="font-medium text-blue-600 hover:underline"
  >
    Register Company
  </button>

  <div className="text-slate-400">|</div>

  <button
    type="button"
    onClick={() => router.push("/join")}
    className="font-medium text-blue-600 hover:underline"
  >
    Join Existing Company
  </button>
</div>
      </div>
      
    </main>
  );
}


