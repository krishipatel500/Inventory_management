import React, { useState, useEffect } from 'react';
// import { inventoryAPI } from '../services/api'; // Comment out for now

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // TODO: Replace with actual API call when backend is ready
        // const response = await inventoryAPI.getDashboard();
        // setStats(response.data);
        
        // Mock data for now
        setTimeout(() => {
          setStats({
            totalProducts: 156,
            lowStockItems: 12,
            recentSales: 47,
            totalValue: 28450
          });
          setLoading(false);
        }, 1000);
        
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        // Fallback mock data
        setStats({
          totalProducts: 0,
          lowStockItems: 0,
          recentSales: 0,
          totalValue: 0
        });
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

if (loading) {
  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
      <span className="text-gray-600">Loading dashboard...</span>
    </div>
  );
}


  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-600">Welcome to your inventory dashboard</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Total Products</h3>
          <p className="text-3xl font-bold text-blue-600">
            {stats?.totalProducts || 0}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Low Stock</h3>
          <p className="text-3xl font-bold text-orange-600">
            {stats?.lowStockItems || 0}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Recent Sales</h3>
          <p className="text-3xl font-bold text-green-600">
            {stats?.recentSales || 0}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Total Value</h3>
          <p className="text-3xl font-bold text-purple-600">
            ${stats?.totalValue?.toLocaleString() || 0}
          </p>
        </div>
      </div>

      {/* Quick Stats Section */}
      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Quick Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{stats?.totalProducts || 0}</div>
            <div className="text-sm text-gray-600">Total Products</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">{stats?.recentSales || 0}</div>
            <div className="text-sm text-gray-600">Sales This Week</div>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">${stats?.totalValue?.toLocaleString() || 0}</div>
            <div className="text-sm text-gray-600">Inventory Value</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;