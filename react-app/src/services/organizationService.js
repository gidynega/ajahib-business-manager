
import { supabaseClient } from "./supabase.js";

const ORGANIZATION_SLUG = "ajahib";

export async function getOrganizationAccess(userId) {
  // 1. Load Ajahib organization
  const { data: organization, error: orgError } =
    await supabaseClient
      .from("organizations")
      .select("id, name, currency")
      .eq("slug", ORGANIZATION_SLUG)
      .single();

  if (orgError || !organization) {
    throw new Error(
      orgError?.message || "Ajahib organization not found."
    );
  }

  // 2. Verify active membership
  const { data: membership, error: membershipError } =
    await supabaseClient
      .from("organization_memberships")
      .select("role, primary_branch_id")
      .eq("organization_id", organization.id)
      .eq("user_id", userId)
      .eq("is_active", true)
      .maybeSingle();

  if (membershipError || !membership) {
    throw new Error(
      membershipError?.message ||
      "No active organization membership found."
    );
  }

  const isOwner = membership.role === "owner";

  // 3. Owners can select their branch later
  if (isOwner) {
    return {
      organization,
      membership,
      isOwner,
      branch: null
    };
  }

  // 4. Employees must have an assigned branch
  if (!membership.primary_branch_id) {
    throw new Error("No branch has been assigned to your account.");
  }

  // 5. Verify exactly one branch access record
  const { data: accessRows, error: accessError } =
    await supabaseClient
      .from("branch_access")
      .select("branch_id")
      .eq("organization_id", organization.id)
      .eq("user_id", userId);

  if (
    accessError ||
    !accessRows ||
    accessRows.length !== 1 ||
    accessRows[0].branch_id !== membership.primary_branch_id
  ) {
    throw new Error(
      accessError?.message || "Your branch access is invalid."
    );
  }

  // 6. Load the assigned active branch
  const { data: branch, error: branchError } =
    await supabaseClient
      .from("branches")
      .select("id, branch_name")
      .eq("id", membership.primary_branch_id)
      .eq("organization_id", organization.id)
      .eq("is_active", true)
      .single();

  if (branchError || !branch) {
    throw new Error(
      branchError?.message || "Assigned branch could not be loaded."
    );
  }

  return {
    organization: {
      ...organization,
      currency: organization.currency || "ETB"
    },
    membership,
    isOwner,
    branch
  };
}
