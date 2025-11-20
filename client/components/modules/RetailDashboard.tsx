'use client';

import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { useEffect, useState } from 'react';
import DashboardLayout from '../layout/DashboardLayout';

interface DashboardData {
  today: {
    sales: number;
    profit: number;
    transactions: number;
  };
  week: {
    sales: number;
    avg_daily: number;
  };
  inventory: {
    total_products: number;
    low_stock_items: number;
  };
  credit: {
    outstanding: number;
    customers: number;
  };
}

export default function RetailDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    const response = await api.request('/retail/dashboard');
    if (response.data) {
      setData(response.data);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <DashboardLayout title="Retail Dashboard">
        <div className="text-center text-gray-400">Loading...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title={`${user?.business.name} - Retail Shop`}>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl border-2 border-orange-500/20 hover:border-orange-500/50 transition-all group">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-gray-600">Today's Sales</p>
              <h3 className="text-3xl font-black text-orange-500 mt-2">KES {data?.today.sales || 0}</h3>
            </div>
            <svg className="w-10 h-10 text-orange-500 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border-2 border-orange-500/20 hover:border-orange-500/50 transition-all group">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-gray-600">Today's Profit</p>
              <h3 className="text-3xl font-black text-black mt-2">KES {data?.today.profit || 0}</h3>
            </div>
            <svg className="w-10 h-10 text-orange-500 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border-2 border-orange-500/20 hover:border-orange-500/50 transition-all group">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-gray-600">Total Products</p>
              <h3 className="text-3xl font-black text-black mt-2">{data?.inventory.total_products || 0}</h3>
            </div>
            <svg className="w-10 h-10 text-orange-500 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border-2 border-orange-500/20 hover:border-orange-500/50 transition-all group">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-gray-600">Credit Outstanding</p>
              <h3 className="text-3xl font-black text-orange-500 mt-2">KES {data?.credit.outstanding || 0}</h3>
            </div>
            <svg className="w-10 h-10 text-orange-500 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border-2 border-orange-500/20">
          <h3 className="text-xl font-black text-black mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button className="w-full px-4 py-3 bg-orange-500 text-black rounded-lg font-bold hover:bg-orange-400 transition-all">
              Record New Sale
            </button>
            <button className="w-full px-4 py-3 border-2 border-orange-500/50 text-black rounded-lg font-bold hover:bg-orange-50 transition-all">
              Add Product
            </button>
            <button className="w-full px-4 py-3 border-2 border-orange-500/50 text-black rounded-lg font-bold hover:bg-orange-50 transition-all">
              Manage Customers
            </button>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border-2 border-orange-500/20">
          <h3 className="text-xl font-black text-black mb-4">Week Summary</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600 font-bold">Total Sales</span>
              <span className="text-orange-500 font-black">KES {data?.week.sales || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 font-bold">Daily Average</span>
              <span className="text-black font-black">KES {data?.week.avg_daily.toFixed(0) || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 font-bold">Low Stock Items</span>
              <span className="text-red-500 font-black">{data?.inventory.low_stock_items || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 font-bold">Credit Customers</span>
              <span className="text-black font-black">{data?.credit.customers || 0}</span>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
