import { supabase } from "@/lib/supabase";

export async function getCurrentCompanyId() {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  const { data, error } = await supabase
    .from("company_members")
    .select("company_id")
    .eq("user_id", user.id)
    .eq("status", "active")
    .single();

  if (error || !data) {
    return null;
  }

  return data.company_id;
}

export async function getCurrentCompanyMember() {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  const { data, error } = await supabase
    .from("company_members")
    .select("*")
    .eq("user_id", user.id)
    .eq("status", "active")
    .single();

  if (error || !data) {
    return null;
  }

  return data;
}


