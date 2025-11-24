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

interface Cow {
  _id: string;
  cow_id: string;
  name: string;
  breed: string;
  date_of_birth: string;
  health_status: string;
  is_active: boolean;
}

interface Production {
  _id: string;
  date: string;
  morning_collection: number;
  evening_collection: number;
  total_liters: number;
  quality_grade: string;
  profit_margin: number;
}

export default function DairyDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'cows' | 'production'>('dashboard');

  // Cows state
  const [cows, setCows] = useState<Cow[]>([]);
  const [showCowForm, setShowCowForm] = useState(false);
  const [editingCow, setEditingCow] = useState<Cow | null>(null);

  // Production state
  const [production, setProduction] = useState<Production[]>([]);
  const [showProductionForm, setShowProductionForm] = useState(false);

  // Form states
  const [cowForm, setCowForm] = useState({
    cow_id: '',
    name: '',
    breed: '',
    date_of_birth: '',
    purchase_date: '',
    purchase_price: '',
    health_status: 'healthy',
    notes: ''
  });

  const [productionForm, setProductionForm] = useState({
    date: new Date().toISOString().split('T')[0],
    morning_collection: '',
    evening_collection: '',
    quality_grade: 'A',
    rejected: '0',
    notes: ''
  });

  useEffect(() => {
    fetchDashboard();
  }, []);

  useEffect(() => {
    if (activeTab === 'cows') {
      fetchCows();
    } else if (activeTab === 'production') {
      fetchProduction();
    }
  }, [activeTab]);

  const fetchDashboard = async () => {
    const response = await api.getDairyDashboard();
    if (response.data) {
      setData(response.data);
    }
    setLoading(false);
  };

  const fetchCows = async () => {
    const response = await api.getDairyCows();
    if (response.data) {
      setCows(response.data.cows || []);
    }
  };

  const fetchProduction = async () => {
    const response = await api.getDairyProduction(30);
    if (response.data) {
      setProduction(response.data.records || []);
    }
  };

  const handleAddCow = async (e: React.FormEvent) => {
    e.preventDefault();
    const response = await api.addDairyCow(cowForm);
    if (response.data) {
      alert('Cow added successfully!');
      setShowCowForm(false);
      setCowForm({
        cow_id: '',
        name: '',
        breed: '',
        date_of_birth: '',
        purchase_date: '',
        purchase_price: '',
        health_status: 'healthy',
        notes: ''
      });
      fetchCows();
    } else {
      alert(response.error || 'Failed to add cow');
    }
  };

  const handleUpdateCow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCow) return;

    const response = await api.updateDairyCow(editingCow._id, cowForm);
    if (response.data) {
      alert('Cow updated successfully!');
      setEditingCow(null);
      setShowCowForm(false);
      setCowForm({
        cow_id: '',
        name: '',
        breed: '',
        date_of_birth: '',
        purchase_date: '',
        purchase_price: '',
        health_status: 'healthy',
        notes: ''
      });
      fetchCows();
    } else {
      alert(response.error || 'Failed to update cow');
    }
  };

  const handleEditCow = (cow: Cow) => {
    setEditingCow(cow);
    setCowForm({
      cow_id: cow.cow_id,
      name: cow.name,
      breed: cow.breed,
      date_of_birth: cow.date_of_birth.split('T')[0],
      purchase_date: '',
      purchase_price: '',
      health_status: cow.health_status,
      notes: ''
    });
    setShowCowForm(true);
  };

  const handleAddProduction = async (e: React.FormEvent) => {
    e.preventDefault();
    const response = await api.recordDairyProduction({
      ...productionForm,
      morning_collection: parseFloat(productionForm.morning_collection),
      evening_collection: parseFloat(productionForm.evening_collection),
      rejected: parseFloat(productionForm.rejected)
    });

    if (response.data) {
      alert('Production recorded successfully!');
      setShowProductionForm(false);
      setProductionForm({
        date: new Date().toISOString().split('T')[0],
        morning_collection: '',
        evening_collection: '',
        quality_grade: 'A',
        rejected: '0',
        notes: ''
      });
      fetchProduction();
      fetchDashboard();
    } else {
      alert(response.error || 'Failed to record production');
    }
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
      {/* Tab Navigation */}
      <div className="mb-6 flex space-x-2 border-b-2 border-gray-200">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`px-6 py-3 font-bold transition-all ${
            activeTab === 'dashboard'
              ? 'border-b-4 border-orange-500 text-orange-500'
              : 'text-gray-600 hover:text-orange-500'
          }`}
        >
          Dashboard
        </button>
        <button
          onClick={() => setActiveTab('cows')}
          className={`px-6 py-3 font-bold transition-all ${
            activeTab === 'cows'
              ? 'border-b-4 border-orange-500 text-orange-500'
              : 'text-gray-600 hover:text-orange-500'
          }`}
        >
          Cow Management
        </button>
        <button
          onClick={() => setActiveTab('production')}
          className={`px-6 py-3 font-bold transition-all ${
            activeTab === 'production'
              ? 'border-b-4 border-orange-500 text-orange-500'
              : 'text-gray-600 hover:text-orange-500'
          }`}
        >
          Production Records
        </button>
      </div>

      {/* Dashboard Tab */}
      {activeTab === 'dashboard' && (
        <>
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
                  <h3 className="text-3xl font-black text-black mt-2">{data?.week.avg_daily?.toFixed(1) || 0} L</h3>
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
                <button
                  onClick={() => {
                    setActiveTab('production');
                    setShowProductionForm(true);
                  }}
                  className="w-full px-4 py-3 bg-orange-500 text-black rounded-lg font-bold hover:bg-orange-400 transition-all"
                >
                  Record Today's Production
                </button>
                <button
                  onClick={() => {
                    setActiveTab('cows');
                    setShowCowForm(true);
                  }}
                  className="w-full px-4 py-3 border-2 border-orange-500/50 text-black rounded-lg font-bold hover:bg-orange-50 transition-all"
                >
                  Add New Cow
                </button>
                <button
                  onClick={() => setActiveTab('production')}
                  className="w-full px-4 py-3 border-2 border-orange-500/50 text-black rounded-lg font-bold hover:bg-orange-50 transition-all"
                >
                  View Production Records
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
                  <span className="text-black font-black">{data?.week.avg_daily?.toFixed(1) || 0} L</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Cows Tab */}
      {activeTab === 'cows' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-black text-black">Cow Management</h2>
            <button
              onClick={() => {
                setEditingCow(null);
                setCowForm({
                  cow_id: '',
                  name: '',
                  breed: '',
                  date_of_birth: '',
                  purchase_date: '',
                  purchase_price: '',
                  health_status: 'healthy',
                  notes: ''
                });
                setShowCowForm(true);
              }}
              className="px-6 py-3 bg-orange-500 text-black rounded-lg font-bold hover:bg-orange-400 transition-all"
            >
              + Add New Cow
            </button>
          </div>

          {/* Cow Form Modal */}
          {showCowForm && (
            <div className="bg-white p-6 rounded-xl border-2 border-orange-500/20">
              <h3 className="text-xl font-black text-black mb-4">
                {editingCow ? 'Edit Cow' : 'Add New Cow'}
              </h3>
              <form onSubmit={editingCow ? handleUpdateCow : handleAddCow} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Cow ID *</label>
                  <input
                    type="text"
                    required
                    disabled={!!editingCow}
                    value={cowForm.cow_id}
                    onChange={(e) => setCowForm({ ...cowForm, cow_id: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="e.g., COW001"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Name *</label>
                  <input
                    type="text"
                    required
                    value={cowForm.name}
                    onChange={(e) => setCowForm({ ...cowForm, name: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="e.g., Daisy"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Breed *</label>
                  <input
                    type="text"
                    required
                    value={cowForm.breed}
                    onChange={(e) => setCowForm({ ...cowForm, breed: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="e.g., Friesian"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Date of Birth *</label>
                  <input
                    type="date"
                    required
                    value={cowForm.date_of_birth}
                    onChange={(e) => setCowForm({ ...cowForm, date_of_birth: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                  />
                </div>
                {!editingCow && (
                  <>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Purchase Date</label>
                      <input
                        type="date"
                        value={cowForm.purchase_date}
                        onChange={(e) => setCowForm({ ...cowForm, purchase_date: e.target.value })}
                        className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Purchase Price (KES)</label>
                      <input
                        type="number"
                        value={cowForm.purchase_price}
                        onChange={(e) => setCowForm({ ...cowForm, purchase_price: e.target.value })}
                        className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                        placeholder="0"
                      />
                    </div>
                  </>
                )}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Health Status *</label>
                  <select
                    required
                    value={cowForm.health_status}
                    onChange={(e) => setCowForm({ ...cowForm, health_status: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                  >
                    <option value="healthy">Healthy</option>
                    <option value="sick">Sick</option>
                    <option value="pregnant">Pregnant</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-gray-700 mb-2">Notes</label>
                  <textarea
                    value={cowForm.notes}
                    onChange={(e) => setCowForm({ ...cowForm, notes: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    rows={3}
                    placeholder="Additional notes..."
                  />
                </div>
                <div className="md:col-span-2 flex space-x-3">
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-orange-500 text-black rounded-lg font-bold hover:bg-orange-400 transition-all"
                  >
                    {editingCow ? 'Update Cow' : 'Add Cow'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowCowForm(false);
                      setEditingCow(null);
                    }}
                    className="flex-1 px-6 py-3 border-2 border-gray-300 text-black rounded-lg font-bold hover:bg-gray-50 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Cows Table */}
          <div className="bg-white rounded-xl border-2 border-orange-500/20 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-orange-500">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Cow ID</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Name</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Breed</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Date of Birth</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Health Status</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {cows.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                        No cows registered yet. Add your first cow to get started!
                      </td>
                    </tr>
                  ) : (
                    cows.map((cow) => (
                      <tr key={cow._id} className="border-t border-gray-200 hover:bg-orange-50/50">
                        <td className="px-6 py-4 text-sm font-bold text-black">{cow.cow_id}</td>
                        <td className="px-6 py-4 text-sm text-gray-800">{cow.name}</td>
                        <td className="px-6 py-4 text-sm text-gray-800">{cow.breed}</td>
                        <td className="px-6 py-4 text-sm text-gray-800">
                          {new Date(cow.date_of_birth).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                            cow.health_status === 'healthy' ? 'bg-green-100 text-green-800' :
                            cow.health_status === 'sick' ? 'bg-red-100 text-red-800' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {cow.health_status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                            cow.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {cow.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => handleEditCow(cow)}
                            className="px-4 py-2 bg-orange-500 text-black rounded-lg text-sm font-bold hover:bg-orange-400 transition-all"
                          >
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Production Tab */}
      {activeTab === 'production' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-black text-black">Production Records</h2>
            <button
              onClick={() => setShowProductionForm(true)}
              className="px-6 py-3 bg-orange-500 text-black rounded-lg font-bold hover:bg-orange-400 transition-all"
            >
              + Record Production
            </button>
          </div>

          {/* Production Form Modal */}
          {showProductionForm && (
            <div className="bg-white p-6 rounded-xl border-2 border-orange-500/20">
              <h3 className="text-xl font-black text-black mb-4">Record Daily Production</h3>
              <form onSubmit={handleAddProduction} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Date *</label>
                  <input
                    type="date"
                    required
                    value={productionForm.date}
                    onChange={(e) => setProductionForm({ ...productionForm, date: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Quality Grade *</label>
                  <select
                    required
                    value={productionForm.quality_grade}
                    onChange={(e) => setProductionForm({ ...productionForm, quality_grade: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                  >
                    <option value="A">Grade A</option>
                    <option value="B">Grade B</option>
                    <option value="C">Grade C</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Morning Collection (Liters) *</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={productionForm.morning_collection}
                    onChange={(e) => setProductionForm({ ...productionForm, morning_collection: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="0.0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Evening Collection (Liters) *</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={productionForm.evening_collection}
                    onChange={(e) => setProductionForm({ ...productionForm, evening_collection: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="0.0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Rejected (Liters)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={productionForm.rejected}
                    onChange={(e) => setProductionForm({ ...productionForm, rejected: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="0.0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Total</label>
                  <input
                    type="text"
                    disabled
                    value={`${(parseFloat(productionForm.morning_collection || '0') + parseFloat(productionForm.evening_collection || '0')).toFixed(1)} L`}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg bg-gray-100 text-gray-700 font-bold"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-gray-700 mb-2">Notes</label>
                  <textarea
                    value={productionForm.notes}
                    onChange={(e) => setProductionForm({ ...productionForm, notes: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    rows={3}
                    placeholder="Additional notes..."
                  />
                </div>
                <div className="md:col-span-2 flex space-x-3">
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-orange-500 text-black rounded-lg font-bold hover:bg-orange-400 transition-all"
                  >
                    Record Production
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowProductionForm(false)}
                    className="flex-1 px-6 py-3 border-2 border-gray-300 text-black rounded-lg font-bold hover:bg-gray-50 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Production Table */}
          <div className="bg-white rounded-xl border-2 border-orange-500/20 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-orange-500">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Date</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Morning (L)</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Evening (L)</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Total (L)</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Quality</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Profit Margin</th>
                  </tr>
                </thead>
                <tbody>
                  {production.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                        No production records yet. Start recording your daily production!
                      </td>
                    </tr>
                  ) : (
                    production.map((record) => (
                      <tr key={record._id} className="border-t border-gray-200 hover:bg-orange-50/50">
                        <td className="px-6 py-4 text-sm font-bold text-black">
                          {new Date(record.date).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-800">{record.morning_collection}</td>
                        <td className="px-6 py-4 text-sm text-gray-800">{record.evening_collection}</td>
                        <td className="px-6 py-4 text-sm font-bold text-black">{record.total_liters}</td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                            record.quality_grade === 'A' ? 'bg-green-100 text-green-800' :
                            record.quality_grade === 'B' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            Grade {record.quality_grade}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-800">
                          {record.profit_margin ? `${record.profit_margin.toFixed(1)}%` : 'N/A'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
