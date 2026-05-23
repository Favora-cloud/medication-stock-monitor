"use client";

import { useState } from "react";
import { Edit } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Medication = {
  id: string;
  medication_name: string;
  stock_quantity: number;
  unit_type: string;
  dosage_per_admin: number;
  daily_frequency: number;
  notes: string | null;
};

type EditMedicationModalProps = {
  medication: Medication;
  onMedicationUpdated: () => void;
};

export function EditMedicationModal({
  medication,
  onMedicationUpdated,
}: EditMedicationModalProps) {
  const [open, setOpen] = useState(false);
  const [medicationName, setMedicationName] = useState(medication.medication_name);
  const [stockQuantity, setStockQuantity] = useState(String(medication.stock_quantity));
  const [unitType, setUnitType] = useState(medication.unit_type || "Tablet(s)");
  const [dosagePerAdmin, setDosagePerAdmin] = useState(String(medication.dosage_per_admin));
  const [dailyFrequency, setDailyFrequency] = useState(String(medication.daily_frequency));
  const [notes, setNotes] = useState(medication.notes || "");
  const [loading, setLoading] = useState(false);

  async function handleUpdateMedication() {
    if (!medicationName.trim()) {
      toast.error("Medication name is required");
      return;
    }

    setLoading(true);

    const { error } = await supabase
      .from("medications")
      .update({
        medication_name: medicationName.trim(),
        stock_quantity: Number(stockQuantity || 0),
        unit_type: unitType,
        dosage_per_admin: Number(dosagePerAdmin || 0),
        daily_frequency: Number(dailyFrequency || 0),
        notes: notes.trim() || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", medication.id);

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Medication updated successfully")

    setOpen(false);
    onMedicationUpdated();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="h-10 px-4 text-base font-medium">
          <Edit className="mr-2 h-4 w-4" />
          Edit
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[700px] rounded-2xl p-7">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold text-slate-900">
            Edit Medication
          </DialogTitle>
        </DialogHeader>

        <div className="mt-4 space-y-5">
          <div className="space-y-2">
            <label className="text-base font-semibold">Medication Name *</label>
            <Input
              className="h-14 !text-xl font-medium"
              value={medicationName}
              onChange={(e) => setMedicationName(e.target.value)}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-base font-semibold">Current Stock Quantity</label>
              <Input
                className="h-14 !text-xl font-medium"
                type="number"
                value={stockQuantity}
                onChange={(e) => setStockQuantity(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-base font-semibold">Unit Type</label>
              <select
                className="h-14 w-full rounded-md border border-input bg-background px-4 text-xl font-medium"
                value={unitType}
                onChange={(e) => setUnitType(e.target.value)}
              >
                <option value="Tablet(s)">Tablet(s)</option>
                <option value="Capsule(s)">Capsule(s)</option>
                <option value="ml">ml</option>
                <option value="Sachet(s)">Sachet(s)</option>
                <option value="Inhaler">Inhaler</option>
                <option value="Bottle(s)">Bottle(s)</option>
                <option value="Patch(es)">Patch(es)</option>
                <option value="Tube(s)">Tube(s)</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-base font-semibold">
                Dosage Per Administration
              </label>
              <Input
                className="h-14 !text-xl font-medium"
                type="number"
                value={dosagePerAdmin}
                onChange={(e) => setDosagePerAdmin(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-base font-semibold">
                Daily Administration Frequency
              </label>
              <Input
                className="h-14 !text-xl font-medium"
                type="number"
                value={dailyFrequency}
                onChange={(e) => setDailyFrequency(e.target.value)}
              />
            </div>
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
            onClick={handleUpdateMedication}
            disabled={loading}
            className="h-12 w-full text-base font-medium"
          >
            {loading ? "Updating..." : "Update Medication"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}


