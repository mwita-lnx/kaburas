'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import Link from 'next/link';

const ALL_MODULES = [
  {
    id: 'dairy',
    name: 'Dairy Farming',
    swahili: 'Mziwa',
    icon: '🥛',
    description: 'Track milk production, cow records, and farm expenses',
    color: 'from-blue-500 to-blue-400',
    features: ['Cow Management', 'Production Tracking', 'Sales Recording', 'AI Insights']
  },
  {
    id: 'retail',
    name: 'Retail Shop',
    swahili: 'Duka',
    icon: '🏪',
    description: 'Manage inventory, sales, and customer credit',
    color: 'from-green-500 to-green-400',
    features: ['Inventory', 'Sales', 'Credit Management', 'Customer Records']
  },
  {
    id: 'mama_mboga',
    name: 'Mama Mboga',
    swahili: 'Vegetables',
    icon: '🥬',
    description: 'Track daily purchases, sales, and minimize wastage',
    color: 'from-purple-500 to-purple-400',
    features: ['Purchase Tracking', 'Sales Recording', 'Wastage Control', 'Profit Analysis']
  },
  {
    id: 'salon',
    name: 'Salon/Barbershop',
    swahili: 'Salon',
    icon: '💇',
    description: 'Manage services, appointments, and staff',
    color: 'from-pink-500 to-pink-400',
    features: ['Appointments', 'Services', 'Staff Management', 'Transactions']
  },
];

