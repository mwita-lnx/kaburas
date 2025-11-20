'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

const modules = [
  {
    id: 'dairy',
    name: 'Dairy Farming',
    swahili: 'Mziwa',
    icon: '🥛',
    description: 'Track milk production, cow records, and farm expenses',
  },
  {
    id: 'retail',
    name: 'Retail Shop',
    swahili: 'Duka',
    icon: '🏪',
    description: 'Manage inventory, sales, and customer credit',
  },
  {
    id: 'mama_mboga',
    name: 'Mama Mboga',
    swahili: 'Vegetables',
    icon: '🥬',
    description: 'Track daily purchases, sales, and minimize wastage',
  },
  {
    id: 'salon',
    name: 'Salon/Barbershop',
    swahili: 'Salon',
    icon: '💇',
    description: 'Manage services, appointments, and staff',
  },
];

export default function RegisterPage() {
  const { register } = useAuth();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    first_name: '',
    last_name: '',
    phone: '',
    business: {
      name: '',
      type: '',
      location: '',
    },
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleNext = () => {
    setError('');

    if (step === 1) {
      if (!formData.email || !formData.password || !formData.first_name || !formData.last_name || !formData.phone) {
        setError('Please fill in all fields');
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        setError('Passwords do not match');
        return;
      }
      if (formData.password.length < 6) {
        setError('Password must be at least 6 characters');
        return;
      }
    }

    setStep(step + 1);
  };

  const handleSelectModule = (moduleId: string) => {
    setFormData({
      ...formData,
      business: { ...formData.business, type: moduleId },
    });
    setStep(3);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.business.name || !formData.business.type) {
      setError('Please complete all business information');
      return;
    }

    setLoading(true);

    const { confirmPassword, ...registerData } = formData;
    const result = await register(registerData);

    if (!result.success) {
      setError(result.error || 'Registration failed');
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <Link href="/" className="text-3xl font-black bg-gradient-to-r from-orange-500 to-orange-300 bg-clip-text text-transparent">
            BizWrapped AI
          </Link>
          <h1 className="text-2xl font-black text-black mt-4">Create Your Account</h1>
          <p className="text-gray-600 mt-2">Start managing your business smarter</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl shadow-orange-500/10 p-8 border-2 border-orange-500/20">
          {/* Progress indicator */}
          <div className="flex justify-between mb-8">
            <div className={`flex-1 text-center ${step >= 1 ? 'text-orange-500' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center font-bold ${step >= 1 ? 'bg-orange-500 text-black' : 'bg-gray-200'}`}>
                1
              </div>
              <div className="text-xs mt-1 font-bold">Account</div>
            </div>
            <div className={`flex-1 text-center ${step >= 2 ? 'text-orange-500' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center font-bold ${step >= 2 ? 'bg-orange-500 text-black' : 'bg-gray-200'}`}>
                2
              </div>
              <div className="text-xs mt-1 font-bold">Module</div>
            </div>
            <div className={`flex-1 text-center ${step >= 3 ? 'text-orange-500' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center font-bold ${step >= 3 ? 'bg-orange-500 text-black' : 'bg-gray-200'}`}>
                3
              </div>
              <div className="text-xs mt-1 font-bold">Business</div>
            </div>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500 text-red-600 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          {/* Step 1: Personal Information */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-black mb-2">
                    First Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.first_name}
                    onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                    className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all text-black placeholder:text-gray-400"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-black mb-2">
                    Last Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.last_name}
                    onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                    className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all text-black placeholder:text-gray-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-black mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all text-black placeholder:text-gray-400"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-black mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all text-black placeholder:text-gray-400"
                  placeholder="+254712345678 or 0712345678"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-black mb-2">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all text-black placeholder:text-gray-400"
                  placeholder="At least 6 characters"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-black mb-2">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all text-black placeholder:text-gray-400"
                />
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="w-full bg-orange-500 text-black py-3 rounded-lg font-black hover:bg-orange-400 transition-all shadow-lg shadow-orange-500/50 hover:shadow-orange-400/60"
              >
                Next: Choose Module
              </button>
            </div>
          )}

          {/* Step 2: Module Selection */}
          {step === 2 && (
            <div>
              <h3 className="text-lg font-black text-black mb-4 text-center">
                Select Your Business Type
              </h3>
              <div className="grid grid-cols-2 gap-4">
                {modules.map((module) => (
                  <button
                    key={module.id}
                    onClick={() => handleSelectModule(module.id)}
                    className="p-4 border-2 border-orange-500/30 rounded-xl hover:border-orange-500 hover:shadow-lg hover:shadow-orange-500/40 transition-all text-left bg-orange-50/50 hover:bg-orange-50"
                  >
                    <div className="text-3xl mb-2">{module.icon}</div>
                    <div className="font-black text-black">{module.name}</div>
                    <div className="text-xs text-orange-500 mb-2 font-bold">{module.swahili}</div>
                    <div className="text-xs text-gray-600">{module.description}</div>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full mt-4 border-2 border-gray-300 text-black py-3 rounded-lg font-bold hover:bg-gray-50 transition-all"
              >
                Back
              </button>
            </div>
          )}

          {/* Step 3: Business Information */}
          {step === 3 && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-black mb-2">
                  Business Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.business.name}
                  onChange={(e) => setFormData({
                    ...formData,
                    business: { ...formData.business, name: e.target.value }
                  })}
                  className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all text-black placeholder:text-gray-400"
                  placeholder="Enter your business name"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-black mb-2">
                  Location (Optional)
                </label>
                <input
                  type="text"
                  value={formData.business.location}
                  onChange={(e) => setFormData({
                    ...formData,
                    business: { ...formData.business, location: e.target.value }
                  })}
                  className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all text-black placeholder:text-gray-400"
                  placeholder="e.g., Nakuru, Nairobi"
                />
              </div>

              <div className="bg-orange-50 border-2 border-orange-500/50 rounded-lg p-4">
                <div className="text-sm font-bold text-black">Selected Module:</div>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-2xl">
                    {modules.find(m => m.id === formData.business.type)?.icon}
                  </span>
                  <div>
                    <div className="font-black text-black">
                      {modules.find(m => m.id === formData.business.type)?.name}
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-orange-500 text-white py-3 rounded-lg font-black hover:bg-orange-400 transition-all disabled:bg-gray-400 disabled:cursor-not-allowed shadow-lg shadow-orange-500/50 hover:shadow-orange-400/60"
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>

              <button
                type="button"
                onClick={() => setStep(2)}
                disabled={loading}
                className="w-full border-2 border-gray-300 text-black py-3 rounded-lg font-bold hover:bg-gray-50 transition-all"
              >
                Back
              </button>
            </form>
          )}

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Already have an account?{' '}
              <Link href="/login" className="text-orange-500 font-bold hover:text-orange-400">
                Log in
              </Link>
            </p>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link href="/" className="text-gray-600 hover:text-orange-500 transition-colors">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
