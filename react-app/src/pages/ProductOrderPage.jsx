
import { useEffect, useState } from "react";
import { supabaseClient } from "../services/supabase.js";

function ProductOrderPage({
  organizationId,
  branchId,
  branchName,
  onBack
}) {
  const [products, setProducts] = useState([]);
  const [quantities, setQuantities] = useState({});
  const [requiredDate, setRequiredDate] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const today = new Date().toLocaleDateString("en-CA");

  useEffect(() => {
    async function loadProducts() {
      try {
        setLoading(true);
        setError("");

        const { data, error: productsError } =
          await supabaseClient
            .from("products")
            .select(
              "id, product_name, sku, base_unit, is_active"
            )
            .eq("organization_id", organizationId)
            .eq("is_active", true)
            .order("product_name");

        if (productsError) throw productsError;

        setProducts(data || []);
      } catch (err) {
        setError(
          err.message || "Could not load registered products."
        );
      } finally {
        setLoading(false);
      }
    }

    if (organizationId) {
      loadProducts();
    }
  }, [organizationId]);

  function updateQuantity(productId, value) {
    setQuantities(previous => ({
      ...previous,
      [productId]: value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!requiredDate) {
      setError("Select the required supply date.");
      return;
    }

    if (requiredDate < today) {
      setError("Required supply date cannot be in the past.");
      return;
    }

    const orderItems = products
      .filter(item => Number(quantities[item.id]) > 0)
      .map(item => ({
        organization_id: organizationId,
        product_id: item.id,
        quantity_ordered: Number(quantities[item.id])
      }));

    if (orderItems.length === 0) {
      setError("Enter a quantity for at least one product.");
      return;
    }

    if (
      orderItems.some(
        item =>
          !Number.isFinite(item.quantity_ordered) ||
          item.quantity_ordered <= 0
      )
    ) {
      setError("Enter valid product quantities.");
      return;
    }

    setSaving(true);

    let createdOrder = null;

    try {
      const {
        data: { user },
        error: userError
      } = await supabaseClient.auth.getUser();

      if (userError) throw userError;

      if (!user) {
        throw new Error("Please sign in again.");
      }

      const orderNumber = "PO-" + Date.now().toString();

      const { data: order, error: orderError } =
        await supabaseClient
          .from("branch_product_orders")
          .insert({
            organization_id: organizationId,
            branch_id: branchId,
            order_number: orderNumber,
            required_supply_date: requiredDate,
            notes: notes.trim() || null,
            created_by: user.id
          })
          .select()
          .single();

      if (orderError) throw orderError;

      createdOrder = order;

      const itemsToInsert = orderItems.map(item => ({
        ...item,
        order_id: order.id
      }));

      const { error: itemsError } =
        await supabaseClient
          .from("branch_product_order_items")
          .insert(itemsToInsert);

      if (itemsError) {
        throw new Error(
          "Order created, but product items could not be saved. " +
          itemsError.message
        );
      }

      setQuantities({});
      setRequiredDate("");
      setNotes("");

      setSuccess(
        `Order ${order.order_number} submitted successfully to Central Supply.`
      );
    } catch (err) {
      setError(
        err.message || "Could not submit the order."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="dashboard-heading">
        <div>
          <h2>Product Order</h2>
          <p>Place a product order from {branchName}.</p>
        </div>

        <button
          type="button"
          className="switch-branch-button"
          onClick={onBack}
        >
          ← Dashboard
        </button>
      </div>

      <div className="goods-panel">
        <h3>New Product Order</h3>
        <p>
          Select any active registered product and enter
          the quantity required by your branch.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="goods-field">
            <label>Branch</label>
            <input value={branchName || ""} disabled />
          </div>

          <div className="goods-field">
            <label>Order Date</label>
            <input value={today} disabled />
          </div>

          <div className="goods-field">
            <label>Required Supply Date *</label>
            <input
              type="date"
              value={requiredDate}
              min={today}
              onChange={event =>
                setRequiredDate(event.target.value)
              }
              required
            />
          </div>

          <h3>Available Products</h3>

          {loading ? (
            <p>Loading registered products...</p>
          ) : products.length === 0 ? (
            <div className="goods-empty">
              No active registered products were found.
            </div>
          ) : (
            <div className="goods-table-wrap">
              <table className="goods-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Unit</th>
                    <th>Quantity</th>
                  </tr>
                </thead>

                <tbody>
                  {products.map(item => (
                    <tr key={item.id}>
                      <td>
                        {item.product_name}
                        <small>
                          {item.sku || "No SKU"}
                        </small>
                      </td>

                      <td>{item.base_unit || "-"}</td>

                      <td>
                        <input
                          type="number"
                          min="0"
                          step="0.001"
                          value={quantities[item.id] || ""}
                          onChange={event =>
                            updateQuantity(
                              item.id,
                              event.target.value
                            )
                          }
                          placeholder="0"
                          style={{ width: "90px" }}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="goods-field">
            <label>Notes (Optional)</label>
            <textarea
              value={notes}
              onChange={event => setNotes(event.target.value)}
              rows="3"
              placeholder="Additional information..."
            />
          </div>

          {error && (
            <div className="login-error">{error}</div>
          )}

          {success && (
            <div className="goods-success">{success}</div>
          )}

          <button
            type="submit"
            className="goods-submit"
            disabled={saving || loading || products.length === 0}
          >
            {saving ? "Submitting Order..." : "Submit Product Order"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ProductOrderPage;
