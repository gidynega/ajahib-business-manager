
import { useEffect, useState } from "react";

import { useAuth } from "../contexts/AuthContext.jsx";

import {
  getProductCategories,
  getBranchProducts,
  createBranchProduct
} from "../services/productService.js";

function ProductRegistrationPage({
  organizationId,
  branchId,
  branchName,
  onBack
}) {
  const { isOwner } = useAuth();

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    productName: "",
    categoryId: "",
    sku: "",
    barcode: "",
    baseUnit: "piece",
    description: "",
    sellingPrice: "",
    minimumStock: "0"
  });

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [categoryData, productData] = await Promise.all([
        getProductCategories(organizationId),
        getBranchProducts(organizationId, branchId)
      ]);

      setCategories(categoryData);
      setProducts(productData);
    } catch (err) {
      setError(err.message || "Could not load product information.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [organizationId, branchId]);

  function updateField(event) {
    const { name, value } = event.target;

    setForm(previous => ({
      ...previous,
      [name]: value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.productName.trim()) {
      setError("Enter the product name.");
      return;
    }

    if (!form.baseUnit) {
      setError("Select the product unit.");
      return;
    }

    if (
      form.sellingPrice === "" ||
      Number(form.sellingPrice) < 0 ||
      !Number.isFinite(Number(form.sellingPrice))
    ) {
      setError("Enter a valid selling price.");
      return;
    }

    if (
      form.minimumStock === "" ||
      Number(form.minimumStock) < 0 ||
      !Number.isFinite(Number(form.minimumStock))
    ) {
      setError("Enter a valid minimum stock quantity.");
      return;
    }

    setSaving(true);

    try {
      await createBranchProduct({
        organizationId,
        branchId,
        productName: form.productName,
        categoryId: form.categoryId,
        sku: form.sku,
        barcode: form.barcode,
        baseUnit: form.baseUnit,
        description: form.description,
        sellingPrice: form.sellingPrice,
        minimumStock: form.minimumStock
      });

      setForm({
        productName: "",
        categoryId: "",
        sku: "",
        barcode: "",
        baseUnit: "piece",
        description: "",
        sellingPrice: "",
        minimumStock: "0"
      });

      setSuccess("Product registered and assigned to this branch.");

      await loadData();
    } catch (err) {
      setError(err.message || "Product registration failed.");
    } finally {
      setSaving(false);
    }
  }

  if (!isOwner) {
    return (
      <div className="goods-panel">
        <h3>Product Registration</h3>
        <p>Only the organization owner can register products.</p>
        <button
          type="button"
          className="switch-branch-button"
          onClick={onBack}
        >
          ← Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="dashboard-heading">
        <div>
          <h2>Product Registration</h2>
          <p>Register products and assign them to {branchName}.</p>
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
        <h3>Register New Product</h3>
        <p>
          Add a product to the organization catalogue and make it
          available in this branch.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="goods-field">
            <label>Product Name *</label>
            <input
              name="productName"
              value={form.productName}
              onChange={updateField}
              placeholder="Example: Bottled Water"
              required
            />
          </div>

          <div className="goods-field">
            <label>Product Category</label>
            <select
              name="categoryId"
              value={form.categoryId}
              onChange={updateField}
            >
              <option value="">Select category</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.category_name}
                </option>
              ))}
            </select>
          </div>

          <div className="goods-field">
            <label>SKU / Product Code</label>
            <input
              name="sku"
              value={form.sku}
              onChange={updateField}
              placeholder="Optional product code"
            />
          </div>

          <div className="goods-field">
            <label>Barcode</label>
            <input
              name="barcode"
              value={form.barcode}
              onChange={updateField}
              placeholder="Optional barcode"
            />
          </div>

          <div className="goods-field">
            <label>Base Unit *</label>
            <select
              name="baseUnit"
              value={form.baseUnit}
              onChange={updateField}
              required
            >
              <option value="piece">Piece</option>
              <option value="bottle">Bottle</option>
              <option value="packet">Packet</option>
              <option value="box">Box</option>
              <option value="carton">Carton</option>
              <option value="kg">Kilogram (kg)</option>
              <option value="gram">Gram (g)</option>
              <option value="litre">Litre</option>
              <option value="bag">Bag</option>
              <option value="meter">Meter</option>
              <option value="set">Set</option>
            </select>
          </div>

          <div className="goods-field">
            <label>Selling Price (ETB) *</label>
            <input
              type="number"
              name="sellingPrice"
              value={form.sellingPrice}
              onChange={updateField}
              min="0"
              step="0.01"
              placeholder="Enter selling price"
              required
            />
          </div>

          <div className="goods-field">
            <label>Minimum Stock Quantity *</label>
            <input
              type="number"
              name="minimumStock"
              value={form.minimumStock}
              onChange={updateField}
              min="0"
              step="0.001"
              required
            />
          </div>

          <div className="goods-field">
            <label>Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={updateField}
              rows="3"
              placeholder="Optional product details"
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
            disabled={saving}
          >
            {saving ? "Registering Product..." : "Register Product"}
          </button>
        </form>
      </div>

      <div className="goods-panel">
        <h3>Products Assigned to {branchName}</h3>

        {loading ? (
          <p>Loading products...</p>
        ) : products.length === 0 ? (
          <div className="goods-empty">
            No products have been assigned to this branch yet.
          </div>
        ) : (
          <div className="goods-table-wrap">
            <table className="goods-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Unit</th>
                  <th>Selling Price</th>
                  <th>Minimum Stock</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {products.map(item => (
                  <tr key={item.id}>
                    <td>
                      {item.product.product_name}
                      <small>
                        {item.product.sku || "No SKU"}
                      </small>
                    </td>
                    <td>{item.product.base_unit}</td>
                    <td>
                      {Number(item.selling_price).toLocaleString()} ETB
                    </td>
                    <td>{item.minimum_stock}</td>
                    <td>
                      {item.is_available ? "Available" : "Unavailable"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductRegistrationPage;
