"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function RegisterPage() {
  const router = useRouter();

  const [companyName, setCompanyName] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    if (!companyName.trim()) {
      toast.error("Company name is required");
      return;
    }

    if (!fullName.trim()) {
      toast.error("Full name is required");
      return;
    }

    if (!email.trim() || !password.trim()) {
      toast.error("Email and password are required");
      return;
    }

    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email,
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
      toast.error("User registration failed");
      return;
    }

    const { data: companyData, error: companyError } =
      await supabase
        .from("companies")
        .insert({
          company_name: companyName.trim(),
          owner_id: userId,
        })
        .select()
        .single();

    if (companyError) {
      setLoading(false);
      toast.error(companyError.message);
      return;
    }

    const { error: memberError } = await supabase
      .from("company_members")
      .insert({
        company_id: companyData.id,
        user_id: userId,
        full_name: fullName.trim(),
        email: email.trim(),
        role: "owner",
        status: "active",
      });

    setLoading(false);

    if (memberError) {
      toast.error(memberError.message);
      return;
    }

    toast.success(
      "Company registered successfully. Check your email for verification."
    );

    router.push("/login");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl border bg-white p-7 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-950">
          Create Company Account
        </h1>

        <p className="mt-1 text-sm text-slate-600">
          Register your medication management company account.
        </p>

        <div className="mt-6 space-y-4">
          <Input
            className="h-12 !text-base"
            placeholder="Company name"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
          />

          <Input
            className="h-12 !text-base"
            placeholder="Full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />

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
            onClick={handleRegister}
            disabled={loading}
            className="h-12 w-full text-base font-medium"
          >
            {loading ? "Creating Account..." : "Create Company Account"}
          </Button>
        </div>
        <div className="mt-6 flex items-center justify-center gap-3 text-sm">
  <button
    type="button"
    onClick={() => router.push("/login")}
    className="font-medium text-blue-600 hover:underline"
  >
    Login
  </button>

  <div className="text-sm text-slate-400">|</div>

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