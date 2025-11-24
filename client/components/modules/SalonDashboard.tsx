'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '../layout/DashboardLayout';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';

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

interface Service {
  _id: string;
  name: string;
  category: string;
  price: number;
  duration: number;
  description: string;
  is_active: boolean;
}

interface Appointment {
  _id: string;
  customer_name: string;
  customer_phone: string;
  service_name: string;
  service_price: number;
  date: string;
  time: string;
  status: string;
  notes: string;
}

interface Transaction {
  _id: string;
  date: string;
  customer_name: string;
  services: any[];
  total_amount: number;
  payment_method: string;
}

interface Staff {
  _id: string;
  name: string;
  phone: string;
  role: string;
  specialties: string[];
  commission_rate: number;
  is_active: boolean;
}

export default function SalonDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'services' | 'appointments' | 'transactions' | 'staff'>('dashboard');

  // State for each section
  const [services, setServices] = useState<Service[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);

  // Form visibility
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);
  const [showTransactionForm, setShowTransactionForm] = useState(false);
  const [showStaffForm, setShowStaffForm] = useState(false);

  // Editing state
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);

  // Form states
  const [serviceForm, setServiceForm] = useState({
    name: '',
    category: '',
    price: '',
    duration: '30',
    description: ''
  });

  const [appointmentForm, setAppointmentForm] = useState({
    customer_name: '',
    customer_phone: '',
    service_id: '',
    date: new Date().toISOString().split('T')[0],
    time: '09:00',
    notes: ''
  });

  const [transactionForm, setTransactionForm] = useState({
    customer_name: '',
    customer_phone: '',
    services: [{ service_id: '', amount: '' }],
    payment_method: 'cash',
    notes: ''
  });

  const [staffForm, setStaffForm] = useState({
    name: '',
    phone: '',
    role: 'stylist',
    specialties: '',
    commission_rate: '10'
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    if (activeTab === 'services') fetchServices();
    else if (activeTab === 'appointments') fetchAppointments();
    else if (activeTab === 'transactions') fetchTransactions();
    else if (activeTab === 'staff') fetchStaff();
  }, [activeTab]);

  const fetchDashboardData = async () => {
    const response = await api.getSalonDashboard();
    if (response.data) {
      setData(response.data);
    }
    setLoading(false);
  };

  const fetchServices = async () => {
    const response = await api.getSalonServices();
    if (response.data) {
      setServices(response.data.services || []);
    }
  };

  const fetchAppointments = async () => {
    const response = await api.getSalonAppointments(30);
    if (response.data) {
      setAppointments(response.data.appointments || []);
    }
  };

  const fetchTransactions = async () => {
    const response = await api.getSalonTransactions(30);
    if (response.data) {
      setTransactions(response.data.transactions || []);
    }
  };

  const fetchStaff = async () => {
    const response = await api.getSalonStaff();
    if (response.data) {
      setStaff(response.data.staff || []);
    }
  };

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    const response = await api.addSalonService(serviceForm);
    if (response.data) {
      alert('Service added successfully!');
      setShowServiceForm(false);
      resetServiceForm();
      fetchServices();
    } else {
      alert(response.error || 'Failed to add service');
    }
  };

  const handleUpdateService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    const response = await api.updateSalonService(editingService._id, serviceForm);
    if (response.data) {
      alert('Service updated successfully!');
      setEditingService(null);
      setShowServiceForm(false);
      resetServiceForm();
      fetchServices();
    } else {
      alert(response.error || 'Failed to update service');
    }
  };

  const handleAddAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    const response = await api.createSalonAppointment(appointmentForm);
    if (response.data) {
      alert('Appointment created successfully!');
      setShowAppointmentForm(false);
      resetAppointmentForm();
      fetchAppointments();
      fetchDashboardData();
    } else {
      alert(response.error || 'Failed to create appointment');
    }
  };

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    const response = await api.recordSalonTransaction(transactionForm);
    if (response.data) {
      alert('Transaction recorded successfully!');
      setShowTransactionForm(false);
      resetTransactionForm();
      fetchTransactions();
      fetchDashboardData();
    } else {
      alert(response.error || 'Failed to record transaction');
    }
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    const staffData = {
      ...staffForm,
      specialties: staffForm.specialties.split(',').map(s => s.trim()).filter(s => s),
      commission_rate: parseFloat(staffForm.commission_rate)
    };
    const response = await api.addSalonStaff(staffData);
    if (response.data) {
      alert('Staff member added successfully!');
      setShowStaffForm(false);
      resetStaffForm();
      fetchStaff();
    } else {
      alert(response.error || 'Failed to add staff');
    }
  };

  const handleUpdateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStaff) return;
    const staffData = {
      ...staffForm,
      specialties: staffForm.specialties.split(',').map(s => s.trim()).filter(s => s),
      commission_rate: parseFloat(staffForm.commission_rate)
    };
    const response = await api.updateSalonStaff(editingStaff._id, staffData);
    if (response.data) {
      alert('Staff updated successfully!');
      setEditingStaff(null);
      setShowStaffForm(false);
      resetStaffForm();
      fetchStaff();
    } else {
      alert(response.error || 'Failed to update staff');
    }
  };

  const resetServiceForm = () => {
    setServiceForm({ name: '', category: '', price: '', duration: '30', description: '' });
  };

  const resetAppointmentForm = () => {
    setAppointmentForm({ customer_name: '', customer_phone: '', service_id: '', date: new Date().toISOString().split('T')[0], time: '09:00', notes: '' });
  };

  const resetTransactionForm = () => {
    setTransactionForm({ customer_name: '', customer_phone: '', services: [{ service_id: '', amount: '' }], payment_method: 'cash', notes: '' });
  };

  const resetStaffForm = () => {
    setStaffForm({ name: '', phone: '', role: 'stylist', specialties: '', commission_rate: '10' });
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
      {/* Tab Navigation */}
      <div className="mb-6 flex space-x-2 border-b-2 border-gray-200 overflow-x-auto">
        {['dashboard', 'services', 'appointments', 'transactions', 'staff'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`px-6 py-3 font-bold transition-all whitespace-nowrap ${
              activeTab === tab
                ? 'border-b-4 border-orange-500 text-orange-500'
                : 'text-gray-600 hover:text-orange-500'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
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
                  <h3 className="text-3xl font-black text-black mt-2">{data?.staff?.active_count || 0}</h3>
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
                <button
                  onClick={() => { setActiveTab('appointments'); setShowAppointmentForm(true); }}
                  className="w-full bg-orange-500 text-white py-3 rounded-lg font-bold hover:bg-orange-400 transition-all shadow-lg shadow-orange-500/30"
                >
                  + New Appointment
                </button>
                <button
                  onClick={() => { setActiveTab('transactions'); setShowTransactionForm(true); }}
                  className="w-full bg-white border-2 border-orange-500 text-orange-500 py-3 rounded-lg font-bold hover:bg-orange-50 transition-all"
                >
                  + Record Service
                </button>
                <button
                  onClick={() => setActiveTab('services')}
                  className="w-full bg-white border-2 border-gray-300 text-black py-3 rounded-lg font-bold hover:bg-gray-50 transition-all"
                >
                  Manage Services
                </button>
                <button
                  onClick={() => setActiveTab('staff')}
                  className="w-full bg-white border-2 border-gray-300 text-black py-3 rounded-lg font-bold hover:bg-gray-50 transition-all"
                >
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
                  <span className="text-black font-black">KES {data?.week.avg_daily_revenue?.toFixed(0) || 0}</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Services Tab */}
      {activeTab === 'services' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-black text-black">Service Management</h2>
            <button
              onClick={() => { setEditingService(null); resetServiceForm(); setShowServiceForm(true); }}
              className="px-6 py-3 bg-orange-500 text-black rounded-lg font-bold hover:bg-orange-400 transition-all"
            >
              + Add Service
            </button>
          </div>

          {showServiceForm && (
            <div className="bg-white p-6 rounded-xl border-2 border-orange-500/20">
              <h3 className="text-xl font-black text-black mb-4">{editingService ? 'Edit Service' : 'Add New Service'}</h3>
              <form onSubmit={editingService ? handleUpdateService : handleAddService} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Service Name *</label>
                  <input type="text" required value={serviceForm.name}
                    onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="e.g., Haircut" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Category *</label>
                  <input type="text" required value={serviceForm.category}
                    onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="e.g., Hair" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Price (KES) *</label>
                  <input type="number" required value={serviceForm.price}
                    onChange={(e) => setServiceForm({ ...serviceForm, price: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="0" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Duration (minutes) *</label>
                  <input type="number" required value={serviceForm.duration}
                    onChange={(e) => setServiceForm({ ...serviceForm, duration: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="30" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
                  <textarea value={serviceForm.description}
                    onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    rows={2} placeholder="Service description..." />
                </div>
                <div className="md:col-span-2 flex space-x-3">
                  <button type="submit" className="flex-1 px-6 py-3 bg-orange-500 text-black rounded-lg font-bold hover:bg-orange-400 transition-all">
                    {editingService ? 'Update Service' : 'Add Service'}
                  </button>
                  <button type="button" onClick={() => { setShowServiceForm(false); setEditingService(null); }}
                    className="flex-1 px-6 py-3 border-2 border-gray-300 text-black rounded-lg font-bold hover:bg-gray-50 transition-all">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="bg-white rounded-xl border-2 border-orange-500/20 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-orange-500">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Service</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Category</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Price</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Duration</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {services.length === 0 ? (
                    <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-500">No services yet. Add your first service!</td></tr>
                  ) : (
                    services.map((service) => (
                      <tr key={service._id} className="border-t border-gray-200 hover:bg-orange-50/50">
                        <td className="px-6 py-4 text-sm font-bold text-black">{service.name}</td>
                        <td className="px-6 py-4 text-sm text-gray-800">{service.category}</td>
                        <td className="px-6 py-4 text-sm font-bold text-orange-500">KES {service.price}</td>
                        <td className="px-6 py-4 text-sm text-gray-800">{service.duration} min</td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${service.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                            {service.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <button onClick={() => {
                            setEditingService(service);
                            setServiceForm({ name: service.name, category: service.category, price: service.price.toString(), duration: service.duration.toString(), description: service.description || '' });
                            setShowServiceForm(true);
                          }} className="px-4 py-2 bg-orange-500 text-black rounded-lg text-sm font-bold hover:bg-orange-400 transition-all">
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

      {/* Appointments Tab */}
      {activeTab === 'appointments' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-black text-black">Appointment Management</h2>
            <button onClick={() => setShowAppointmentForm(true)}
              className="px-6 py-3 bg-orange-500 text-black rounded-lg font-bold hover:bg-orange-400 transition-all">
              + New Appointment
            </button>
          </div>

          {showAppointmentForm && (
            <div className="bg-white p-6 rounded-xl border-2 border-orange-500/20">
              <h3 className="text-xl font-black text-black mb-4">Create Appointment</h3>
              <form onSubmit={handleAddAppointment} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Customer Name *</label>
                  <input type="text" required value={appointmentForm.customer_name}
                    onChange={(e) => setAppointmentForm({ ...appointmentForm, customer_name: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="Customer name" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Phone *</label>
                  <input type="tel" required value={appointmentForm.customer_phone}
                    onChange={(e) => setAppointmentForm({ ...appointmentForm, customer_phone: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="0700000000" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Service *</label>
                  <select required value={appointmentForm.service_id}
                    onChange={(e) => setAppointmentForm({ ...appointmentForm, service_id: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none">
                    <option value="">Select service</option>
                    {services.map(s => <option key={s._id} value={s._id}>{s.name} - KES {s.price}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Date *</label>
                  <input type="date" required value={appointmentForm.date}
                    onChange={(e) => setAppointmentForm({ ...appointmentForm, date: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Time *</label>
                  <input type="time" required value={appointmentForm.time}
                    onChange={(e) => setAppointmentForm({ ...appointmentForm, time: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Notes</label>
                  <input type="text" value={appointmentForm.notes}
                    onChange={(e) => setAppointmentForm({ ...appointmentForm, notes: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="Additional notes" />
                </div>
                <div className="md:col-span-2 flex space-x-3">
                  <button type="submit" className="flex-1 px-6 py-3 bg-orange-500 text-black rounded-lg font-bold hover:bg-orange-400 transition-all">
                    Create Appointment
                  </button>
                  <button type="button" onClick={() => setShowAppointmentForm(false)}
                    className="flex-1 px-6 py-3 border-2 border-gray-300 text-black rounded-lg font-bold hover:bg-gray-50 transition-all">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="bg-white rounded-xl border-2 border-orange-500/20 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-orange-500">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Customer</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Service</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Date</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Time</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.length === 0 ? (
                    <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-500">No appointments yet.</td></tr>
                  ) : (
                    appointments.map((apt) => (
                      <tr key={apt._id} className="border-t border-gray-200 hover:bg-orange-50/50">
                        <td className="px-6 py-4 text-sm font-bold text-black">{apt.customer_name}</td>
                        <td className="px-6 py-4 text-sm text-gray-800">{apt.service_name}</td>
                        <td className="px-6 py-4 text-sm text-gray-800">{new Date(apt.date).toLocaleDateString()}</td>
                        <td className="px-6 py-4 text-sm text-gray-800">{apt.time}</td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                            apt.status === 'completed' ? 'bg-green-100 text-green-800' :
                            apt.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>{apt.status}</span>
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

      {/* Transactions Tab */}
      {activeTab === 'transactions' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-black text-black">Transaction Records</h2>
            <button onClick={() => setShowTransactionForm(true)}
              className="px-6 py-3 bg-orange-500 text-black rounded-lg font-bold hover:bg-orange-400 transition-all">
              + Record Transaction
            </button>
          </div>

          {showTransactionForm && (
            <div className="bg-white p-6 rounded-xl border-2 border-orange-500/20">
              <h3 className="text-xl font-black text-black mb-4">Record Transaction</h3>
              <form onSubmit={handleAddTransaction} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Customer Name</label>
                  <input type="text" value={transactionForm.customer_name}
                    onChange={(e) => setTransactionForm({ ...transactionForm, customer_name: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="Walk-in customer" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Payment Method *</label>
                  <select value={transactionForm.payment_method}
                    onChange={(e) => setTransactionForm({ ...transactionForm, payment_method: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none">
                    <option value="cash">Cash</option>
                    <option value="mpesa">M-Pesa</option>
                    <option value="card">Card</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-gray-700 mb-2">Services</label>
                  {transactionForm.services.map((svc, index) => (
                    <div key={index} className="grid grid-cols-2 gap-3 p-3 bg-gray-50 rounded-lg mb-2">
                      <select value={svc.service_id}
                        onChange={(e) => {
                          const newServices = [...transactionForm.services];
                          const selectedService = services.find(s => s._id === e.target.value);
                          newServices[index] = { service_id: e.target.value, amount: selectedService?.price.toString() || '' };
                          setTransactionForm({ ...transactionForm, services: newServices });
                        }}
                        className="px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none">
                        <option value="">Select service</option>
                        {services.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                      </select>
                      <input type="number" value={svc.amount}
                        onChange={(e) => {
                          const newServices = [...transactionForm.services];
                          newServices[index].amount = e.target.value;
                          setTransactionForm({ ...transactionForm, services: newServices });
                        }}
                        className="px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                        placeholder="Amount" />
                    </div>
                  ))}
                </div>
                <div className="md:col-span-2 flex space-x-3">
                  <button type="submit" className="flex-1 px-6 py-3 bg-orange-500 text-black rounded-lg font-bold hover:bg-orange-400 transition-all">
                    Record Transaction
                  </button>
                  <button type="button" onClick={() => setShowTransactionForm(false)}
                    className="flex-1 px-6 py-3 border-2 border-gray-300 text-black rounded-lg font-bold hover:bg-gray-50 transition-all">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="bg-white rounded-xl border-2 border-orange-500/20 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-orange-500">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Date</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Customer</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Services</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Total</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Payment</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.length === 0 ? (
                    <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-500">No transactions yet.</td></tr>
                  ) : (
                    transactions.map((txn) => (
                      <tr key={txn._id} className="border-t border-gray-200 hover:bg-orange-50/50">
                        <td className="px-6 py-4 text-sm font-bold text-black">{new Date(txn.date).toLocaleDateString()}</td>
                        <td className="px-6 py-4 text-sm text-gray-800">{txn.customer_name || 'Walk-in'}</td>
                        <td className="px-6 py-4 text-sm text-gray-800">{txn.services?.length || 0} services</td>
                        <td className="px-6 py-4 text-sm font-bold text-orange-500">KES {txn.total_amount}</td>
                        <td className="px-6 py-4">
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800">{txn.payment_method}</span>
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

      {/* Staff Tab */}
      {activeTab === 'staff' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-black text-black">Staff Management</h2>
            <button onClick={() => { setEditingStaff(null); resetStaffForm(); setShowStaffForm(true); }}
              className="px-6 py-3 bg-orange-500 text-black rounded-lg font-bold hover:bg-orange-400 transition-all">
              + Add Staff
            </button>
          </div>

          {showStaffForm && (
            <div className="bg-white p-6 rounded-xl border-2 border-orange-500/20">
              <h3 className="text-xl font-black text-black mb-4">{editingStaff ? 'Edit Staff' : 'Add Staff Member'}</h3>
              <form onSubmit={editingStaff ? handleUpdateStaff : handleAddStaff} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Name *</label>
                  <input type="text" required value={staffForm.name}
                    onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="Staff name" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Phone *</label>
                  <input type="tel" required value={staffForm.phone}
                    onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="0700000000" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Role *</label>
                  <select value={staffForm.role}
                    onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none">
                    <option value="stylist">Stylist</option>
                    <option value="barber">Barber</option>
                    <option value="beautician">Beautician</option>
                    <option value="manager">Manager</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Commission Rate (%)</label>
                  <input type="number" value={staffForm.commission_rate}
                    onChange={(e) => setStaffForm({ ...staffForm, commission_rate: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="10" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-gray-700 mb-2">Specialties (comma-separated)</label>
                  <input type="text" value={staffForm.specialties}
                    onChange={(e) => setStaffForm({ ...staffForm, specialties: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="e.g., Haircuts, Coloring, Braids" />
                </div>
                <div className="md:col-span-2 flex space-x-3">
                  <button type="submit" className="flex-1 px-6 py-3 bg-orange-500 text-black rounded-lg font-bold hover:bg-orange-400 transition-all">
                    {editingStaff ? 'Update Staff' : 'Add Staff'}
                  </button>
                  <button type="button" onClick={() => { setShowStaffForm(false); setEditingStaff(null); }}
                    className="flex-1 px-6 py-3 border-2 border-gray-300 text-black rounded-lg font-bold hover:bg-gray-50 transition-all">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="bg-white rounded-xl border-2 border-orange-500/20 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-orange-500">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Name</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Role</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Phone</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Commission</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {staff.length === 0 ? (
                    <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-500">No staff members yet.</td></tr>
                  ) : (
                    staff.map((member) => (
                      <tr key={member._id} className="border-t border-gray-200 hover:bg-orange-50/50">
                        <td className="px-6 py-4 text-sm font-bold text-black">{member.name}</td>
                        <td className="px-6 py-4 text-sm text-gray-800 capitalize">{member.role}</td>
                        <td className="px-6 py-4 text-sm text-gray-800">{member.phone}</td>
                        <td className="px-6 py-4 text-sm text-gray-800">{member.commission_rate}%</td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${member.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                            {member.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <button onClick={() => {
                            setEditingStaff(member);
                            setStaffForm({ name: member.name, phone: member.phone, role: member.role, specialties: member.specialties?.join(', ') || '', commission_rate: member.commission_rate?.toString() || '10' });
                            setShowStaffForm(true);
                          }} className="px-4 py-2 bg-orange-500 text-black rounded-lg text-sm font-bold hover:bg-orange-400 transition-all">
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
    </DashboardLayout>
  );
}
