"use client";

import { useMemo, useState } from "react";
import { MoreHorizontal } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type TeamMemberActionsProps = {
  member: any;
  onUpdated: () => void;
};

const roles = ["manager", "coordinator", "supervisor", "staff"];

export function TeamMemberActions({
  member,
  onUpdated,
}: TeamMemberActionsProps) {
  const [open, setOpen] = useState(false);
  const [newRole, setNewRole] = useState("");
  const [loading, setLoading] = useState(false);

  const availableRoles = useMemo(() => {
    return roles.filter((role) => role !== member.role);
  }, [member.role]);

  async function handleChangeRole() {
    if (!newRole) {
      toast.error("Please select a new role");
      return;
    }

    setLoading(true);

    const { error } = await supabase
      .from("company_members")
      .update({ role: newRole })
      .eq("id", member.id);

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("User role updated successfully");
    setOpen(false);
    setNewRole("");
    onUpdated();
  }

  async function handleStatusChange() {
    const nextStatus =
      member.status === "active" ? "inactive" : "active";

    setLoading(true);

    const { error } = await supabase
      .from("company_members")
      .update({ status: nextStatus })
      .eq("id", member.id);

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success(
      nextStatus === "active"
        ? "User reactivated successfully"
        : "User removed successfully"
    );

    setOpen(false);
    onUpdated();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="h-9 px-3 text-sm font-medium">
          <MoreHorizontal className="mr-2 h-4 w-4" />
          Action
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[550px] rounded-2xl p-7">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold text-slate-900">
            Manage User
          </DialogTitle>
        </DialogHeader>

        <div className="mt-4 space-y-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-lg font-bold text-slate-950">
              {member.full_name || "Unnamed user"}
            </p>
            <p className="text-sm font-medium text-slate-600">
              {member.email}
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-base font-semibold">
                Current Role
              </label>

              <div className="flex h-12 items-center rounded-md border bg-slate-50 px-4 text-base font-semibold capitalize text-slate-700">
                {member.role}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-base font-semibold">
                Change Role
              </label>

              <select
                className="h-12 w-full rounded-md border border-input bg-background px-4 text-base font-medium capitalize"
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
              >
                <option value="">Select new role</option>
                {availableRoles.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Button
            onClick={handleChangeRole}
            disabled={loading}
            className="h-11 w-full text-sm font-medium"
          >
            {loading ? "Updating Role..." : "Update Role"}
          </Button>

          <div className="rounded-xl border border-slate-200 p-4">
            <p className="text-sm font-semibold text-slate-700">
              Account Status
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Current status:{" "}
              <span className="font-bold capitalize text-slate-900">
                {member.status}
              </span>
            </p>

            <Button
              variant={
                member.status === "active"
                  ? "destructive"
                  : "outline"
              }
              onClick={handleStatusChange}
              disabled={loading}
              className="mt-4 h-11 w-full text-sm font-medium"
            >
              {member.status === "active"
                ? "Remove User"
                : "Reactivate User"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}


