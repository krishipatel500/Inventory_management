import React, { useState, useEffect } from "react";
import {
  Package,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  AlertTriangle,
  Search,
} from "lucide-react";
import { inventoryAPI } from "../services/api";

const Stock = () => {
  const [stock, setStock] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchStock();
  }, []);

  const fetchStock = async () => {
    try {
      setLoading(true);
      const res = await inventoryAPI.getStock();
      console.log("📦 Stock Response:", res.data);
      setStock(res.data || []);
    } catch (err) {
      console.error("❌ Error fetching stock:", err);
      setError("Failed to fetch stock data");
    } finally {
      setLoading(false);
    }
  };

  const filteredStock = stock.filter((item) =>
    item.product_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalProducts = stock.length;
  const totalValue = stock.reduce(
    (sum, s) => sum + (s.qty || 0) * (s.price || 0),
    0
  );
  const lowStock = stock.filter((s) => s.qty <= 5).length;
  const outOfStock = stock.filter((s) => s.qty === 0).length;

  return (
    <div className="p-6 bg-gradient-to-b from-gray-50 to-gray-100 min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-4 sm:mb-0">
          📦 Stock Overview
        </h1>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search product..."
              className="pl-9 pr-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-400 focus:outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button
            onClick={fetchStock}
            className="flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
          >
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Total Products"
          value={totalProducts}
          color="border-indigo-500"
          Icon={Package}
        />
        <StatCard
          title="Total Stock Value"
          value={`₹${totalValue.toLocaleString()}`}
          color="border-yellow-500"
          Icon={TrendingUp}
        />
        <StatCard
          title="Low Stock Items"
          value={lowStock}
          color="border-orange-500"
          Icon={AlertTriangle}
        />
        <StatCard
          title="Out of Stock"
          value={outOfStock}
          color="border-red-500"
          Icon={TrendingDown}
        />
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-gray-500 animate-pulse">
            Loading stock data...
          </div>
        ) : error ? (
          <div className="p-10 text-center text-red-500">{error}</div>
        ) : filteredStock.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            No stock data found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-gray-700">
              <thead className="bg-indigo-600 text-white text-left">
                <tr>
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">Product Name</th>
                  <th className="py-3 px-4 text-center">Opening Stock</th>
                  <th className="py-3 px-4 text-center">Price (₹)</th>
                  <th className="py-3 px-4 text-center">Qty</th>
                  <th className="py-3 px-4 text-center">Total Value (₹)</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-center">Last Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredStock.map((item, index) => (
                  <tr
                    key={item.id || index}
                    className="hover:bg-gray-50 transition-all duration-150"
                  >
                    <td className="py-3 px-4">{index + 1}</td>
                    <td className="py-3 px-4 font-medium">
                      {item.product_name || "N/A"}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {item.openingStock ?? "—"}
                    </td>
                    <td className="py-3 px-4 text-center">
                      ₹{item.price?.toLocaleString() || 0}
                    </td>
                    <td className="py-3 px-4 text-center">{item.qty}</td>
                    <td className="py-3 px-4 text-center">
                      ₹{(item.qty * (item.price || 0)).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {item.qty === 0 ? (
                        <span className="px-3 py-1 text-xs font-medium text-red-800 bg-red-100 rounded-full">
                          Out of Stock
                        </span>
                      ) : item.qty <= 5 ? (
                        <span className="px-3 py-1 text-xs font-medium text-orange-800 bg-orange-100 rounded-full">
                          Low Stock
                        </span>
                      ) : (
                        <span className="px-3 py-1 text-xs font-medium text-green-800 bg-green-100 rounded-full">
                          In Stock
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center text-gray-500">
                      {item.lastUpdated
                        ? new Date(item.lastUpdated).toLocaleDateString()
                        : "—"}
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
};

// ✅ Reusable Stat Card
const StatCard = ({ title, value, color, Icon }) => (
  <div
    className={`bg-white rounded-xl shadow p-5 border-l-4 ${color} hover:shadow-md transition`}
  >
    <div className="flex items-center justify-between">
      <div>
        <h3 className="text-gray-500 text-sm">{title}</h3>
        <p className="text-2xl font-semibold text-gray-800">{value}</p>
      </div>
      <Icon className="w-8 h-8 text-gray-400" />
    </div>
  </div>
);

export default Stock;
