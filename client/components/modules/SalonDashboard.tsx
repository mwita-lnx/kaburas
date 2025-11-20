'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '../layout/DashboardLayout';
import { useAuth } from '@/context/AuthContext';

interface DashboardData {
  today: {
    revenue: number;
    services: number;
    appointments: number;
    pending_appointments: number;
  };
  week: {
    revenue: number;
    services: number;
    appointments: number;
    avg_daily_revenue: number;
  };
  staff: {
    active_count: number;
  };
}

export default function SalonDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try:
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/salon/dashboard', {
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
      <DashboardLayout title={`${user?.business.name} - Salon`}>
        <div className="text-center text-gray-400">Loading...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title={`${user?.business.name} - Salon`}>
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
              <p className="text-sm font-bold text-gray-600">Today's Services</p>
              <h3 className="text-3xl font-black text-black mt-2">{data?.today.services || 0}</h3>
            </div>
            <svg className="w-10 h-10 text-orange-500 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border-2 border-orange-500/20 hover:border-orange-500/50 transition-all group">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-gray-600">Appointments</p>
              <h3 className="text-3xl font-black text-black mt-2">{data?.today.appointments || 0}</h3>
              <p className="text-xs text-orange-500 font-bold mt-1">{data?.today.pending_appointments || 0} pending</p>
            </div>
            <svg className="w-10 h-10 text-orange-500 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border-2 border-orange-500/20 hover:border-orange-500/50 transition-all group">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-gray-600">Active Staff</p>
              <h3 className="text-3xl font-black text-black mt-2">{data?.staff.active_count || 0}</h3>
            </div>
            <svg className="w-10 h-10 text-orange-500 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border-2 border-orange-500/20">
          <h3 className="text-xl font-black text-black mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button className="w-full bg-orange-500 text-white py-3 rounded-lg font-bold hover:bg-orange-400 transition-all shadow-lg shadow-orange-500/30">
              + New Appointment
            </button>
            <button className="w-full bg-white border-2 border-orange-500 text-orange-500 py-3 rounded-lg font-bold hover:bg-orange-50 transition-all">
              + Record Service
            </button>
            <button className="w-full bg-white border-2 border-gray-300 text-black py-3 rounded-lg font-bold hover:bg-gray-50 transition-all">
              Manage Services
            </button>
            <button className="w-full bg-white border-2 border-gray-300 text-black py-3 rounded-lg font-bold hover:bg-gray-50 transition-all">
              Manage Staff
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
              <span className="text-gray-600 font-bold">Total Services</span>
              <span className="text-black font-black">{data?.week.services || 0}</span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-gray-200">
              <span className="text-gray-600 font-bold">Appointments</span>
              <span className="text-black font-black">{data?.week.appointments || 0}</span>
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
