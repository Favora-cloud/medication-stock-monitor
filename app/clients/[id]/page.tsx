"use client";


import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {toast} from "sonner"
import {
  ArrowLeft,
  CircleAlert,
  AlertTriangle,
  PackageCheck,
  Pill,
} from "lucide-react";

import { supabase } from "@/lib/supabase";
import { getCurrentCompanyId } from "@/lib/company-utils";
import { EditClientModal } from "@/components/ui/medication/edit-client-modal";
import { Client } from "@/types/client";
import { Medication } from "@/types/medication";
import { MedicationActionModal } from "@/components/ui/medication/medication-action-modal";
import { ClientMedicationLogsModal } from "@/components/ui/medication/client-medication-logs-modal";
import { DeleteClientModal } from "@/components/ui/medication/delete-client-modal";

import { AddMedicationModal } from "@/components/ui/medication/add-medication-modal";
import { EditMedicationModal } from "@/components/ui/medication/edit-medication-modal";
import { DeleteMedicationModal } from "@/components/ui/medication/delete-medication-modal";
import { getCurrentCompanyMember} from "@/lib/company-utils";
import {
  canManageMedication,
  canActionMedication,
  canDeleteMedication,
  canManageClients,
} from "@/lib/permission-utils"

import {
  calculateDailyUsage,
  calculateDaysRemaining,
  calculateMedicationStatus,
  calculateRunOutDate,
  calculateVirtualStock,
} from "@/lib/medication-utils";
import { isDeliveryDueToday, isDeliveryOverdue } from "@/lib/order-utils";


export default function ClientDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const [client, setClient] = useState<Client | null>(null);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [currentMember, setCurrentMember] = useState<any>(null);
  const [activeOrders, setActiveOrders] = useState<any[]>([]);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [alertSettings, setAlertSettings] = useState({
      criticalDays: 2,
      warningDays: 5,
  });

  useEffect(() => {
  checkAuthAndLoad();
}, [params.id]);

async function fetchAlertSettings() {
  const companyId = await getCurrentCompanyId();
  if (!companyId)
     return;

  const { data } = await supabase
    .from("companies")
    .select("critical_alert_days, warning_alert_days")
    .eq("id", companyId)
    .single();

  if (data) {
    setAlertSettings({
      criticalDays: data?.critical_alert_days || 2,
      warningDays: data?.warning_alert_days || 5,
    });
  }
}

async function checkAuthAndLoad() {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    router.push("/login");
    return;
  }

  if (params.id) {
    fetchClient();
    fetchMedications();
    fetchActiveOrders();
    fetchAlertSettings();
  }

  const member = await getCurrentCompanyMember();
  setCurrentMember(member);
}

  async function fetchClient() {

    const companyId = await getCurrentCompanyId();

    if (!companyId) {
        toast.error("Company not found");
        return;
    }
    const { data, error } = await supabase
      .from("clients")
      .select("*")
      .eq("id", params.id)
      .eq("company_id", companyId)
      .single();

    if (error) {
      console.error(error);
      return;
    }

    setClient(data);
  }

  async function fetchMedications() {

    const companyId = await getCurrentCompanyId();

    if (!companyId) {
        toast.error("Company not found");
        return;
    }

    const { data, error } = await supabase
      .from("medications")
      .select("*")
      .eq("client_id", params.id)
      .eq("company_id", companyId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      return;
    }

    setMedications(data || []);
  }

