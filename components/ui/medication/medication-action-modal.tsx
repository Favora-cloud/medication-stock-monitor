"use client";

import { useEffect, useState } from "react";
import { ClipboardList } from "lucide-react";
import { supabase } from "@/lib/supabase";
import {toast} from "sonner";
import { getCurrentCompanyId } from "@/lib/company-utils";
import { getCurrentCompanyMember } from "@/lib/company-utils";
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

type MedicationActionModalProps = {
  medicationId: string;
  medicationName: string;
  onActionSaved: () => void;
};

type MedicationOrder = {
  id: string;
  order_status: string;
  ordered_by: string;
  ordered_date: string;
  expected_delivery_date: string | null;
  delivered_by: string | null;
  delivered_date: string | null;
  new_stock_quantity: number | null;
  notes: string | null;
};

export function MedicationActionModal({
  medicationId,
  medicationName,
  onActionSaved,
}: MedicationActionModalProps) {
  const [open, setOpen] = useState(false);
  const [existingOrder, setExistingOrder] =
    useState<MedicationOrder | null>(null);

  const [orderedBy, setOrderedBy] = useState("");
  const [orderedDate, setOrderedDate] = useState("");
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState("");
  const [notes, setNotes] = useState("");

  const [deliveryStatus, setDeliveryStatus] = useState("Delivered");
  const [deliveredBy, setDeliveredBy] = useState("");
  const [deliveredDate, setDeliveredDate] = useState("");
  const [newStockQuantity, setNewStockQuantity] = useState("");
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [cancelledBy, setCancelledBy] = useState("");
  const [cancellationReason, setCancellationReason] = useState("");
  const [currentMember, setCurrentMember] = useState<any>(null);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      fetchExistingOrder();
      fetchCurrentMember();
    }
  }, [open]);

  async function fetchExistingOrder() {
    const { data } = await supabase
      .from("medication_orders")
      .select("*")
      .eq("medication_id", medicationId)
      .not("order_status", "in", '("Delivered","Cancelled")')
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    setExistingOrder(data || null);
  }

  async function handleCreateOrder() {
    if (!orderedBy.trim()) {
      toast.error("Ordered by is required");
      return;
    }

    if (!orderedDate) {
      toast.error("Ordered date is required");
      return;
    }

    setLoading(true);

    const companyId = await getCurrentCompanyId();

    if (!companyId) {
        toast.error("Company not found");
        setLoading(false);
        return;
    }

    const { error } = await supabase.from("medication_orders").insert({
      medication_id: medicationId,
      order_status: "Pending Delivery",
      ordered_by: orderedBy.trim(),
      ordered_date: orderedDate,
      expected_delivery_date: expectedDeliveryDate || null,
      notes: notes.trim() || null,
      company_id: companyId,
    });

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    setOrderedBy("");
    setOrderedDate("");
    setExpectedDeliveryDate("");
    setNotes("");

    toast.success("Medication order created")

    await fetchExistingOrder();
    onActionSaved();
  }

async function handleUpdateDelivery() {

   if (deliveryStatus === "Cancelled") {
    await handleCancelOrder();
    return;
   } 
  if (!newStockQuantity) {
    toast.error("New stock quantity required");
    return;
  }

  if (!existingOrder?.id) {
    toast.error("No active order found");
    return;
  }

  setLoading(true);

  const { error: orderUpdateError } = await supabase
    .from("medication_orders")
    .update({
      order_status: "Delivered",
      delivered_by: deliveredBy.trim() || null,
      delivered_date: deliveredDate || null,
      new_stock_quantity: Number(newStockQuantity),
      notes: deliveryNotes.trim() || existingOrder.notes,
      updated_at: new Date().toISOString(),
    })
    .eq("id", existingOrder.id);

  if (orderUpdateError) {
    setLoading(false);
    toast.error(orderUpdateError.message);
    return;
  }

  const { data: medicationData, error: medicationFetchError } = await supabase
    .from("medications")
    .select("stock_quantity")
    .eq("id", medicationId)
    .single();

  if (medicationFetchError) {
    setLoading(false);
    toast.error(medicationFetchError.message);
    return;
  }

  const currentStock = Number(medicationData?.stock_quantity || 0);
  const deliveredStock = Number(newStockQuantity || 0);
  const totalUpdatedStock = currentStock + deliveredStock;

  const { error: medicationUpdateError } = await supabase
    .from("medications")
    .update({
      stock_quantity: totalUpdatedStock,
      last_stock_update_date: 
      new Date().toISOString().split("T")[0],
      updated_at: new Date().toISOString(),
    })
    .eq("id", medicationId);

  if (medicationUpdateError) {
    setLoading(false);
    toast.error(medicationUpdateError.message);
    return;
  }

  toast.success("Delivery updated successfully")

  setLoading(false);
  setOpen(false);
  setExistingOrder(null);
  setDeliveredBy("");
  setDeliveredDate("");
  setNewStockQuantity("");
  setDeliveryNotes("");

  onActionSaved();
}

