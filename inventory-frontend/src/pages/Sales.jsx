import React, { useState, useEffect } from "react";
import {
  Plus,
  Trash2,
  Eye,
  CheckCircle2,
  Loader2,
  X,
} from "lucide-react";
import inventoryAPI from "../services/api";

const Sales = () => {
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedSale, setSelectedSale] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    date: new Date().toISOString().split("T")[0],
    customer_name: "",
    invoice_no: "",
    items: [{ product: "", qty: 1, price: 0, availableQty: 0 }],
  });

  // 🟢 Fetch products & sales
  const fetchSales = async () => {
    try {
      const [productsRes, salesRes] = await Promise.all([
        inventoryAPI.getProducts(),
        inventoryAPI.getSales(),
      ]);
      setProducts(productsRes.data);
      setSales(salesRes.data);
    } catch (err) {
      console.error("Error loading data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSales();
  }, []);

  // 🟢 Form item handling
  const addItemRow = () => {
    setForm({
      ...form,
      items: [
        ...form.items,
        { product: "", qty: 1, price: 0, availableQty: 0 },
      ],
    });
  };

  const removeItemRow = (index) => {
    const updated = form.items.filter((_, i) => i !== index);
    setForm({ ...form, items: updated });
  };

  const handleItemChange = (index, field, value) => {
    const updated = [...form.items];
    if (field === "qty" || field === "price") value = Number(value) || 0;
    updated[index][field] = value;

    if (field === "product") {
      const selected = products.find((p) => String(p._id) === String(value));
      if (selected) {
        updated[index].price = selected.price || 0;
        updated[index].availableQty = selected.availableQty || 0; // 🟢 add available qty
      } else {
        updated[index].price = 0;
        updated[index].availableQty = 0;
      }
    }

    setForm({ ...form, items: updated });
  };

  // 🟢 Validation before saving
  const validateForm = () => {
    if (!form.customer_name.trim()) return "Customer name is required";
    if (!form.invoice_no.trim()) return "Invoice number is required";
    if (!form.date) return "Date is required";
    if (form.items.length === 0) return "Add at least one item";

    for (const [i, it] of form.items.entries()) {
      if (!it.product) return `Select product for row ${i + 1}`;
      if (it.qty <= 0) return `Invalid qty for row ${i + 1}`;
      if (it.qty > it.availableQty)
        return `Insufficient stock for ${
          products.find((p) => p._id === it.product)?.name || "item"
        } — available: ${it.availableQty}`;
      if (it.price < 0) return `Invalid price for row ${i + 1}`;
    }
    return null;
  };

  // 🟢 Submit sale
  const handleSubmit = async (e) => {
    e.preventDefault();
    const errMsg = validateForm();
    if (errMsg) return alert(errMsg);

    setSaving(true);
    try {
      const payload = {
        date: form.date,
        customer_name: form.customer_name,
        invoice_no: form.invoice_no,
        items: form.items.map((it) => ({
          product: it.product,
          qty: it.qty,
          rate: it.price,
        })),
      };

      await inventoryAPI.createSale(payload);
      await fetchSales();

      setShowForm(false);
      setForm({
        date: new Date().toISOString().split("T")[0],
        customer_name: "",
        invoice_no: "",
        items: [{ product: "", qty: 1, price: 0, availableQty: 0 }],
      });
    } catch (err) {
      console.error("Error saving sale:", err);
      alert(err?.response?.data?.message || "Failed to save sale");
    } finally {
      setSaving(false);
    }
  };

  // 🟢 View sale details
  const handleView = async (sale) => {
    try {
      const res = await inventoryAPI.getSaleById(sale._id);
      setSelectedSale(res.data);
    } catch (err) {
      console.error("Error fetching sale details:", err);
      alert("Failed to load sale details");
    }
  };

  // 🟢 Delete sale
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this sale?")) return;
    try {
      setDeleting(true);
      await inventoryAPI.deleteSale(id);
      alert("Sale deleted successfully!");
      await fetchSales();
    } catch (err) {
      console.error("Delete sale error:", err);
      alert("Error deleting sale");
    } finally {
      setDeleting(false);
    }
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-64 text-gray-500">
        <Loader2 className="animate-spin mr-2" /> Loading...
      </div>
    );

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">🛒 Sales Management</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
        >
          <Plus size={18} />
          {showForm ? "Close" : "Add Sale"}
        </button>
      </div>

      {/* 🧾 Add Sale Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white shadow-lg rounded-xl p-6 mb-8 border border-gray-100"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full border rounded-lg p-2"
                required
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">
                Customer Name
              </label>
              <input
                type="text"
                value={form.customer_name}
                onChange={(e) =>
                  setForm({ ...form, customer_name: e.target.value })
                }
                className="w-full border rounded-lg p-2"
                placeholder="Customer"
                required
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">
                Invoice No
              </label>
              <input
                type="text"
                value={form.invoice_no}
                onChange={(e) =>
                  setForm({ ...form, invoice_no: e.target.value })
                }
                className="w-full border rounded-lg p-2"
                placeholder="INV-001"
                required
              />
            </div>
          </div>

          {/* Items Table */}
          <div className="overflow-x-auto mb-4">
            <table className="w-full border-collapse text-sm">
              <thead className="bg-gray-100 text-gray-700">
                <tr>
                  <th className="p-2 text-left">Product</th>
                  <th className="p-2 text-left">Available</th>
                  <th className="p-2 text-left">Qty</th>
                  <th className="p-2 text-left">Price</th>
                  <th className="p-2 text-left">Amount</th>
                  <th className="p-2"></th>
                </tr>
              </thead>
              <tbody>
                {form.items.map((item, i) => (
                  <tr key={i} className="border-b">
                    <td className="p-2">
                      <select
                        value={item.product}
                        onChange={(e) =>
                          handleItemChange(i, "product", e.target.value)
                        }
                        className="border rounded-lg p-2 w-full"
                        required
                      >
                        <option value="">Select</option>
                        {products.map((p) => (
                          <option key={p._id} value={p._id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-2 text-gray-600">
                      {item.availableQty ?? 0}
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        min="1"
                        value={item.qty}
                        onChange={(e) =>
                          handleItemChange(i, "qty", e.target.value)
                        }
                        className="border rounded-lg p-2 w-20"
                        required
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        min="0"
                        value={item.price}
                        onChange={(e) =>
                          handleItemChange(i, "price", e.target.value)
                        }
                        className="border rounded-lg p-2 w-28"
                        required
                      />
                    </td>
                    <td className="p-2 text-gray-700">
                      ₹{(item.qty * item.price).toFixed(2)}
                    </td>
                    <td className="p-2 text-center">
                      {form.items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeItemRow(i)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-between items-center mb-4">
            <button
              type="button"
              onClick={addItemRow}
              className="text-blue-600 hover:underline"
            >
              + Add Item
            </button>
            <div className="font-semibold">
              Total: ₹
              {form.items
                .reduce((sum, it) => sum + it.qty * it.price, 0)
                .toFixed(2)}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-lg flex items-center gap-2"
            >
              {saving ? (
                <Loader2 className="animate-spin" size={18} />
              ) : (
                <CheckCircle2 size={18} />
              )}
              {saving ? "Saving..." : "Save Sale"}
            </button>
          </div>
        </form>
      )}

      {/* 🧾 Sales List (unchanged) */}
      <div className="bg-white shadow-lg rounded-xl border border-gray-100 p-6">
        <h3 className="text-lg font-semibold mb-4">Sales Records</h3>
        {sales.length === 0 ? (
          <p className="text-gray-500">No sales yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead className="bg-gray-100 text-gray-700">
                <tr>
                  <th className="p-2 text-left">Date</th>
                  <th className="p-2 text-left">Customer</th>
                  <th className="p-2 text-left">Invoice</th>
                  <th className="p-2 text-left">Amount</th>
                  <th className="p-2 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sales.map((s) => (
                  <tr key={s._id} className="border-b hover:bg-gray-50">
                    <td className="p-2">
                      {new Date(s.date).toLocaleDateString()}
                    </td>
                    <td className="p-2">{s.customer_name}</td>
                    <td className="p-2">{s.invoice_no}</td>
                    <td className="p-2">₹{s.amount?.toFixed(2) || 0}</td>
                    <td className="p-2 flex justify-center gap-3">
                      <button
                        className="text-blue-600 hover:text-blue-800"
                        onClick={() => handleView(s)}
                      >
                        <Eye size={18} />
                      </button>
                      <button
                        className="text-red-600 hover:text-red-800"
                        disabled={deleting}
                        onClick={() => handleDelete(s._id)}
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 🟢 Modal for Sale Details */}
      {selectedSale && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg w-11/12 md:w-1/2 p-6 relative">
            <button
              onClick={() => setSelectedSale(null)}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-800"
            >
              <X size={22} />
            </button>
            <h3 className="text-xl font-bold mb-4 text-gray-800">
              Invoice #{selectedSale.invoice_no}
            </h3>
            <p className="mb-2 text-gray-600">
              <strong>Customer:</strong> {selectedSale.customer_name}
            </p>
            <p className="mb-4 text-gray-600">
              <strong>Date:</strong>{" "}
              {new Date(selectedSale.date).toLocaleDateString()}
            </p>

            <table className="w-full border-collapse mb-4 text-sm">
              <thead className="bg-gray-100 text-gray-700">
                <tr>
                  <th className="p-2 text-left">Product</th>
                  <th className="p-2 text-left">Qty</th>
                  <th className="p-2 text-left">Rate</th>
                  <th className="p-2 text-left">Amount</th>
                </tr>
              </thead>
              <tbody>
                {selectedSale.items?.map((d, i) => (
                  <tr key={i} className="border-b">
                    <td className="p-2">{d.product?.name || "-"}</td>
                    <td className="p-2">{d.qty}</td>
                    <td className="p-2">₹{d.rate}</td>
                    <td className="p-2">₹{d.amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="text-right font-semibold text-gray-800">
              Total: ₹{selectedSale.amount?.toFixed(2) || 0}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sales;
