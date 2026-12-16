
import { useEffect, useState } from "react";

import {
  getReceivableOrders,
  getPurchaseOrderItems,
  recordGoodsReceipt,
  getGoodsReceiptHistory
} from "../services/goodsReceivedService.js";

function GoodsReceivedPage({
  organizationId,
  branchId,
  branchName,
  onBack
}) {
  const [orders, setOrders] = useState([]);
  const [history, setHistory] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [items, setItems] = useState([]);
  const [quantities, setQuantities] = useState({});
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(true);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function generateReceiptNumber() {
  const branchCode = (branchName || "BRANCH")
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase()
    .slice(0, 8);

  return `GR-${branchCode}-${Date.now()}`;
}

const [receiptNumber, setReceiptNumber] = useState(
  generateReceiptNumber
);

  async function loadPageData() {
    try {
      setLoading(true);
      setError("");

      const [orderData, historyData] = await Promise.all([
        getReceivableOrders(organizationId, branchId),
        getGoodsReceiptHistory(organizationId, branchId)
      ]);

      setOrders(orderData);
      setHistory(historyData);
    } catch (err) {
      setError(err.message || "Could not load goods received data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (organizationId && branchId) {
      loadPageData();
    }
  }, [organizationId, branchId]);

  async function handleOrderChange(event) {
    const orderId = event.target.value;

    setSelectedOrderId(orderId);
    setItems([]);
    setQuantities({});
    setError("");
    setSuccess("");

    if (!orderId) return;

    try {
      setItemsLoading(true);

      const data = await getPurchaseOrderItems(
        organizationId,
        orderId
      );

      setItems(data);
    } catch (err) {
      setError(err.message || "Could not load purchase order items.");
    } finally {
      setItemsLoading(false);
    }
  }

  function handleQuantityChange(itemId, value) {
    setQuantities(previous => ({
      ...previous,
      [itemId]: value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!selectedOrderId) {
      setError("Please select a purchase order.");
      return;
    }

    const receiptItems = [];

    for (const item of items) {
      const quantity = Number(quantities[item.id] || 0);

      if (!Number.isFinite(quantity) || quantity < 0) {
        setError("Please enter valid received quantities.");
        return;
      }

      if (quantity > Number(item.remaining)) {
        setError(
          `Received quantity cannot exceed the remaining quantity for ${item.product?.product_name || "an item"}.`
        );
        return;
      }

      if (quantity > 0) {
        receiptItems.push({
          purchase_order_item_id: item.id,
          quantity_received: quantity,
          notes: null
        });
      }
    }

    if (!receiptItems.length) {
      setError("Enter a received quantity for at least one item.");
      return;
    }

    try {
      setSaving(true);

      await recordGoodsReceipt({
        purchaseOrderId: selectedOrderId,
        receiptNumber,
        items: receiptItems,
        notes
      });

      setSuccess("Goods receipt recorded successfully.");

      setSelectedOrderId("");
      setItems([]);
      setQuantities({});
      setNotes("");
      setReceiptNumber(generateReceiptNumber());

      await loadPageData();
    } catch (err) {
      setError(err.message || "Could not record goods receipt.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="dashboard">
        <p>Loading goods received...</p>
      </div>
    );
  }

  return (
  <div className="dashboard">
    <div className="dashboard-heading">
  <div>
    <h2>Goods Received</h2>
    <p>Meeshaalee Simataman</p>
  </div>

  <button
    type="button"
    className="switch-branch-button"
    onClick={onBack}
  >
    ← Back to Dashboard
  </button>
</div>

      {error && (
        <div className="login-error">
          {error}
        </div>
      )}

      {success && (
        <div className="goods-success">
          {success}
        </div>
      )}

      <section className="goods-panel">
        <h3>Record Incoming Goods</h3>
        <p>Select an approved purchase order to record received goods.</p>

        <div className="goods-field">
          <label>Receipt Number</label>
          <input value={receiptNumber} readOnly />
        </div>

        <div className="goods-field">
          <label>Select Purchase Order</label>

          <select
            value={selectedOrderId}
            onChange={handleOrderChange}
          >
            <option value="">Choose a purchase order</option>

            {orders.map(order => (
              <option key={order.id} value={order.id}>
                {order.purchase_number} — {order.supplier_name}
              </option>
            ))}
          </select>
        </div>

        {orders.length === 0 && (
          <p className="goods-empty">
            No approved or partially received purchase orders are available.
          </p>
        )}

        {itemsLoading && <p>Loading order items...</p>}

        {items.length > 0 && (
          <form onSubmit={handleSubmit}>
            <div className="goods-table-wrap">
              <table className="goods-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Ordered</th>
                    <th>Received</th>
                    <th>Remaining</th>
                    <th>Receive Now</th>
                  </tr>
                </thead>

                <tbody>
                  {items.map(item => (
                    <tr key={item.id}>
                      <td>
                        <strong>
                          {item.product?.product_name || "Unknown product"}
                        </strong>
                        <small>
                          {item.product?.base_unit || ""}
                        </small>
                      </td>

                      <td>{Number(item.quantity_ordered)}</td>
                      <td>{Number(item.quantity_received)}</td>
                      <td>{Number(item.remaining)}</td>

                      <td>
                        <input
                          type="number"
                          min="0"
                          max={item.remaining}
                          step="0.001"
                          value={quantities[item.id] ?? ""}
                          onChange={event =>
                            handleQuantityChange(
                              item.id,
                              event.target.value
                            )
                          }
                          placeholder="0"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="goods-field">
              <label>Notes (Optional)</label>
              <textarea
                value={notes}
                onChange={event => setNotes(event.target.value)}
                placeholder="Add receipt notes..."
                rows="3"
              />
            </div>

            <button
              type="submit"
              className="goods-submit"
              disabled={saving}
            >
              {saving ? "Recording..." : "Confirm Goods Received"}
            </button>
          </form>
        )}
      </section>

      <section className="goods-panel">
        <h3>Recent Receipt History</h3>
        <p>Previous goods received records.</p>

        {history.length === 0 ? (
          <p className="goods-empty">
            No receipt history available yet.
          </p>
        ) : (
          <div className="goods-history-list">
            {history.map(receipt => (
              <div className="goods-history-item" key={receipt.id}>
                <div>
                  <strong>{receipt.receipt_number}</strong>
                  <p>
                    {receipt.purchase_number} · {receipt.supplier_name}
                  </p>
                  <small>
                    {new Date(receipt.received_at).toLocaleString()}
                  </small>
                </div>

                <span className="branch-label">
                  Received
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default GoodsReceivedPage;
