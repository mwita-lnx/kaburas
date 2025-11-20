'use client';

import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { ReactNode } from 'react';

interface DashboardLayoutProps {
  children: ReactNode;
  title: string;
}

export default function DashboardLayout({ children, title }: DashboardLayoutProps) {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-black">
      {/* Navigation */}
      <nav className="border-b border-orange-500/20 bg-black/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <Link href="/dashboard" className="text-xl font-black bg-gradient-to-r from-orange-500 to-orange-300 bg-clip-text text-transparent hover:opacity-80 transition-opacity">
                BizWrapped AI
              </Link>
              <span className="text-gray-500">|</span>
              <Link href="/dashboard" className="text-white font-bold hover:text-orange-400 transition-colors">
                {user?.business.name}
              </Link>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/wrapped"
                className="px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-400 text-black font-black rounded-lg hover:shadow-lg hover:shadow-orange-500/50 transition-all"
              >
                My Wrapped
              </Link>
              <span className="text-gray-400 text-sm">{user?.first_name} {user?.last_name}</span>
              <button
                onClick={logout}
                className="px-4 py-2 text-gray-400 hover:text-orange-400 font-medium transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-black text-white mb-8">{title}</h1>
        {children}
      </main>
    </div>
  );
}
