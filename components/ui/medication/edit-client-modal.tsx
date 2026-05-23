"use client";

import { useState } from "react";
import { Edit } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { Client } from "@/types/client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type EditClientModalProps = {
  client: Client;
  onClientUpdated: () => void;
};

export function EditClientModal({
  client,
  onClientUpdated,
}: EditClientModalProps) {
  const [open, setOpen] = useState(false);
  const [fullName, setFullName] = useState(client.full_name);
  const [dateOfBirth, setDateOfBirth] = useState(client.date_of_birth || "");
  const [address, setAddress] = useState(client.address || "");
  const [notes, setNotes] = useState(client.notes || "");
  const [loading, setLoading] = useState(false);

  async function handleUpdateClient() {
    if (!fullName.trim()) {
      toast.error("Client name is required");
      return;
    }

    setLoading(true);

    const { error } = await supabase
      .from("clients")
      .update({
        full_name: fullName.trim(),
        date_of_birth: dateOfBirth || null,
        address: address.trim() || null,
        notes: notes.trim() || null,
      })
      .eq("id", client.id);

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Client updated successfully");
    setOpen(false);
    onClientUpdated();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="h-10 px-4 text-base font-medium">
          <Edit className="mr-2 h-4 w-4" />
          Edit Client
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[650px] rounded-2xl p-7">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold text-slate-900">
            Edit Client
          </DialogTitle>
        </DialogHeader>

        <div className="mt-4 space-y-5">
          <div className="space-y-2">
            <label className="text-base font-semibold">Client Name *</label>
            <Input
              className="h-14 !text-xl font-medium"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-base font-semibold">
              Date of Birth
            </label>
            <Input
              className="h-14 !text-xl font-medium"
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-base font-semibold">Address</label>
            <Input
              className="h-14 !text-xl font-medium"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-base font-semibold">Notes</label>
            <Textarea
              className="min-h-[140px] !text-xl font-medium"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <Button
            onClick={handleUpdateClient}
            disabled={loading}
            className="h-12 w-full text-base font-medium"
          >
            {loading ? "Updating..." : "Update Client"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}


