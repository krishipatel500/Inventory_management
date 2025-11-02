import React, { useState, useEffect } from "react";
import { Plus, Search, X, Trash2, Eye } from "lucide-react";
import { inventoryAPI } from "../services/api";




const Purchases = () => {
  const [purchases, setPurchases] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showDetails, setShowDetails] = useState(null);
  const [newPurchase, setNewPurchase] = useState({
    supplier_name: "",
    invoice_no: "",
    date: new Date().toISOString().slice(0, 10),
    items: [{ product: "", qty: "", rate: "" }],
  });

  useEffect(() => {
    fetchProducts();
    fetchPurchases();
  }, []);

const fetchProducts = async () => {
  try {
   const res = await inventoryAPI.getProducts();

    console.log("✅ Products API Response:", res.data);
    setProducts(res.data || []); // or setProducts(res.data.products || [])
  } catch (err) {
    console.error("❌ Error loading products:", err);
    setProducts([]);
  }
};



  const fetchPurchases = async () => {
    setLoading(true);
    try {
      const res = await inventoryAPI.getPurchases();

      setPurchases(res.data || []);
    } catch (err) {
      console.error("Error fetching purchases:", err);
      setPurchases([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddPurchase = async (e) => {
    e.preventDefault();

    if (!newPurchase.supplier_name.trim()) return alert("Enter supplier name");
    if (!newPurchase.invoice_no.trim()) return alert("Enter invoice number");

    const payload = {
      ...newPurchase,
      items: newPurchase.items.map((it) => ({
        product: it.product,
        qty: Number(it.qty),
        rate: Number(it.rate),
      })),
    };

    try {
     await inventoryAPI.createPurchase(payload);

      alert("✅ Purchase added successfully!");
      setShowForm(false);
      setNewPurchase({
        supplier_name: "",
        invoice_no: "",
        date: new Date().toISOString().slice(0, 10),
        items: [{ product: "", qty: "", rate: "" }],
      });
      fetchPurchases();
    } catch (err) {
      console.error("Error adding purchase:", err.response?.data || err.message);
      alert("❌ " + (err.response?.data?.message || "Failed to add purchase"));
    }
  };

const handleDelete = async (id) => {
  if (!window.confirm("Delete this purchase?")) return;
  try {
    await inventoryAPI.deletePurchase(id); // ✅ use helper
    alert("✅ Purchase deleted");
    fetchPurchases();
  } catch (err) {
    console.error("Error deleting purchase:", err.response?.data || err.message);
    alert("❌ Failed to delete purchase");
  }
};



  const handleItemChange = (index, field, value) => {
    const updated = [...newPurchase.items];
    updated[index][field] = value;
    setNewPurchase({ ...newPurchase, items: updated });
  };

  const addItemRow = () =>
    setNewPurchase({
      ...newPurchase,
      items: [...newPurchase.items, { product: "", qty: "", rate: "" }],
    });

  const removeItemRow = (index) => {
    const u = [...newPurchase.items];
    u.splice(index, 1);
    setNewPurchase({ ...newPurchase, items: u });
  };

  // ✅ FIXED helper — always show product name
  const productNameForItem = (item) => {
    if (!item) return "N/A";

    // 1️⃣ If backend populated product as object
    if (item.product && typeof item.product === "object") {
      return item.product.name || "Unnamed Product";
    }

    // 2️⃣ If product is just ID, find it in local products array
    const pid = item.product || item;
    const found = products.find((p) => String(p._id) === String(pid));
    return found ? found.name : "Unknown Product";
  };

  const filtered = purchases.filter((p) =>
    (p.supplier_name || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Purchases</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"
        >
          <Plus size={16} />
          {showForm ? "Close Form" : "New Purchase"}
        </button>
      </div>

      {/* FORM */}
      {showForm && (
        <form onSubmit={handleAddPurchase} className="bg-white p-6 rounded shadow space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block mb-1">Supplier Name</label>
              <input
                type="text"
                value={newPurchase.supplier_name}
                onChange={(e) => setNewPurchase({ ...newPurchase, supplier_name: e.target.value })}
                className="w-full border px-3 py-2 rounded"
                required
              />
            </div>
            <div>
              <label className="block mb-1">Invoice Number</label>
              <input
                type="text"
                value={newPurchase.invoice_no}
                onChange={(e) => setNewPurchase({ ...newPurchase, invoice_no: e.target.value })}
                className="w-full border px-3 py-2 rounded"
                required
              />
            </div>
            <div>
              <label className="block mb-1">Date</label>
              <input
                type="date"
                value={newPurchase.date}
                onChange={(e) => setNewPurchase({ ...newPurchase, date: e.target.value })}
                className="w-full border px-3 py-2 rounded"
                required
              />
            </div>
          </div>

          <div>
            <label className="block mb-2">Items</label>
            {newPurchase.items.map((item, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 mb-2">
                <select
                  value={item.product}
                  onChange={(e) => handleItemChange(idx, "product", e.target.value)}
                  className="col-span-4 border px-3 py-2 rounded"
                  required
                >
                  <option value="">Select product</option>
                  {products.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name}
                    </option>
                  ))}
                </select>

                <input
                  type="number"
                  value={item.qty}
                  onChange={(e) => handleItemChange(idx, "qty", e.target.value)}
                  placeholder="Qty"
                  className="col-span-3 border px-3 py-2 rounded"
                  required
                />
                <input
                  type="number"
                  value={item.rate}
                  onChange={(e) => handleItemChange(idx, "rate", e.target.value)}
                  placeholder="Rate"
                  className="col-span-3 border px-3 py-2 rounded"
                  required
                />
                <button type="button" onClick={() => removeItemRow(idx)} className="col-span-2 text-red-600">
                  <X size={18} />
                </button>
              </div>
            ))}

            <button type="button" onClick={addItemRow} className="text-blue-600">
              + Add item
            </button>
          </div>

          <div className="flex justify-end">
            <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded">
              Save Purchase
            </button>
          </div>
        </form>
      )}

      {/* SEARCH */}
      <div className="bg-white p-3 rounded border flex items-center gap-3">
        <Search size={18} />
        <input
          className="flex-1 border-none focus:ring-0"
          placeholder="Search by supplier..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* TABLE */}
      <div className="bg-white rounded shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3 text-left">Invoice</th>
              <th className="px-6 py-3 text-left">Supplier</th>
              <th className="px-6 py-3 text-left">Date</th>
              <th className="px-6 py-3 text-left">Total</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <React.Fragment key={p._id}>
                <tr className="border-b hover:bg-gray-50">
                  <td className="px-6 py-3">{p.invoice_no}</td>
                  <td className="px-6 py-3">{p.supplier_name}</td>
                  <td className="px-6 py-3">{new Date(p.date).toLocaleDateString()}</td>
                  <td className="px-6 py-3 font-medium">₹{(p.amount || 0).toLocaleString()}</td>
                  <td className="px-6 py-3 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        onClick={() => setShowDetails(showDetails === p._id ? null : p._id)}
                        className="text-blue-600"
                      >
                        <Eye size={18} />
                      </button>
                      <button onClick={() => handleDelete(p._id)} className="text-red-600">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>

                {/* DETAILS ROW */}
                {showDetails === p._id && (
                  <tr className="bg-gray-50">
                    <td colSpan="5" className="p-4">
                      <div className="mb-2 font-semibold">Purchase Details</div>
                      <table className="w-full text-sm border">
                        <thead className="bg-gray-100">
                          <tr>
                            <th className="px-3 py-2 text-left">Product</th>
                            <th className="px-3 py-2 text-left">Qty</th>
                            <th className="px-3 py-2 text-left">Rate</th>
                            <th className="px-3 py-2 text-left">Amount</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(p.items || []).map((it, idx) => (
                            <tr key={idx} className="border-t">
                              <td className="px-3 py-2">{productNameForItem(it)}</td>
                              <td className="px-3 py-2">{it.qty}</td>
                              <td className="px-3 py-2">{it.rate}</td>
                              <td className="px-3 py-2 font-medium">₹{(it.qty * it.rate).toLocaleString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <div className="p-6 text-center text-gray-500">No purchases found</div>}
      </div>
    </div>
  );
};

export default Purchases;