async function fetchActiveOrders() {
  const companyId = await getCurrentCompanyId();

  if (!companyId) {
    toast.error("Company not found");
    return;
  }

  const { data, error } = await supabase
    .from("medication_orders")
    .select(`
      *,
      medications!inner (
        id,
        client_id
      )
    `)
    .eq("medications.client_id", params.id)
    .eq("company_id", companyId)
    .not("order_status", "in", '("Delivered","Cancelled")');

  if (error) {
    console.error("Active orders fetch error:", error.message);
    return;
  }

  setActiveOrders(data || []);
}

  const criticalMedications = medications.filter((medication) => {
    const dailyUsage = calculateDailyUsage(
      medication.dosage_per_admin,
      medication.daily_frequency
    );

    const virtualStock = calculateVirtualStock(
      medication.stock_quantity,
      dailyUsage,
      (medication as any).last_stock_update_date
    );

    const daysRemaining = calculateDaysRemaining(
      virtualStock,
      dailyUsage
    );

    return calculateMedicationStatus(
      daysRemaining,
      alertSettings.criticalDays, alertSettings.warningDays
    ) === "Critical";
  });

  const warningMedications = medications.filter((medication) => {
    const dailyUsage = calculateDailyUsage(
      medication.dosage_per_admin,
      medication.daily_frequency
    );

    const virtualStock = calculateVirtualStock(
      medication.stock_quantity,
      dailyUsage,
      (medication as any).last_stock_update_date
    );

    const daysRemaining = calculateDaysRemaining(
      virtualStock,
      dailyUsage
    );

    return calculateMedicationStatus(
      daysRemaining,
      alertSettings.criticalDays, alertSettings.warningDays) === "Warning";
  });

  const wellStockedMedications = medications.filter((medication) => {
    const dailyUsage = calculateDailyUsage(
      medication.dosage_per_admin,
      medication.daily_frequency
    );

     const virtualStock = calculateVirtualStock(
      medication.stock_quantity,
      dailyUsage,
      (medication as any).last_stock_update_date
    );

    const daysRemaining = calculateDaysRemaining(
      virtualStock,
      dailyUsage
    );

    return calculateMedicationStatus(
      daysRemaining,
      alertSettings.criticalDays, alertSettings.warningDays) === "Well Stocked";
  });

  const pendingDeliveries = activeOrders.filter(
  (order) =>
    !isDeliveryDueToday(order.expected_delivery_date) &&
    !isDeliveryOverdue(order.expected_delivery_date, order.order_status)
);

const dueTodayDeliveries = activeOrders.filter((order) =>
  isDeliveryDueToday(order.expected_delivery_date)
);

const overdueDeliveries = activeOrders.filter((order) =>
  isDeliveryOverdue(order.expected_delivery_date, order.order_status)
);

  return (
    <main className="min-h-screen bg-white">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push("/")}
              className="rounded-lg border border-slate-300 p-2 hover:bg-slate-100"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>

            <div>
              <h1 className="text-2xl font-bold text-slate-950">
                {client?.full_name || "Loading..."}
              </h1>

              <p className="mt-1 text-sm text-slate-600">
                Medication Dashboard
              </p>
            </div>
          </div>
        <div className="flex items-center gap-3">
            {client && canManageClients(currentMember?.role) && (
                <EditClientModal
                client={client}
                onClientUpdated={fetchClient}/>
            )}

            {client && <DeleteClientModal client={client} />}
        </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-6">
        <div className="mb-6 grid gap-4 md:grid-cols-3">
          <DashboardCard
            title="Critical"
            count={criticalMedications.length}
            icon={<CircleAlert className="h-5 w-5" />}
            borderClass="border-red-200"
            bgClass="bg-red-50"
            iconBgClass="bg-red-100"
            textClass="text-red-700"
            iconClass="text-red-600"
          />

          <DashboardCard
            title="Warning"
            count={warningMedications.length}
            icon={<AlertTriangle className="h-5 w-5" />}
            borderClass="border-orange-200"
            bgClass="bg-orange-50"
            iconBgClass="bg-orange-100"
            textClass="text-orange-700"
            iconClass="text-orange-600"
          />

          <DashboardCard
            title="Well Stocked"
            count={wellStockedMedications.length}
            icon={<PackageCheck className="h-5 w-5" />}
            borderClass="border-green-200"
            bgClass="bg-green-50"
            iconBgClass="bg-green-100"
            textClass="text-green-700"
            iconClass="text-green-600"
          />
        </div>
        <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-3">
  <div className="flex flex-wrap gap-3">
    <span className="rounded-lg bg-blue-100 px-3 py-2 text-sm font-semibold text-blue-700">
      Pending Deliveries: {pendingDeliveries.length}
    </span>

    <span className="rounded-lg bg-orange-100 px-3 py-2 text-sm font-semibold text-orange-700">
      Due Today: {dueTodayDeliveries.length}
    </span>

    <span className="rounded-lg bg-red-100 px-3 py-2 text-sm font-semibold text-red-700">
      Overdue Deliveries: {overdueDeliveries.length}
    </span>
  </div>
