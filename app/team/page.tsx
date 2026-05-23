"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Users } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { getCurrentCompanyId, getCurrentCompanyMember } from "@/lib/company-utils";
import { InviteUserModal } from "@/components/team/invite-user-modal";
import { RemoveUserModal } from "@/components/team/remove-user-modal";
import { TeamMemberActions } from "@/components/team/team-member-actions";

type Member = {
  id: string;
  full_name: string | null;
  email: string;
  role: string;
  status: string;
};

export default function TeamPage() {
  const router = useRouter();
  const [members, setMembers] = useState<Member[]>([]);
  const [currentMember, setCurrentMember] = useState<any>(null);

  useEffect(() => {
    fetchMembers();
  }, []);

  async function fetchMembers() {
    const currentMember = await getCurrentCompanyMember();
    setCurrentMember(currentMember);

if (!currentMember) {
  router.push("/login");
  return;
}

if (
  currentMember.role !== "owner" &&
  currentMember.role !== "manager"
) {
  toast.error("Access denied");
  router.push("/");
  return;
}

    const companyId = await getCurrentCompanyId();

    if (!companyId) {
      toast.error("Company not found");
      router.push("/login");
      return;
    }

    const { data, error } = await supabase
      .from("company_members")
      .select("*")
      .eq("company_id", companyId)
      .order("created_at", { ascending: false });

    if (error) {
      toast.error(error.message);
      return;
    }

    setMembers(data || []);
  }

  return (
    <main className="min-h-screen bg-white">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push("/")}
              className="rounded-lg border border-slate-300 p-2 hover:bg-slate-100"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>

            <div>
              <h1 className="text-2xl font-bold text-slate-950">
                Team Management
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Manage users under your company account.
              </p>
            </div>
          </div>
          <InviteUserModal onUserInvited={fetchMembers} />
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-6">
        <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-2.5 text-blue-700">
              <Users className="h-5 w-5" />
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-600">
                Total Users
              </p>
              <h2 className="text-2xl font-bold text-slate-950">
                {members.length}
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white">
          {members.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No team members found.
            </div>
          ) : (
            <div className="divide-y">
              {members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-4"
                >
                  <div>
                    <h3 className="text-base font-bold text-slate-950">
                      {member.full_name || "Unnamed user"}
                    </h3>
                    <p className="text-sm font-medium text-slate-600">
                      {member.email}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
                      {member.role}
                    </span>

                    <span className="rounded-lg bg-green-50 px-3 py-1 text-sm font-semibold text-green-700">
                      {member.status}
                    </span>

                    {currentMember?.role === "owner" &&
member.role !== "owner" && (
<TeamMemberActions
member={member}
onUpdated={fetchMembers}
/>
)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}