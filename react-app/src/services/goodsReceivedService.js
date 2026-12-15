
import { supabaseClient } from "./supabase.js";

export async function getReceivableOrders(organizationId, branchId) {
  if (!organizationId || !branchId) {
    throw new Error("Organization and branch are required.");
  }

  const { data: locations, error: locationError } =
    await supabaseClient
      .from("inventory_locations")
      .select("id")
      .eq("organization_id", organizationId)
      .eq("branch_id", branchId)
      .eq("location_type", "branch")
      .eq("is_active", true);

  if (locationError) throw locationError;

  const locationIds = (locations || []).map(row => row.id);

  if (!locationIds.length) return [];

  const { data: orders, error: orderError } =
    await supabaseClient
      .from("purchase_orders")
      .select("id, purchase_number, supplier_id, destination_location_id, status, order_date, total_amount")
      .eq("organization_id", organizationId)
      .in("destination_location_id", locationIds)
      .in("status", ["approved", "partially_received"])
      .order("order_date", { ascending: false })
      .limit(200);

  if (orderError) throw orderError;

  const supplierIds = [
    ...new Set((orders || []).map(row => row.supplier_id))
  ];

  let suppliers = [];

  if (supplierIds.length) {
    const { data, error } = await supabaseClient
      .from("suppliers")
      .select("id, supplier_name")
      .eq("organization_id", organizationId)
      .in("id", supplierIds);

    if (error) throw error;
    suppliers = data || [];
  }

  const supplierMap = new Map(
    suppliers.map(row => [row.id, row.supplier_name])
  );

  return (orders || []).map(order => ({
    ...order,
    supplier_name: supplierMap.get(order.supplier_id) || "Supplier"
  }));
}

export async function getPurchaseOrderItems(organizationId, orderId) {
  const { data: items, error } = await supabaseClient
    .from("purchase_order_items")
    .select("id, product_id, quantity_ordered, quantity_received, unit_cost, line_total")
    .eq("organization_id", organizationId)
    .eq("purchase_order_id", orderId)
    .order("created_at", { ascending: true });

  if (error) throw error;

  const productIds = [
    ...new Set((items || []).map(item => item.product_id))
  ];

  let products = [];

  if (productIds.length) {
    const { data, error: productError } = await supabaseClient
      .from("products")
      .select("id, product_name, base_unit, sku")
      .eq("organization_id", organizationId)
      .in("id", productIds);

    if (productError) throw productError;
    products = data || [];
  }

  const productMap = new Map(
    products.map(product => [product.id, product])
  );

  return (items || []).map(item => ({
    ...item,
    product: productMap.get(item.product_id) || null,
    remaining:
      Number(item.quantity_ordered) -
      Number(item.quantity_received)
  }));
}

export async function recordGoodsReceipt({
  purchaseOrderId,
  receiptNumber,
  items,
  notes
}) {
  const { data, error } = await supabaseClient.rpc(
    "record_goods_receipt",
    {
      p_purchase_order_id: purchaseOrderId,
      p_receipt_number: receiptNumber,
      p_items: items,
      p_notes: notes || null
    }
  );

  if (error) throw error;

  if (!data || data.success !== true) {
    throw new Error(
      data?.message || data?.error || "Receipt was not confirmed."
    );
  }

  return data;
}

export async function getGoodsReceiptHistory(organizationId, branchId) {
  const { data: receipts, error } = await supabaseClient
    .from("purchase_receipts")
    .select("id, receipt_number, purchase_order_id, supplier_id, received_by, received_at, notes")
    .eq("organization_id", organizationId)
    .eq("branch_id", branchId)
    .order("received_at", { ascending: false })
    .limit(50);

  if (error) throw error;

  if (!receipts?.length) return [];

  const supplierIds = [
    ...new Set(receipts.map(row => row.supplier_id))
  ];

  const orderIds = [
    ...new Set(receipts.map(row => row.purchase_order_id))
  ];

  const [supplierResult, orderResult] = await Promise.all([
    supabaseClient
      .from("suppliers")
      .select("id, supplier_name")
      .eq("organization_id", organizationId)
      .in("id", supplierIds),

    supabaseClient
      .from("purchase_orders")
      .select("id, purchase_number")
      .eq("organization_id", organizationId)
      .in("id", orderIds)
  ]);

  if (supplierResult.error) throw supplierResult.error;
  if (orderResult.error) throw orderResult.error;

  const supplierMap = new Map(
    (supplierResult.data || []).map(row => [
      row.id,
      row.supplier_name
    ])
  );

  const orderMap = new Map(
    (orderResult.data || []).map(row => [
      row.id,
      row.purchase_number
    ])
  );

  return receipts.map(receipt => ({
    ...receipt,
    supplier_name: supplierMap.get(receipt.supplier_id) || "—",
    purchase_number: orderMap.get(receipt.purchase_order_id) || "—"
  }));
}
