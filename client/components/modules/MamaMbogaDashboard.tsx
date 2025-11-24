'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '../layout/DashboardLayout';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';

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

interface Purchase {
  _id: string;
  date: string;
  items: any[];
  total_cost: number;
  market: string;
}

interface Sale {
  _id: string;
  date: string;
  items: any[];
  total_revenue: number;
  profit: number;
  profit_margin: number;
  customer_count: number;
}

interface Wastage {
  _id: string;
  date: string;
  item_name: string;
  quantity: number;
  unit: string;
  estimated_loss: number;
  reason: string;
}

export default function MamaMbogaDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'purchases' | 'sales' | 'wastage'>('dashboard');

  // State for each section
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [wastage, setWastage] = useState<Wastage[]>([]);

  // Form visibility
  const [showPurchaseForm, setShowPurchaseForm] = useState(false);
  const [showSaleForm, setShowSaleForm] = useState(false);
  const [showWastageForm, setShowWastageForm] = useState(false);

  // Form states
  const [purchaseForm, setPurchaseForm] = useState({
    date: new Date().toISOString().split('T')[0],
    market: '',
    items: [{ name: '', category: 'vegetables', quantity: '', unit: 'kg', unit_price: '', supplier: '', quality: 'good' }],
    notes: ''
  });

  const [saleForm, setSaleForm] = useState({
    date: new Date().toISOString().split('T')[0],
    items: [{ name: '', quantity_sold: '', unit: 'kg', buying_price: '', selling_price: '' }],
    customer_count: '',
    notes: ''
  });

  const [wastageForm, setWastageForm] = useState({
    date: new Date().toISOString().split('T')[0],
    item_name: '',
    quantity: '',
    unit: 'kg',
    estimated_loss: '',
    reason: 'spoilage',
    notes: ''
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    if (activeTab === 'purchases') {
      fetchPurchases();
    } else if (activeTab === 'sales') {
      fetchSales();
    } else if (activeTab === 'wastage') {
      fetchWastage();
    }
  }, [activeTab]);

  const fetchDashboardData = async () => {
    const response = await api.getMbogaDashboard();
    if (response.data) {
      setData(response.data);
    }
    setLoading(false);
  };

  const fetchPurchases = async () => {
    const response = await api.getMbogaPurchases(30);
    if (response.data) {
      setPurchases(response.data.purchases || []);
    }
  };

  const fetchSales = async () => {
    const response = await api.getMbogaSales(30);
    if (response.data) {
      setSales(response.data.sales || []);
    }
  };

  const fetchWastage = async () => {
    const response = await api.getMbogaWastage(30);
    if (response.data) {
      setWastage(response.data.wastage || []);
    }
  };

  const handleAddPurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    const response = await api.recordMbogaPurchase(purchaseForm);
    if (response.data) {
      alert('Purchase recorded successfully!');
      setShowPurchaseForm(false);
      resetPurchaseForm();
      fetchPurchases();
      fetchDashboardData();
    } else {
      alert(response.error || 'Failed to record purchase');
    }
  };

  const handleAddSale = async (e: React.FormEvent) => {
    e.preventDefault();
    const response = await api.recordMbogaSale(saleForm);
    if (response.data) {
      alert('Sale recorded successfully!');
      setShowSaleForm(false);
      resetSaleForm();
      fetchSales();
      fetchDashboardData();
    } else {
      alert(response.error || 'Failed to record sale');
    }
  };

  const handleAddWastage = async (e: React.FormEvent) => {
    e.preventDefault();
    const response = await api.recordMbogaWastage(wastageForm);
    if (response.data) {
      alert('Wastage recorded successfully!');
      setShowWastageForm(false);
      resetWastageForm();
      fetchWastage();
      fetchDashboardData();
    } else {
      alert(response.error || 'Failed to record wastage');
    }
  };

  const resetPurchaseForm = () => {
    setPurchaseForm({
      date: new Date().toISOString().split('T')[0],
      market: '',
      items: [{ name: '', category: 'vegetables', quantity: '', unit: 'kg', unit_price: '', supplier: '', quality: 'good' }],
      notes: ''
    });
  };

  const resetSaleForm = () => {
    setSaleForm({
      date: new Date().toISOString().split('T')[0],
      items: [{ name: '', quantity_sold: '', unit: 'kg', buying_price: '', selling_price: '' }],
      customer_count: '',
      notes: ''
    });
  };

  const resetWastageForm = () => {
    setWastageForm({
      date: new Date().toISOString().split('T')[0],
      item_name: '',
      quantity: '',
      unit: 'kg',
      estimated_loss: '',
      reason: 'spoilage',
      notes: ''
    });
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
          onClick={() => setActiveTab('purchases')}
          className={`px-6 py-3 font-bold transition-all ${
            activeTab === 'purchases'
              ? 'border-b-4 border-orange-500 text-orange-500'
              : 'text-gray-600 hover:text-orange-500'
          }`}
        >
          Purchases
        </button>
        <button
          onClick={() => setActiveTab('sales')}
          className={`px-6 py-3 font-bold transition-all ${
            activeTab === 'sales'
              ? 'border-b-4 border-orange-500 text-orange-500'
              : 'text-gray-600 hover:text-orange-500'
          }`}
        >
          Sales
        </button>
        <button
          onClick={() => setActiveTab('wastage')}
          className={`px-6 py-3 font-bold transition-all ${
            activeTab === 'wastage'
              ? 'border-b-4 border-orange-500 text-orange-500'
              : 'text-gray-600 hover:text-orange-500'
          }`}
        >
          Wastage
        </button>
      </div>

      {/* Dashboard Tab */}
      {activeTab === 'dashboard' && (
        <>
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
                  <h3 className="text-3xl font-black text-orange-500 mt-2">{data?.wastage_percentage?.toFixed(1) || 0}%</h3>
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
                <button
                  onClick={() => {
                    setActiveTab('purchases');
                    setShowPurchaseForm(true);
                  }}
                  className="w-full bg-orange-500 text-white py-3 rounded-lg font-bold hover:bg-orange-400 transition-all shadow-lg shadow-orange-500/30"
                >
                  + Record Purchase
                </button>
                <button
                  onClick={() => {
                    setActiveTab('sales');
                    setShowSaleForm(true);
                  }}
                  className="w-full bg-white border-2 border-orange-500 text-orange-500 py-3 rounded-lg font-bold hover:bg-orange-50 transition-all"
                >
                  + Record Sale
                </button>
                <button
                  onClick={() => {
                    setActiveTab('wastage');
                    setShowWastageForm(true);
                  }}
                  className="w-full bg-white border-2 border-gray-300 text-black py-3 rounded-lg font-bold hover:bg-gray-50 transition-all"
                >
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
                  <span className="text-black font-black">KES {data?.week.avg_daily_revenue?.toFixed(0) || 0}</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Purchases Tab */}
      {activeTab === 'purchases' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-black text-black">Purchase Records</h2>
            <button
              onClick={() => setShowPurchaseForm(true)}
              className="px-6 py-3 bg-orange-500 text-black rounded-lg font-bold hover:bg-orange-400 transition-all"
            >
              + Record Purchase
            </button>
          </div>

          {/* Purchase Form */}
          {showPurchaseForm && (
            <div className="bg-white p-6 rounded-xl border-2 border-orange-500/20">
              <h3 className="text-xl font-black text-black mb-4">Record Daily Purchase</h3>
              <form onSubmit={handleAddPurchase} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Date *</label>
                    <input
                      type="date"
                      required
                      value={purchaseForm.date}
                      onChange={(e) => setPurchaseForm({ ...purchaseForm, date: e.target.value })}
                      className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Market/Location</label>
                    <input
                      type="text"
                      value={purchaseForm.market}
                      onChange={(e) => setPurchaseForm({ ...purchaseForm, market: e.target.value })}
                      className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                      placeholder="e.g., Gikomba Market"
                    />
                  </div>
                </div>

                {/* Item Fields */}
                <div className="space-y-3">
                  <label className="block text-sm font-bold text-gray-700">Items Purchased</label>
                  {purchaseForm.items.map((item, index) => (
                    <div key={index} className="grid grid-cols-2 md:grid-cols-4 gap-3 p-3 bg-gray-50 rounded-lg">
                      <input
                        type="text"
                        required
                        value={item.name}
                        onChange={(e) => {
                          const newItems = [...purchaseForm.items];
                          newItems[index].name = e.target.value;
                          setPurchaseForm({ ...purchaseForm, items: newItems });
                        }}
                        className="px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                        placeholder="Item name"
                      />
                      <input
                        type="number"
                        step="0.1"
                        required
                        value={item.quantity}
                        onChange={(e) => {
                          const newItems = [...purchaseForm.items];
                          newItems[index].quantity = e.target.value;
                          setPurchaseForm({ ...purchaseForm, items: newItems });
                        }}
                        className="px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                        placeholder="Quantity"
                      />
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={item.unit_price}
                        onChange={(e) => {
                          const newItems = [...purchaseForm.items];
                          newItems[index].unit_price = e.target.value;
                          setPurchaseForm({ ...purchaseForm, items: newItems });
                        }}
                        className="px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                        placeholder="Price per unit"
                      />
                      <div className="text-sm font-bold text-gray-700 flex items-center">
                        Total: KES {(parseFloat(item.quantity || '0') * parseFloat(item.unit_price || '0')).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Notes</label>
                  <textarea
                    value={purchaseForm.notes}
                    onChange={(e) => setPurchaseForm({ ...purchaseForm, notes: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    rows={2}
                    placeholder="Additional notes..."
                  />
                </div>

                <div className="flex space-x-3">
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-orange-500 text-black rounded-lg font-bold hover:bg-orange-400 transition-all"
                  >
                    Record Purchase
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPurchaseForm(false)}
                    className="flex-1 px-6 py-3 border-2 border-gray-300 text-black rounded-lg font-bold hover:bg-gray-50 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Purchases Table */}
          <div className="bg-white rounded-xl border-2 border-orange-500/20 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-orange-500">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Date</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Market</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Items</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Total Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {purchases.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                        No purchase records yet. Start recording your daily purchases!
                      </td>
                    </tr>
                  ) : (
                    purchases.map((purchase) => (
                      <tr key={purchase._id} className="border-t border-gray-200 hover:bg-orange-50/50">
                        <td className="px-6 py-4 text-sm font-bold text-black">
                          {new Date(purchase.date).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-800">{purchase.market || 'N/A'}</td>
                        <td className="px-6 py-4 text-sm text-gray-800">{purchase.items?.length || 0} items</td>
                        <td className="px-6 py-4 text-sm font-bold text-orange-500">KES {purchase.total_cost}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Sales Tab */}
      {activeTab === 'sales' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-black text-black">Sales Records</h2>
            <button
              onClick={() => setShowSaleForm(true)}
              className="px-6 py-3 bg-orange-500 text-black rounded-lg font-bold hover:bg-orange-400 transition-all"
            >
              + Record Sale
            </button>
          </div>

          {/* Sale Form */}
          {showSaleForm && (
            <div className="bg-white p-6 rounded-xl border-2 border-orange-500/20">
              <h3 className="text-xl font-black text-black mb-4">Record Daily Sale</h3>
              <form onSubmit={handleAddSale} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Date *</label>
                    <input
                      type="date"
                      required
                      value={saleForm.date}
                      onChange={(e) => setSaleForm({ ...saleForm, date: e.target.value })}
                      className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Customer Count</label>
                    <input
                      type="number"
                      value={saleForm.customer_count}
                      onChange={(e) => setSaleForm({ ...saleForm, customer_count: e.target.value })}
                      className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                      placeholder="Number of customers"
                    />
                  </div>
                </div>

                {/* Item Fields */}
                <div className="space-y-3">
                  <label className="block text-sm font-bold text-gray-700">Items Sold</label>
                  {saleForm.items.map((item, index) => (
                    <div key={index} className="grid grid-cols-2 md:grid-cols-5 gap-3 p-3 bg-gray-50 rounded-lg">
                      <input
                        type="text"
                        required
                        value={item.name}
                        onChange={(e) => {
                          const newItems = [...saleForm.items];
                          newItems[index].name = e.target.value;
                          setSaleForm({ ...saleForm, items: newItems });
                        }}
                        className="px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                        placeholder="Item name"
                      />
                      <input
                        type="number"
                        step="0.1"
                        required
                        value={item.quantity_sold}
                        onChange={(e) => {
                          const newItems = [...saleForm.items];
                          newItems[index].quantity_sold = e.target.value;
                          setSaleForm({ ...saleForm, items: newItems });
                        }}
                        className="px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                        placeholder="Quantity"
                      />
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={item.buying_price}
                        onChange={(e) => {
                          const newItems = [...saleForm.items];
                          newItems[index].buying_price = e.target.value;
                          setSaleForm({ ...saleForm, items: newItems });
                        }}
                        className="px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                        placeholder="Buy price"
                      />
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={item.selling_price}
                        onChange={(e) => {
                          const newItems = [...saleForm.items];
                          newItems[index].selling_price = e.target.value;
                          setSaleForm({ ...saleForm, items: newItems });
                        }}
                        className="px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                        placeholder="Sell price"
                      />
                      <div className="text-sm font-bold text-gray-700 flex items-center">
                        Profit: KES {((parseFloat(item.selling_price || '0') - parseFloat(item.buying_price || '0')) * parseFloat(item.quantity_sold || '0')).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Notes</label>
                  <textarea
                    value={saleForm.notes}
                    onChange={(e) => setSaleForm({ ...saleForm, notes: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    rows={2}
                    placeholder="Additional notes..."
                  />
                </div>

                <div className="flex space-x-3">
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-orange-500 text-black rounded-lg font-bold hover:bg-orange-400 transition-all"
                  >
                    Record Sale
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSaleForm(false)}
                    className="flex-1 px-6 py-3 border-2 border-gray-300 text-black rounded-lg font-bold hover:bg-gray-50 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Sales Table */}
          <div className="bg-white rounded-xl border-2 border-orange-500/20 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-orange-500">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Date</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Items</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Revenue</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Profit</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Margin</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                        No sales records yet. Start recording your daily sales!
                      </td>
                    </tr>
                  ) : (
                    sales.map((sale) => (
                      <tr key={sale._id} className="border-t border-gray-200 hover:bg-orange-50/50">
                        <td className="px-6 py-4 text-sm font-bold text-black">
                          {new Date(sale.date).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-800">{sale.items?.length || 0} items</td>
                        <td className="px-6 py-4 text-sm font-bold text-orange-500">KES {sale.total_revenue}</td>
                        <td className="px-6 py-4 text-sm text-gray-800">KES {sale.profit}</td>
                        <td className="px-6 py-4 text-sm text-gray-800">{sale.profit_margin?.toFixed(1)}%</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Wastage Tab */}
      {activeTab === 'wastage' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-black text-black">Wastage Records</h2>
            <button
              onClick={() => setShowWastageForm(true)}
              className="px-6 py-3 bg-orange-500 text-black rounded-lg font-bold hover:bg-orange-400 transition-all"
            >
              + Record Wastage
            </button>
          </div>

          {/* Wastage Form */}
          {showWastageForm && (
            <div className="bg-white p-6 rounded-xl border-2 border-orange-500/20">
              <h3 className="text-xl font-black text-black mb-4">Record Wastage</h3>
              <form onSubmit={handleAddWastage} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Date *</label>
                  <input
                    type="date"
                    required
                    value={wastageForm.date}
                    onChange={(e) => setWastageForm({ ...wastageForm, date: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Item Name *</label>
                  <input
                    type="text"
                    required
                    value={wastageForm.item_name}
                    onChange={(e) => setWastageForm({ ...wastageForm, item_name: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="e.g., Tomatoes"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Quantity *</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={wastageForm.quantity}
                    onChange={(e) => setWastageForm({ ...wastageForm, quantity: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="0.0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Unit</label>
                  <select
                    value={wastageForm.unit}
                    onChange={(e) => setWastageForm({ ...wastageForm, unit: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                  >
                    <option value="kg">Kilograms</option>
                    <option value="pcs">Pieces</option>
                    <option value="bundles">Bundles</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Estimated Loss (KES) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={wastageForm.estimated_loss}
                    onChange={(e) => setWastageForm({ ...wastageForm, estimated_loss: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Reason *</label>
                  <select
                    required
                    value={wastageForm.reason}
                    onChange={(e) => setWastageForm({ ...wastageForm, reason: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                  >
                    <option value="spoilage">Spoilage</option>
                    <option value="damage">Damage</option>
                    <option value="expired">Expired</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-gray-700 mb-2">Notes</label>
                  <textarea
                    value={wastageForm.notes}
                    onChange={(e) => setWastageForm({ ...wastageForm, notes: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    rows={2}
                    placeholder="Additional notes..."
                  />
                </div>
                <div className="md:col-span-2 flex space-x-3">
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-orange-500 text-black rounded-lg font-bold hover:bg-orange-400 transition-all"
                  >
                    Record Wastage
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowWastageForm(false)}
                    className="flex-1 px-6 py-3 border-2 border-gray-300 text-black rounded-lg font-bold hover:bg-gray-50 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Wastage Table */}
          <div className="bg-white rounded-xl border-2 border-orange-500/20 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-orange-500">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Date</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Item</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Quantity</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Loss</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Reason</th>
                  </tr>
                </thead>
                <tbody>
                  {wastage.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                        No wastage records yet.
                      </td>
                    </tr>
                  ) : (
                    wastage.map((record) => (
                      <tr key={record._id} className="border-t border-gray-200 hover:bg-orange-50/50">
                        <td className="px-6 py-4 text-sm font-bold text-black">
                          {new Date(record.date).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-800">{record.item_name}</td>
                        <td className="px-6 py-4 text-sm text-gray-800">{record.quantity} {record.unit}</td>
                        <td className="px-6 py-4 text-sm font-bold text-red-500">KES {record.estimated_loss}</td>
                        <td className="px-6 py-4">
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800">
                            {record.reason}
                          </span>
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
