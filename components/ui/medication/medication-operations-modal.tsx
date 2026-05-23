"use client";

import { useState } from "react";
import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type MedicationOperationsModalProps = {
  overdueDeliveries: any[];
  dueTodayDeliveries: any[];
  pendingDeliveries: any[];
};

export function MedicationOperationsModal({
  overdueDeliveries,
  dueTodayDeliveries,
  pendingDeliveries,
}: MedicationOperationsModalProps) {
  const [open, setOpen] = useState(false);

  const items = [
    ...overdueDeliveries.map((order) => ({
      ...order,
      label: "Overdue Delivery",
      color: "bg-red-100 text-red-700",
    })),
    ...dueTodayDeliveries.map((order) => ({
      ...order,
      label: "Due Today",
      color: "bg-orange-100 text-orange-700",
    })),
    ...pendingDeliveries.map((order) => ({
      ...order,
      label: "Pending Delivery",
      color: "bg-blue-100 text-blue-700",
    })),
  ];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="h-10 text-sm font-semibold">
          <Eye className="mr-2 h-4 w-4" />
          View Details
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[850px] rounded-2xl p-6">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            Medication Operations Details
          </DialogTitle>
        </DialogHeader>

        <div className="mt-4 max-h-[65vh] space-y-3 overflow-y-auto pr-2">
          {items.length === 0 ? (
            <div className="rounded-xl border border-slate-200 p-6 text-center text-sm text-slate-500">
              No active medication delivery alerts.
            </div>
          ) : (
            items.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4"
              >
                <div>
                  <p className="text-base font-bold text-slate-900">
                    {order.medications?.clients?.full_name || "Unknown client"}
                  </p>

                  <p className="text-sm font-medium text-slate-600">
                    {order.medications?.medication_name ||
                      "Unknown medication"}
                  </p>

                  {order.expected_delivery_date && (
                    <p className="mt-1 text-xs font-medium text-slate-500">
                      Expected Delivery: {order.expected_delivery_date}
                    </p>
                  )}
                </div>

                <span
                  className={`rounded-lg px-3 py-1 text-xs font-bold ${order.color}`}
                >
                  {order.label}
                </span>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}


