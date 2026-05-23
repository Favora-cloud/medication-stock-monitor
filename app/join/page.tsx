"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function JoinPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleJoin() {
    if (!email.trim() || !password || !confirmPassword) {
      toast.error("All fields are required");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);

    const { data: invitedMember, error: inviteError } = await supabase
      .from("company_members")
      .select("*")
      .ilike("email", email.trim())
      .eq("status", "invited")
      .single();

    if (inviteError || !invitedMember) {
      setLoading(false);
      toast.error("No active invitation found for this email");
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });

    if (error) {
      setLoading(false);
      toast.error(error.message);
      return;
    }

    const userId = data.user?.id || data.session?.user.id;

    if (!userId) {
      setLoading(false);
      toast.error("Account created. Please verify your email before logging in.");
      router.push("/login");
      return;
    }

    const { error: updateError } = await supabase
      .from("company_members")
      .update({
        user_id: userId,
        status: "active",
      })
      .eq("id", invitedMember.id);

    setLoading(false);

    if (updateError) {
      toast.error(updateError.message);
      return;
    }

    toast.success("Account joined successfully");
    router.push("/login");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl border bg-white p-7 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-950">
          Join Company Account
        </h1>

        <p className="mt-1 text-sm text-slate-600">
          Use the email address your company invited.
        </p>

        <div className="mt-6 space-y-4">
          <Input
            className="h-12 !text-base"
            type="email"
            placeholder="Invited email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Input
            className="h-12 !text-base"
            type="password"
            placeholder="Create password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <Input
            className="h-12 !text-base"
            type="password"
            placeholder="Confirm password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          <Button
            onClick={handleJoin}
            disabled={loading}
            className="h-12 w-full text-base font-medium"
          >
            {loading ? "Joining..." : "Join Company"}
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
    onClick={() => router.push("/login")}
    className="font-medium text-blue-600 hover:underline"
  >
    Login
  </button>
</div>
      </div>
    </main>
  );
}