export default function DashboardPage() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [activeModules, setActiveModules] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    fetchModules();
  }, [user, router]);

  const fetchModules = async () => {
    try {
      const response = await api.getModules();
      if (response.data) {
        setActiveModules(response.data.modules || [user?.business.type]);
      } else {
        // Fallback to user's primary module
        if (user) {
          setActiveModules([user.business.type]);
        }
      }
    } catch (error) {
      console.error('Failed to fetch modules:', error);
      // Fallback to user's primary module
      if (user) {
        setActiveModules([user.business.type]);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddModule = async (moduleId: string) => {
    try {
      const response = await api.addModule(moduleId);
      if (response.data) {
        setActiveModules(response.data.modules);
      } else {
        alert(response.error || 'Failed to add module');
      }
    } catch (error) {
      console.error('Failed to add module:', error);
      alert('Failed to add module');
    }
  };

  const handleRemoveModule = async (moduleId: string) => {
    if (!confirm(`Are you sure you want to remove the ${moduleId} module? Your data will be preserved.`)) {
      return;
    }

    try {
      const response = await api.removeModule(moduleId);
      if (response.data) {
        setActiveModules(response.data.modules);
      } else {
        alert(response.error || 'Failed to remove module');
      }
    } catch (error) {
      console.error('Failed to remove module:', error);
      alert('Failed to remove module');
    }
  };

  const getModuleRoute = (moduleId: string) => {
    const routes: { [key: string]: string } = {
      dairy: '/dashboard/dairy',
      retail: '/dashboard/retail',
      mama_mboga: '/dashboard/mama-mboga',
      salon: '/dashboard/salon'
    };
    return routes[moduleId] || '/dashboard';
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="border-b border-orange-500/20 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <Link href="/" className="text-xl font-black bg-gradient-to-r from-orange-500 to-orange-300 bg-clip-text text-transparent">
                BizWrapped AI
              </Link>
              <span className="text-gray-500">|</span>
              <span className="text-black font-bold">{user.business.name}</span>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/wrapped"
                className="px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-400 text-white font-black rounded-lg hover:shadow-lg hover:shadow-orange-500/50 transition-all"
              >
                My Wrapped
              </Link>
              <span className="text-gray-600 text-sm">{user.first_name} {user.last_name}</span>
              <button
                onClick={logout}
                className="px-4 py-2 text-gray-600 hover:text-orange-500 font-medium transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-black text-black mb-2">
            Welcome back, {user.first_name}! 👋
          </h1>
          <p className="text-gray-600">
            Manage your business modules and track your progress
          </p>
        </div>

        {/* Active Modules Section */}
        {activeModules.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl font-black text-black mb-6">Your Active Modules</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {ALL_MODULES.filter(module => activeModules.includes(module.id)).map((module) => (
                <div
                  key={module.id}
                  className="bg-white p-6 rounded-2xl border-2 border-orange-500/30 hover:border-orange-500 transition-all group relative overflow-hidden shadow-lg"
                >
                  {/* Background Glow */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${module.color} opacity-0 group-hover:opacity-10 transition-opacity`}></div>

                  {/* Content */}
                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-4">
                      <div className="text-6xl">{module.icon}</div>
                      <button
                        onClick={() => handleRemoveModule(module.id)}
                        className="px-3 py-1 bg-red-500/20 text-red-400 text-xs font-bold rounded hover:bg-red-500/30 transition-all"
                        disabled={activeModules.length === 1}
                        title={activeModules.length === 1 ? "Cannot remove the only module" : "Remove module"}
                      >
                        Remove
                      </button>
                    </div>

                    <h3 className="text-2xl font-black text-black mb-1">{module.name}</h3>
                    <p className="text-orange-500 text-sm font-bold mb-3">{module.swahili}</p>
                    <p className="text-gray-600 text-sm mb-4">{module.description}</p>

                    {/* Features */}
                    <div className="grid grid-cols-2 gap-2 mb-4">
                      {module.features.map((feature, idx) => (
                        <div key={idx} className="flex items-center gap-1 text-xs text-gray-700">
                          <span className="text-orange-500">✓</span>
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>

                    {/* Open Button */}
                    <Link
                      href={getModuleRoute(module.id)}
                      className="block w-full text-center bg-orange-500 text-white py-3 rounded-lg font-black hover:bg-orange-400 transition-all shadow-lg shadow-orange-500/30"
                    >
                      Open Dashboard
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Available Modules Section */}
        {ALL_MODULES.filter(module => !activeModules.includes(module.id)).length > 0 && (
          <div>
            <h2 className="text-2xl font-black text-black mb-6">Add More Modules</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {ALL_MODULES.filter(module => !activeModules.includes(module.id)).map((module) => (
                <div
                  key={module.id}
                  className="bg-gray-50 p-6 rounded-2xl border-2 border-gray-300 hover:border-orange-500/50 transition-all group relative overflow-hidden shadow"
                >
                  {/* Background Glow */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${module.color} opacity-0 group-hover:opacity-5 transition-opacity`}></div>

                  {/* Content */}
                  <div className="relative z-10">
                    <div className="text-6xl mb-4 opacity-70 group-hover:opacity-100 transition-opacity">{module.icon}</div>

                    <h3 className="text-2xl font-black text-gray-600 group-hover:text-black mb-1 transition-colors">{module.name}</h3>
                    <p className="text-orange-400 text-sm font-bold mb-3">{module.swahili}</p>
                    <p className="text-gray-500 text-sm mb-4">{module.description}</p>

                    {/* Features */}
                    <div className="grid grid-cols-2 gap-2 mb-4">
                      {module.features.map((feature, idx) => (
                        <div key={idx} className="flex items-center gap-1 text-xs text-gray-500">
                          <span className="text-orange-400">✓</span>
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>

                    {/* Add Button */}
                    <button
                      onClick={() => handleAddModule(module.id)}
                      className="w-full bg-white text-orange-500 py-3 rounded-lg font-black hover:bg-orange-500 hover:text-white transition-all border-2 border-orange-500"
                    >
                      + Add Module
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quick Stats Section */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-orange-500/20 to-orange-600/20 p-6 rounded-xl border-2 border-orange-500/30 shadow-lg">
            <div className="text-orange-600 text-sm font-bold mb-2">Active Modules</div>
            <div className="text-4xl font-black text-black">{activeModules.length}</div>
          </div>

          <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 p-6 rounded-xl border-2 border-blue-500/30 shadow-lg">
            <div className="text-blue-600 text-sm font-bold mb-2">Available Modules</div>
            <div className="text-4xl font-black text-black">{ALL_MODULES.length - activeModules.length}</div>
          </div>

          <div className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 p-6 rounded-xl border-2 border-purple-500/30 shadow-lg">
            <div className="text-purple-600 text-sm font-bold mb-2">Total Features</div>
            <div className="text-4xl font-black text-black">
              {ALL_MODULES.filter(m => activeModules.includes(m.id)).reduce((acc, m) => acc + m.features.length, 0)}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
