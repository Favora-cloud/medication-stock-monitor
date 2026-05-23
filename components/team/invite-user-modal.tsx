"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { getCurrentCompanyId } from "@/lib/company-utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

type InviteUserModalProps = {
  onUserInvited: () => void;
};

export function InviteUserModal({ onUserInvited }: InviteUserModalProps) {
  const [open, setOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("coordinator");
  const [loading, setLoading] = useState(false);

  async function handleInviteUser() {
    if (!fullName.trim() || !email.trim()) {
      toast.error("Full name and email are required");
      return;
    }

    setLoading(true);

    const companyId = await getCurrentCompanyId();

    if (!companyId) {
      toast.error("Company not found");
      setLoading(false);
      return;
    }

    const { error } = await supabase.from("company_members").insert({
      company_id: companyId,
      full_name: fullName.trim(),
      email: email.trim(),
      role,
      status: "invited",
    });

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    const inviteResponse = await fetch("/api/invite-user", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    email: email.trim(),
    fullName: fullName.trim(),
    role,
  }),
});

const inviteResult = await inviteResponse.json();

if (!inviteResponse.ok) {
  toast.error(inviteResult.error || "User saved, but invite email failed");
  return;
}

    toast.success("User invited successfully");

    setFullName("");
    setEmail("");
    setRole("coordinator");
    setOpen(false);

    onUserInvited();
  }



  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="h-11 px-5 text-base font-medium">
          <UserPlus className="mr-2 h-5 w-5" />
          Invite User
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[650px] rounded-2xl p-7">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold text-slate-900">
            Invite User
          </DialogTitle>
        </DialogHeader>

        <div className="mt-4 space-y-5">
          <div className="space-y-2">
            <label className="text-base font-semibold">Full Name *</label>
            <Input
              className="h-14 !text-xl font-medium"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g., Sarah Johnson"
            />
          </div>

          <div className="space-y-2">
            <label className="text-base font-semibold">Email Address *</label>
            <Input
              className="h-14 !text-xl font-medium"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@example.com"
            />
          </div>

          <div className="space-y-2">
            <label className="text-base font-semibold">Role</label>
            <select
              className="h-14 w-full rounded-md border border-input bg-background px-4 text-lg font-medium"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="manager">Manager</option>
              <option value="coordinator">Coordinator</option>
              <option value="supervisor">Supervisor</option>
              <option value="staff">Staff</option>
            </select>
          </div>

          <Button
            onClick={handleInviteUser}
            disabled={loading}
            className="h-12 w-full text-base font-medium"
          >
            {loading ? "Inviting..." : "Invite User"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}


