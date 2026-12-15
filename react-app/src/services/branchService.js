
import { supabaseClient } from "./supabase.js";

export async function getActiveBranches(organizationId) {
  if (!organizationId) {
    throw new Error("Organization ID is required.");
  }

  const { data, error } = await supabaseClient
    .from("branches")
    .select("id, branch_code, branch_name, address, is_active")
    .eq("organization_id", organizationId)
    .eq("is_active", true)
    .order("branch_code", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return data || [];
}
