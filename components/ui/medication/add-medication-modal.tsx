"use client";


import { useState } from "react";
import { Plus } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { getCurrentCompanyId } from "@/lib/company-utils";
import{toast} from "sonner"
import {
  calculateDailyUsage,
  calculateDaysRemaining,
} from "@/lib/medication-utils";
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


type AddMedicationModalProps = {
  clientId: string;
  onMedicationAdded: () => void;
};


export function AddMedicationModal({
  clientId,
  onMedicationAdded,
}: AddMedicationModalProps) {
  const [open, setOpen] = useState(false);
  const [medicationName, setMedicationName] = useState("");
  const [stockQuantity, setStockQuantity] = useState("");
  const [unitType, setUnitType] = useState("Tablet(s)");
  const [dosagePerAdmin, setDosagePerAdmin] = useState("");
  const [dailyFrequency, setDailyFrequency] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);


  const dailyUsage = calculateDailyUsage(
    Number(dosagePerAdmin || 0),
    Number(dailyFrequency || 0)
  );


  const daysRemaining = calculateDaysRemaining(
    Number(stockQuantity || 0),
    dailyUsage
  );


  async function handleAddMedication() {
    if (!medicationName.trim()) {
      toast.error("Medication name is required");
      return;
    }


    setLoading(true);

    const companyId = await getCurrentCompanyId();

    if (!companyId) {
        toast.error("Company not found");
        setLoading(false);
        return;
    }


    const { error } = await supabase.from("medications").insert({
      client_id: clientId,
      medication_name: medicationName.trim(),
      stock_quantity: Number(stockQuantity || 0),
      unit_type: unitType,
      dosage_per_admin: Number(dosagePerAdmin || 0),
      daily_frequency: Number(dailyFrequency || 0),
      notes: notes.trim() || null,
      company_id: companyId,
    });


    setLoading(false);


    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Medication added successfully");


    setMedicationName("");
    setStockQuantity("");
    setUnitType("Tablet(s)");
    setDosagePerAdmin("");
    setDailyFrequency("");
    setNotes("");
    setOpen(false);
    onMedicationAdded();
  }


  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="h-11 px-5 text-base font-medium">
          <Plus className="mr-2 h-5 w-5" />
          Add Medication
        </Button>
      </DialogTrigger>


      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold">
            Add Medication
          </DialogTitle>
        </DialogHeader>


        <div className="space-y-5">
          <div className="space-y-2">
            <label className="text-base font-semibold">
              Medication Name *
            </label>
            <Input
              className="h-14 !text-xl font-medium"
              placeholder="e.g., Paracetamol 500mg"
              value={medicationName}
              onChange={(e) => setMedicationName(e.target.value)}
            />
          </div>


          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-base font-semibold">
                Current Stock Quantity
              </label>
              <Input
                className="h-14 !text-xl font-medium"
                type="number"
                placeholder="e.g., 28"
                value={stockQuantity}
                onChange={(e) => setStockQuantity(e.target.value)}
              />
            </div>


            <div className="space-y-2">
              <label className="text-base font-semibold">
                Unit Type
              </label>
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
                placeholder="e.g., 1"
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
                placeholder="e.g., 4"
                value={dailyFrequency}
                onChange={(e) => setDailyFrequency(e.target.value)}
              />
            </div>
          </div>


          <div className="rounded-xl border bg-slate-50 p-5 text-base">
            <p>
              <strong>Daily usage:</strong> {dailyUsage} {unitType} per day
            </p>
            <p>
              <strong>Estimated days remaining:</strong> {daysRemaining} days
            </p>
          </div>


          <div className="space-y-2">
            <label className="text-base font-semibold">Notes</label>
            <Textarea
              className="min-h-[140px] !text-xl font-medium"
              placeholder="Additional medication notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>


          <Button
            onClick={handleAddMedication}
            disabled={loading}
            className="h-12 w-full text-base font-medium"
          >
            {loading ? "Saving..." : "Save Medication"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}



