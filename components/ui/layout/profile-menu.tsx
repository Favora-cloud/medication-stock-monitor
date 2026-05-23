"use client";

import { User, Settings, LogOut, CircleUser, Users, ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { getCurrentCompanyMember } from "@/lib/company-utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type ProfileMenuProps = {
    companyName: string;
};


export function ProfileMenu({
    companyName,
}: ProfileMenuProps) {
  const router = useRouter();
  const [member, setMember] = useState<any>(null);

  useEffect(() => {
    fetchMember();
}, []);

async function fetchMember() {
  const data = await getCurrentCompanyMember();
  setMember(data); 
}

  async function handleLogout() {
    await supabase.auth.signOut();
    toast.success("Logged out successfully");
    router.push("/login");
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
  <button className="flex items-center gap-2 rounded-xl px-2 py-1 transition hover:bg-slate-100">
    <CircleUser className="h-5 w-5 text-slate-700" />

    <div className="flex items-center gap-1 text-sm">
      <span className="text-slate-500">
        Welcome,
      </span>

      <span className="font-bold text-slate-900">
        {member?.full_name || "User"}
      </span>

      <span className="text-slate-500">
        ({companyName})
      </span>
    </div>
    <ChevronDown className="h-5 w-5 text-slate-700" />
  </button>
</DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={() => router.push("/profile")}>
          <User className="mr-2 h-4 w-4" />
          Profile
        </DropdownMenuItem>

      {( member?.role === "owner" ||
         member?.role === "manager") && (
        <DropdownMenuItem onClick={() => router.push("/team")}>
          <Users className="mr-2 h-4 w-4" />
          Team Management
        </DropdownMenuItem>
        )}

        <DropdownMenuItem onClick={() => router.push("/settings")}>
          <Settings className="mr-2 h-4 w-4" />
          Settings
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={handleLogout}
          className="text-red-600 focus:text-red-600"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
