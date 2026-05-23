"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import {toast} from "sonner"
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type DeleteMedicationModalProps = {
  medicationId: string;
  medicationName: string;
  onMedicationDeleted: () => void;
};

export function DeleteMedicationModal({
  medicationId,
  medicationName,
  onMedicationDeleted,
}: DeleteMedicationModalProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleDeleteMedication() {
    setLoading(true);

    const { error } = await supabase
      .from("medications")
      .delete()
      .eq("id", medicationId);

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Medication deleted successfully")

    setOpen(false);
    onMedicationDeleted();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="destructive" className="h-10 px-4 text-base font-medium">
          <Trash2 className="mr-2 h-4 w-4" />
          Delete
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[500px] rounded-2xl p-7">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold text-slate-900">
            Delete Medication
          </DialogTitle>
        </DialogHeader>

        <div className="mt-4 space-y-5">
          <p className="text-base text-slate-600">
            Are you sure you want to delete{" "}
            <span className="font-semibold text-slate-900">{medicationName}</span>?
            This action cannot be undone.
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
              onClick={handleDeleteMedication}
              disabled={loading}
              className="h-12 flex-1 text-base font-medium"
            >
              {loading ? "Deleting..." : "Delete Medication"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}