</div>




        <div className="mb-6 flex gap-3 justify-end">
            {client && canManageClients(currentMember?.role) &&(
                <ClientMedicationLogsModal clientId={client.id}/>
            )}

                             {client && (
            <AddMedicationModal
              clientId={client.id}
              onMedicationAdded={fetchMedications}
            />
          )}
        </div>


        <div className="space-y-8">
          {medications.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
              No medications added yet.
            </div>
          ) : (
            <>
              <MedicationSection
                title="Critical Medications"
                description={`Medications running out in ${alertSettings.criticalDays} days or less`}
                medications={criticalMedications}
                borderColor="border-red-200"
                titleColor="text-red-700"
                fetchMedications={fetchMedications}
                fetchActiveOrders={fetchActiveOrders}
                activeOrders={activeOrders}
                currentMember={currentMember}
              />

              <MedicationSection
                title="Warning - Order Soon"
                description={`Medications running out in ${
alertSettings.criticalDays + 1
}-${alertSettings.warningDays} days`}
                medications={warningMedications}
                borderColor="border-orange-200"
                titleColor="text-orange-700"
                fetchMedications={fetchMedications}
                fetchActiveOrders={fetchActiveOrders}
                activeOrders={activeOrders}
                currentMember={currentMember}
              />

              <MedicationSection
                title="Well Stocked"
                description={`Medications with more than ${alertSettings.warningDays} days remaining`}
                medications={wellStockedMedications}
                borderColor="border-green-200"
                titleColor="text-green-700"
                fetchMedications={fetchMedications}
                fetchActiveOrders={fetchActiveOrders}
                activeOrders={activeOrders}
                currentMember={currentMember}
              />
            </>
          )}
        </div>
      </section>
    </main>
  );
}

function DashboardCard({
  title,
  count,
  icon,
  borderClass,
  bgClass,
  iconBgClass,
  textClass,
  iconClass,
}: {
  title: string;
  count: number;
  icon: React.ReactNode;
  borderClass: string;
  bgClass: string;
  iconBgClass: string;
  textClass: string;
  iconClass: string;
}) {
  return (
    <div className={`rounded-xl border ${borderClass} ${bgClass} p-4`}>
      <div className="flex items-center gap-3">
        <div className={`rounded-lg ${iconBgClass} p-2.5 ${iconClass}`}>
          {icon}
        </div>

        <div>
          <p className={`text-sm font-semibold ${textClass}`}>{title}</p>
          <h3 className="text-2xl font-bold text-slate-950">{count}</h3>
        </div>
      </div>
    </div>
  );
}

