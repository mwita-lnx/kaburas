'use client';

import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { useEffect, useState } from 'react';
import DashboardLayout from '../layout/DashboardLayout';

interface DashboardData {
  today: {
    production: number;
    revenue: number;
  };
  week: {
    production: number;
    avg_daily: number;
    revenue: number;
  };
  cows: {
    active: number;
  };
}

export default function DairyDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    const response = await api.request('/dairy/dashboard');
    if (response.data) {
      setData(response.data);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <DashboardLayout title="Dairy Dashboard">
        <div className="text-center text-gray-400">Loading...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title={`${user?.business.name} - Dairy Farm`}>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl border-2 border-orange-500/20 hover:border-orange-500/50 transition-all group">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-gray-600">Today's Production</p>
              <h3 className="text-3xl font-black text-black mt-2">{data?.today.production || 0} L</h3>
            </div>
            <svg className="w-10 h-10 text-orange-500 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
        </div>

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
              <p className="text-sm font-bold text-gray-600">Active Cows</p>
              <h3 className="text-3xl font-black text-black mt-2">{data?.cows.active || 0}</h3>
            </div>
            <svg className="w-10 h-10 text-orange-500 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border-2 border-orange-500/20 hover:border-orange-500/50 transition-all group">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-gray-600">Weekly Avg</p>
              <h3 className="text-3xl font-black text-black mt-2">{data?.week.avg_daily.toFixed(1) || 0} L</h3>
            </div>
            <svg className="w-10 h-10 text-orange-500 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border-2 border-orange-500/20">
          <h3 className="text-xl font-black text-black mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button className="w-full px-4 py-3 bg-orange-500 text-black rounded-lg font-bold hover:bg-orange-400 transition-all">
              Record Today's Production
            </button>
            <button className="w-full px-4 py-3 border-2 border-orange-500/50 text-black rounded-lg font-bold hover:bg-orange-50 transition-all">
              Add New Cow
            </button>
            <button className="w-full px-4 py-3 border-2 border-orange-500/50 text-black rounded-lg font-bold hover:bg-orange-50 transition-all">
              View Analytics
            </button>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border-2 border-orange-500/20">
          <h3 className="text-xl font-black text-black mb-4">Week Summary</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600 font-bold">Total Production</span>
              <span className="text-black font-black">{data?.week.production || 0} L</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 font-bold">Total Revenue</span>
              <span className="text-orange-500 font-black">KES {data?.week.revenue || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 font-bold">Daily Average</span>
              <span className="text-black font-black">{data?.week.avg_daily.toFixed(1) || 0} L</span>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
