"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { getCurrentCompanyMember } from "@/lib/company-utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ProfilePage() {
  const router = useRouter();
  const [member, setMember] = useState<any>(null);
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  async function fetchProfile() {
    const data = await getCurrentCompanyMember();

    if (!data) {
      router.push("/login");
      return;
    }

    setMember(data);
    setFullName(data.full_name || "");
  }

  async function handleUpdateProfile() {
    if (!fullName.trim()) {
      toast.error("Full name is required");
      return;
    }

    setLoading(true);

    const { error } = await supabase
      .from("company_members")
      .update({ full_name: fullName.trim() })
      .eq("id", member.id);

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Profile updated successfully");
    fetchProfile();
  }

  return (
    <main className="min-h-screen bg-white">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-6 py-4">
          <button
            onClick={() => router.push("/")}
            className="rounded-lg border border-slate-300 p-2 hover:bg-slate-100"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <div>
            <h1 className="text-2xl font-bold text-slate-950">Profile</h1>
            <p className="mt-1 text-sm text-slate-600">
              Manage your user profile.
            </p>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-6 py-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <User className="h-6 w-6" />
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-950">
                User Details
              </h2>
              <p className="text-sm text-slate-500">
                Your account information.
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div className="space-y-2">
              <label className="text-base font-semibold">Full Name</label>
              <Input
                className="h-14 !text-xl font-medium"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-base font-semibold">Email</label>
                <Input
                  className="h-14 !text-xl font-medium"
                  value={member?.email || ""}
                  disabled
                />
              </div>

              <div className="space-y-2">
                <label className="text-base font-semibold">Role</label>
                <Input
                  className="h-14 !text-xl font-medium capitalize"
                  value={member?.role || ""}
                  disabled
                />
              </div>
            </div>

            <Button
              onClick={handleUpdateProfile}
              disabled={loading}
              className="h-12 w-full text-base font-medium"
            >
              {loading ? "Updating..." : "Update Profile"}
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}