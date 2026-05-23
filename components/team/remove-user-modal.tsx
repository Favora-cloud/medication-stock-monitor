"use client";

import { useState } from "react";
import { UserX } from "lucide-react";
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

type RemoveUserModalProps = {
  memberId: string;
  fullName: string;
  onUserRemoved: () => void;
};

export function RemoveUserModal({
  memberId,
  fullName,
  onUserRemoved,
}: RemoveUserModalProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleRemoveUser() {
    setLoading(true);

    const { error } = await supabase
      .from("company_members")
      .update({
        status: "inactive",
      })
      .eq("id", memberId);

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("User removed successfully");

    setOpen(false);
    onUserRemoved();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="destructive"
          className="h-9 px-3 text-sm font-medium"
        >
          <UserX className="mr-2 h-4 w-4" />
          Remove
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[500px] rounded-2xl p-7">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold text-slate-900">
            Remove User
          </DialogTitle>
        </DialogHeader>

        <div className="mt-4 space-y-5">
          <p className="text-base text-slate-600">
            Are you sure you want to remove{" "}
            <span className="font-semibold text-slate-900">
              {fullName}
            </span>
            ?
          </p>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              className="h-12 flex-1 text-base font-medium"
            >
              Cancel
            </Button>

            <Button
              variant="destructive"
              onClick={handleRemoveUser}
              disabled={loading}
              className="h-12 flex-1 text-base font-medium"
            >
              {loading ? "Removing..." : "Remove User"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}