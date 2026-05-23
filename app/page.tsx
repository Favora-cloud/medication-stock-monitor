"use client";

import { useEffect, useState } from "react";
import {toast} from "sonner";
import { ProfileMenu } from "@/components/ui/layout/profile-menu";
import { getCurrentCompanyId } from "@/lib/company-utils";
import {
  AlertTriangle,
  ChevronRight,
  CircleAlert,
  PackageCheck,
  Search,
  User,
  Users,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  isDeliveryOverdue,
  isDeliveryDueToday,  
} from "@/lib/order-utils"
import { supabase } from "@/lib/supabase";
import { Client } from "@/types/client";
import { Medication } from "@/types/medication";
import { AddClientModal } from "@/components/ui/medication/add-client-modal";
import { MedicationOperationsModal } from "@/components/ui/medication/medication-operations-modal";

import {
  calculateDailyUsage,
  calculateDaysRemaining,
  calculateMedicationStatus,
} from "@/lib/medication-utils";

type ClientWithMedications = Client & {
  medications: Medication[];
};

export default function HomePage() {
  const [clients, setClients] = useState<ClientWithMedications[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "alerts" | "normal">("all");
  const router = useRouter();
  const [activeOrders, setActiveOrders] =  useState<any[]>([]);
  const [company, setCompany] = useState<any>(null);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [alertSettings, setAlertSettings] = useState({
    criticalDays: 2,
    warningDays: 5,
  });

  useEffect(() => {
  checkAuthAndLoad();
}, []);

async function checkAuthAndLoad() {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    router.push("/login");
    return;
  }

 await fetchAlertSettings();
  fetchClients();
  fetchActiveOrders();
  fetchCompany();
  
}

async function fetchAlertSettings() {
  const companyId = await getCurrentCompanyId();

  if (!companyId)  return;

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

  async function fetchClients() {

    const companyId = await getCurrentCompanyId();
    if (!companyId) {
      toast.error("Company not found");
      return;
    }
    
    const { data, error } = await supabase
      .from("clients")
      .select("*, medications(*)")
      .order("created_at", { ascending: false })
      .eq("company_id", companyId);

    if (error) {
      console.error(error);
      return;
    }

    setClients((data || []) as ClientWithMedications[]);
  }

  async function fetchCompany() {
  const companyId = await getCurrentCompanyId();

  if (!companyId) return;

  const { data } = await supabase
    .from("companies")
    .select("*")
    .eq("id", companyId)
    .single();

  setCompany(data);
}

  async function fetchActiveOrders() {
  const { data, error } = await supabase
    .from("medication_orders")
    .select(`
      *,
      medications!inner (
        id,
        medication_name,
        client_id,
        clients!inner (
          full_name
        )
      )
    `)
    .not("order_status", "in", '("Delivered","Cancelled")')
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Active orders fetch error:", error.message);
    return;
  }

  setActiveOrders(data || []);
}

const overdueDeliveries = activeOrders.filter((order) =>
  isDeliveryOverdue(order.expected_delivery_date, order.order_status)
);

const dueTodayDeliveries = activeOrders.filter((order) =>
  isDeliveryDueToday(order.expected_delivery_date)
);

const pendingDeliveries = activeOrders.filter(
  (order) =>
    !isDeliveryDueToday(order.expected_delivery_date) &&
    !isDeliveryOverdue(order.expected_delivery_date, order.order_status)
);


  function getClientStatus(client: ClientWithMedications) {
    const statuses = client.medications.map((medication) => {
      const dailyUsage = calculateDailyUsage(
        medication.dosage_per_admin,
        medication.daily_frequency
      );


      const daysRemaining = calculateDaysRemaining(
        medication.stock_quantity,
        dailyUsage
      );

      return calculateMedicationStatus(
        daysRemaining,
        alertSettings.criticalDays,
        alertSettings.warningDays
      );
    });

    if (statuses.includes("Critical")) return "Critical";
    if (statuses.includes("Warning")) return "Warning";
    return "Normal";
  }

  const criticalClients = clients.filter(
    (client) => getClientStatus(client) === "Critical"
  );

  const warningClients = clients.filter(
    (client) => getClientStatus(client) === "Warning"
  );

  const alertClients = clients.filter((client) =>
    ["Critical", "Warning"].includes(getClientStatus(client))
  );

  const normalClients = clients.filter(
    (client) => getClientStatus(client) === "Normal"
  );

  const searchedClients = clients.filter((client) =>
    client.full_name.toLowerCase().includes(search.toLowerCase())
  );


  const filteredClients = searchedClients.filter((client) => {
    const status = getClientStatus(client);

    if (filter === "alerts") {
      return status === "Critical" || status === "Warning";
    }

    if (filter === "normal") {
      return status === "Normal";
    }

    return true;
  });

 
  
  return (
    <main className="min-h-screen bg-white">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-950">
              Medication Stock Monitor
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Domiciliary Care Management System
            </p>
          </div>

          <div className="flex items-center gap-3">
            {company && <ProfileMenu companyName={company?.company_name || "Company"}/>}
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-6">
        <div className="mb-5 flex items-center justify-between">
          <div className="mb-5 flex items-center justify-between gap-2" >
          <h2 className="text-2xl font-bold text-slate-950">All Clients</h2>
          <div className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800">
              <Users className="h-4 w-4" />
              {clients.length} Clients
            </div>
            </div>
          <AddClientModal onClientAdded={fetchClients} />
        </div>

        <div className="mb-5 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-red-200 bg-red-50 p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-red-100 p-2.5 text-red-600">
                <CircleAlert className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-red-700">
                  Critical Clients
                </p>
                <h3 className="mt-0.5 text-2xl font-bold text-slate-950">
                  {criticalClients.length}
                </h3>
              </div>
            </div>
            <p className="mt-3 text-xs font-medium text-red-700">
              With medications ≤{alertSettings.criticalDays} days
            </p>
          </div>

          <div className="rounded-xl border border-orange-200 bg-orange-50 p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-orange-100 p-2.5 text-orange-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-orange-700">
                  Warning Clients
                </p>
                <h3 className="mt-0.5 text-2xl font-bold text-slate-950">
                  {warningClients.length}
                </h3>
              </div>
            </div>
            <p className="mt-3 text-xs font-medium text-orange-700">
              With medications {alertSettings.criticalDays + 1}-{alertSettings.warningDays}days
            </p>
          </div>

          <div className="rounded-xl border border-slate-300 bg-white p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-50 p-2.5 text-blue-700">
                <User className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-blue-800">
                  Total Clients
                </p>
                <h3 className="mt-0.5 text-2xl font-bold text-slate-950">
                  {clients.length}
                </h3>
              </div>
            </div>
            <p className="mt-3 text-xs font-medium text-slate-600">
              Under care
            </p>
          </div>
        </div>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
  <div>
    <h3 className="text-base font-bold text-slate-950">
      Medication Operations
    </h3>
    <p className="text-sm font-medium text-slate-600">
      Overdue: {overdueDeliveries.length} | Due Today:{" "}
      {dueTodayDeliveries.length} | Pending: {pendingDeliveries.length}
    </p>
  </div>

  <MedicationOperationsModal
    overdueDeliveries={overdueDeliveries}
    dueTodayDeliveries={dueTodayDeliveries}
    pendingDeliveries={pendingDeliveries}
  />
</div>

        <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-11 pr-4 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              placeholder="Search clients by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setFilter("all")}
              className={`rounded-lg px-4 py-2.5 text-sm font-semibold ${
                filter === "all"
                  ? "bg-blue-700 text-white shadow-sm"
                  : "text-slate-600"
              }`}
            >
              All ({clients.length})
            </button>

            <button
              onClick={() => setFilter("alerts")}
              className={`rounded-lg px-4 py-2.5 text-sm font-semibold ${
                filter === "alerts"
                  ? "bg-blue-700 text-white shadow-sm"
                  : "text-slate-600"
              }`}
            >
              Alerts ({alertClients.length})
            </button>

            <button
              onClick={() => setFilter("normal")}
              className={`rounded-lg px-4 py-2.5 text-sm font-semibold ${
                filter === "normal"
                  ? "bg-blue-700 text-white shadow-sm"
                  : "text-slate-600"
              }`}
            >
              Normal ({normalClients.length})
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {filteredClients.length === 0 ? (
            <div className="rounded-xl border bg-white p-8 text-center text-sm text-slate-500">
              No clients found.
            </div>
          ) : (
            filteredClients.map((client) => {
              const status = getClientStatus(client);

              return (
                <div
                  key={client.id}
                  onClick={() => router.push(`/clients/${client.id}`)}
                  className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-blue-200 hover:shadow-md"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-full text-white ${
                        status === "Critical"
                          ? "bg-red-500"
                          : status === "Warning"
                          ? "bg-orange-500"
                          : "bg-green-500"
                      }`}
                    >
                      <User className="h-5 w-5" />
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-slate-950">
                        {client.full_name}
                      </h3>

                      <p className="text-sm font-medium text-slate-600">
                        {client.medications.length} medication
                        {client.medications.length === 1 ? "" : "s"} on record
                      </p>

                      <ClientStatusRow status={status} />
                    </div>
                  </div>

                  <ChevronRight className="h-5 w-5 text-slate-400" />
                </div>
              );
            })
          )}
        </div>
      </section>
    </main>
  );
}

function ClientStatusRow({ status }: { status: string }) {
  if (status === "Critical") {
    return (
      <div className="mt-1 flex items-center gap-2 text-sm font-medium text-red-700">
        <CircleAlert className="h-4 w-4" />
        Critical medication stock
      </div>
    );
  }

  if (status === "Warning") {
    return (
      <div className="mt-1 flex items-center gap-2 text-sm font-medium text-orange-700">
        <AlertTriangle className="h-4 w-4" />
        Medication order soon
      </div>
    );
  }

  return (
    <div className="mt-1 flex items-center gap-2 text-sm font-medium text-green-700">
      <PackageCheck className="h-4 w-4" />
      All medications stocked
    </div>
  );
}

function MedicationOperationsFeed({
  overdueDeliveries,
  dueTodayDeliveries,
  pendingDeliveries,
}: {
  overdueDeliveries: any[];
  dueTodayDeliveries: any[];
  pendingDeliveries: any[];
}) {
  const items = [
    ...overdueDeliveries.map((order) => ({
      ...order,
      label: "Overdue delivery",
      style: "bg-red-100 text-red-700",
    })),
    ...dueTodayDeliveries.map((order) => ({
      ...order,
      label: "Due today",
      style: "bg-orange-100 text-orange-700",
    })),
    ...pendingDeliveries.map((order) => ({
      ...order,
      label: "Pending delivery",
      style: "bg-blue-100 text-blue-700",
    })),
  ];

  return (
    <div className="mb-5 rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-base font-bold text-slate-950">
          Medication Operations
        </h3>

        <span className="text-sm font-semibold text-slate-500">
          {items.length} active
        </span>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-slate-500">
          No active medication delivery alerts.
        </p>
      ) : (
        <div className="space-y-2">
          {items.slice(0, 5).map((order) => (
            <div
              key={order.id}
              className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2"
            >
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {order.medications?.clients?.full_name || "Unknown client"} —{" "}
                  {order.medications?.medication_name || "Unknown medication"}
                </p>
              </div>

              <span className={`rounded-lg px-3 py-1 text-xs font-bold ${order.style}`}>
                {order.label}
              </span>
            </div>
          ))}

          {items.length > 5 && (
            <p className="text-xs font-semibold text-slate-500">
              +{items.length - 5} more active delivery alerts
            </p>
          )}
        </div>
      )}
    </div>
  );
}