async function handleCancelOrder() {
  if (!existingOrder?.id) {
    toast.error("No active order found");
    return;
  }


  if (!cancelledBy.trim()) {
    toast.error("Cancelled by is required");
    return;
  }


  setLoading(true);


  const { error } = await supabase
    .from("medication_orders")
    .update({
      order_status: "Cancelled",
      cancelled_by: cancelledBy.trim(),
      cancelled_date: new Date().toISOString().split("T")[0],
      cancellation_reason:
        cancellationReason.trim() || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", existingOrder.id);


  setLoading(false);


  if (error) {
    toast.error(error.message);
    return;
  }


  toast.success("Order cancelled successfully");


  setCancelledBy("");
  setCancellationReason("");
  setDeliveryStatus("Delivered");
  setOpen(false);
  setExistingOrder(null);

  await fetchExistingOrder();
  onActionSaved();
}

async function fetchCurrentMember() {
  const member = await getCurrentCompanyMember();

  if (member) {
    setCurrentMember(member);
    setOrderedBy(member.full_name || member.email || "");
    setDeliveredBy(member.full_name || member.email || "");
    setCancelledBy(member.full_name || member.email || "");
  }
}

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="h-10 px-4 text-base font-medium">
          <ClipboardList className="mr-2 h-4 w-4" />
          Action
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[580px] rounded-2xl p-5">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            Medication Action
          </DialogTitle>
        </DialogHeader>

        <div className="mt-2 rounded-xl bg-slate-50 px-3 py-2">
          <p className="text-lg font-semibold text-slate-900">
            {medicationName}
          </p>
        </div>

        {!existingOrder ? (
          <div className="mt-3 space-y-2">
            <div className="space-y-2">
              <label className="text-sm font-semibold">Ordered By *</label>
              <Input
                className="h-11 !text-lg font-medium"
                value={orderedBy}
                readOnly
                onChange={(e) => setOrderedBy(e.target.value)}
              />
            </div>

            <div className="grid gap-3 md:grid-cols-2">
            {deliveryStatus === "Delivered" && (
    <> 
              <div className="space-y-2">
                <label className="text-sm font-semibold">Date Ordered *</label>
                <Input
                  className="h-11 !text-lg font-medium"
                  type="date"
                  value={orderedDate}
                  onChange={(e) => setOrderedDate(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold">
                  Expected Delivery
                </label>
                <Input
                  className="h-11 !text-lg font-medium"
                  type="date"
                  value={expectedDeliveryDate}
                  onChange={(e) => setExpectedDeliveryDate(e.target.value)}
                />
              </div>
                      </>
  )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold">Notes</label>
              <Textarea
                className="min-h-[90px] !text-lg font-medium"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <Button
              onClick={handleCreateOrder}
              disabled={loading}
              className="h-11 w-full text-sm font-medium"
            >
              {loading ? "Saving..." : "Save Order"}
            </Button>
          </div>
        ) : (
          <div className="mt-3 space-y-2">
            <div className="rounded-xl border border-blue-200 bg-blue-50 px-3 py-2">
              <h3 className="mb-2 text-sm font-bold text-blue-900">
                Current Order Summary
              </h3>

              <div className="space-y-1 text-sm">
                <p>
                  <strong>Status:</strong> {existingOrder.order_status}
                </p>
                <p>
                  <strong>Ordered By:</strong> {existingOrder.ordered_by}
                </p>
                <p>
                  <strong>Date Ordered:</strong> {existingOrder.ordered_date}
                </p>
                {existingOrder.expected_delivery_date && (
                  <p>
                    <strong>Expected Delivery:</strong>{" "}
                    {existingOrder.expected_delivery_date}
                  </p>
                )}
                {existingOrder.notes && (
                  <p>
                    <strong>Notes:</strong> {existingOrder.notes}
                  </p>
                )}
              </div>
            </div>

<div className="space-y-2">
  <div className="grid gap-3 md:grid-cols-2">
    <div className="space-y-2">
      <label className="text-sm font-semibold">
        Update Status
      </label>


      <select
        className="h-11 w-full rounded-md border border-input bg-background px-3 text-base font-medium"
        value={deliveryStatus}
        onChange={(e) => setDeliveryStatus(e.target.value)}
      >
        <option value="Delivered">Delivered</option>
        <option value="Cancelled">Cancel Order</option>
      </select>
    </div>


    {deliveryStatus === "Delivered" && (
      <div className="space-y-2">
        <label className="text-sm font-semibold">
          Delivered By
        </label>


        <Input
          className="h-11 !text-lg font-medium"
          value={deliveredBy}
          onChange={(e) => setDeliveredBy(e.target.value)}
          readOnly
        />
      </div>
    )}


    {deliveryStatus === "Cancelled" && (
      <div className="space-y-2">
        <label className="text-sm font-semibold">
          Cancelled By
        </label>


        <Input
          className="h-11 !text-lg font-medium"
          value={cancelledBy}
          onChange={(e) => setCancelledBy(e.target.value)}
          readOnly
        />
      </div>
    )}
  </div>


  {deliveryStatus === "Delivered" && (
    <div className="grid gap-3 md:grid-cols-2">
      <div className="space-y-2">
        <label className="text-sm font-semibold">
          Delivery Date
        </label>


        <Input
          className="h-11 !text-lg font-medium"
          type="date"
          value={deliveredDate}
          onChange={(e) => setDeliveredDate(e.target.value)}
        />
      </div>


      <div className="space-y-2">
        <label className="text-sm font-semibold">
          New Stock Quantity
        </label>


        <Input
          className="h-11 !text-lg font-medium"
          type="number"
          value={newStockQuantity}
          onChange={(e) => setNewStockQuantity(e.target.value)}
        />
      </div>
    </div>
  )}


  <div className="space-y-2">
    <label className="text-sm font-semibold">
      {deliveryStatus === "Cancelled"
        ? "Cancellation Reason"
        : "Notes"}
    </label>


    <Textarea
      className="min-h-[90px] !text-lg font-medium"
      value={
        deliveryStatus === "Cancelled"
          ? cancellationReason
          : deliveryNotes
      }
      onChange={(e) =>
        deliveryStatus === "Cancelled"
          ? setCancellationReason(e.target.value)
          : setDeliveryNotes(e.target.value)
      }
    />
  </div>
</div>

            <Button
              onClick={handleUpdateDelivery}
              disabled={loading}
              className="h-11 w-full text-sm font-medium"
            >
              {loading ? "Updating..." : "Update Action"}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
