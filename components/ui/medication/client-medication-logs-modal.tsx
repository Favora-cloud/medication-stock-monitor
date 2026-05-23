"use client";

import { useState } from "react";
import { History } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import {isDeliveryOverdue, isDeliveryDueToday,}from "@/lib/order-utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type ClientMedicationLogsModalProps = {
  clientId: string;
};

type MedicationLog = {
  id: string;
  order_status: string;
  ordered_by: string;
  ordered_date: string;
  expected_delivery_date: string | null;
  delivered_by: string | null;
  delivered_date: string | null;
  new_stock_quantity: number | null;
  notes: string | null;
  created_at: string;
  medications: {
    medication_name: string;
  } | null;
};

export function ClientMedicationLogsModal({
  clientId,
}: ClientMedicationLogsModalProps) {
  const [open, setOpen] = useState(false);
  const [logs, setLogs] = useState<MedicationLog[]>([]);
  const [loading, setLoading] = useState(false);

  async function fetchLogs() {
    setLoading(true);

    const { data, error } = await supabase
      .from("medication_orders")
      .select(
        `
        *,
        medications (
          medication_name,
          client_id
        )
      `
      )
      .eq("medications.client_id", clientId)
      .order("created_at", { ascending: false });

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    setLogs((data || []) as MedicationLog[]);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        setOpen(value);
        if (value) fetchLogs();
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline" className="h-10 px-4 text-base font-medium">
          <History className="mr-2 h-4 w-4" />
          View Logs
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[850px] rounded-2xl p-6">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            Medication Order Logs
          </DialogTitle>
        </DialogHeader>

        <div className="mt-4 max-h-[65vh] space-y-3 overflow-y-auto pr-2">
          {loading ? (
            <p className="text-sm text-slate-500">Loading logs...</p>
          ) : logs.length === 0 ? (
            <div className="rounded-xl border border-slate-200 p-6 text-center text-sm text-slate-500">
              No medication order logs found for this client.
            </div>
          ) : (
            logs.map((log) => {
  const overdue = isDeliveryOverdue(
    log.expected_delivery_date,
    log.order_status
  );

  const dueToday = isDeliveryDueToday(
    log.expected_delivery_date
  );

  return (



              <div
                key={log.id}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900">
                    {log.medications?.medication_name || "Unknown medication"}
                  </h3>

                 <span
  className={`rounded-lg px-3 py-1 text-sm font-semibold ${
    overdue
      ? "bg-red-100 text-red-700"
      : dueToday && log.order_status !== "Delivered"
      ? "bg-orange-100 text-orange-700"
      : log.order_status === "Delivered"
      ? "bg-green-100 text-green-700"
      : "bg-blue-50 text-blue-700"
  }`}
>
  {overdue
    ? "Overdue Delivery"
    : dueToday && log.order_status !== "Delivered"
    ? "Due Today"
    : log.order_status}
</span>

                </div>

                <div className="grid gap-2 text-sm text-slate-700 md:grid-cols-2">
                  <p>
                    <strong>Ordered By:</strong> {log.ordered_by}
                  </p>

                  <p>
                    <strong>Date Ordered:</strong> {log.ordered_date}
                  </p>

                  {log.expected_delivery_date && (
                    <p>
                      <strong>Expected Delivery:</strong>{" "}
                      {log.expected_delivery_date}
                    </p>
                  )}

                  {log.delivered_by && (
                    <p>
                      <strong>Delivered By:</strong> {log.delivered_by}
                    </p>
                  )}

                  {log.delivered_date && (
                    <p>
                      <strong>Delivery Date:</strong> {log.delivered_date}
                    </p>
                  )}

                  {log.new_stock_quantity !== null && (
                    <p>
                      <strong>Stock Added:</strong> +{log.new_stock_quantity}
                    </p>
                  )}
                </div>

                {log.notes && (
                  <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
                    {log.notes}
                  </p>
                )}
              </div>
            );
        })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}