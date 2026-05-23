"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getCurrentCompanyId } from "@/lib/company-utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type AddClientModalProps = {
  onClientAdded: () => void;
};

export function AddClientModal({ onClientAdded }: AddClientModalProps) {
  const [open, setOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleAddClient() {
    if (!fullName.trim()) {
      toast.error("Client name is required");
      return;
    }

    setLoading(true);


    const companyId = await getCurrentCompanyId();
        if (!companyId) {
            toast.error("Company not found");
            setLoading(false);
            return;
        }


    const { error } = await supabase.from("clients").insert({
      full_name: fullName.trim(),
      date_of_birth: dateOfBirth || null,
      address: address.trim() || null,
      notes: notes.trim() || null,
      company_id: companyId,
    });

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Client added successfully")

    setFullName("");
    setDateOfBirth("");
    setAddress("");
    setNotes("");
    setOpen(false);

    onClientAdded();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="h-11 px-5 text-base font-medium">
          <Plus className="mr-2 h-5 w-5" />
          Add Client
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[650px] rounded-2xl p-7">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold text-slate-900">
            Add New Client
          </DialogTitle>
        </DialogHeader>

        <div className="mt-4 space-y-5">
          <div className="space-y-2">
            <label className="text-base font-semibold">
              Client Name *
            </label>

            <Input
              className="h-14 !text-xl font-medium"
              placeholder="Client full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-base font-semibold">
              Date of Birth (Optional)
            </label>

            <Input
              className="h-14 !text-xl font-medium"
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-base font-semibold">
              Address (Optional)
            </label>

            <Input
              className="h-14 !text-xl font-medium"
              placeholder="Client address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-base font-semibold">
              Notes (Optional)
            </label>

            <Textarea
              className="min-h-[140px] !text-xl font-medium"
              placeholder="Additional notes about the client, care requirements, emergency contacts, etc."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <Button
            onClick={handleAddClient}
            disabled={loading}
            className="h-12 w-full text-base font-medium"
          >
            {loading ? "Saving..." : "Save Client"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}