function MedicationSection({
  title,
  description,
  medications,
  borderColor,
  titleColor,
  fetchMedications,
  fetchActiveOrders,
  activeOrders,
  currentMember,
}: {
  title: string;
  description: string;
  medications: Medication[];
  borderColor: string;
  titleColor: string;
  fetchMedications: () => void;
  fetchActiveOrders: () => void;
  activeOrders: any[];
  currentMember:any;
}) {
  if (medications.length === 0) return null;

  return (
    <section>
      <div className="mb-3">
        <h2 className={`text-xl font-bold ${titleColor}`}>
          {title}
        </h2>

        <p className="text-sm text-slate-500">
          {description}
        </p>
      </div>

      <div className="space-y-4">
        {medications.map((medication) => {
          const dailyUsage = calculateDailyUsage(
            medication.dosage_per_admin,
            medication.daily_frequency
          );

       const virtualStock = calculateVirtualStock(
        medication.stock_quantity,
        dailyUsage,
        (medication as any).last_stock_update_date
    )


          const daysRemaining = calculateDaysRemaining(
            virtualStock,
            dailyUsage
          );

          const status =
            calculateMedicationStatus(
              daysRemaining);

          const runOutDate =
            calculateRunOutDate(daysRemaining);

          const activeOrder = activeOrders.find(
            (order) =>
              order.medication_id === medication.id
          );

          const overdueDelivery = activeOrder
            ? isDeliveryOverdue(
                activeOrder.expected_delivery_date,
                activeOrder.order_status
              )
            : false;

          const dueToday = activeOrder
            ? isDeliveryDueToday(
                activeOrder.expected_delivery_date
              )
            : false;

          return (
            <div
              key={medication.id}
              className={`rounded-xl border ${borderColor} bg-white p-5 shadow-sm`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                    <Pill className="h-5 w-5" />
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-slate-950">
                      {medication.medication_name}
                    </h3>

                    <div className="mt-2 flex flex-wrap gap-2">
                      <span className="rounded-lg bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">
                        Stock: {virtualStock}{" "}
                        {medication.unit_type}
                      </span>

                      <span className="rounded-lg bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">
                        Daily Usage: {dailyUsage}{" "}
                        {medication.unit_type}
                      </span>

                      <span className="rounded-lg bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">
                        {daysRemaining} days left
                      </span>

                      <span className="rounded-lg bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
                        Runs Out: {runOutDate}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <StatusBadge status={status} />

                      {activeOrder &&
                        !overdueDelivery &&
                        !dueToday && (
                          <span className="rounded-lg bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">
                            Pending Delivery
                          </span>
                        )}

                      {dueToday && (
                        <span className="rounded-lg bg-orange-100 px-3 py-1 text-sm font-semibold text-orange-700">
                          Due Today
                        </span>
                      )}

                      {overdueDelivery && (
                        <span className="rounded-lg bg-red-100 px-3 py-1 text-sm font-semibold text-red-700">
                          Overdue Delivery
                        </span>
                      )}
                    </div>

                    {medication.notes && (
                      <p className="mt-4 text-sm text-slate-600">
                        {medication.notes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 gap-2">
                  {canManageMedication(currentMember?.role) && (
                  <MedicationActionModal
                    medicationId={medication.id}
                    medicationName={
                      medication.medication_name
                    }
                    onActionSaved={() => {
                        fetchMedications();
                        fetchActiveOrders();
                    }}
                  />
                  )}
                {canManageMedication(currentMember?.role) && (
                  <EditMedicationModal
                    medication={medication}
                    onMedicationUpdated={
                      fetchMedications
                    }
                  />
                )}

                {canManageMedication(currentMember?.role) && (
                  <DeleteMedicationModal
                    medicationId={medication.id}
                    medicationName={
                      medication.medication_name
                    }
                    onMedicationDeleted={
                      fetchMedications
                    }
                  />
                )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}


function StatusBadge({ status }: { status: string }) {
  if (status === "Critical") {
    return (
      <span className="rounded-lg bg-red-100 px-3 py-1 text-sm font-semibold text-red-700">
        Critical
      </span>
    );
  }

  if (status === "Warning") {
    return (
      <span className="rounded-lg bg-orange-100 px-3 py-1 text-sm font-semibold text-orange-700">
        Warning
      </span>
    );
  }

  return (
    <span className="rounded-lg bg-green-100 px-3 py-1 text-sm font-semibold text-green-700">
      Well Stocked
    </span>
  );
}

