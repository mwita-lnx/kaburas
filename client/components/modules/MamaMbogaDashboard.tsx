'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '../layout/DashboardLayout';
import { useAuth } from '@/context/AuthContext';

interface DashboardData {
  today: {
    spent: number;
    revenue: number;
    profit: number;
    wastage: number;
  };
  week: {
    spent: number;
    revenue: number;
    profit: number;
    wastage: number;
    avg_daily_revenue: number;
  };
  wastage_percentage: number;
}

export default function MamaMbogaDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/mboga/dashboard', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const result = await response.json();
        setData(result);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title={`${user?.business.name} - Mama Mboga`}>
        <div className="text-center text-gray-400">Loading...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title={`${user?.business.name} - Mama Mboga`}>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl border-2 border-orange-500/20 hover:border-orange-500/50 transition-all group">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-gray-600">Today's Revenue</p>
              <h3 className="text-3xl font-black text-orange-500 mt-2">KES {data?.today.revenue || 0}</h3>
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
              <p className="text-sm font-bold text-gray-600">Today's Spending</p>
              <h3 className="text-3xl font-black text-black mt-2">KES {data?.today.spent || 0}</h3>
            </div>
            <svg className="w-10 h-10 text-orange-500 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border-2 border-orange-500/20 hover:border-orange-500/50 transition-all group">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-gray-600">Wastage Rate</p>
              <h3 className="text-3xl font-black text-orange-500 mt-2">{data?.wastage_percentage.toFixed(1) || 0}%</h3>
            </div>
            <svg className="w-10 h-10 text-orange-500 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border-2 border-orange-500/20">
          <h3 className="text-xl font-black text-black mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button className="w-full bg-orange-500 text-white py-3 rounded-lg font-bold hover:bg-orange-400 transition-all shadow-lg shadow-orange-500/30">
              + Record Purchase
            </button>
            <button className="w-full bg-white border-2 border-orange-500 text-orange-500 py-3 rounded-lg font-bold hover:bg-orange-50 transition-all">
              + Record Sale
            </button>
            <button className="w-full bg-white border-2 border-gray-300 text-black py-3 rounded-lg font-bold hover:bg-gray-50 transition-all">
              + Record Wastage
            </button>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border-2 border-orange-500/20">
          <h3 className="text-xl font-black text-black mb-4">Week Summary</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center pb-3 border-b border-gray-200">
              <span className="text-gray-600 font-bold">Total Revenue</span>
              <span className="text-black font-black">KES {data?.week.revenue || 0}</span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-gray-200">
              <span className="text-gray-600 font-bold">Total Profit</span>
              <span className="text-black font-black">KES {data?.week.profit || 0}</span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-gray-200">
              <span className="text-gray-600 font-bold">Total Wastage</span>
              <span className="text-orange-500 font-black">KES {data?.week.wastage || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 font-bold">Daily Average</span>
              <span className="text-black font-black">KES {data?.week.avg_daily_revenue.toFixed(0) || 0}</span>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
