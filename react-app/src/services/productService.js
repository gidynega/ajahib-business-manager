
import { supabaseClient } from "./supabase.js";

// Load active product categories.
export async function getProductCategories(organizationId) {
  const { data, error } = await supabaseClient
    .from("product_categories")
    .select("id, category_name")
    .eq("organization_id", organizationId)
    .eq("is_active", true)
    .order("category_name");

  if (error) throw error;

  return data || [];
}

// Load products assigned to a specific branch.
export async function getBranchProducts(organizationId, branchId) {
  const { data: assignments, error } = await supabaseClient
    .from("branch_products")
    .select("id, product_id, selling_price, minimum_stock, is_available")
    .eq("organization_id", organizationId)
    .eq("branch_id", branchId)
    .order("created_at", { ascending: false });

  if (error) throw error;

  if (!assignments?.length) return [];

  const productIds = assignments.map(item => item.product_id);

  const { data: products, error: productError } = await supabaseClient
    .from("products")
    .select("id, product_name, sku, barcode, category_id, base_unit, description, is_active")
    .eq("organization_id", organizationId)
    .in("id", productIds);

  if (productError) throw productError;

  const productMap = new Map(
    (products || []).map(product => [product.id, product])
  );

  return assignments.map(assignment => ({
    ...assignment,
    product: productMap.get(assignment.product_id) || null
  })).filter(item => item.product);
}

// Register a new organization product and assign it to a branch.
export async function createBranchProduct({
  organizationId,
  branchId,
  productName,
  categoryId,
  sku,
  barcode,
  baseUnit,
  description,
  sellingPrice,
  minimumStock
}) {
  const { data: product, error: productError } = await supabaseClient
    .from("products")
    .insert({
      organization_id: organizationId,
      product_name: productName.trim(),
      category_id: categoryId || null,
      sku: sku.trim() || null,
      barcode: barcode.trim() || null,
      base_unit: baseUnit,
      description: description.trim() || null,
      is_active: true
    })
    .select("id")
    .single();

  if (productError) throw productError;

  const { data: assignment, error: assignmentError } =
    await supabaseClient
      .from("branch_products")
      .insert({
        organization_id: organizationId,
        branch_id: branchId,
        product_id: product.id,
        selling_price: Number(sellingPrice),
        minimum_stock: Number(minimumStock),
        is_available: true
      })
      .select("id")
      .single();

  if (assignmentError) {
    // Remove the newly created product if its branch assignment fails.
    const { error: cleanupError } = await supabaseClient
      .from("products")
      .delete()
      .eq("organization_id", organizationId)
      .eq("id", product.id);

    if (cleanupError) {
      throw new Error(
        "Product was created, but branch assignment failed. " +
        "Owner must review the product record: " +
        assignmentError.message
      );
    }

    throw assignmentError;
  }

  return {
    productId: product.id,
    assignmentId: assignment.id
  };
}
