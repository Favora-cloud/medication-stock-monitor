"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Settings,
  Building2,
  Bell,
  Shield,
  Globe,
  LayoutDashboard,
  Palette,
} from "lucide-react";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";

import {
  getCurrentCompanyId,
  getCurrentCompanyMember,
} from "@/lib/company-utils";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function SettingsPage() {
  const router = useRouter();

  const [company, setCompany] = useState<any>(null);

  const [companyName, setCompanyName] = useState("");

  const [warningDays, setWarningDays] = useState("5");
  const [criticalDays, setCriticalDays] = useState("2");

  const [timezone, setTimezone] = useState("Europe/London");

  const [emailNotifications, setEmailNotifications] =
    useState(true);

  const [dashboardOperations, setDashboardOperations] =
    useState(true);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkAccessAndLoad();
  }, []);

  async function checkAccessAndLoad() {
    const member = await getCurrentCompanyMember();

    if (!member) {
      router.push("/login");
      return;
    }

    if (
      member.role !== "owner" &&
      member.role !== "manager"
    ) {
      toast.error("Access denied");
      router.push("/");
      return;
    }

    fetchSettings();
  }

  async function fetchSettings() {
    const companyId = await getCurrentCompanyId();

    if (!companyId) return;

    const { data, error } = await supabase
      .from("companies")
      .select("*")
      .eq("id", companyId)
      .single();

    if (error) {
      toast.error(error.message);
      return;
    }

    setCompany(data);

    setCompanyName(data.company_name || "");

    setWarningDays(
      String(data.warning_alert_days || 5)
    );

    setCriticalDays(
      String(data.critical_alert_days || 2)
    );

    setTimezone(data.timezone || "Europe/London");

    setEmailNotifications(
      data.email_notifications ?? true
    );

    setDashboardOperations(
      data.dashboard_show_operations ?? true
    );
  }

  async function handleSaveSettings() {
    const companyId = await getCurrentCompanyId();

    if (!companyId) {
      toast.error("Company not found");
      return;
    }

    setLoading(true);

    const { error } = await supabase
      .from("companies")
      .update({
        company_name: companyName.trim(),
        warning_alert_days: Number(warningDays),
        critical_alert_days: Number(criticalDays),
        timezone: timezone,
        email_notifications: emailNotifications,
        dashboard_show_operations:
          dashboardOperations,
      })
      .eq("id", companyId);

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Settings updated successfully");

    fetchSettings();
  }

  function SectionCard({
    title,
    description,
    icon,
    children,
  }: any) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
            {icon}
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-950">
              {title}
            </h2>

            <p className="text-sm text-slate-500">
              {description}
            </p>
          </div>
        </div>

        {children}
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-6 py-4">
          <button
            onClick={() => router.push("/")}
            className="rounded-lg border border-slate-300 p-2 hover:bg-slate-100"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <div>
            <h1 className="text-2xl font-bold text-slate-950">
              Settings
            </h1>

            <p className="mt-1 text-sm text-slate-600">
              Company operational settings.
            </p>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl space-y-6 px-6 py-6">

        <SectionCard
          title="Company Details"
          description="Manage your organisation information."
          icon={<Building2 className="h-6 w-6" />}
        >
          <div className="space-y-2">
            <label className="text-base font-semibold">
              Company Name
            </label>

            <Input
              className="h-14 !text-xl font-medium"
              value={companyName}
              onChange={(e) =>
                setCompanyName(e.target.value)
              }
            />
          </div>
        </SectionCard>

        <SectionCard
          title="Medication Thresholds"
          description="Control warning and critical medication alerts."
          icon={<Bell className="h-6 w-6" />}
        >
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-base font-semibold">
                Warning Alert Days
              </label>

              <Input
                className="h-14 !text-xl font-medium"
                type="number"
                value={warningDays}
                onChange={(e) =>
                  setWarningDays(e.target.value)
                }
              />
            </div>

            <div className="space-y-2">
              <label className="text-base font-semibold">
                Critical Alert Days
              </label>

              <Input
                className="h-14 !text-xl font-medium"
                type="number"
                value={criticalDays}
                onChange={(e) =>
                  setCriticalDays(e.target.value)
                }
              />
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Notification Preferences"
          description="Control operational notifications."
          icon={<Bell className="h-6 w-6" />}
        >
          <label className="flex items-center gap-3 text-base font-medium">
            <input
              type="checkbox"
              checked={emailNotifications}
              onChange={(e) =>
                setEmailNotifications(
                  e.target.checked
                )
              }
            />

            Enable email notifications
          </label>
        </SectionCard>

        <SectionCard
          title="Dashboard Preferences"
          description="Configure operational dashboard visibility."
          icon={<LayoutDashboard className="h-6 w-6" />}
        >
          <label className="flex items-center gap-3 text-base font-medium">
            <input
              type="checkbox"
              checked={dashboardOperations}
              onChange={(e) =>
                setDashboardOperations(
                  e.target.checked
                )
              }
            />

            Show operations panel on dashboard
          </label>
        </SectionCard>

        <SectionCard
          title="Timezone"
          description="Configure company timezone."
          icon={<Globe className="h-6 w-6" />}
        >
          <select
            className="h-14 w-full rounded-md border border-input bg-background px-4 text-lg font-medium"
            value={timezone}
            onChange={(e) =>
              setTimezone(e.target.value)
            }
          >
            <option value="Europe/London">
              Europe/London
            </option>

            <option value="America/New_York">
              America/New_York
            </option>

            <option value="Africa/Lagos">
              Africa/Lagos
            </option>
          </select>
        </SectionCard>

        <SectionCard
          title="Branding & Logo"
          description="Custom company branding."
          icon={<Palette className="h-6 w-6" />}
        >
          <p className="text-sm text-slate-500">
            Logo upload and branding controls coming soon.
          </p>
        </SectionCard>

        <SectionCard
          title="Security"
          description="Password and security controls."
          icon={<Shield className="h-6 w-6" />}
        >
          <p className="text-sm text-slate-500">
            Password reset and security settings coming soon.
          </p>
        </SectionCard>

        <Button
          onClick={handleSaveSettings}
          disabled={loading}
          className="h-12 w-full text-base font-medium"
        >
          {loading ? "Saving..." : "Save Settings"}
        </Button>
      </section>
    </main>
  );
}


