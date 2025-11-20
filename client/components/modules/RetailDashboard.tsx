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

interface Product {
  _id: string;
  product_id: string;
  name: string;
  category: string;
  buying_price: number;
  selling_price: number;
  current_stock: number;
  reorder_level: number;
  supplier: string;
  unit: string;
}

interface Sale {
  _id: string;
  transaction_id: string;
  date: string;
  subtotal: number;
  payment_type: string;
  profit: number;
  profit_margin: number;
  items: any[];
}

interface Customer {
  _id: string;
  name: string;
  phone: string;
  credit_limit: number;
  outstanding_balance: number;
  status: string;
}

export default function RetailDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'inventory' | 'sales' | 'customers'>('dashboard');

  // Inventory state
  const [products, setProducts] = useState<Product[]>([]);
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Sales state
  const [sales, setSales] = useState<Sale[]>([]);
  const [showSaleForm, setShowSaleForm] = useState(false);

  // Customers state
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [showCustomerForm, setShowCustomerForm] = useState(false);

  // Form states
  const [productForm, setProductForm] = useState({
    product_id: '',
    name: '',
    category: '',
    buying_price: '',
    selling_price: '',
    current_stock: '',
    reorder_level: '5',
    supplier: '',
    unit: 'pcs'
  });

  const [customerForm, setCustomerForm] = useState({
    name: '',
    phone: '',
    credit_limit: '5000'
  });

  useEffect(() => {
    fetchDashboard();
  }, []);

  useEffect(() => {
    if (activeTab === 'inventory') {
      fetchInventory();
    } else if (activeTab === 'sales') {
      fetchSales();
    } else if (activeTab === 'customers') {
      fetchCustomers();
    }
  }, [activeTab]);

  const fetchDashboard = async () => {
    const response = await api.getRetailDashboard();
    if (response.data) {
      setData(response.data);
    }
    setLoading(false);
  };

  const fetchInventory = async () => {
    const response = await api.getRetailInventory();
    if (response.data) {
      setProducts(response.data.products || []);
    }
  };

  const fetchSales = async () => {
    const response = await api.getRetailSales(30);
    if (response.data) {
      setSales(response.data.sales || []);
    }
  };

  const fetchCustomers = async () => {
    const response = await api.getRetailCustomers();
    if (response.data) {
      setCustomers(response.data.customers || []);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const response = await api.addRetailProduct(productForm);
    if (response.data) {
      alert('Product added successfully!');
      setShowProductForm(false);
      resetProductForm();
      fetchInventory();
      fetchDashboard();
    } else {
      alert(response.error || 'Failed to add product');
    }
  };

  const handleUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    const response = await api.updateRetailProduct(editingProduct._id, productForm);
    if (response.data) {
      alert('Product updated successfully!');
      setEditingProduct(null);
      setShowProductForm(false);
      resetProductForm();
      fetchInventory();
    } else {
      alert(response.error || 'Failed to update product');
    }
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setProductForm({
      product_id: product.product_id,
      name: product.name,
      category: product.category,
      buying_price: product.buying_price.toString(),
      selling_price: product.selling_price.toString(),
      current_stock: product.current_stock.toString(),
      reorder_level: product.reorder_level.toString(),
      supplier: product.supplier,
      unit: product.unit
    });
    setShowProductForm(true);
  };

  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    const response = await api.addRetailCustomer(customerForm);
    if (response.data) {
      alert('Customer added successfully!');
      setShowCustomerForm(false);
      setCustomerForm({ name: '', phone: '', credit_limit: '5000' });
      fetchCustomers();
    } else {
      alert(response.error || 'Failed to add customer');
    }
  };

  const resetProductForm = () => {
    setProductForm({
      product_id: '',
      name: '',
      category: '',
      buying_price: '',
      selling_price: '',
      current_stock: '',
      reorder_level: '5',
      supplier: '',
      unit: 'pcs'
    });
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
          onClick={() => setActiveTab('inventory')}
          className={`px-6 py-3 font-bold transition-all ${
            activeTab === 'inventory'
              ? 'border-b-4 border-orange-500 text-orange-500'
              : 'text-gray-600 hover:text-orange-500'
          }`}
        >
          Inventory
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
          onClick={() => setActiveTab('customers')}
          className={`px-6 py-3 font-bold transition-all ${
            activeTab === 'customers'
              ? 'border-b-4 border-orange-500 text-orange-500'
              : 'text-gray-600 hover:text-orange-500'
          }`}
        >
          Customers
        </button>
      </div>

      {/* Dashboard Tab */}
      {activeTab === 'dashboard' && (
        <>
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
                <button
                  onClick={() => setActiveTab('sales')}
                  className="w-full px-4 py-3 bg-orange-500 text-black rounded-lg font-bold hover:bg-orange-400 transition-all"
                >
                  Record New Sale
                </button>
                <button
                  onClick={() => {
                    setActiveTab('inventory');
                    setShowProductForm(true);
                  }}
                  className="w-full px-4 py-3 border-2 border-orange-500/50 text-black rounded-lg font-bold hover:bg-orange-50 transition-all"
                >
                  Add Product
                </button>
                <button
                  onClick={() => setActiveTab('customers')}
                  className="w-full px-4 py-3 border-2 border-orange-500/50 text-black rounded-lg font-bold hover:bg-orange-50 transition-all"
                >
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
                  <span className="text-black font-black">KES {data?.week.avg_daily?.toFixed(0) || 0}</span>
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
        </>
      )}

      {/* Inventory Tab */}
      {activeTab === 'inventory' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-black text-black">Inventory Management</h2>
            <button
              onClick={() => {
                setEditingProduct(null);
                resetProductForm();
                setShowProductForm(true);
              }}
              className="px-6 py-3 bg-orange-500 text-black rounded-lg font-bold hover:bg-orange-400 transition-all"
            >
              + Add Product
            </button>
          </div>

          {/* Product Form */}
          {showProductForm && (
            <div className="bg-white p-6 rounded-xl border-2 border-orange-500/20">
              <h3 className="text-xl font-black text-black mb-4">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h3>
              <form onSubmit={editingProduct ? handleUpdateProduct : handleAddProduct} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Product ID *</label>
                  <input
                    type="text"
                    required
                    disabled={!!editingProduct}
                    value={productForm.product_id}
                    onChange={(e) => setProductForm({ ...productForm, product_id: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="e.g., PROD001"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="e.g., Rice 1kg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Category *</label>
                  <input
                    type="text"
                    required
                    value={productForm.category}
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="e.g., Groceries"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Supplier</label>
                  <input
                    type="text"
                    value={productForm.supplier}
                    onChange={(e) => setProductForm({ ...productForm, supplier: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="Supplier name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Buying Price (KES) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={productForm.buying_price}
                    onChange={(e) => setProductForm({ ...productForm, buying_price: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Selling Price (KES) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={productForm.selling_price}
                    onChange={(e) => setProductForm({ ...productForm, selling_price: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Current Stock</label>
                  <input
                    type="number"
                    value={productForm.current_stock}
                    onChange={(e) => setProductForm({ ...productForm, current_stock: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Reorder Level</label>
                  <input
                    type="number"
                    value={productForm.reorder_level}
                    onChange={(e) => setProductForm({ ...productForm, reorder_level: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="5"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Unit</label>
                  <select
                    value={productForm.unit}
                    onChange={(e) => setProductForm({ ...productForm, unit: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                  >
                    <option value="pcs">Pieces</option>
                    <option value="kg">Kilograms</option>
                    <option value="liters">Liters</option>
                    <option value="boxes">Boxes</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Profit Margin</label>
                  <input
                    type="text"
                    disabled
                    value={productForm.buying_price && productForm.selling_price ?
                      `${(((parseFloat(productForm.selling_price) - parseFloat(productForm.buying_price)) / parseFloat(productForm.buying_price)) * 100).toFixed(1)}%` :
                      'N/A'}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg bg-gray-100 text-gray-700 font-bold"
                  />
                </div>
                <div className="md:col-span-2 flex space-x-3">
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-orange-500 text-black rounded-lg font-bold hover:bg-orange-400 transition-all"
                  >
                    {editingProduct ? 'Update Product' : 'Add Product'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowProductForm(false);
                      setEditingProduct(null);
                    }}
                    className="flex-1 px-6 py-3 border-2 border-gray-300 text-black rounded-lg font-bold hover:bg-gray-50 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Products Table */}
          <div className="bg-white rounded-xl border-2 border-orange-500/20 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-orange-500">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Product ID</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Name</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Category</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Stock</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Buying Price</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Selling Price</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                        No products in inventory. Add your first product to get started!
                      </td>
                    </tr>
                  ) : (
                    products.map((product) => (
                      <tr key={product._id} className="border-t border-gray-200 hover:bg-orange-50/50">
                        <td className="px-6 py-4 text-sm font-bold text-black">{product.product_id}</td>
                        <td className="px-6 py-4 text-sm text-gray-800">{product.name}</td>
                        <td className="px-6 py-4 text-sm text-gray-800">{product.category}</td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                            product.current_stock <= product.reorder_level ?
                            'bg-red-100 text-red-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {product.current_stock} {product.unit}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-800">KES {product.buying_price}</td>
                        <td className="px-6 py-4 text-sm font-bold text-black">KES {product.selling_price}</td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => handleEditProduct(product)}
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

      {/* Sales Tab */}
      {activeTab === 'sales' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-black text-black">Sales Records</h2>
          </div>

          {/* Sales Table */}
          <div className="bg-white rounded-xl border-2 border-orange-500/20 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-orange-500">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Transaction ID</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Date</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Amount</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Profit</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Payment Type</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Margin</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                        No sales records yet. Start recording your sales!
                      </td>
                    </tr>
                  ) : (
                    sales.map((sale) => (
                      <tr key={sale._id} className="border-t border-gray-200 hover:bg-orange-50/50">
                        <td className="px-6 py-4 text-sm font-bold text-black">{sale.transaction_id}</td>
                        <td className="px-6 py-4 text-sm text-gray-800">
                          {new Date(sale.date).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-sm font-bold text-orange-500">KES {sale.subtotal}</td>
                        <td className="px-6 py-4 text-sm text-gray-800">KES {sale.profit}</td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                            sale.payment_type === 'cash' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {sale.payment_type}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-800">
                          {sale.profit_margin?.toFixed(1)}%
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

      {/* Customers Tab */}
      {activeTab === 'customers' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-black text-black">Customer Management</h2>
            <button
              onClick={() => setShowCustomerForm(true)}
              className="px-6 py-3 bg-orange-500 text-black rounded-lg font-bold hover:bg-orange-400 transition-all"
            >
              + Add Customer
            </button>
          </div>

          {/* Customer Form */}
          {showCustomerForm && (
            <div className="bg-white p-6 rounded-xl border-2 border-orange-500/20">
              <h3 className="text-xl font-black text-black mb-4">Add New Customer</h3>
              <form onSubmit={handleAddCustomer} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Customer Name *</label>
                  <input
                    type="text"
                    required
                    value={customerForm.name}
                    onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={customerForm.phone}
                    onChange={(e) => setCustomerForm({ ...customerForm, phone: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="0700000000"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Credit Limit (KES)</label>
                  <input
                    type="number"
                    value={customerForm.credit_limit}
                    onChange={(e) => setCustomerForm({ ...customerForm, credit_limit: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-orange-500 focus:outline-none"
                    placeholder="5000"
                  />
                </div>
                <div className="md:col-span-2 flex space-x-3">
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-orange-500 text-black rounded-lg font-bold hover:bg-orange-400 transition-all"
                  >
                    Add Customer
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCustomerForm(false)}
                    className="flex-1 px-6 py-3 border-2 border-gray-300 text-black rounded-lg font-bold hover:bg-gray-50 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Customers Table */}
          <div className="bg-white rounded-xl border-2 border-orange-500/20 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-orange-500">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Name</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Phone</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Credit Limit</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Outstanding</th>
                    <th className="px-6 py-4 text-left text-sm font-black text-black">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                        No customers registered yet. Add your first customer!
                      </td>
                    </tr>
                  ) : (
                    customers.map((customer) => (
                      <tr key={customer._id} className="border-t border-gray-200 hover:bg-orange-50/50">
                        <td className="px-6 py-4 text-sm font-bold text-black">{customer.name}</td>
                        <td className="px-6 py-4 text-sm text-gray-800">{customer.phone}</td>
                        <td className="px-6 py-4 text-sm text-gray-800">KES {customer.credit_limit}</td>
                        <td className="px-6 py-4 text-sm font-bold text-orange-500">
                          KES {customer.outstanding_balance}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                            customer.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {customer.status}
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
